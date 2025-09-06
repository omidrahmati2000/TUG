import { registerAs } from '@nestjs/config';

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  url: string;
  ttl: number;
  maxItems: number;
  keyPrefix: string;
}

export default registerAs('redis', (): RedisConfig => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  url: process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`,
  ttl: parseInt(process.env.CACHE_TTL || '3600', 10),
  maxItems: parseInt(process.env.CACHE_MAX_ITEMS || '1000', 10),
  keyPrefix: `${process.env.SERVICE_NAME || 'transaction-service'}:`,
}));