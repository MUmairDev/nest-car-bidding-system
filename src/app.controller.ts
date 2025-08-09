import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { BiddingService } from './services/bidding.service';
import { PlaceBidDto } from './dto/bid.dto';
import { RateLimitGuard } from './guards/rate-limit.guard';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly biddingService: BiddingService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('auctions')
  async getActiveAuctions() {
    return await this.biddingService.getActiveAuctions();
  }

  @Get('auctions/:id')
  async getAuction(@Param('id') id: string) {
    return await this.biddingService.getAuction(id);
  }

  @Get('auctions/:id/bids')
  async getBidHistory(@Param('id') id: string) {
    return await this.biddingService.getBidHistory(id);
  }

  @Post('bids')
  @UseGuards(RateLimitGuard)
  async placeBid(@Body() placeBidDto: PlaceBidDto) {
    const userId = 'cme1r3vy000000mug7abl2zmx';
    return await this.biddingService.placeBid(
      userId,
      placeBidDto.auctionId,
      placeBidDto.amount,
    );
  }

  @Post('auctions/:id/end')
  async endAuction(@Param('id') id: string) {
    return await this.biddingService.endAuction(id);
  }
}
