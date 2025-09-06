import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { PetrolStation } from '../entities/petrol-station.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'myfuel_user',
  password: process.env.DB_PASSWORD || 'myfuel_password123',
  database: process.env.DB_DATABASE || 'myfuel_db',
  schema: process.env.DB_SCHEMA || 'auth_service',
  entities: [User, Role, Permission, PetrolStation],
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'migrations',
  logging: process.env.NODE_ENV === 'development',
  synchronize: false,
});