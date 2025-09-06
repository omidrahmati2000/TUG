import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserStatus } from '../users/users.interface';
import { Role } from '../entities/role.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserSeeder {
  private readonly logger = new Logger(UserSeeder.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async seed() {
    this.logger.log('Starting user seeding...');

    await this.createSystemAdmin();
    await this.createOrganizationAdmin();
    await this.createStationOperator();

    this.logger.log('User seeding completed');
  }

  private async createSystemAdmin() {
    const existingUser = await this.userRepository.findOne({
      where: { email: 'admin@tug-fuel.com' },
    });

    if (!existingUser) {
      const systemAdminRole = await this.roleRepository.findOne({
        where: { name: 'SYSTEM_ADMIN' },
      });

      const hashedPassword = await bcrypt.hash('Admin@123', 10);

      const user = this.userRepository.create({
        email: 'admin@tug-fuel.com',
        password: hashedPassword,
        firstName: 'System',
        lastName: 'Administrator',
        organizationId: null, // System admin doesn't belong to any organization
        status: UserStatus.ACTIVE,
        roles: systemAdminRole ? [systemAdminRole] : [],
      });

      await this.userRepository.save(user);
      this.logger.log('Created system admin user: admin@tug-fuel.com');
    }
  }

  private async createOrganizationAdmin() {
    const existingUser = await this.userRepository.findOne({
      where: { email: 'admin@parslogistics.ir' },
    });

    if (!existingUser) {
      const orgAdminRole = await this.roleRepository.findOne({
        where: { name: 'ORGANIZATION_ADMIN' },
      });

      const hashedPassword = await bcrypt.hash('Pars@2024', 10);

      const user = this.userRepository.create({
        email: 'admin@parslogistics.ir',
        password: hashedPassword,
        firstName: 'Pars',
        lastName: 'Administrator',
        // TODO: This should be set to actual organization ID once organization service is connected via gRPC
        organizationId: 'org-fake-uuid-for-pars-logistics', // Temporary fake UUID
        status: UserStatus.ACTIVE,
        roles: orgAdminRole ? [orgAdminRole] : [],
      });

      await this.userRepository.save(user);
      this.logger.log('Created organization admin user: admin@parslogistics.ir');
    }
  }

  private async createStationOperator() {
    const existingUser = await this.userRepository.findOne({
      where: { email: 'station001@fuel.com' },
    });

    if (!existingUser) {
      const stationRole = await this.roleRepository.findOne({
        where: { name: 'STATION_OPERATOR' },
      });

      const hashedPassword = await bcrypt.hash('Station@123', 10);

      const user = this.userRepository.create({
        email: 'station001@fuel.com',
        password: hashedPassword,
        firstName: 'Station',
        lastName: 'Operator',
        organizationId: null, // Station operators don't belong to organizations
        status: UserStatus.ACTIVE,
        roles: stationRole ? [stationRole] : [],
      });

      await this.userRepository.save(user);
      this.logger.log('Created station operator user: station001@fuel.com');
    }
  }
}