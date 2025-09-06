import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization, OrganizationStatus } from '../entities/organization.entity';
import { BalanceHistory } from '../entities/balance-history.entity';

@Injectable()
export class OrganizationSeeder {
  private readonly logger = new Logger(OrganizationSeeder.name);

  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(BalanceHistory)
    private readonly balanceHistoryRepository: Repository<BalanceHistory>,
  ) {}

  async seed() {
    this.logger.log('Starting organization seeding...');

    await this.createParsLogistics();
    await this.createTehranTransport();
    await this.createIsfahanLogistics();

    this.logger.log('Organization seeding completed');
  }

  private async createParsLogistics() {
    const existingOrg = await this.organizationRepository.findOne({
      where: { email: 'admin@parslogistics.ir' },
    });

    if (!existingOrg) {
      const organization = this.organizationRepository.create({
        // Use the same fake UUID as in user seeder for consistency
        id: 'org-fake-uuid-for-pars-logistics',
        name: 'Pars Logistics Company',
        email: 'admin@parslogistics.ir',
        phone: '+98-21-12345678',
        address: 'Tehran, Iran, Industrial District, Block 15',
        balance: 50000.00, // Initial balance of $50,000
        reservedBalance: 0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true,
      });

      const savedOrg = await this.organizationRepository.save(organization);

      // Create initial balance history entry
      const historyEntry = this.balanceHistoryRepository.create(
        BalanceHistory.createCreditEntry(
          savedOrg.id,
          50000.00,
          0,
          50000.00,
          'Initial balance - Account setup',
          'SETUP_INITIAL_BALANCE'
        )
      );
      await this.balanceHistoryRepository.save(historyEntry);

      this.logger.log('Created organization: Pars Logistics Company');
    }
  }

  private async createTehranTransport() {
    const existingOrg = await this.organizationRepository.findOne({
      where: { email: 'contact@tehrantransport.com' },
    });

    if (!existingOrg) {
      const organization = this.organizationRepository.create({
        name: 'Tehran Transport Services',
        email: 'contact@tehrantransport.com',
        phone: '+98-21-87654321',
        address: 'Tehran, Iran, Transport Hub, Azadi District',
        balance: 30000.00, // Initial balance of $30,000
        reservedBalance: 0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true,
      });

      const savedOrg = await this.organizationRepository.save(organization);

      // Create initial balance history entry
      const historyEntry = this.balanceHistoryRepository.create(
        BalanceHistory.createCreditEntry(
          savedOrg.id,
          30000.00,
          0,
          30000.00,
          'Initial balance - Account setup',
          'SETUP_INITIAL_BALANCE'
        )
      );
      await this.balanceHistoryRepository.save(historyEntry);

      this.logger.log('Created organization: Tehran Transport Services');
    }
  }

  private async createIsfahanLogistics() {
    const existingOrg = await this.organizationRepository.findOne({
      where: { email: 'info@isfahanlogistics.ir' },
    });

    if (!existingOrg) {
      const organization = this.organizationRepository.create({
        name: 'Isfahan Logistics Hub',
        email: 'info@isfahanlogistics.ir',
        phone: '+98-31-98765432',
        address: 'Isfahan, Iran, Industrial Zone 2, Building 45',
        balance: 25000.00, // Initial balance of $25,000
        reservedBalance: 5000.00, // Some amount already reserved for testing
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true,
      });

      const savedOrg = await this.organizationRepository.save(organization);

      // Create initial balance history entry
      const creditHistoryEntry = this.balanceHistoryRepository.create(
        BalanceHistory.createCreditEntry(
          savedOrg.id,
          25000.00,
          0,
          25000.00,
          'Initial balance - Account setup',
          'SETUP_INITIAL_BALANCE'
        )
      );
      await this.balanceHistoryRepository.save(creditHistoryEntry);

      // Create a reservation entry for testing purposes
      const reserveHistoryEntry = this.balanceHistoryRepository.create(
        BalanceHistory.createReserveEntry(
          savedOrg.id,
          5000.00,
          25000.00,
          25000.00,
          'TEST_RESERVATION_001',
          'Test reservation for pending transactions'
        )
      );
      await this.balanceHistoryRepository.save(reserveHistoryEntry);

      this.logger.log('Created organization: Isfahan Logistics Hub (with test reservation)');
    }
  }
}