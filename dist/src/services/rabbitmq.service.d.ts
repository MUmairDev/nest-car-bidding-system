import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class RabbitMQService implements OnModuleInit, OnModuleDestroy {
    private configService;
    private readonly logger;
    private connection;
    private channel;
    constructor(configService: ConfigService);
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    publish(exchange: string, message: any): Promise<void>;
    consume(queue: string, callback: (message: any) => Promise<void>): Promise<void>;
    sendToQueue(queue: string, message: any): Promise<void>;
}
