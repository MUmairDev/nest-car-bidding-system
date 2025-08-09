import { AppService } from './app.service';
import { BiddingService } from './services/bidding.service';
import { PlaceBidDto } from './dto/bid.dto';
export declare class AppController {
    private readonly appService;
    private readonly biddingService;
    constructor(appService: AppService, biddingService: BiddingService);
    getHello(): string;
    getActiveAuctions(): Promise<({
        car: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            make: string;
            model: string;
            year: number;
            description: string | null;
            imageUrl: string | null;
        };
        bids: {
            id: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            userId: string;
            auctionId: string;
            timestamp: Date;
        }[];
    } & {
        id: string;
        carId: string;
        startTime: Date;
        endTime: Date;
        startingBid: import("@prisma/client/runtime/library").Decimal;
        currentHighestBid: import("@prisma/client/runtime/library").Decimal | null;
        winnerId: string | null;
        status: import("@prisma/client").$Enums.AuctionStatus;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getAuction(id: string): Promise<({
        car: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            make: string;
            model: string;
            year: number;
            description: string | null;
            imageUrl: string | null;
        };
        winner: {
            id: string;
            username: string;
        } | null;
        bids: ({
            user: {
                username: string;
            };
        } & {
            id: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            userId: string;
            auctionId: string;
            timestamp: Date;
        })[];
    } & {
        id: string;
        carId: string;
        startTime: Date;
        endTime: Date;
        startingBid: import("@prisma/client/runtime/library").Decimal;
        currentHighestBid: import("@prisma/client/runtime/library").Decimal | null;
        winnerId: string | null;
        status: import("@prisma/client").$Enums.AuctionStatus;
        createdAt: Date;
        updatedAt: Date;
    }) | null>;
    getBidHistory(id: string): Promise<({
        user: {
            username: string;
        };
    } & {
        id: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        userId: string;
        auctionId: string;
        timestamp: Date;
    })[]>;
    placeBid(placeBidDto: PlaceBidDto): Promise<import("./dto/bid.dto").BidResponseDto>;
    endAuction(id: string): Promise<{
        winner: {
            id: string;
            username: string;
        } | null;
    } & {
        id: string;
        carId: string;
        startTime: Date;
        endTime: Date;
        startingBid: import("@prisma/client/runtime/library").Decimal;
        currentHighestBid: import("@prisma/client/runtime/library").Decimal | null;
        winnerId: string | null;
        status: import("@prisma/client").$Enums.AuctionStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
