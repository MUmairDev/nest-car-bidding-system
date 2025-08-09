import { PrismaService } from './prisma.service';
import { RedisService } from './redis.service';
import { RabbitMQService } from './rabbitmq.service';
import { BidResponseDto } from '../dto/bid.dto';
export declare class BiddingService {
    private readonly prisma;
    private readonly redis;
    private readonly rabbitMQ;
    private readonly logger;
    constructor(prisma: PrismaService, redis: RedisService, rabbitMQ: RabbitMQService);
    placeBid(userId: string, auctionId: string, amount: number): Promise<BidResponseDto>;
    getAuction(auctionId: string): Promise<({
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
    getCurrentHighestBid(auctionId: string): Promise<{
        amount: number;
    } | null>;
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
    endAuction(auctionId: string): Promise<{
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
    getBidHistory(auctionId: string, limit?: number): Promise<({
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
}
