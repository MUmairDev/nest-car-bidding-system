import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class PlaceBidDto {
  @IsString()
  @IsNotEmpty()
  auctionId: string;

  @IsNumber()
  @Min(0)
  amount: number;
}

export class JoinAuctionDto {
  @IsString()
  @IsNotEmpty()
  auctionId: string;
}

export class BidResponseDto {
  id: string;
  userId: string;
  auctionId: string;
  amount: number;
  timestamp: Date;
  username?: string;
}

export class AuctionBidDto {
  auctionId: string;
  currentHighestBid: number;
  winnerId?: string;
  winnerUsername?: string;
}
