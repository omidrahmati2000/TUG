import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { UsersRepository } from './users.repository';
import { RolesRepository } from '../auth/roles.repository';
import { User } from '../entities/user.entity';
import { User as UserInterface, UserRole, UserStatus } from './users.interface';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly rolesRepository: RolesRepository,
  ) {}

  async createUser(userData: Partial<UserInterface>, createdBy?: string): Promise<Omit<User, 'password'>> {
    // Validate required fields
    if (!userData.email || !userData.password || !userData.role) {
      throw new BadRequestException('Missing required fields: email, password, role');
    }

    // Check if email already exists
    const existingUser = await this.usersRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Get default permissions for role
    const permissions = this.getDefaultPermissions(userData.role);

    // Create user entity
    const newUser: Partial<User> = {
      id: uuidv4(),
      email: userData.email,
      password: hashedPassword,
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      phoneNumber: userData.phone,
      status: userData.status || UserStatus.ACTIVE,
      organizationId: userData.organizationId,
      petrolStationId: userData.stationId,
      // createdBy, // Skip for now - database doesn't have this column
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const savedUser = await this.usersRepository.create(newUser);
    this.logger.log(`New user created: ${savedUser.email} (${userData.role})`);

    // Return user without password
    const { password, ...userWithoutPassword } = savedUser;
    return userWithoutPassword;
  }

  async updateUser(userId: string, updates: Partial<UserInterface>): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Don't allow updating certain fields
    const allowedUpdates = { ...updates };
    delete allowedUpdates.id;
    delete allowedUpdates.password;
    delete allowedUpdates.createdAt;

    // Map interface fields to entity fields
    const entityUpdates: Partial<User> = {
      firstName: allowedUpdates.firstName,
      lastName: allowedUpdates.lastName,
      phoneNumber: allowedUpdates.phone,
      status: allowedUpdates.status,
      organizationId: allowedUpdates.organizationId,
      petrolStationId: allowedUpdates.stationId,
      updatedAt: new Date(),
    };

    // Remove undefined values
    Object.keys(entityUpdates).forEach(key => {
      if (entityUpdates[key] === undefined) {
        delete entityUpdates[key];
      }
    });

    await this.usersRepository.update(userId, entityUpdates);
    const updatedUser = await this.usersRepository.findById(userId);

    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  async getUserById(userId: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      return null;
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async getAllUsers(): Promise<Omit<User, 'password'>[]> {
    const users = await this.usersRepository.findAll();
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  async getUsersByOrganization(organizationId: string): Promise<Omit<User, 'password'>[]> {
    const users = await this.usersRepository.findByOrganizationId(organizationId);
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  async getUsersByStation(stationId: string): Promise<Omit<User, 'password'>[]> {
    const users = await this.usersRepository.findByPetrolStationId(stationId);
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await this.usersRepository.findById(userId);
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
      throw new BadRequestException('Invalid old password');
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await this.usersRepository.update(userId, { 
      password: hashedPassword,
      updatedAt: new Date(),
    });

    this.logger.log(`Password changed for user: ${user.email}`);
  }

  async deleteUser(userId: string): Promise<void> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersRepository.softDelete(userId);
    this.logger.log(`User deleted: ${user.email}`);
  }

  async activateUser(userId: string): Promise<void> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersRepository.update(userId, { 
      status: UserStatus.ACTIVE,
      updatedAt: new Date(),
    });

    this.logger.log(`User activated: ${user.email}`);
  }

  async deactivateUser(userId: string): Promise<void> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersRepository.update(userId, { 
      status: UserStatus.INACTIVE,
      updatedAt: new Date(),
    });

    this.logger.log(`User deactivated: ${user.email}`);
  }

  async getUserStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    byOrganization: Record<string, number>;
  }> {
    const total = await this.usersRepository.count();
    const active = await this.usersRepository.countByStatus(UserStatus.ACTIVE);
    const inactive = await this.usersRepository.countByStatus(UserStatus.INACTIVE);

    // Get organization stats
    const users = await this.usersRepository.findAll();
    const byOrganization: Record<string, number> = {};
    
    users.forEach(user => {
      if (user.organizationId) {
        byOrganization[user.organizationId] = (byOrganization[user.organizationId] || 0) + 1;
      }
    });

    return {
      total,
      active,
      inactive,
      byOrganization,
    };
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.usersRepository.updateLastLogin(userId);
  }

  private getDefaultPermissions(role: UserRole): string[] {
    switch (role) {
      case UserRole.SYSTEM_ADMIN:
        return ['*'];
      case UserRole.ORGANIZATION_ADMIN:
        return [
          'org:read',
          'org:update',
          'card:*',
          'transaction:read',
          'balance:*',
          'user:create',
          'user:read',
          'user:update',
        ];
      case UserRole.ORGANIZATION_USER:
        return [
          'card:read',
          'transaction:read',
          'balance:read',
        ];
      case UserRole.STATION_OPERATOR:
        return [
          'transaction:create',
          'transaction:read',
          'transaction:validate',
        ];
      default:
        return [];
    }
  }
}