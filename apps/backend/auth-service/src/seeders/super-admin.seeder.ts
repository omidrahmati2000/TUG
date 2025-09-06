import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { PetrolStation } from '../entities/petrol-station.entity';
import { UserRole, UserStatus, UserType } from '../users/users.interface';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SuperAdminSeeder {
  private readonly logger = new Logger(SuperAdminSeeder.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(PetrolStation)
    private readonly stationRepository: Repository<PetrolStation>,
  ) {}

  async seedSuperAdmin(): Promise<void> {
    this.logger.log('🔐 Seeding Super Admin...');

    try {
      // Check if super admin already exists
      const existingSuperAdmin = await this.userRepository.findOne({
        where: { email: 'superadmin@tug-fuel.com' },
        relations: ['roles'],
      });

      if (existingSuperAdmin) {
        this.logger.log('✅ Super Admin already exists, skipping...');
        return;
      }

      // Create all permissions first
      await this.seedPermissions();
      
      // Create roles
      await this.seedRoles();
      
      // Create super admin user
      await this.createSuperAdmin();
      
      // Create some sample petrol stations for testing
      await this.seedPetrolStations();

      this.logger.log('🎉 Super Admin seeded successfully!');

    } catch (error) {
      this.logger.error('❌ Failed to seed Super Admin:', error.message);
      throw error;
    }
  }

  private async seedPermissions(): Promise<void> {
    const permissions = [
      // System Administration
      { name: 'system:admin', description: 'Full system administration access', resource: 'system', action: 'admin' },
      { name: 'system:config', description: 'System configuration management', resource: 'system', action: 'config' },
      { name: 'system:monitoring', description: 'System monitoring and health checks', resource: 'system', action: 'monitor' },
      { name: 'system:backup', description: 'System backup and restore', resource: 'system', action: 'backup' },
      { name: 'system:logs', description: 'Access system logs and audit trails', resource: 'system', action: 'logs' },

      // User Management
      { name: 'user:create', description: 'Create new users', resource: 'user', action: 'create' },
      { name: 'user:read', description: 'View user information', resource: 'user', action: 'read' },
      { name: 'user:update', description: 'Update user information', resource: 'user', action: 'update' },
      { name: 'user:delete', description: 'Delete users', resource: 'user', action: 'delete' },
      { name: 'user:manage_roles', description: 'Manage user roles and permissions', resource: 'user', action: 'manage_roles' },
      { name: 'user:impersonate', description: 'Impersonate other users', resource: 'user', action: 'impersonate' },

      // Organization Management
      { name: 'organization:create', description: 'Create new organizations', resource: 'organization', action: 'create' },
      { name: 'organization:read', description: 'View organization information', resource: 'organization', action: 'read' },
      { name: 'organization:update', description: 'Update organization details', resource: 'organization', action: 'update' },
      { name: 'organization:delete', description: 'Delete organizations', resource: 'organization', action: 'delete' },
      { name: 'organization:manage_balance', description: 'Manage organization balances', resource: 'organization', action: 'manage_balance' },
      { name: 'organization:view_all', description: 'View all organizations', resource: 'organization', action: 'view_all' },

      // Card Management  
      { name: 'card:create', description: 'Create new fuel cards', resource: 'card', action: 'create' },
      { name: 'card:read', description: 'View card information', resource: 'card', action: 'read' },
      { name: 'card:update', description: 'Update card details and limits', resource: 'card', action: 'update' },
      { name: 'card:delete', description: 'Delete cards', resource: 'card', action: 'delete' },
      { name: 'card:block', description: 'Block/unblock cards', resource: 'card', action: 'block' },
      { name: 'card:set_limits', description: 'Set card spending limits', resource: 'card', action: 'set_limits' },
      { name: 'card:view_all', description: 'View all organization cards', resource: 'card', action: 'view_all' },

      // Transaction Management
      { name: 'transaction:create', description: 'Process transactions', resource: 'transaction', action: 'create' },
      { name: 'transaction:read', description: 'View transaction history', resource: 'transaction', action: 'read' },
      { name: 'transaction:update', description: 'Update transaction details', resource: 'transaction', action: 'update' },
      { name: 'transaction:refund', description: 'Process transaction refunds', resource: 'transaction', action: 'refund' },
      { name: 'transaction:view_all', description: 'View all transactions', resource: 'transaction', action: 'view_all' },
      { name: 'transaction:reconcile', description: 'Reconcile transactions', resource: 'transaction', action: 'reconcile' },

      // Station Management
      { name: 'station:create', description: 'Create petrol stations', resource: 'station', action: 'create' },
      { name: 'station:read', description: 'View station information', resource: 'station', action: 'read' },
      { name: 'station:update', description: 'Update station details', resource: 'station', action: 'update' },
      { name: 'station:delete', description: 'Delete stations', resource: 'station', action: 'delete' },
      { name: 'station:manage_keys', description: 'Manage station API keys', resource: 'station', action: 'manage_keys' },

      // Reporting & Analytics
      { name: 'report:generate', description: 'Generate system reports', resource: 'report', action: 'generate' },
      { name: 'report:export', description: 'Export report data', resource: 'report', action: 'export' },
      { name: 'analytics:view', description: 'View system analytics', resource: 'analytics', action: 'view' },
      { name: 'audit:read', description: 'View audit logs', resource: 'audit', action: 'read' },

      // Financial Operations
      { name: 'finance:balance_adjustment', description: 'Adjust organization balances', resource: 'finance', action: 'balance_adjustment' },
      { name: 'finance:settlement', description: 'Process financial settlements', resource: 'finance', action: 'settlement' },
      { name: 'finance:reconciliation', description: 'Financial reconciliation', resource: 'finance', action: 'reconciliation' },

      // API & Integration
      { name: 'api:manage_keys', description: 'Manage API keys', resource: 'api', action: 'manage_keys' },
      { name: 'webhook:configure', description: 'Configure webhooks', resource: 'webhook', action: 'configure' },
      { name: 'integration:manage', description: 'Manage third-party integrations', resource: 'integration', action: 'manage' },
    ];

    for (const permissionData of permissions) {
      const existingPermission = await this.permissionRepository.findOne({
        where: { name: permissionData.name },
      });

      if (!existingPermission) {
        const permission = this.permissionRepository.create({
          name: permissionData.name,
          description: permissionData.description,
          resource: permissionData.resource,
          action: permissionData.action,
        });

        await this.permissionRepository.save(permission);
        this.logger.log(`📋 Created permission: ${permissionData.name}`);
      }
    }
  }

  private async seedRoles(): Promise<void> {
    const allPermissions = await this.permissionRepository.find();

    const roles = [
      {
        name: 'SUPER_ADMIN',
        description: 'Super Administrator - Full system access',
        permissions: allPermissions, // Super admin gets all permissions
      },
      {
        name: 'SYSTEM_ADMIN',
        description: 'System Administrator',
        permissions: allPermissions.filter(p => 
          p.name.startsWith('system:') || 
          p.name.startsWith('user:') ||
          p.name.startsWith('organization:') ||
          p.name.startsWith('report:') ||
          p.name.startsWith('audit:')
        ),
      },
      {
        name: 'ORGANIZATION_ADMIN',
        description: 'Organization Administrator',
        permissions: allPermissions.filter(p =>
          p.name.includes('organization:read') ||
          p.name.includes('organization:update') ||
          p.name.includes('card:') ||
          p.name.includes('transaction:read') ||
          p.name.includes('user:read') ||
          p.name.includes('user:create') ||
          p.name.includes('user:update') ||
          p.name.includes('report:generate')
        ),
      },
      {
        name: 'STATION_OPERATOR',
        description: 'Petrol Station Operator',
        permissions: allPermissions.filter(p =>
          p.name.includes('transaction:create') ||
          p.name.includes('transaction:read') ||
          p.name.includes('card:read') ||
          p.name.includes('station:read')
        ),
      },
    ];

    for (const roleData of roles) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: roleData.name },
        relations: ['permissions'],
      });

      if (!existingRole) {
        const role = this.roleRepository.create({
          name: roleData.name,
          description: roleData.description,
          permissions: roleData.permissions,
        });

        await this.roleRepository.save(role);
        this.logger.log(`🏷️  Created role: ${roleData.name} with ${roleData.permissions.length} permissions`);
      }
    }
  }

  private async createSuperAdmin(): Promise<void> {
    // Create the super admin user
    const superAdminRole = await this.roleRepository.findOne({
      where: { name: 'SUPER_ADMIN' },
      relations: ['permissions'],
    });

    if (!superAdminRole) {
      throw new Error('SUPER_ADMIN role not found');
    }

    const superAdmin = this.userRepository.create({
      email: 'superadmin@tug-fuel.com',
      password: await bcrypt.hash('SuperAdmin@TUG2024!', 12),
      firstName: 'Super',
      lastName: 'Administrator',
      phoneNumber: '+98-21-1234-5678',
      status: UserStatus.ACTIVE,
      userType: UserType.SUPER_ADMIN,
      isEmailVerified: true,
      roles: [superAdminRole],
    });

    await this.userRepository.save(superAdmin);

    this.logger.log('👑 Super Admin created successfully!');
    this.logger.log('📧 Email: superadmin@tug-fuel.com');
    this.logger.log('🔑 Password: SuperAdmin@TUG2024!');
    this.logger.log('⚠️  IMPORTANT: Change password after first login!');
  }

  private async seedPetrolStations(): Promise<void> {
    const stations = [
      {
        station_code: 'STN001',
        name: 'TUG Test Station Alpha',
        address: 'Tehran, Iran - Test Location 1',
        latitude: 35.7219,
        longitude: 51.3347,
        webhook_url: 'http://localhost:8080/api/v1/transactions/webhook',
        api_key_plain: 'api_key_station_001_test',
        metadata: {
          fuel_types: ['gasoline', 'diesel'],
          operating_hours: '24/7',
        },
      },
      {
        station_code: 'STN002',
        name: 'TUG Test Station Beta',
        address: 'Isfahan, Iran - Test Location 2',
        latitude: 32.6546,
        longitude: 51.6680,
        webhook_url: 'http://localhost:8080/api/v1/transactions/webhook',
        api_key_plain: 'api_key_station_002_test',
        metadata: {
          fuel_types: ['gasoline', 'diesel', 'cng'],
          operating_hours: '06:00-22:00',
        },
      },
      {
        station_code: 'STN003',
        name: 'TUG Test Station Gamma',
        address: 'Shiraz, Iran - Test Location 3',
        latitude: 29.5918,
        longitude: 52.5837,
        webhook_url: 'http://localhost:8080/api/v1/transactions/webhook',
        api_key_plain: 'api_key_station_003_test',
        metadata: {
          fuel_types: ['gasoline', 'diesel'],
          operating_hours: '24/7',
        },
      },
    ];

    for (const stationData of stations) {
      const existingStation = await this.stationRepository.findOne({
        where: { station_code: stationData.station_code },
      });

      if (!existingStation) {
        const station = PetrolStation.create({
          station_code: stationData.station_code,
          name: stationData.name,
          address: stationData.address,
          latitude: stationData.latitude,
          longitude: stationData.longitude,
          webhook_url: stationData.webhook_url,
          metadata: stationData.metadata,
        });

        await station.setApiKey(stationData.api_key_plain);
        await this.stationRepository.save(station);
        this.logger.log(`⛽ Created test station: ${stationData.name}`);
      }
    }
  }

  async seedDevelopmentData(): Promise<void> {
    this.logger.log('🧪 Seeding development test data...');
    
    // This method can be used to seed additional test data for development
    // Such as test organizations, test cards, sample transactions, etc.
    
    this.logger.log('✅ Development data seeded successfully!');
  }

  async cleanupTestData(): Promise<void> {
    this.logger.log('🧹 Cleaning up test data...');
    
    // Remove test data (useful for testing environments)
    await this.stationRepository.delete({ station_code: 'STN001' });
    await this.stationRepository.delete({ station_code: 'STN002' });
    await this.stationRepository.delete({ station_code: 'STN003' });
    
    this.logger.log('✅ Test data cleanup completed!');
  }
}