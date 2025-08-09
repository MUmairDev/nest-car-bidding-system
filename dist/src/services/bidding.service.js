"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BiddingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BiddingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const redis_service_1 = require("./redis.service");
const rabbitmq_service_1 = require("./rabbitmq.service");
let BiddingService = BiddingService_1 = class BiddingService {
    prisma;
    redis;
    rabbitMQ;
    logger = new common_1.Logger(BiddingService_1.name);
    constructor(prisma, redis, rabbitMQ) {
        this.prisma = prisma;
        this.redis = redis;
        this.rabbitMQ = rabbitMQ;
    }
    async placeBid(userId, auctionId, amount) {
        const maxRetries = 3;
        let lastError;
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
                        throw new common_1.BadRequestException('Auction not found');
                    }
                    if (auction.status !== 'ACTIVE') {
                        throw new common_1.BadRequestException('Auction is not active');
                    }
                    const currentHighestBid = auction.bids[0]?.amount || auction.startingBid;
                    if (amount <= Number(currentHighestBid)) {
                        throw new common_1.BadRequestException(`Bid must be higher than current highest bid: ${String(currentHighestBid)}`);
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
                    }
                    catch (error) {
                        if (error.code === 'P2002') {
                            throw new common_1.BadRequestException('Duplicate bid detected');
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
                        throw new common_1.BadRequestException('Auction was modified by another user. Please try again.');
                    }
                    await this.redis.set(`auction:${auctionId}:highest_bid`, amount);
                    await this.redis.set(`auction:${auctionId}:winner`, userId);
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
                    await this.redis.publish(`auction:${auctionId}:bids`, JSON.stringify({
                        type: 'BID_PLACED',
                        bid: {
                            id: bid.id,
                            amount: bid.amount,
                            timestamp: bid.timestamp,
                            userId: bid.userId,
                            username: bid.user.username,
                        },
                    }));
                    this.logger.log(`Bid placed: ${amount} for auction ${auctionId} by user ${userId}`);
                    return {
                        id: bid.id,
                        userId: bid.userId,
                        auctionId: bid.auctionId,
                        amount: Number(bid.amount),
                        timestamp: bid.timestamp,
                        username: bid.user.username,
                    };
                });
            }
            catch (error) {
                lastError = error;
                if (error.message?.includes('Auction was modified by another user') ||
                    error.message?.includes('Duplicate bid detected')) {
                    if (attempt < maxRetries) {
                        this.logger.warn(`Bid attempt ${attempt} failed, retrying...`);
                        continue;
                    }
                }
                throw error;
            }
        }
        throw lastError || new common_1.BadRequestException('Failed to place bid after multiple attempts');
    }
    async getAuction(auctionId) {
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
    async getCurrentHighestBid(auctionId) {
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
    async endAuction(auctionId) {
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
            throw new common_1.BadRequestException('Auction not found');
        }
        if (auction.status !== 'ACTIVE') {
            throw new common_1.BadRequestException('Auction is already ended');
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
        await this.redis.publish(`auction:${auctionId}:events`, JSON.stringify({
            type: 'AUCTION_ENDED',
            winnerId: auction.winnerId,
            finalBid: auction.currentHighestBid,
            winner: auction.winner,
        }));
        this.logger.log(`Auction ${auctionId} ended with winner: ${auction.winner?.username || 'No winner'}`);
        return auction;
    }
    async getBidHistory(auctionId, limit = 50) {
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
};
exports.BiddingService = BiddingService;
exports.BiddingService = BiddingService = BiddingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService,
        rabbitmq_service_1.RabbitMQService])
], BiddingService);
//# sourceMappingURL=bidding.service.js.map