import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { BiddingService } from '../services/bidding.service';
import { PlaceBidDto, JoinAuctionDto } from '../dto/bid.dto';
import { RateLimitGuard } from '../guards/rate-limit.guard';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/bidding',
})
@UseGuards(RateLimitGuard)
export class BiddingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(private readonly biddingService: BiddingService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Leave all auction rooms
    const rooms = Array.from(client.rooms);
    rooms.forEach((room) => {
      if (room !== client.id) {
        client.leave(room);
      }
    });
  }

  @SubscribeMessage('joinAuction')
  async handleJoinAuction(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinAuctionDto,
  ) {
    try {
      const { auctionId } = data as any;

      // Validate auction exists and is active
      const auction = await this.biddingService.getAuction(auctionId);
      if (!auction) {
        client.emit('error', { message: 'Auction not found' });
        return;
      }

      if (auction.status !== 'ACTIVE') {
        client.emit('error', { message: 'Auction is not active' });
        return;
      }

      // Join the auction room
      await client.join(`auction_${auctionId}`);

      // Send current auction state
      const currentBid =
        await this.biddingService.getCurrentHighestBid(auctionId);
      void client.emit('auctionJoined', {
        auctionId,
        currentHighestBid: currentBid?.amount || auction.startingBid,
        auction: auction,
      });

      console.log(`Client ${client.id} joined auction ${auctionId}`);
    } catch {
      void client.emit('error', { message: 'Failed to join auction' });
    }
  }

  @SubscribeMessage('placeBid')
  async handlePlaceBid(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: PlaceBidDto,
  ) {
    try {
      const { auctionId, amount } = data;
      const userId = (client.handshake.auth as any).userId; // Assuming user ID is passed in auth

      if (!userId) {
        void client.emit('error', { message: 'Authentication required' });
        return;
      }

      // Place the bid
      const bid = await this.biddingService.placeBid(userId, auctionId, amount);

      if (bid) {
        // Broadcast to all clients in the auction room
        void this.server.to(`auction_${auctionId}`).emit('bidPlaced', {
          auctionId,
          bid: {
            id: bid.id,
            amount: bid.amount,
            timestamp: bid.timestamp,
            userId: bid.userId,
          },
          currentHighestBid: bid.amount,
        });

        console.log(`Bid placed: ${amount} for auction ${auctionId}`);
      } else {
        void client.emit('error', { message: 'Failed to place bid' });
      }
    } catch (error) {
      void client.emit('error', {
        message: error.message || 'Failed to place bid',
      });
    }
  }

  @SubscribeMessage('leaveAuction')
  async handleLeaveAuction(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { auctionId: string },
  ) {
    const { auctionId } = data;
    await client.leave(`auction_${auctionId}`);
    console.log(`Client ${client.id} left auction ${auctionId}`);
  }
}
