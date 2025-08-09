"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var RabbitMQService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RabbitMQService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const amqp = __importStar(require("amqplib"));
let RabbitMQService = RabbitMQService_1 = class RabbitMQService {
    configService;
    logger = new common_1.Logger(RabbitMQService_1.name);
    connection;
    channel;
    constructor(configService) {
        this.configService = configService;
    }
    async onModuleInit() {
        try {
            this.connection = await amqp.connect(this.configService.get('RABBITMQ_URL'));
            this.channel = await this.connection.createChannel();
            await this.channel.assertExchange('bid.events', 'topic', {
                durable: true,
            });
            await this.channel.assertExchange('auction.events', 'topic', {
                durable: true,
            });
            await this.channel.assertExchange('notifications', 'fanout', {
                durable: true,
            });
            await this.channel.assertQueue('bid.processing', { durable: true });
            await this.channel.assertQueue('notifications', { durable: true });
            await this.channel.assertQueue('audit.logs', { durable: true });
            await this.channel.assertQueue('dead.letter', { durable: true });
            await this.channel.bindQueue('bid.processing', 'bid.events', '#');
            await this.channel.bindQueue('notifications', 'notifications', '');
            await this.channel.bindQueue('audit.logs', 'bid.events', '#');
            await this.channel.bindQueue('audit.logs', 'auction.events', '#');
            this.logger.log('Connected to RabbitMQ');
        }
        catch (error) {
            this.logger.error('Failed to connect to RabbitMQ:', error);
        }
    }
    async onModuleDestroy() {
        if (this.channel) {
            await this.channel.close();
        }
        if (this.connection) {
            await this.connection.close();
        }
    }
    async publish(exchange, message) {
        try {
            const messageBuffer = Buffer.from(JSON.stringify(message));
            await this.channel.publish(exchange, '', messageBuffer, {
                persistent: true,
            });
            this.logger.log(`Published message to ${exchange}`);
        }
        catch (error) {
            this.logger.error(`Failed to publish message to ${exchange}:`, error);
        }
    }
    async consume(queue, callback) {
        try {
            await this.channel.consume(queue, async (message) => {
                if (message) {
                    try {
                        const content = JSON.parse(message.content.toString());
                        await callback(content);
                        this.channel.ack(message);
                    }
                    catch (error) {
                        this.logger.error(`Error processing message from ${queue}:`, error);
                        this.channel.nack(message, false, false);
                    }
                }
            });
            this.logger.log(`Started consuming from ${queue}`);
        }
        catch (error) {
            this.logger.error(`Failed to start consuming from ${queue}:`, error);
        }
    }
    async sendToQueue(queue, message) {
        try {
            const messageBuffer = Buffer.from(JSON.stringify(message));
            await this.channel.sendToQueue(queue, messageBuffer, {
                persistent: true,
            });
            this.logger.log(`Sent message to queue ${queue}`);
        }
        catch (error) {
            this.logger.error(`Failed to send message to queue ${queue}:`, error);
            throw error;
        }
    }
};
exports.RabbitMQService = RabbitMQService;
exports.RabbitMQService = RabbitMQService = RabbitMQService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RabbitMQService);
//# sourceMappingURL=rabbitmq.service.js.map