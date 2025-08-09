import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BiddingGateway } from './gateways/bidding.gateway';
import { BiddingService } from './services/bidding.service';
import { PrismaService } from './services/prisma.service';
import { RedisService } from './services/redis.service';
import { RabbitMQService } from './services/rabbitmq.service';
import { RateLimitGuard } from './guards/rate-limit.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    BiddingGateway,
    BiddingService,
    PrismaService,
    RedisService,
    RabbitMQService,
    RateLimitGuard,
  ],
})
export class AppModule {}
