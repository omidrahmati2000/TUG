import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { PetrolStation } from '../entities/petrol-station.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      username: process.env.DB_USERNAME || 'myfuel_user',
      password: process.env.DB_PASSWORD || 'myfuel_password123',
      database: process.env.DB_DATABASE || 'myfuel_db',
      schema: process.env.DB_SCHEMA || 'auth_service',
      entities: [User, Role, Permission, PetrolStation],
      synchronize: false, // Using migrations instead
      migrations: ['dist/migrations/*.js'],
      migrationsRun: false, // We'll run migrations manually
      logging: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forFeature([User, Role, Permission, PetrolStation]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}