export declare class PlaceBidDto {
    auctionId: string;
    amount: number;
}
export declare class JoinAuctionDto {
    auctionId: string;
}
export declare class BidResponseDto {
    id: string;
    userId: string;
    auctionId: string;
    amount: number;
    timestamp: Date;
    username?: string;
}
export declare class AuctionBidDto {
    auctionId: string;
    currentHighestBid: number;
    winnerId?: string;
    winnerUsername?: string;
}
