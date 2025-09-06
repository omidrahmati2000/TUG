import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  url: string;
  ssl: boolean;
  logging: boolean;
  synchronize: boolean;
  connectionOptions: {
    min: number;
    max: number;
    idleTimeout: number;
    acquireTimeout: number;
  };
}

export const databaseConfig = registerAs('database', (): DatabaseConfig => ({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'transaction_user',
  password: process.env.DATABASE_PASSWORD || 'transaction_pass123',
  database: process.env.DATABASE_NAME || 'transaction_service',
  url: process.env.DATABASE_URL || '',
  ssl: process.env.DATABASE_SSL === 'true',
  logging: process.env.DATABASE_LOGGING === 'true',
  synchronize: process.env.DATABASE_SYNCHRONIZE === 'true',
  connectionOptions: {
    min: parseInt(process.env.DATABASE_CONNECTION_MIN || '2', 10),
    max: parseInt(process.env.DATABASE_CONNECTION_MAX || '10', 10),
    idleTimeout: parseInt(process.env.DATABASE_CONNECTION_IDLE_TIMEOUT || '30000', 10),
    acquireTimeout: parseInt(process.env.DATABASE_CONNECTION_ACQUIRE_TIMEOUT || '60000', 10),
  },
}));

export const getTypeOrmConfig = (): TypeOrmModuleOptions => {
  const config = databaseConfig();
  
  return {
    type: 'postgres',
    host: config.host,
    port: config.port,
    username: config.username,
    password: config.password,
    database: config.database,
    url: config.url || undefined,
    ssl: config.ssl ? { rejectUnauthorized: false } : false,
    logging: config.logging,
    synchronize: config.synchronize,
    entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
    migrationsRun: process.env.NODE_ENV === 'production',
    extra: {
      connectionLimit: config.connectionOptions.max,
      acquireTimeout: config.connectionOptions.acquireTimeout,
      timeout: config.connectionOptions.idleTimeout,
    },
    // Connection pooling
    poolSize: config.connectionOptions.max,
  };
};

// Configuration for TypeORM CLI
export const dataSourceOptions: DataSourceOptions = {
  ...getTypeOrmConfig(),
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/core/database/migrations/*.ts'],
} as DataSourceOptions;

// DataSource for migrations
export default new DataSource(dataSourceOptions);