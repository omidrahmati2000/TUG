import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Transaction } from '../modules/transaction/entities/transaction.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'myfuel_user',
  password: process.env.DB_PASSWORD || 'myfuel_password123',
  database: process.env.DB_DATABASE || 'myfuel_db',
  schema: process.env.DB_SCHEMA || 'transaction_service',
  entities: [Transaction],
  migrations: ['src/migrations/*.ts'],
  migrationsTableName: 'migrations',
  logging: process.env.NODE_ENV === 'development',
  synchronize: false,
});