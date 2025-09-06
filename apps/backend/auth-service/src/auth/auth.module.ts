import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../database/database.module';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthHttpController } from './auth-http.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RolesGuard } from './guards/roles.guard';
import { ApiKeyGuard } from './guards/api-key.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { RolesRepository } from './roles.repository';
import { PermissionsRepository } from './permissions.repository';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';

@Module({
  imports: [
    DatabaseModule,
    UsersModule,
    TypeOrmModule.forFeature([User, Role, Permission]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  providers: [
    AuthService,
    RolesRepository,
    PermissionsRepository,
    JwtStrategy,
    RolesGuard,
    ApiKeyGuard,
    PermissionsGuard,
  ],
  controllers: [AuthHttpController],
  exports: [AuthService, JwtModule, RolesRepository, PermissionsRepository],
})
export class AuthModule {}