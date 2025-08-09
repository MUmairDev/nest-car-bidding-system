import { CanActivate, ExecutionContext } from '@nestjs/common';
import { RedisService } from '../services/redis.service';
export declare class RateLimitGuard implements CanActivate {
    private readonly redisService;
    constructor(redisService: RedisService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
