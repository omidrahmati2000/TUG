import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { PetrolStation } from '../entities/petrol-station.entity';
import { UserSeeder } from './user.seeder';
import { RoleSeeder } from './role.seeder';
import { PermissionSeeder } from './permission.seeder';
import { PetrolStationSeeder } from './petrol-station.seeder';
import { SuperAdminSeeder } from './super-admin.seeder';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Permission, PetrolStation]),
  ],
  providers: [UserSeeder, RoleSeeder, PermissionSeeder, PetrolStationSeeder, SuperAdminSeeder],
  exports: [UserSeeder, RoleSeeder, PermissionSeeder, PetrolStationSeeder, SuperAdminSeeder],
})
export class SeederModule {}