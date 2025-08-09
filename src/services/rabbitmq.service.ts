import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: amqp.Connection;
  private channel: amqp.Channel;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    try {
      this.connection = await amqp.connect(
        this.configService.get('RABBITMQ_URL') as string,
      );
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
    } catch (error) {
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

  async publish(exchange: string, message: any): Promise<void> {
    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      await this.channel.publish(exchange, '', messageBuffer, {
        persistent: true,
      });
      this.logger.log(`Published message to ${exchange}`);
    } catch (error) {
      this.logger.error(`Failed to publish message to ${exchange}:`, error);
    }
  }

  async consume(
    queue: string,
    callback: (message: any) => Promise<void>,
  ): Promise<void> {
    try {
      await this.channel.consume(queue, async (message) => {
        if (message) {
          try {
            const content = JSON.parse(message.content.toString());
            await callback(content);
            this.channel.ack(message);
          } catch (error) {
            this.logger.error(`Error processing message from ${queue}:`, error);
            this.channel.nack(message, false, false);
          }
        }
      });
      this.logger.log(`Started consuming from ${queue}`);
    } catch (error) {
      this.logger.error(`Failed to start consuming from ${queue}:`, error);
    }
  }

  async sendToQueue(queue: string, message: any): Promise<void> {
    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      await this.channel.sendToQueue(queue, messageBuffer, {
        persistent: true,
      });
      this.logger.log(`Sent message to queue ${queue}`);
    } catch (error) {
      this.logger.error(`Failed to send message to queue ${queue}:`, error);
      throw error;
    }
  }
}
