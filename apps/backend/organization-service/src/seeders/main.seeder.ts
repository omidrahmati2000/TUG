import { Injectable, Logger } from '@nestjs/common';
import { OrganizationSeeder } from './organization.seeder';

@Injectable()
export class MainSeeder {
  private readonly logger = new Logger(MainSeeder.name);

  constructor(
    private readonly organizationSeeder: OrganizationSeeder,
  ) {}

  async run() {
    this.logger.log('Starting database seeding for organization-service...');

    try {
      await this.organizationSeeder.seed();
      
      this.logger.log('Database seeding completed successfully for organization-service');
    } catch (error) {
      this.logger.error('Database seeding failed:', error.message);
      throw error;
    }
  }
}