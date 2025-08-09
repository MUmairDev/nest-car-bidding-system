"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitGuard = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("../services/redis.service");
let RateLimitGuard = class RateLimitGuard {
    redisService;
    constructor(redisService) {
        this.redisService = redisService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const clientIp = request.ip || request.connection?.remoteAddress;
        if (request.url?.includes('/socket.io/')) {
            const connectionKey = `ws:connection:${clientIp}`;
            const connectionCount = await this.redisService.incr(connectionKey);
            if (connectionCount === 1) {
                await this.redisService.expire(connectionKey, 60);
            }
            if (connectionCount > 10) {
                return false;
            }
        }
        if (request.url?.includes('/bidding') &&
            request.method === 'POST') {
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
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], RateLimitGuard);
//# sourceMappingURL=rate-limit.guard.js.map