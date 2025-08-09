import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';
import { BidResponseDto } from '../dto/bid.dto';

@Injectable()
export class BiddingService {
  private readonly logger = new Logger(BiddingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly rabbitMQ: RabbitMQService,
  ) {}

  async placeBid(
    userId: string,
    auctionId: string,
    amount: number,
  ): Promise<BidResponseDto> {
    const maxRetries = 3;
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.prisma.$transaction(async (prisma) => {
          const auction = await prisma.auction.findUnique({
            where: { id: auctionId },
            include: {
              bids: {
                orderBy: { amount: 'desc' },
                take: 1,
              },
            },
          });

          if (!auction) {
            throw new BadRequestException('Auction not found');
          }

          if (auction.status !== 'ACTIVE') {
            throw new BadRequestException('Auction is not active');
          }

          const currentHighestBid =
            auction.bids[0]?.amount || auction.startingBid;

          if (amount <= Number(currentHighestBid)) {
            throw new BadRequestException(
              `Bid must be higher than current highest bid: ${String(currentHighestBid)}`,
            );
          }

          let bid;
          try {
            bid = await prisma.bid.create({
              data: {
                userId,
                auctionId,
                amount,
              },
              include: {
                user: {
                  select: {
                    username: true,
                  },
                },
              },
            });
          } catch (error) {
            if (error.code === 'P2002') {
              throw new BadRequestException('Duplicate bid detected');
            }
            throw error;
          }

          const updatedAuction = await prisma.auction.update({
            where: {
              id: auctionId,
              version: auction.version,
            },
            data: {
              currentHighestBid: amount,
              winnerId: userId,
              version: {
                increment: 1,
              },
            },
          });

          if (!updatedAuction) {
            throw new BadRequestException(
              'Auction was modified by another user. Please try again.',
            );
          }

          // Cache the new highest bid
          await this.redis.set(`auction:${auctionId}:highest_bid`, amount);
          await this.redis.set(`auction:${auctionId}:winner`, userId);

          // Publish bid event to RabbitMQ
          await this.rabbitMQ.publish('bid.events', {
            type: 'BID_PLACED',
            data: {
              bidId: bid.id,
              auctionId,
              userId,
              amount,
              timestamp: bid.timestamp,
            },
          });

          await this.redis.publish(
            `auction:${auctionId}:bids`,
            JSON.stringify({
              type: 'BID_PLACED',
              bid: {
                id: bid.id,
                amount: bid.amount,
                timestamp: bid.timestamp,
                userId: bid.userId,
                username: bid.user.username,
              },
            }),
          );

          this.logger.log(
            `Bid placed: ${amount} for auction ${auctionId} by user ${userId}`,
          );

          return {
            id: bid.id,
            userId: bid.userId,
            auctionId: bid.auctionId,
            amount: Number(bid.amount),
            timestamp: bid.timestamp,
            username: bid.user.username,
          };
        });
      } catch (error) {
        lastError = error;

        if (
          error.message?.includes('Auction was modified by another user') ||
          error.message?.includes('Duplicate bid detected')
        ) {
          if (attempt < maxRetries) {
            this.logger.warn(`Bid attempt ${attempt} failed, retrying...`);
            continue;
          }
        }

        throw error;
      }
    }

    throw (
      lastError ||
      new BadRequestException('Failed to place bid after multiple attempts')
    );
  }

  async getAuction(auctionId: string) {
    return await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        car: true,
        winner: {
          select: {
            id: true,
            username: true,
          },
        },
        bids: {
          orderBy: { amount: 'desc' },
          take: 10,
          include: {
            user: {
              select: {
                username: true,
              },
            },
          },
        },
      },
    });
  }

  async getCurrentHighestBid(auctionId: string) {
    const cachedBid = await this.redis.get(`auction:${auctionId}:highest_bid`);
    if (cachedBid) {
      return { amount: parseFloat(cachedBid) };
    }

    const bid = await this.prisma.bid.findFirst({
      where: { auctionId },
      orderBy: { amount: 'desc' },
    });

    if (bid) {
      await this.redis.set(`auction:${auctionId}:highest_bid`, bid.amount);
      return { amount: Number(bid.amount) };
    }

    return null;
  }

  async getActiveAuctions() {
    return await this.prisma.auction.findMany({
      where: {
        status: 'ACTIVE',
        endTime: {
          gt: new Date(),
        },
      },
      include: {
        car: true,
        bids: {
          orderBy: { amount: 'desc' },
          take: 1,
        },
      },
    });
  }

  async endAuction(auctionId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        winner: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!auction) {
      throw new BadRequestException('Auction not found');
    }

    if (auction.status !== 'ACTIVE') {
      throw new BadRequestException('Auction is already ended');
    }

    await this.prisma.auction.update({
      where: { id: auctionId },
      data: { status: 'ENDED' },
    });

    await this.rabbitMQ.publish('auction.events', {
      type: 'AUCTION_ENDED',
      data: {
        auctionId,
        winnerId: auction.winnerId,
        finalBid: auction.currentHighestBid,
      },
    });

    await this.redis.publish(
      `auction:${auctionId}:events`,
      JSON.stringify({
        type: 'AUCTION_ENDED',
        winnerId: auction.winnerId,
        finalBid: auction.currentHighestBid,
        winner: auction.winner,
      }),
    );

    this.logger.log(
      `Auction ${auctionId} ended with winner: ${auction.winner?.username || 'No winner'}`,
    );

    return auction;
  }

  async getBidHistory(auctionId: string, limit = 50) {
    return await this.prisma.bid.findMany({
      where: { auctionId },
      orderBy: { timestamp: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });
  }
}
