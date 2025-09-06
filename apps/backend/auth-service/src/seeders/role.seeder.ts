import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';

@Injectable()
export class RoleSeeder {
  private readonly logger = new Logger(RoleSeeder.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async seed() {
    this.logger.log('Starting role seeding...');

    // Create System Admin Role
    await this.createSystemAdminRole();
    
    // Create Organization Admin Role
    await this.createOrganizationAdminRole();
    
    // Create Station Operator Role
    await this.createStationOperatorRole();

    this.logger.log('Role seeding completed');
  }

  private async createSystemAdminRole() {
    // Get all admin permissions
    const adminPermissions = await this.permissionRepository.find({
      where: [
        { name: Like('admin.%') }
      ]
    });

    const existingRole = await this.roleRepository.findOne({
      where: { name: 'SYSTEM_ADMIN' },
      relations: ['permissions']
    });

    if (existingRole) {
      // Update existing role permissions
      existingRole.permissions = adminPermissions;
      existingRole.description = 'System administrator with full access to admin panel';
      await this.roleRepository.save(existingRole);
      this.logger.log('Updated SYSTEM_ADMIN role with admin permissions');
    } else {
      // Create new role
      const role = this.roleRepository.create({
        name: 'SYSTEM_ADMIN',
        description: 'System administrator with full access to admin panel',
        permissions: adminPermissions,
      });
      await this.roleRepository.save(role);
      this.logger.log('Created SYSTEM_ADMIN role with admin permissions');
    }
  }

  private async createOrganizationAdminRole() {
    // Get organization permissions
    const orgPermissions = await this.permissionRepository.find({
      where: [
        { name: Like('org.%') }
      ]
    });

    const existingRole = await this.roleRepository.findOne({
      where: { name: 'ORGANIZATION_ADMIN' },
      relations: ['permissions']
    });

    if (existingRole) {
      // Update existing role permissions
      existingRole.permissions = orgPermissions;
      existingRole.description = 'Organization administrator with access to organization features';
      await this.roleRepository.save(existingRole);
      this.logger.log('Updated ORGANIZATION_ADMIN role with org permissions');
    } else {
      // Create new role
      const role = this.roleRepository.create({
        name: 'ORGANIZATION_ADMIN',
        description: 'Organization administrator with access to organization features',
        permissions: orgPermissions,
      });
      await this.roleRepository.save(role);
      this.logger.log('Created ORGANIZATION_ADMIN role with org permissions');
    }
  }

  private async createStationOperatorRole() {
    // Get station permissions
    const stationPermissions = await this.permissionRepository.find({
      where: [
        { name: Like('station.%') }
      ]
    });

    const existingRole = await this.roleRepository.findOne({
      where: { name: 'STATION_OPERATOR' },
      relations: ['permissions']
    });

    if (existingRole) {
      // Update existing role permissions
      existingRole.permissions = stationPermissions;
      existingRole.description = 'Petrol station operator for transaction creation';
      await this.roleRepository.save(existingRole);
      this.logger.log('Updated STATION_OPERATOR role with station permissions');
    } else {
      // Create new role
      const role = this.roleRepository.create({
        name: 'STATION_OPERATOR',
        description: 'Petrol station operator for transaction creation',
        permissions: stationPermissions,
      });
      await this.roleRepository.save(role);
      this.logger.log('Created STATION_OPERATOR role with station permissions');
    }
  }
}