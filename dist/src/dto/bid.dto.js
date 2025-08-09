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
exports.AuctionBidDto = exports.BidResponseDto = exports.JoinAuctionDto = exports.PlaceBidDto = void 0;
const class_validator_1 = require("class-validator");
class PlaceBidDto {
    auctionId;
    amount;
}
exports.PlaceBidDto = PlaceBidDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PlaceBidDto.prototype, "auctionId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PlaceBidDto.prototype, "amount", void 0);
class JoinAuctionDto {
    auctionId;
}
exports.JoinAuctionDto = JoinAuctionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], JoinAuctionDto.prototype, "auctionId", void 0);
class BidResponseDto {
    id;
    userId;
    auctionId;
    amount;
    timestamp;
    username;
}
exports.BidResponseDto = BidResponseDto;
class AuctionBidDto {
    auctionId;
    currentHighestBid;
    winnerId;
    winnerUsername;
}
exports.AuctionBidDto = AuctionBidDto;
//# sourceMappingURL=bid.dto.js.map