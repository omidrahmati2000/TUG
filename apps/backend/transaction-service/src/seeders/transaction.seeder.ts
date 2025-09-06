import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../modules/transaction/entities/transaction.entity';
import { TransactionStatus } from '../modules/transaction/enums/transaction-status.enum';

@Injectable()
export class TransactionSeeder {
  private readonly logger = new Logger(TransactionSeeder.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async seed() {
    this.logger.log('Starting transaction seeding...');

    await this.createSampleTransactions();

    this.logger.log('Transaction seeding completed');
  }

  private async createSampleTransactions() {
    // Sample card and organization IDs (should match with actual seeded data)
    const sampleCardId = 'card-sample-001';
    const parsOrgId = 'org-fake-uuid-for-pars-logistics';
    const stationIds = ['station-001', 'station-002', 'station-003'];

    const sampleTransactions = [
      // Approved transactions
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[0],
        transactionRef: 'TXN-STATION001-0001-20240301-120000-A1B2',
        amount: 45.50,
        currency: 'USD',
        fuelType: 'Gasoline 95',
        fuelQuantity: 35.2,
        fuelUnitPrice: 1.29,
        status: TransactionStatus.APPROVED,
        transactionDate: new Date('2024-03-01T12:00:00Z'),
        processedAt: new Date('2024-03-01T12:00:05Z'),
        balanceBefore: 5000.00,
        balanceAfter: 4954.50,
        idempotencyKey: 'webhook_station_001_ref_001',
      },
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[1],
        transactionRef: 'TXN-STATION002-0001-20240302-080000-C3D4',
        amount: 62.75,
        currency: 'USD',
        fuelType: 'Diesel',
        fuelQuantity: 48.5,
        fuelUnitPrice: 1.32,
        status: TransactionStatus.APPROVED,
        transactionDate: new Date('2024-03-02T08:00:00Z'),
        processedAt: new Date('2024-03-02T08:00:03Z'),
        balanceBefore: 4954.50,
        balanceAfter: 4891.75,
        idempotencyKey: 'webhook_station_002_ref_001',
      },
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[2],
        transactionRef: 'TXN-STATION003-0001-20240303-160000-E5F6',
        amount: 38.20,
        currency: 'USD',
        fuelType: 'Gasoline 91',
        fuelQuantity: 31.0,
        fuelUnitPrice: 1.23,
        status: TransactionStatus.APPROVED,
        transactionDate: new Date('2024-03-03T16:00:00Z'),
        processedAt: new Date('2024-03-03T16:00:02Z'),
        balanceBefore: 4891.75,
        balanceAfter: 4853.55,
        idempotencyKey: 'webhook_station_003_ref_001',
      },
      // Rejected transactions
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[0],
        transactionRef: 'TXN-STATION001-0001-20240304-140000-G7H8',
        amount: 150.00,
        currency: 'USD',
        fuelType: 'Gasoline 95',
        fuelQuantity: 116.3,
        fuelUnitPrice: 1.29,
        status: TransactionStatus.REJECTED,
        rejectionReason: 'Daily limit exceeded',
        transactionDate: new Date('2024-03-04T14:00:00Z'),
        processedAt: new Date('2024-03-04T14:00:02Z'),
        idempotencyKey: 'webhook_station_001_ref_002',
      },
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[1],
        transactionRef: 'TXN-STATION002-0001-20240305-100000-I9J0',
        amount: 75.25,
        currency: 'USD',
        fuelType: 'Diesel',
        fuelQuantity: 58.0,
        fuelUnitPrice: 1.30,
        status: TransactionStatus.REJECTED,
        rejectionReason: 'Insufficient organization balance',
        transactionDate: new Date('2024-03-05T10:00:00Z'),
        processedAt: new Date('2024-03-05T10:00:03Z'),
        idempotencyKey: 'webhook_station_002_ref_002',
      },
      // Pending transactions
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[0],
        transactionRef: 'TXN-STATION001-0001-20240306-090000-K1L2',
        amount: 42.00,
        currency: 'USD',
        fuelType: 'Gasoline 95',
        fuelQuantity: 32.6,
        fuelUnitPrice: 1.29,
        status: TransactionStatus.PENDING,
        transactionDate: new Date('2024-03-06T09:00:00Z'),
        idempotencyKey: 'webhook_station_001_ref_003',
      },
      // Cancelled transaction
      {
        cardId: sampleCardId,
        organizationId: parsOrgId,
        stationId: stationIds[2],
        transactionRef: 'TXN-STATION003-0001-20240307-180000-M3N4',
        amount: 55.80,
        currency: 'USD',
        fuelType: 'Gasoline 91',
        fuelQuantity: 45.4,
        fuelUnitPrice: 1.23,
        status: TransactionStatus.CANCELLED,
        rejectionReason: 'Transaction cancelled by user',
        transactionDate: new Date('2024-03-07T18:00:00Z'),
        processedAt: new Date('2024-03-07T18:05:00Z'),
        idempotencyKey: 'webhook_station_003_ref_002',
      },
    ];

    for (const transactionData of sampleTransactions) {
      const existingTransaction = await this.transactionRepository.findOne({
        where: { transactionRef: transactionData.transactionRef },
      });

      if (!existingTransaction) {
        const transaction = this.transactionRepository.create(transactionData);

        // Set snapshots for approved transactions
        if (transaction.status === TransactionStatus.APPROVED) {
          transaction.setCardSnapshot({
            cardNumber: '1234567890123456',
            cardHolderName: 'Pars Logistics Driver',
            dailyLimit: 200.00,
            monthlyLimit: 5000.00,
            dailyUsage: transactionData.amount,
            monthlyUsage: 500.00,
            status: 'ACTIVE',
          });

          transaction.setOrganizationSnapshot({
            name: 'Pars Logistics Company',
            email: 'admin@parslogistics.ir',
            currency: 'USD',
          });

          transaction.setStationSnapshot({
            stationCode: transactionData.stationId.replace('station-', 'STATION_'),
            name: `TUG Fuel Station ${transactionData.stationId}`,
            address: 'Tehran, Iran, Sample Address',
            coordinates: { latitude: 35.6892, longitude: 51.3890 },
          });

          // Set saga tracking for approved transactions
          transaction.setSagaTracking(
            `saga-${transaction.transactionRef}`,
            'COMPLETED'
          );
        }

        // Set webhook payload
        transaction.webhookPayload = {
          stationApiKey: `api_key_${transactionData.stationId}`,
          timestamp: transactionData.transactionDate.toISOString(),
          originalAmount: transactionData.amount,
          fuelDetails: {
            type: transactionData.fuelType,
            quantity: transactionData.fuelQuantity,
            unitPrice: transactionData.fuelUnitPrice,
          },
        };

        await this.transactionRepository.save(transaction);
        this.logger.log(`Created sample transaction: ${transactionData.transactionRef}`);
      }
    }

    this.logger.log(`Sample transactions created successfully`);
  }
}