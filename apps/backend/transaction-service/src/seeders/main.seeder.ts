import { Injectable, Logger } from '@nestjs/common';
import { TransactionSeeder } from './transaction.seeder';

@Injectable()
export class MainSeeder {
  private readonly logger = new Logger(MainSeeder.name);

  constructor(
    private readonly transactionSeeder: TransactionSeeder,
  ) {}

  async run() {
    this.logger.log('Starting database seeding for transaction-service...');

    try {
      await this.transactionSeeder.seed();
      
      this.logger.log('Database seeding completed successfully for transaction-service');
    } catch (error) {
      this.logger.error('Database seeding failed:', error.message);
      throw error;
    }
  }
}