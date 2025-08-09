import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { BiddingService } from '../services/bidding.service';
import { PlaceBidDto, JoinAuctionDto } from '../dto/bid.dto';
export declare class BiddingGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly biddingService;
    server: Server;
    constructor(biddingService: BiddingService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinAuction(client: Socket, data: JoinAuctionDto): Promise<void>;
    handlePlaceBid(client: Socket, data: PlaceBidDto): Promise<void>;
    handleLeaveAuction(client: Socket, data: {
        auctionId: string;
    }): Promise<void>;
}
