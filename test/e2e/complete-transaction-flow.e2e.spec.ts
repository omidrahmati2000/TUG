import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';

// Import modules
import { AppModule as ApiGatewayModule } from '../../apps/api-gateway/src/app.module';
import { TransactionsService } from '../../apps/backend/transaction-service/src/transactions/transactions.service';
import { CardsService } from '../../apps/backend/card-service/src/cards/cards.service';
import { OrganizationsService } from '../../apps/backend/organization-service/src/organizations/organizations.service';

// Import entities
import { Transaction } from '../../apps/backend/transaction-service/src/modules/transaction/entities/transaction.entity';
import { Card } from '../../apps/backend/card-service/src/modules/card/entities/card.entity';
import { Organization } from '../../apps/backend/organization-service/src/entities/organization.entity';
import { BalanceHistory } from '../../apps/backend/organization-service/src/entities/balance-history.entity';

// Import enums and types
import { TransactionStatus } from '../../apps/backend/transaction-service/src/modules/transaction/enums/transaction-status.enum';
import { CardStatus } from '../../apps/backend/card-service/src/modules/card/enums/card-status.enum';
import { TransactionWebhookDto } from '../../apps/api-gateway/src/modules/transactions/dto/webhook.dto';

describe('Complete Transaction Flow E2E Tests', () => {
  let app: INestApplication;
  let transactionRepository: Repository<Transaction>;
  let cardRepository: Repository<Card>;
  let organizationRepository: Repository<Organization>;
  let balanceHistoryRepository: Repository<BalanceHistory>;

  // Test data
  let testOrganization: Organization;
  let testCard: Card;
  let apiKey: string;
  let stationCode: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // Use test database configuration
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Transaction, Card, Organization, BalanceHistory],
          synchronize: true,
          logging: false,
        }),
        ApiGatewayModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Get repositories for direct database access
    transactionRepository = moduleFixture.get<Repository<Transaction>>(getRepositoryToken(Transaction));
    cardRepository = moduleFixture.get<Repository<Card>>(getRepositoryToken(Card));
    organizationRepository = moduleFixture.get<Repository<Organization>>(getRepositoryToken(Organization));
    balanceHistoryRepository = moduleFixture.get<Repository<BalanceHistory>>(getRepositoryToken(BalanceHistory));

    await app.init();

    // Setup test credentials
    apiKey = 'test-api-key-12345';
    stationCode = 'STATION_001';
  });

  beforeEach(async () => {
    // Clean up and set up fresh test data
    await cleanupDatabase();
    await setupTestData();
  });

  afterAll(async () => {
    await cleanupDatabase();
    await app.close();
  });

  async function cleanupDatabase() {
    await transactionRepository.clear();
    await balanceHistoryRepository.clear();
    await cardRepository.clear();
    await organizationRepository.clear();
  }

  async function setupTestData() {
    // Create test organization
    testOrganization = organizationRepository.create({
      name: 'Pars Logistics E2E Test',
      email: 'e2e@parslogistics.com',
      phone: '+1-555-9999',
      address: '999 E2E Test Street',
      balance: 5000.00,
      reservedBalance: 0,
      currency: 'USD',
      status: 'ACTIVE',
      isActive: true,
    });
    await organizationRepository.save(testOrganization);

    // Create test card
    testCard = cardRepository.create({
      organizationId: testOrganization.id,
      cardNumber: '4532123456789999',
      cardHolderName: 'E2E Test Driver',
      cardType: 'FUEL',
      dailyLimit: 1000.00,
      weeklyLimit: 5000.00,
      monthlyLimit: 20000.00,
      dailyUsage: 0,
      weeklyUsage: 0,
      monthlyUsage: 0,
      status: CardStatus.ACTIVE,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      dailyResetDate: new Date(),
      weeklyResetDate: new Date(),
      monthlyResetDate: new Date(),
    });
    await cardRepository.save(testCard);

    // Create initial balance history
    const initialHistory = balanceHistoryRepository.create({
      organizationId: testOrganization.id,
      operationType: 'CREDIT',
      amount: 5000.00,
      balanceBefore: 0,
      balanceAfter: 5000.00,
      description: 'Initial E2E test balance',
      createdAt: new Date(),
    });
    await balanceHistoryRepository.save(initialHistory);
  }

  describe('Successful Transaction Flow via Webhook', () => {
    it('should process a complete transaction from webhook to approval', async () => {
      // Arrange
      const webhookPayload: TransactionWebhookDto = {
        transactionRef: 'TXN-E2E-001-20240101-120000-TEST',
        cardNumber: testCard.cardNumber,
        amount: 125.75,
        currency: 'USD',
        fuelType: 'PREMIUM',
        fuelQuantity: 75.5,
        fuelUnitPrice: 1.665,
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-E2E-001',
        metadata: {
          pumpId: 'E2E-PUMP-01',
          attendantId: 'E2E-ATT-001',
          location: 'E2E Test Station',
        },
      };

      const headers = {
        'X-API-Key': apiKey,
        'X-Station-Code': stationCode,
        'X-Idempotency-Key': 'e2e-webhook-test-001',
      };

      // Act - Send webhook request
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set(headers)
        .send(webhookPayload)
        .expect(200);

      // Assert - Response structure
      expect(response.body).toMatchObject({
        success: true,
        transactionId: expect.any(String),
        status: expect.any(String),
      });

      // Verify transaction was created and processed
      const transaction = await transactionRepository.findOne({
        where: { id: response.body.transactionId },
      });

      expect(transaction).toBeDefined();
      expect(transaction.status).toBe(TransactionStatus.APPROVED);
      expect(transaction.amount).toBe(125.75);
      expect(transaction.cardId).toBe(testCard.id);
      expect(transaction.organizationId).toBe(testOrganization.id);

      // Verify card usage was updated
      const updatedCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });

      expect(updatedCard.dailyUsage).toBe(125.75);
      expect(updatedCard.monthlyUsage).toBe(125.75);

      // Verify organization balance was deducted
      const updatedOrganization = await organizationRepository.findOne({
        where: { id: testOrganization.id },
      });

      expect(updatedOrganization.balance).toBe(4874.25); // 5000 - 125.75

      // Verify balance history was created
      const balanceHistory = await balanceHistoryRepository.find({
        where: { organizationId: testOrganization.id },
        order: { createdAt: 'DESC' },
      });

      expect(balanceHistory.length).toBeGreaterThan(1); // Initial + reservation + confirmation
      
      const latestHistory = balanceHistory[0];
      expect(latestHistory.operationType).toBe('CONFIRM');
      expect(latestHistory.amount).toBe(125.75);
    });

    it('should handle webhook with minimal required fields', async () => {
      // Arrange - Minimal webhook payload
      const minimalWebhookPayload = {
        transactionRef: 'TXN-E2E-MINIMAL-20240101-130000',
        cardNumber: testCard.cardNumber,
        amount: 50.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-MINIMAL-001',
      };

      const headers = {
        'X-API-Key': apiKey,
        'X-Station-Code': stationCode,
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set(headers)
        .send(minimalWebhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.transactionId).toBeDefined();

      // Verify minimal transaction processing
      const transaction = await transactionRepository.findOne({
        where: { id: response.body.transactionId },
      });

      expect(transaction).toBeDefined();
      expect(transaction.status).toBe(TransactionStatus.APPROVED);
      expect(transaction.fuelType).toBeNull();
      expect(transaction.fuelQuantity).toBeNull();
    });

    it('should preserve transaction metadata and snapshots', async () => {
      // Arrange
      const webhookPayload = {
        transactionRef: 'TXN-E2E-METADATA-20240101-140000',
        cardNumber: testCard.cardNumber,
        amount: 89.99,
        currency: 'USD',
        fuelType: 'DIESEL',
        fuelQuantity: 60.5,
        fuelUnitPrice: 1.487,
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-METADATA-001',
        metadata: {
          pumpId: 'METADATA-PUMP-01',
          attendantId: 'METADATA-ATT-001',
          location: 'Metadata Test Station',
          receiptNumber: 'RCP-E2E-001',
          additionalData: {
            weather: 'sunny',
            temperature: '22C',
          },
        },
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
          'X-Idempotency-Key': 'e2e-metadata-test',
        })
        .send(webhookPayload)
        .expect(200);

      // Assert
      const transaction = await transactionRepository.findOne({
        where: { id: response.body.transactionId },
      });

      expect(transaction).toBeDefined();

      // Verify webhook payload was preserved
      expect(transaction.webhookPayload).toEqual(
        expect.objectContaining({
          pumpId: 'METADATA-PUMP-01',
          attendantId: 'METADATA-ATT-001',
          location: 'Metadata Test Station',
          receiptNumber: 'RCP-E2E-001',
        })
      );

      // Verify card snapshot
      expect(transaction.cardSnapshot).toEqual(
        expect.objectContaining({
          cardNumber: expect.stringContaining('9999'), // Masked
          cardHolderName: 'E2E Test Driver',
          dailyLimit: 1000.00,
          monthlyLimit: 20000.00,
        })
      );

      // Verify organization snapshot
      expect(transaction.organizationSnapshot).toEqual(
        expect.objectContaining({
          name: 'Pars Logistics E2E Test',
          email: 'e2e@parslogistics.com',
          currency: 'USD',
        })
      );
    });
  });

  describe('Transaction Rejection Scenarios', () => {
    it('should reject transaction for insufficient balance', async () => {
      // Arrange - Reduce organization balance to very low
      await organizationRepository.update(testOrganization.id, {
        balance: 25.00,
      });

      const webhookPayload = {
        transactionRef: 'TXN-E2E-INSUFFICIENT-20240101-150000',
        cardNumber: testCard.cardNumber,
        amount: 100.00, // More than available balance
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-INSUFFICIENT-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('balance');

      // Verify transaction was created but rejected
      const transaction = await transactionRepository.findOne({
        where: { transactionRef: webhookPayload.transactionRef },
      });

      expect(transaction).toBeDefined();
      expect(transaction.status).toBe(TransactionStatus.REJECTED);
      expect(transaction.rejectionReason).toContain('balance');

      // Verify no changes to card usage or org balance
      const unchangedCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });
      const unchangedOrg = await organizationRepository.findOne({
        where: { id: testOrganization.id },
      });

      expect(unchangedCard.dailyUsage).toBe(0);
      expect(unchangedOrg.balance).toBe(25.00);
    });

    it('should reject transaction for exceeded card limit', async () => {
      // Arrange - Set card usage close to limit
      await cardRepository.update(testCard.id, {
        dailyUsage: 950.00, // Close to daily limit of 1000
      });

      const webhookPayload = {
        transactionRef: 'TXN-E2E-LIMIT-20240101-160000',
        cardNumber: testCard.cardNumber,
        amount: 100.00, // Would exceed daily limit
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-LIMIT-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('limit');

      const transaction = await transactionRepository.findOne({
        where: { transactionRef: webhookPayload.transactionRef },
      });

      expect(transaction.status).toBe(TransactionStatus.REJECTED);
      expect(transaction.rejectionReason).toContain('limit');
    });

    it('should reject transaction for blocked card', async () => {
      // Arrange - Block the card
      await cardRepository.update(testCard.id, {
        status: CardStatus.BLOCKED,
        blockedAt: new Date(),
        blockReason: 'E2E test block',
      });

      const webhookPayload = {
        transactionRef: 'TXN-E2E-BLOCKED-20240101-170000',
        cardNumber: testCard.cardNumber,
        amount: 50.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-BLOCKED-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('blocked');

      const transaction = await transactionRepository.findOne({
        where: { transactionRef: webhookPayload.transactionRef },
      });

      expect(transaction.status).toBe(TransactionStatus.REJECTED);
      expect(transaction.rejectionReason).toContain('blocked');
    });

    it('should reject transaction for expired card', async () => {
      // Arrange - Set card as expired
      await cardRepository.update(testCard.id, {
        expiryDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        status: CardStatus.EXPIRED,
      });

      const webhookPayload = {
        transactionRef: 'TXN-E2E-EXPIRED-20240101-180000',
        cardNumber: testCard.cardNumber,
        amount: 50.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-EXPIRED-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('expired');
    });

    it('should reject transaction for invalid card number', async () => {
      // Arrange
      const webhookPayload = {
        transactionRef: 'TXN-E2E-INVALID-20240101-190000',
        cardNumber: '9999999999999999', // Non-existent card
        amount: 50.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-INVALID-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should return 401 for invalid API key', async () => {
      // Arrange
      const webhookPayload = {
        transactionRef: 'TXN-E2E-INVALID-API-20240101-200000',
        cardNumber: testCard.cardNumber,
        amount: 50.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-INVALID-API-001',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': 'invalid-api-key',
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(401);
    });

    it('should return 400 for invalid request payload', async () => {
      // Arrange - Missing required fields
      const invalidPayload = {
        // Missing transactionRef
        cardNumber: testCard.cardNumber,
        // Missing amount
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-INVALID-PAYLOAD-001',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(invalidPayload)
        .expect(400);
    });

    it('should handle concurrent transactions for same card', async () => {
      // Arrange - Multiple simultaneous webhook requests
      const basePayload = {
        cardNumber: testCard.cardNumber,
        amount: 100.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
      };

      const requests = Array.from({ length: 5 }, (_, index) => ({
        ...basePayload,
        transactionRef: `TXN-E2E-CONCURRENT-${index}-20240101-210000`,
        stationReference: `PUMP-CONCURRENT-${index}`,
      }));

      // Act - Send all requests concurrently
      const responses = await Promise.all(
        requests.map((payload, index) =>
          request(app.getHttpServer())
            .post('/v1/transactions/webhook')
            .set({
              'X-API-Key': apiKey,
              'X-Station-Code': stationCode,
              'X-Idempotency-Key': `concurrent-${index}`,
            })
            .send(payload)
        )
      );

      // Assert - All requests should return 200
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });

      const successfulResponses = responses.filter(r => r.body.success);
      const failedResponses = responses.filter(r => !r.body.success);

      // Some should succeed, some might fail due to limits
      expect(successfulResponses.length).toBeGreaterThan(0);
      
      // If some failed, it should be due to limits
      failedResponses.forEach(response => {
        expect(response.body.error).toMatch(/limit|balance/);
      });

      // Verify final card state is consistent
      const finalCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });

      const expectedUsage = successfulResponses.length * 100.00;
      expect(finalCard.dailyUsage).toBe(expectedUsage);
    });

    it('should handle large transaction amounts correctly', async () => {
      // Arrange - Large transaction within limits
      const largeWebhookPayload = {
        transactionRef: 'TXN-E2E-LARGE-20240101-220000',
        cardNumber: testCard.cardNumber,
        amount: 999.99,
        currency: 'USD',
        fuelType: 'PREMIUM',
        fuelQuantity: 500.0,
        fuelUnitPrice: 1.999,
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-LARGE-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(largeWebhookPayload)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);

      const transaction = await transactionRepository.findOne({
        where: { id: response.body.transactionId },
      });

      expect(transaction.amount).toBe(999.99);
      expect(transaction.status).toBe(TransactionStatus.APPROVED);

      // Verify calculations are correct
      const updatedCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });
      const updatedOrg = await organizationRepository.findOne({
        where: { id: testOrganization.id },
      });

      expect(updatedCard.dailyUsage).toBe(999.99);
      expect(updatedOrg.balance).toBe(4000.01); // 5000 - 999.99
    });

    it('should maintain data integrity across service failures', async () => {
      // This test would simulate service failures in a real environment
      // For E2E testing, we verify the system handles errors gracefully

      const webhookPayload = {
        transactionRef: 'TXN-E2E-INTEGRITY-20240101-230000',
        cardNumber: testCard.cardNumber,
        amount: 150.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-INTEGRITY-001',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
        })
        .send(webhookPayload)
        .expect(200);

      // Assert - Transaction should either succeed completely or fail completely
      const transaction = await transactionRepository.findOne({
        where: { transactionRef: webhookPayload.transactionRef },
      });

      if (response.body.success) {
        // If success, all data should be updated consistently
        expect(transaction.status).toBe(TransactionStatus.APPROVED);

        const card = await cardRepository.findOne({ where: { id: testCard.id } });
        const org = await organizationRepository.findOne({ where: { id: testOrganization.id } });

        expect(card.dailyUsage).toBeGreaterThan(0);
        expect(org.balance).toBeLessThan(5000.00);
      } else {
        // If failed, no data should be changed
        expect(transaction.status).toBe(TransactionStatus.REJECTED);

        const card = await cardRepository.findOne({ where: { id: testCard.id } });
        const org = await organizationRepository.findOne({ where: { id: testOrganization.id } });

        expect(card.dailyUsage).toBe(0);
        expect(org.balance).toBe(5000.00);
      }
    });
  });

  describe('Idempotency and Duplicate Prevention', () => {
    it('should handle duplicate webhook requests with same idempotency key', async () => {
      const webhookPayload = {
        transactionRef: 'TXN-E2E-IDEMPOTENCY-20240101-240000',
        cardNumber: testCard.cardNumber,
        amount: 75.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-IDEMPOTENCY-001',
      };

      const headers = {
        'X-API-Key': apiKey,
        'X-Station-Code': stationCode,
        'X-Idempotency-Key': 'duplicate-prevention-test',
      };

      // Act - Send same request twice
      const response1 = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set(headers)
        .send(webhookPayload)
        .expect(200);

      const response2 = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set(headers)
        .send(webhookPayload)
        .expect(200);

      // Assert - Both should succeed but only one transaction should be processed
      expect(response1.body.success).toBe(true);
      expect(response2.body.success).toBe(true);

      // Verify only one transaction was actually processed
      const transactions = await transactionRepository.find({
        where: { transactionRef: webhookPayload.transactionRef },
      });

      expect(transactions.length).toBe(1);
      expect(transactions[0].status).toBe(TransactionStatus.APPROVED);

      // Verify card was only charged once
      const finalCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });
      const finalOrg = await organizationRepository.findOne({
        where: { id: testOrganization.id },
      });

      expect(finalCard.dailyUsage).toBe(75.00); // Only charged once
      expect(finalOrg.balance).toBe(4925.00);   // Only deducted once
    });

    it('should handle duplicate transaction references gracefully', async () => {
      const duplicateRef = 'TXN-E2E-DUPLICATE-REF-20240101-250000';

      const payload1 = {
        transactionRef: duplicateRef,
        cardNumber: testCard.cardNumber,
        amount: 60.00,
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-DUP-001',
      };

      const payload2 = {
        transactionRef: duplicateRef, // Same reference
        cardNumber: testCard.cardNumber,
        amount: 70.00, // Different amount
        currency: 'USD',
        timestamp: new Date().toISOString(),
        stationReference: 'PUMP-DUP-002',
      };

      // Act
      const response1 = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
          'X-Idempotency-Key': 'dup-ref-1',
        })
        .send(payload1)
        .expect(200);

      const response2 = await request(app.getHttpServer())
        .post('/v1/transactions/webhook')
        .set({
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
          'X-Idempotency-Key': 'dup-ref-2',
        })
        .send(payload2);

      // Assert - First should succeed, second should fail or be handled gracefully
      expect(response1.body.success).toBe(true);
      
      if (response2.status === 200) {
        // If handled gracefully, should return error
        expect(response2.body.success).toBe(false);
        expect(response2.body.error).toContain('reference');
      } else {
        // Or return 409 Conflict
        expect(response2.status).toBe(409);
      }

      // Verify only first transaction was processed
      const finalCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });
      
      expect(finalCard.dailyUsage).toBe(60.00); // Only first amount
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle rapid sequential transactions efficiently', async () => {
      const startTime = Date.now();

      // Process 15 transactions sequentially
      const results = [];
      for (let i = 0; i < 15; i++) {
        const payload = {
          transactionRef: `TXN-E2E-SEQUENTIAL-${i}-20240101`,
          cardNumber: testCard.cardNumber,
          amount: 50.00,
          currency: 'USD',
          timestamp: new Date().toISOString(),
          stationReference: `PUMP-SEQ-${i}`,
        };

        const response = await request(app.getHttpServer())
          .post('/v1/transactions/webhook')
          .set({
            'X-API-Key': apiKey,
            'X-Station-Code': stationCode,
            'X-Idempotency-Key': `sequential-${i}`,
          })
          .send(payload);

        results.push(response);

        // Stop if we hit limits
        if (!response.body.success) break;
      }

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Assert - Should process efficiently
      expect(executionTime).toBeLessThan(15000); // Less than 15 seconds

      const successfulResults = results.filter(r => r.body.success);
      expect(successfulResults.length).toBeGreaterThan(5); // At least some should succeed

      // Verify final state is consistent
      const finalCard = await cardRepository.findOne({
        where: { id: testCard.id },
      });
      
      expect(finalCard.dailyUsage).toBe(successfulResults.length * 50.00);
    });

    it('should maintain consistent response times under load', async () => {
      const responseTimes = [];

      // Measure response times for multiple transactions
      for (let i = 0; i < 10; i++) {
        const startTime = Date.now();

        await request(app.getHttpServer())
          .post('/v1/transactions/webhook')
          .set({
            'X-API-Key': apiKey,
            'X-Station-Code': stationCode,
            'X-Idempotency-Key': `perf-test-${i}`,
          })
          .send({
            transactionRef: `TXN-E2E-PERF-${i}-20240101`,
            cardNumber: testCard.cardNumber,
            amount: 25.00,
            currency: 'USD',
            timestamp: new Date().toISOString(),
            stationReference: `PUMP-PERF-${i}`,
          });

        const responseTime = Date.now() - startTime;
        responseTimes.push(responseTime);
      }

      // Assert - Response times should be consistent and reasonable
      const averageResponseTime = responseTimes.reduce((a, b) => a + b) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);

      expect(averageResponseTime).toBeLessThan(2000); // Less than 2 seconds average
      expect(maxResponseTime).toBeLessThan(5000);     // Less than 5 seconds maximum

      // Verify no degradation over time
      const firstHalfAvg = responseTimes.slice(0, 5).reduce((a, b) => a + b) / 5;
      const secondHalfAvg = responseTimes.slice(5).reduce((a, b) => a + b) / 5;

      // Second half shouldn't be significantly slower than first half
      expect(secondHalfAvg).toBeLessThan(firstHalfAvg * 2);
    });
  });
});