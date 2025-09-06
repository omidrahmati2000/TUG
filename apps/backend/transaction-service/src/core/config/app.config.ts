import { registerAs } from '@nestjs/config';

export interface AppConfig {
  port: number;
  environment: string;
  serviceName: string;
  serviceVersion: string;
  apiPrefix: string;
  corsOrigin: string[];
  jwtSecret: string;
  apiKeySaltRounds: number;
}

export default registerAs('app', (): AppConfig => ({
  port: parseInt(process.env.PORT || '3001', 10),
  environment: process.env.NODE_ENV || 'development',
  serviceName: process.env.SERVICE_NAME || 'transaction-service',
  serviceVersion: process.env.SERVICE_VERSION || '1.0.0',
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  corsOrigin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  jwtSecret: process.env.JWT_SECRET || 'default-jwt-secret',
  apiKeySaltRounds: parseInt(process.env.API_KEY_SALT_ROUNDS || '12', 10),
}));