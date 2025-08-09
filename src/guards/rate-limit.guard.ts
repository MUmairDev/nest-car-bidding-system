import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { RedisService } from '../services/redis.service';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly redisService: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const clientIp =
      (request.ip as string) || (request.connection?.remoteAddress as string);

    if ((request.url as string)?.includes('/socket.io/')) {
      const connectionKey = `ws:connection:${clientIp}`;
      const connectionCount = await this.redisService.incr(connectionKey);

      if (connectionCount === 1) {
        await this.redisService.expire(connectionKey, 60);
      }

      if (connectionCount > 10) {
        return false;
      }
    }

    if (
      (request.url as string)?.includes('/bidding') &&
      (request.method as string) === 'POST'
    ) {
      const bidKey = `bid:${clientIp}`;
      const bidCount = await this.redisService.incr(bidKey);

      if (bidCount === 1) {
        await this.redisService.expire(bidKey, 60);
      }

      if (bidCount > 30) {
        return false;
      }
    }

    return true;
  }
}
