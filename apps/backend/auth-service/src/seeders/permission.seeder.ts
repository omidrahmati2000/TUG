import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from '../entities/permission.entity';

@Injectable()
export class PermissionSeeder {
  private readonly logger = new Logger(PermissionSeeder.name);

  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async seed() {
    this.logger.log('Starting permission seeding...');

    const permissions = [
      // Admin Panel Permissions
      { name: 'admin.organizations.create', description: 'Create organizations', resource: 'organizations', action: 'create' },
      { name: 'admin.organizations.read', description: 'Read organizations', resource: 'organizations', action: 'read' },
      { name: 'admin.organizations.update', description: 'Update organizations', resource: 'organizations', action: 'update' },
      { name: 'admin.organizations.delete', description: 'Delete organizations', resource: 'organizations', action: 'delete' },
      { name: 'admin.organizations.balance.manage', description: 'Manage organization balance', resource: 'organizations', action: 'balance.manage' },
      
      { name: 'admin.stations.create', description: 'Create petrol stations', resource: 'stations', action: 'create' },
      { name: 'admin.stations.read', description: 'Read petrol stations', resource: 'stations', action: 'read' },
      { name: 'admin.stations.update', description: 'Update petrol stations', resource: 'stations', action: 'update' },
      { name: 'admin.stations.delete', description: 'Delete petrol stations', resource: 'stations', action: 'delete' },
      
      { name: 'admin.users.create', description: 'Create users', resource: 'users', action: 'create' },
      { name: 'admin.users.read', description: 'Read users', resource: 'users', action: 'read' },
      { name: 'admin.users.update', description: 'Update users', resource: 'users', action: 'update' },
      { name: 'admin.users.delete', description: 'Delete users', resource: 'users', action: 'delete' },
      
      { name: 'admin.roles.create', description: 'Create roles', resource: 'roles', action: 'create' },
      { name: 'admin.roles.read', description: 'Read roles', resource: 'roles', action: 'read' },
      { name: 'admin.roles.update', description: 'Update roles', resource: 'roles', action: 'update' },
      { name: 'admin.roles.delete', description: 'Delete roles', resource: 'roles', action: 'delete' },
      { name: 'admin.roles.assign', description: 'Assign roles to users', resource: 'roles', action: 'assign' },
      
      // Organization Permissions
      { name: 'org.cards.create', description: 'Create cards with limits', resource: 'cards', action: 'create' },
      { name: 'org.cards.read', description: 'Read cards', resource: 'cards', action: 'read' },
      { name: 'org.cards.update', description: 'Update cards', resource: 'cards', action: 'update' },
      { name: 'org.cards.delete', description: 'Delete cards', resource: 'cards', action: 'delete' },
      { name: 'org.cards.limits.manage', description: 'Manage card limits', resource: 'cards', action: 'limits.manage' },
      
      { name: 'org.transactions.read', description: 'Read transactions', resource: 'transactions', action: 'read' },
      { name: 'org.transactions.filter', description: 'Filter and search transactions', resource: 'transactions', action: 'filter' },
      
      // Station Permissions
      { name: 'station.transactions.create', description: 'Create fuel transactions', resource: 'transactions', action: 'create' },
    ];

    for (const permissionData of permissions) {
      await this.permissionRepository.upsert(permissionData, ['name']);
      this.logger.log(`Upserted permission: ${permissionData.name}`);
    }

    this.logger.log('Permission seeding completed');
  }
}