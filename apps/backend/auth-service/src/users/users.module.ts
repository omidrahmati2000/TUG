import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { RolesRepository } from '../auth/roles.repository';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role]),
  ],
  controllers: [/* UsersController */],
  providers: [
    UsersService,
    UsersRepository,
    RolesRepository,
  ],
  exports: [
    UsersService,
    UsersRepository,
  ],
})
export class UsersModule {}