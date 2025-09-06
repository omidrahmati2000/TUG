import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export interface IdempotencyResult<T = any> {
  isRepeat: boolean;
  cachedResponse?: T;
}

@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger(IdempotencyService.name);
  private readonly redis: Redis;
  private readonly ttl: number = 3600; // 1 hour

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL', 'redis://redis:6379');
    this.redis = new Redis(redisUrl);
    
    this.redis.on('connect', () => {
      this.logger.log('Connected to Redis for idempotency');
    });

    this.redis.on('error', (error) => {
      this.logger.error('Redis connection error:', error);
    });
  }

  async checkAndStore<T>(key: string, response?: T): Promise<IdempotencyResult<T>> {
    try {
      const cacheKey = `idempotency:${key}`;
      
      // Check if key exists
      const existing = await this.redis.get(cacheKey);
      
      if (existing) {
        this.logger.log(`Idempotency hit for key: ${key}`);
        return {
          isRepeat: true,
          cachedResponse: JSON.parse(existing)
        };
      }

      // If response provided, store it
      if (response !== undefined) {
        await this.redis.setex(cacheKey, this.ttl, JSON.stringify(response));
        this.logger.log(`Idempotency key stored: ${key}`);
      }

      return {
        isRepeat: false
      };

    } catch (error) {
      this.logger.error(`Idempotency check failed for key: ${key}`, error);
      // In case of Redis failure, don't block the request
      return {
        isRepeat: false
      };
    }
  }

  async remove(key: string): Promise<void> {
    try {
      const cacheKey = `idempotency:${key}`;
      await this.redis.del(cacheKey);
      this.logger.log(`Idempotency key removed: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to remove idempotency key: ${key}`, error);
    }
  }

  generateKey(transactionRef: string, stationCode: string, amount: number): string {
    return `${stationCode}:${transactionRef}:${amount}`;
  }

  onModuleDestroy() {
    this.redis.disconnect();
  }
}