import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client!: Redis;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const redisUrl =
      this.configService.get<string>('REDIS_URL') ||
      this.configService.get<string>('auth.redisUrl') ||
      'redis://localhost:6379';

    this.logger.log(`Connecting to Redis at ${redisUrl}...`);

    this.client = new Redis(redisUrl, {
      maxRetriesPerRequest: null, // Critical for robust retry strategy
      retryStrategy: (times) => {
        const delay = Math.min(times * 100, 10000); // Max 10s delay
        if (times % 5 === 0) {
          this.logger.warn(
            `Redis reconnection attempt #${times} in ${delay}ms...`,
          );
        }
        return delay;
      },
    });

    this.client.on('connect', () => this.logger.log('Connected to Redis'));
    this.client.on('ready', () => this.logger.log('Redis is ready'));
    this.client.on('error', (err) => {
      // Avoid spamming logs if it's just a connection error during retry
      if ((err as any).code === 'ECONNREFUSED') {
        this.logger.debug?.('Redis connection refused. Retrying...');
      } else {
        this.logger.error('Redis connection error', err);
      }
    });

    this.client.on('reconnecting', () =>
      this.logger.debug?.('Redis reconnecting...'),
    );
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
      this.logger.log('Redis connection closed');
    }
  }

  getClient(): Redis {
    return this.client;
  }

  async isReady(): Promise<boolean> {
    try {
      const status = this.client?.status;
      return status === 'ready';
    } catch {
      return false;
    }
  }
}
