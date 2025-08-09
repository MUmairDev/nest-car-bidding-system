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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const app_service_1 = require("./app.service");
const bidding_service_1 = require("./services/bidding.service");
const bid_dto_1 = require("./dto/bid.dto");
const rate_limit_guard_1 = require("./guards/rate-limit.guard");
let AppController = class AppController {
    appService;
    biddingService;
    constructor(appService, biddingService) {
        this.appService = appService;
        this.biddingService = biddingService;
    }
    getHello() {
        return this.appService.getHello();
    }
    async getActiveAuctions() {
        return await this.biddingService.getActiveAuctions();
    }
    async getAuction(id) {
        return await this.biddingService.getAuction(id);
    }
    async getBidHistory(id) {
        return await this.biddingService.getBidHistory(id);
    }
    async placeBid(placeBidDto) {
        const userId = 'cme1r3vy000000mug7abl2zmx';
        return await this.biddingService.placeBid(userId, placeBidDto.auctionId, placeBidDto.amount);
    }
    async endAuction(id) {
        return await this.biddingService.endAuction(id);
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", String)
], AppController.prototype, "getHello", null);
__decorate([
    (0, common_1.Get)('auctions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AppController.prototype, "getActiveAuctions", null);
__decorate([
    (0, common_1.Get)('auctions/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "getAuction", null);
__decorate([
    (0, common_1.Get)('auctions/:id/bids'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "getBidHistory", null);
__decorate([
    (0, common_1.Post)('bids'),
    (0, common_1.UseGuards)(rate_limit_guard_1.RateLimitGuard),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bid_dto_1.PlaceBidDto]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "placeBid", null);
__decorate([
    (0, common_1.Post)('auctions/:id/end'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "endAuction", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [app_service_1.AppService,
        bidding_service_1.BiddingService])
], AppController);
//# sourceMappingURL=app.controller.js.map