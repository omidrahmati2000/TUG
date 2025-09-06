import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { UsersRepository } from '../users/users.repository';
import { RolesRepository } from './roles.repository';
import { PermissionsRepository } from './permissions.repository';
import { User, UserRole, UserStatus, LoginRequest, LoginResponse, JwtPayload, ApiKey } from '../users/users.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private apiKeys = new Map<string, ApiKey>();
  private refreshTokens = new Map<string, string>(); // token -> userId

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly rolesRepository: RolesRepository,
    private readonly permissionsRepository: PermissionsRepository,
  ) {
    this.initializeApiKeys();
  }

  private initializeApiKeys() {
    // Station 1 API Key
    const apiKey1: ApiKey = {
      id: 'apikey_001',
      keyHash: bcrypt.hashSync('api_key_station_001', 10),
      name: 'جایگاه سوخت پارس',
      description: 'API key for Pars fuel station',
      type: 'STATION',
      stationId: 'STN001',
      permissions: [
        'transaction:create',
        'transaction:validate',
        'card:validate',
      ],
      status: 'ACTIVE',
      usageCount: 0,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      createdBy: 'user_001',
    };

    // Station 2 API Key
    const apiKey2: ApiKey = {
      id: 'apikey_002',
      keyHash: bcrypt.hashSync('api_key_station_002', 10),
      name: 'جایگاه سوخت آزادی',
      description: 'API key for Azadi fuel station',
      type: 'STATION',
      stationId: 'STN002',
      permissions: [
        'transaction:create',
        'transaction:validate',
        'card:validate',
      ],
      status: 'ACTIVE',
      usageCount: 0,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      createdBy: 'user_001',
    };

    // Service API Key (for internal service communication)
    const serviceApiKey: ApiKey = {
      id: 'apikey_service',
      keyHash: bcrypt.hashSync('internal_service_key_123', 10),
      name: 'Internal Service Key',
      description: 'For inter-service communication',
      type: 'SERVICE',
      permissions: ['*'],
      status: 'ACTIVE',
      usageCount: 0,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      createdBy: 'user_001',
    };

    // Store API keys by plain key for lookup
    this.apiKeys.set('api_key_station_001', apiKey1);
    this.apiKeys.set('api_key_station_002', apiKey2);
    this.apiKeys.set('internal_service_key_123', serviceApiKey);

    this.logger.log('API keys initialized');
  }

  async login(loginRequest: LoginRequest): Promise<LoginResponse> {
    const { email, password } = loginRequest;
    
    this.logger.debug(`Login attempt for email: ${email}`);
    
    try {
      // Find user in database
      const userEntity = await this.usersRepository.findByEmail(email);
      
      if (!userEntity) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Check user status
      if (userEntity.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedException(`Account is ${userEntity.status.toLowerCase()}`);
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, userEntity.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Update last login
      await this.usersRepository.updateLastLogin(userEntity.id);

      // Get user role and permissions from database
      const userRole = await this.getUserRole(userEntity);
      const permissions = await this.getUserPermissions(userEntity.id);

      // Generate tokens
      const payload: JwtPayload = {
        sub: userEntity.id,
        email: userEntity.email,
        role: userRole,
        organizationId: userEntity.organizationId,
        stationId: userEntity.petrolStationId,
        permissions: permissions,
        iat: Math.floor(Date.now() / 1000),
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.generateRefreshToken();
      
      // Store refresh token
      this.refreshTokens.set(refreshToken, userEntity.id);

      this.logger.log(`User logged in: ${userEntity.email} (${userRole})`);

      // Return user data without password
      const user: User = {
        id: userEntity.id,
        email: userEntity.email,
        password: '', // Don't return actual password
        firstName: userEntity.firstName,
        lastName: userEntity.lastName,
        phone: userEntity.phoneNumber,
        role: userRole,
        status: userEntity.status as UserStatus,
        organizationId: userEntity.organizationId,
        stationId: userEntity.petrolStationId,
        permissions: permissions,
        createdAt: userEntity.createdAt,
        updatedAt: userEntity.updatedAt,
        lastLoginAt: userEntity.lastLoginAt,
      };

      return {
        user,
        accessToken,
        refreshToken,
        expiresIn: 86400, // 24 hours in seconds
      };
    } catch (error) {
      this.logger.error(`Login error for ${email}:`, error.message);
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const userEntity = await this.usersRepository.findByEmail(email);
    
    if (userEntity && await bcrypt.compare(password, userEntity.password)) {
      // Convert entity to interface (simplified)
      const user: User = {
        id: userEntity.id,
        email: userEntity.email,
        password: '', // Don't expose password
        firstName: userEntity.firstName,
        lastName: userEntity.lastName,
        phone: userEntity.phoneNumber,
        role: await this.getUserRole(userEntity),
        status: userEntity.status as UserStatus,
        organizationId: userEntity.organizationId,
        stationId: userEntity.petrolStationId,
        permissions: await this.getUserPermissions(userEntity.id),
        createdAt: userEntity.createdAt,
        updatedAt: userEntity.updatedAt,
        lastLoginAt: userEntity.lastLoginAt,
      };
      return user;
    }
    
    return null;
  }

  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const userId = this.refreshTokens.get(refreshToken);
    
    if (!userId) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const userEntity = await this.usersRepository.findById(userId);
    if (!userEntity || userEntity.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Delete old refresh token
    this.refreshTokens.delete(refreshToken);

    // Get user role and permissions from database
    const userRole = await this.getUserRole(userEntity);
    const permissions = await this.getUserPermissions(userEntity.id);

    // Generate new tokens
    const payload: JwtPayload = {
      sub: userEntity.id,
      email: userEntity.email,
      role: userRole,
      organizationId: userEntity.organizationId,
      stationId: userEntity.petrolStationId,
      permissions: permissions,
      iat: Math.floor(Date.now() / 1000),
    };

    const newAccessToken = this.jwtService.sign(payload);
    const newRefreshToken = this.generateRefreshToken();
    
    // Store new refresh token
    this.refreshTokens.set(newRefreshToken, userEntity.id);

    const user: User = {
      id: userEntity.id,
      email: userEntity.email,
      password: '',
      firstName: userEntity.firstName,
      lastName: userEntity.lastName,
      phone: userEntity.phoneNumber,
      role: userRole,
      status: userEntity.status as UserStatus,
      organizationId: userEntity.organizationId,
      stationId: userEntity.petrolStationId,
      permissions: permissions,
      createdAt: userEntity.createdAt,
      updatedAt: userEntity.updatedAt,
      lastLoginAt: userEntity.lastLoginAt,
    };

    return {
      user,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      expiresIn: 86400,
    };
  }

  async logout(userId: string): Promise<void> {
    // Remove all refresh tokens for this user
    for (const [token, id] of this.refreshTokens.entries()) {
      if (id === userId) {
        this.refreshTokens.delete(token);
      }
    }
    this.logger.log(`User logged out: ${userId}`);
  }

  async validateApiKey(apiKey: string): Promise<ApiKey | null> {
    const storedApiKey = this.apiKeys.get(apiKey);
    
    if (!storedApiKey) {
      return null;
    }

    if (storedApiKey.status !== 'ACTIVE') {
      return null;
    }

    // Check expiration
    if (storedApiKey.expiresAt && new Date() > storedApiKey.expiresAt) {
      return null;
    }

    // Check usage limit
    if (storedApiKey.maxUsage && storedApiKey.usageCount >= storedApiKey.maxUsage) {
      return null;
    }

    // Update usage
    storedApiKey.lastUsedAt = new Date();
    storedApiKey.usageCount++;

    return storedApiKey;
  }

  async createApiKey(data: Partial<ApiKey>, createdBy: string): Promise<{ apiKey: ApiKey; plainKey: string }> {
    // Generate random API key
    const plainKey = `sk_${uuidv4().replace(/-/g, '')}`;
    const keyHash = await bcrypt.hash(plainKey, 10);

    const newApiKey: ApiKey = {
      id: `apikey_${uuidv4()}`,
      keyHash,
      name: data.name || 'Unnamed Key',
      description: data.description,
      type: data.type || 'EXTERNAL',
      stationId: data.stationId,
      organizationId: data.organizationId,
      permissions: data.permissions || [],
      status: 'ACTIVE',
      expiresAt: data.expiresAt,
      usageCount: 0,
      maxUsage: data.maxUsage,
      ipWhitelist: data.ipWhitelist,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy,
    };

    this.apiKeys.set(plainKey, newApiKey);
    this.logger.log(`New API key created: ${newApiKey.name}`);

    return {
      apiKey: newApiKey,
      plainKey, // Return plain key only once during creation
    };
  }

  async revokeApiKey(apiKeyId: string): Promise<void> {
    for (const [key, apiKey] of this.apiKeys.entries()) {
      if (apiKey.id === apiKeyId) {
        apiKey.status = 'REVOKED';
        apiKey.updatedAt = new Date();
        this.logger.log(`API key revoked: ${apiKey.name}`);
        break;
      }
    }
  }

  // Validate JWT token
  async validateToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private generateRefreshToken(): string {
    return uuidv4();
  }

  private async getUserRole(userEntity: any): Promise<UserRole> {
    try {
      // Check if user has any roles assigned
      const userRoles = await this.rolesRepository.findAll({
        where: { users: { id: userEntity.id } }
      });
      
      if (!userRoles.length) {
        this.logger.warn(`User ${userEntity.email} has no roles assigned, defaulting to ORGANIZATION_USER`);
        return UserRole.ORGANIZATION_USER;
      }

      // Get the highest priority role (check by name for system roles)
      const systemRole = userRoles.find(role => 
        role.name.includes('SYSTEM_ADMIN') || role.name.includes('super_admin')
      );
      if (systemRole) {
        return this.mapRoleNameToUserRole(systemRole.name);
      }

      // Otherwise use the first role
      return this.mapRoleNameToUserRole(userRoles[0].name);
    } catch (error) {
      this.logger.error(`Error getting user role for ${userEntity.id}:`, error.message);
      return UserRole.ORGANIZATION_USER; // Safe default
    }
  }

  private async getUserPermissions(userId: string): Promise<string[]> {
    try {
      const permissions = await this.permissionsRepository.findByUserId(userId);
      return permissions.map(permission => `${permission.resource}:${permission.action}`);
    } catch (error) {
      this.logger.error(`Error getting user permissions for ${userId}:`, error.message);
      return []; // Return empty array on error
    }
  }

  private mapRoleNameToUserRole(roleName: string): UserRole {
    switch (roleName.toLowerCase()) {
      case 'super_admin':
      case 'system_admin':
        return UserRole.SYSTEM_ADMIN;
      case 'organization_admin':
      case 'org_admin':
        return UserRole.ORGANIZATION_ADMIN;
      case 'organization_user':
      case 'org_user':
        return UserRole.ORGANIZATION_USER;
      case 'station_operator':
        return UserRole.STATION_OPERATOR;
      default:
        this.logger.warn(`Unknown role name: ${roleName}, defaulting to ORGANIZATION_USER`);
        return UserRole.ORGANIZATION_USER;
    }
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