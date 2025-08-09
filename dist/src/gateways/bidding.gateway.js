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
exports.BiddingGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const bidding_service_1 = require("../services/bidding.service");
const bid_dto_1 = require("../dto/bid.dto");
const rate_limit_guard_1 = require("../guards/rate-limit.guard");
let BiddingGateway = class BiddingGateway {
    biddingService;
    server;
    constructor(biddingService) {
        this.biddingService = biddingService;
    }
    handleConnection(client) {
        console.log(`Client connected: ${client.id}`);
    }
    handleDisconnect(client) {
        console.log(`Client disconnected: ${client.id}`);
        const rooms = Array.from(client.rooms);
        rooms.forEach((room) => {
            if (room !== client.id) {
                client.leave(room);
            }
        });
    }
    async handleJoinAuction(client, data) {
        try {
            const { auctionId } = data;
            const auction = await this.biddingService.getAuction(auctionId);
            if (!auction) {
                client.emit('error', { message: 'Auction not found' });
                return;
            }
            if (auction.status !== 'ACTIVE') {
                client.emit('error', { message: 'Auction is not active' });
                return;
            }
            await client.join(`auction_${auctionId}`);
            const currentBid = await this.biddingService.getCurrentHighestBid(auctionId);
            void client.emit('auctionJoined', {
                auctionId,
                currentHighestBid: currentBid?.amount || auction.startingBid,
                auction: auction,
            });
            console.log(`Client ${client.id} joined auction ${auctionId}`);
        }
        catch {
            void client.emit('error', { message: 'Failed to join auction' });
        }
    }
    async handlePlaceBid(client, data) {
        try {
            const { auctionId, amount } = data;
            const userId = client.handshake.auth.userId;
            if (!userId) {
                void client.emit('error', { message: 'Authentication required' });
                return;
            }
            const bid = await this.biddingService.placeBid(userId, auctionId, amount);
            if (bid) {
                void this.server.to(`auction_${auctionId}`).emit('bidPlaced', {
                    auctionId,
                    bid: {
                        id: bid.id,
                        amount: bid.amount,
                        timestamp: bid.timestamp,
                        userId: bid.userId,
                    },
                    currentHighestBid: bid.amount,
                });
                console.log(`Bid placed: ${amount} for auction ${auctionId}`);
            }
            else {
                void client.emit('error', { message: 'Failed to place bid' });
            }
        }
        catch (error) {
            void client.emit('error', {
                message: error.message || 'Failed to place bid',
            });
        }
    }
    async handleLeaveAuction(client, data) {
        const { auctionId } = data;
        await client.leave(`auction_${auctionId}`);
        console.log(`Client ${client.id} left auction ${auctionId}`);
    }
};
exports.BiddingGateway = BiddingGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], BiddingGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinAuction'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket,
        bid_dto_1.JoinAuctionDto]),
    __metadata("design:returntype", Promise)
], BiddingGateway.prototype, "handleJoinAuction", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('placeBid'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket,
        bid_dto_1.PlaceBidDto]),
    __metadata("design:returntype", Promise)
], BiddingGateway.prototype, "handlePlaceBid", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leaveAuction'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], BiddingGateway.prototype, "handleLeaveAuction", null);
exports.BiddingGateway = BiddingGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
        },
        namespace: '/bidding',
    }),
    (0, common_1.UseGuards)(rate_limit_guard_1.RateLimitGuard),
    __metadata("design:paramtypes", [bidding_service_1.BiddingService])
], BiddingGateway);
//# sourceMappingURL=bidding.gateway.js.map