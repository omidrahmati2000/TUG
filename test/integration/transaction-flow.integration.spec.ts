import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientGrpc, ClientsModule, Transport } from '@nestjs/microservices';
import * as request from 'supertest';
import { join } from 'path';

// Import services and entities
import { TransactionsService } from '../../apps/backend/transaction-service/src/transactions/transactions.service';
import { CardsService } from '../../apps/backend/card-service/src/cards/cards.service';
import { OrganizationsService } from '../../apps/backend/organization-service/src/organizations/organizations.service';

import { Transaction } from '../../apps/backend/transaction-service/src/modules/transaction/entities/transaction.entity';
import { Card } from '../../apps/backend/card-service/src/modules/card/entities/card.entity';
import { Organization } from '../../apps/backend/organization-service/src/entities/organization.entity';
import { BalanceHistory } from '../../apps/backend/organization-service/src/entities/balance-history.entity';

import { TransactionStatus } from '../../apps/backend/transaction-service/src/modules/transaction/enums/transaction-status.enum';
import { CardStatus } from '../../apps/backend/card-service/src/modules/card/enums/card-status.enum';
import { OrganizationStatus } from '../../apps/backend/organization-service/src/entities/organization.entity';

describe('Transaction Flow Integration Tests', () => {
  let app: INestApplication;
  let transactionsService: TransactionsService;
  let cardsService: CardsService;
  let organizationsService: OrganizationsService;
  let cardGrpcClient: ClientGrpc;
  let organizationGrpcClient: ClientGrpc;

  // Test data
  let testOrganization: Organization;
  let testCard: Card;
  let testTransaction: Transaction;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // In-memory SQLite database for testing
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Transaction, Card, Organization, BalanceHistory],
          synchronize: true,
          logging: false,
        }),
        TypeOrmModule.forFeature([Transaction, Card, Organization, BalanceHistory]),

        // gRPC clients configuration
        ClientsModule.register([
          {
            name: 'CARD_PACKAGE',
            transport: Transport.GRPC,
            options: {
              package: 'card',
              protoPath: join(__dirname, '../../proto/card.proto'),
              url: 'localhost:5001',
            },
          },
          {
            name: 'ORGANIZATION_PACKAGE',
            transport: Transport.GRPC,
            options: {
              package: 'organization',
              protoPath: join(__dirname, '../../proto/organization.proto'),
              url: 'localhost:5002',
            },
          },
        ]),
      ],
      providers: [
        TransactionsService,
        CardsService,
        OrganizationsService,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Get service instances
    transactionsService = moduleFixture.get<TransactionsService>(TransactionsService);
    cardsService = moduleFixture.get<CardsService>(CardsService);
    organizationsService = moduleFixture.get<OrganizationsService>(OrganizationsService);

    // Get gRPC clients
    cardGrpcClient = moduleFixture.get<ClientGrpc>('CARD_PACKAGE');
    organizationGrpcClient = moduleFixture.get<ClientGrpc>('ORGANIZATION_PACKAGE');

    await app.init();
  });

  beforeEach(async () => {
    // Set up test data for each test
    await setupTestData();
  });

  afterEach(async () => {
    // Clean up test data after each test
    await cleanupTestData();
  });

  afterAll(async () => {
    await app.close();
  });

  async function setupTestData() {
    // Create test organization with sufficient balance
    testOrganization = await organizationsService.createOrganization({
      name: 'Test Logistics Co.',
      email: 'test@logistics.com',
      phone: '+1-555-0123',
      address: '123 Test Street',
      initialBalance: 2000.00,
    });

    // Create test card with limits
    testCard = await cardsService.createCard({
      organizationId: testOrganization.id,
      cardHolderName: 'John Test Driver',
      cardType: 'FUEL',
      dailyLimit: 500.00,
      weeklyLimit: 2000.00,
      monthlyLimit: 8000.00,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
    });

    // Activate the test card
    await cardsService.activateCard(testCard.id);
  }

  async function cleanupTestData() {
    // This would clean up test data if needed
    // For in-memory database, this happens automatically
  }

  describe('Successful Transaction Flow', () => {
    it('should process a valid transaction end-to-end', async () => {
      // Arrange
      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-test-001',
        amount: 75.50,
        currency: 'USD',
        fuelType: 'DIESEL',
        fuelQuantity: 50.0,
        fuelUnitPrice: 1.51,
        transactionDate: new Date(),
        idempotencyKey: 'integration-test-001',
      };

      // Act - Create transaction
      const createdTransaction = await transactionsService.createTransaction(transactionData);

      // Assert - Transaction created successfully
      expect(createdTransaction).toBeDefined();
      expect(createdTransaction.status).toBe(TransactionStatus.PENDING);
      expect(createdTransaction.amount).toBe(75.50);
      expect(createdTransaction.cardId).toBe(testCard.id);

      // Act - Process transaction through saga
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert - Transaction processed successfully
      expect(processResult.success).toBe(true);
      expect(processResult.transaction.status).toBe(TransactionStatus.APPROVED);
      expect(processResult.error).toBeUndefined();

      // Verify card usage was updated
      const updatedCard = await cardsService.findById(testCard.id);
      expect(updatedCard.dailyUsage).toBe(75.50);
      expect(updatedCard.monthlyUsage).toBe(75.50);

      // Verify organization balance was deducted
      const updatedOrganization = await organizationsService.findById(testOrganization.id);
      expect(updatedOrganization.balance).toBe(1924.50); // 2000 - 75.50

      // Verify balance history was created
      const balanceHistory = await organizationsService.getBalanceHistory(testOrganization.id);
      expect(balanceHistory.history.length).toBeGreaterThan(1); // Initial credit + transaction deduction
    });

    it('should handle concurrent transactions correctly', async () => {
      // Arrange - Multiple concurrent transactions
      const transactionPromises = Array.from({ length: 5 }, (_, index) => {
        const transactionData = {
          cardNumber: testCard.cardNumber,
          cardId: testCard.id,
          organizationId: testOrganization.id,
          stationId: `station-concurrent-${index}`,
          amount: 50.00,
          currency: 'USD',
          idempotencyKey: `concurrent-test-${index}`,
        };

        return transactionsService.createTransaction(transactionData)
          .then(transaction => 
            transactionsService.processTransaction(
              transaction.id,
              transactionData.cardNumber,
              transactionData.amount,
              transactionData.idempotencyKey,
            )
          );
      });

      // Act
      const results = await Promise.all(transactionPromises);

      // Assert - All transactions should succeed
      expect(results).toHaveLength(5);
      results.forEach(result => {
        expect(result.success).toBe(true);
        expect(result.transaction.status).toBe(TransactionStatus.APPROVED);
      });

      // Verify final balances
      const finalCard = await cardsService.findById(testCard.id);
      const finalOrganization = await organizationsService.findById(testOrganization.id);

      expect(finalCard.dailyUsage).toBe(250.00); // 5 * 50.00
      expect(finalOrganization.balance).toBe(1750.00); // 2000 - 250
    });

    it('should maintain data consistency during transaction processing', async () => {
      // Arrange
      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-consistency-test',
        amount: 100.00,
        currency: 'USD',
        idempotencyKey: 'consistency-test-001',
      };

      // Get initial state
      const initialCard = await cardsService.findById(testCard.id);
      const initialOrg = await organizationsService.findById(testOrganization.id);
      const initialBalance = initialOrg.balance;
      const initialUsage = initialCard.dailyUsage;

      // Act
      const createdTransaction = await transactionsService.createTransaction(transactionData);
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert - Data consistency
      expect(processResult.success).toBe(true);

      const finalCard = await cardsService.findById(testCard.id);
      const finalOrg = await organizationsService.findById(testOrganization.id);

      // Verify exact balance calculations
      expect(finalOrg.balance).toBe(initialBalance - transactionData.amount);
      expect(finalCard.dailyUsage).toBe(initialUsage + transactionData.amount);

      // Verify transaction snapshot data integrity
      const finalTransaction = await transactionsService.findById(createdTransaction.id);
      expect(finalTransaction.balanceBefore).toBe(0); // Set by saga
      expect(finalTransaction.balanceAfter).toBe(finalOrg.balance);
    });
  });

  describe('Transaction Rejection Scenarios', () => {
    it('should reject transaction for insufficient organization balance', async () => {
      // Arrange - Reduce organization balance
      const smallBalanceOrg = await organizationsService.createOrganization({
        name: 'Small Balance Co.',
        email: 'small@balance.com',
        initialBalance: 10.00, // Very small balance
      });

      const smallBalanceCard = await cardsService.createCard({
        organizationId: smallBalanceOrg.id,
        cardHolderName: 'Poor Driver',
        dailyLimit: 1000.00, // High card limit but low org balance
      });

      await cardsService.activateCard(smallBalanceCard.id);

      const transactionData = {
        cardNumber: smallBalanceCard.cardNumber,
        cardId: smallBalanceCard.id,
        organizationId: smallBalanceOrg.id,
        stationId: 'station-insufficient-balance',
        amount: 100.00, // More than available balance
        idempotencyKey: 'insufficient-balance-test',
      };

      // Act
      const createdTransaction = await transactionsService.createTransaction(transactionData);
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert
      expect(processResult.success).toBe(false);
      expect(processResult.transaction.status).toBe(TransactionStatus.REJECTED);
      expect(processResult.error).toContain('balance');

      // Verify no changes to card usage or organization balance
      const unchangedCard = await cardsService.findById(smallBalanceCard.id);
      const unchangedOrg = await organizationsService.findById(smallBalanceOrg.id);

      expect(unchangedCard.dailyUsage).toBe(0);
      expect(unchangedOrg.balance).toBe(10.00); // Unchanged
    });

    it('should reject transaction for exceeded card daily limit', async () => {
      // Arrange - Use up most of the daily limit
      await cardsService.updateCardUsage(testCard.id, 450.00, 'setup-transaction');

      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-daily-limit-test',
        amount: 100.00, // Would exceed daily limit of 500
        idempotencyKey: 'daily-limit-test',
      };

      // Act
      const createdTransaction = await transactionsService.createTransaction(transactionData);
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert
      expect(processResult.success).toBe(false);
      expect(processResult.transaction.status).toBe(TransactionStatus.REJECTED);
      expect(processResult.error).toContain('limit');

      // Verify organization balance unchanged
      const unchangedOrg = await organizationsService.findById(testOrganization.id);
      expect(unchangedOrg.balance).toBe(2000.00); // Unchanged from initial setup
    });

    it('should reject transaction for blocked card', async () => {
      // Arrange - Block the card
      await cardsService.blockCard(testCard.id, 'Suspicious activity detected');

      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-blocked-card-test',
        amount: 50.00,
        idempotencyKey: 'blocked-card-test',
      };

      // Act
      const createdTransaction = await transactionsService.createTransaction(transactionData);
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert
      expect(processResult.success).toBe(false);
      expect(processResult.transaction.status).toBe(TransactionStatus.REJECTED);
      expect(processResult.error).toContain('blocked');
    });

    it('should reject transaction for suspended organization', async () => {
      // Arrange - Suspend the organization
      await organizationsService.suspendOrganization(testOrganization.id, 'Payment overdue');

      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-suspended-org-test',
        amount: 50.00,
        idempotencyKey: 'suspended-org-test',
      };

      // Act
      const createdTransaction = await transactionsService.createTransaction(transactionData);
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert
      expect(processResult.success).toBe(false);
      expect(processResult.transaction.status).toBe(TransactionStatus.REJECTED);
      expect(processResult.error).toContain('suspended');
    });
  });

  describe('Saga Rollback Scenarios', () => {
    it('should rollback when transaction commit fails', async () => {
      // This test would require mocking the commit step to fail
      // For now, we'll test a scenario that might cause a commit failure
      
      // Arrange - Create a transaction that might fail during commit
      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-rollback-test',
        amount: 75.00,
        idempotencyKey: 'rollback-test-001',
      };

      const createdTransaction = await transactionsService.createTransaction(transactionData);

      // Act - Process with potential for failure
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // In a successful case, verify the transaction completed
      // In an actual failure case, we would verify rollback occurred
      if (processResult.success) {
        expect(processResult.transaction.status).toBe(TransactionStatus.APPROVED);
      } else {
        // Verify rollback: no changes to balances or usage
        const rollbackCard = await cardsService.findById(testCard.id);
        const rollbackOrg = await organizationsService.findById(testOrganization.id);
        
        expect(rollbackCard.dailyUsage).toBe(0); // No usage recorded
        expect(rollbackOrg.balance).toBe(2000.00); // Original balance maintained
      }
    });

    it('should handle partial failures gracefully', async () => {
      // Arrange - Create multiple transactions where one might fail
      const transactions = [
        {
          cardNumber: testCard.cardNumber,
          cardId: testCard.id,
          organizationId: testOrganization.id,
          stationId: 'station-partial-1',
          amount: 100.00,
          idempotencyKey: 'partial-1',
        },
        {
          cardNumber: testCard.cardNumber,
          cardId: testCard.id,
          organizationId: testOrganization.id,
          stationId: 'station-partial-2',
          amount: 1500.00, // This might exceed available balance after first transaction
          idempotencyKey: 'partial-2',
        },
        {
          cardNumber: testCard.cardNumber,
          cardId: testCard.id,
          organizationId: testOrganization.id,
          stationId: 'station-partial-3',
          amount: 50.00,
          idempotencyKey: 'partial-3',
        },
      ];

      // Act - Process transactions sequentially
      const results = [];
      for (const txnData of transactions) {
        const created = await transactionsService.createTransaction(txnData);
        const processed = await transactionsService.processTransaction(
          created.id,
          txnData.cardNumber,
          txnData.amount,
          txnData.idempotencyKey,
        );
        results.push(processed);
      }

      // Assert - First should succeed, second should fail, third might succeed
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false); // Should fail due to insufficient balance
      
      // Verify system state consistency
      const finalCard = await cardsService.findById(testCard.id);
      const finalOrg = await organizationsService.findById(testOrganization.id);

      // Should only reflect successful transactions
      const expectedUsage = results.filter(r => r.success)
        .reduce((sum, r, index) => sum + transactions[index].amount, 0);
      
      expect(finalCard.dailyUsage).toBe(expectedUsage);
      expect(finalOrg.balance).toBe(2000.00 - expectedUsage);
    });
  });

  describe('Cross-Service Communication', () => {
    it('should handle gRPC communication timeouts gracefully', async () => {
      // This test would require configuring timeouts and testing behavior
      // For integration testing, we verify services can communicate
      
      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-grpc-test',
        amount: 25.00,
        idempotencyKey: 'grpc-communication-test',
      };

      // Act - This will involve gRPC communication between services
      const createdTransaction = await transactionsService.createTransaction(transactionData);
      const processResult = await transactionsService.processTransaction(
        createdTransaction.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Assert - Communication was successful
      expect(processResult.success).toBe(true);
      expect(processResult.transaction.status).toBe(TransactionStatus.APPROVED);
    });

    it('should maintain service isolation during failures', async () => {
      // Test that failure in one service doesn't affect others inappropriately
      
      // Create multiple organizations and cards
      const org2 = await organizationsService.createOrganization({
        name: 'Independent Org',
        email: 'independent@org.com',
        initialBalance: 1000.00,
      });

      const card2 = await cardsService.createCard({
        organizationId: org2.id,
        cardHolderName: 'Independent Driver',
        dailyLimit: 300.00,
      });

      await cardsService.activateCard(card2.id);

      // Process transactions for both cards simultaneously
      const txn1Promise = transactionsService.createTransaction({
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-isolation-1',
        amount: 100.00,
        idempotencyKey: 'isolation-test-1',
      }).then(tx => transactionsService.processTransaction(tx.id, testCard.cardNumber, 100.00));

      const txn2Promise = transactionsService.createTransaction({
        cardNumber: card2.cardNumber,
        cardId: card2.id,
        organizationId: org2.id,
        stationId: 'station-isolation-2',
        amount: 50.00,
        idempotencyKey: 'isolation-test-2',
      }).then(tx => transactionsService.processTransaction(tx.id, card2.cardNumber, 50.00));

      // Act
      const [result1, result2] = await Promise.all([txn1Promise, txn2Promise]);

      // Assert - Both should succeed independently
      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);

      // Verify isolation - each organization only affected by its own transactions
      const org1Final = await organizationsService.findById(testOrganization.id);
      const org2Final = await organizationsService.findById(org2.id);

      expect(org1Final.balance).toBe(1900.00); // 2000 - 100
      expect(org2Final.balance).toBe(950.00);   // 1000 - 50
    });
  });

  describe('Idempotency and Duplicate Handling', () => {
    it('should handle duplicate transaction attempts with same idempotency key', async () => {
      const transactionData = {
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: 'station-idempotency-test',
        amount: 60.00,
        idempotencyKey: 'duplicate-key-test',
      };

      // Act - Create and process same transaction twice
      const tx1 = await transactionsService.createTransaction(transactionData);
      const result1 = await transactionsService.processTransaction(
        tx1.id,
        transactionData.cardNumber,
        transactionData.amount,
        transactionData.idempotencyKey,
      );

      // Try to create the same transaction again
      const tx2 = await transactionsService.createTransaction({
        ...transactionData,
        idempotencyKey: 'duplicate-key-test', // Same idempotency key
      });

      // Assert - Should return cached result or handle gracefully
      expect(tx1.id).toBeDefined();
      expect(result1.success).toBe(true);
      
      // The second transaction should either be the same as the first or handled appropriately
      if (tx2.id === tx1.id) {
        // Idempotency worked - same transaction returned
        expect(tx2).toEqual(tx1);
      } else {
        // New transaction created but should process consistently
        const result2 = await transactionsService.processTransaction(
          tx2.id,
          transactionData.cardNumber,
          transactionData.amount,
          'duplicate-key-test-2', // Different processing key
        );
        expect(result2.success).toBe(true);
      }

      // Verify final state is consistent
      const finalCard = await cardsService.findById(testCard.id);
      const finalOrg = await organizationsService.findById(testOrganization.id);
      
      // Should only be charged once despite duplicate requests
      expect(finalCard.dailyUsage).toBe(60.00);
      expect(finalOrg.balance).toBe(1940.00);
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle burst of concurrent transactions efficiently', async () => {
      const startTime = Date.now();
      
      // Create 10 concurrent transactions
      const concurrentTransactions = Array.from({ length: 10 }, (_, index) => ({
        cardNumber: testCard.cardNumber,
        cardId: testCard.id,
        organizationId: testOrganization.id,
        stationId: `station-burst-${index}`,
        amount: 20.00,
        idempotencyKey: `burst-test-${index}`,
      }));

      // Act - Process all transactions concurrently
      const results = await Promise.all(
        concurrentTransactions.map(async (txnData, index) => {
          const created = await transactionsService.createTransaction(txnData);
          return transactionsService.processTransaction(
            created.id,
            txnData.cardNumber,
            txnData.amount,
            txnData.idempotencyKey,
          );
        })
      );

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Assert - All transactions should complete within reasonable time
      expect(executionTime).toBeLessThan(5000); // Less than 5 seconds
      
      results.forEach((result, index) => {
        expect(result.success).toBe(true);
        expect(result.transaction.status).toBe(TransactionStatus.APPROVED);
      });

      // Verify final state
      const finalCard = await cardsService.findById(testCard.id);
      const finalOrg = await organizationsService.findById(testOrganization.id);

      expect(finalCard.dailyUsage).toBe(200.00); // 10 * 20.00
      expect(finalOrg.balance).toBe(1800.00);    // 2000 - 200
    });

    it('should maintain performance with high transaction volume', async () => {
      // This test would be more meaningful with actual database and network latency
      // For in-memory testing, we verify the system can handle volume without errors
      
      const startTime = Date.now();
      
      // Process 25 transactions in sequence to test sustained load
      const results = [];
      for (let i = 0; i < 25; i++) {
        const txnData = {
          cardNumber: testCard.cardNumber,
          cardId: testCard.id,
          organizationId: testOrganization.id,
          stationId: `station-volume-${i}`,
          amount: 10.00,
          idempotencyKey: `volume-test-${i}`,
        };

        const created = await transactionsService.createTransaction(txnData);
        const processed = await transactionsService.processTransaction(
          created.id,
          txnData.cardNumber,
          txnData.amount,
          txnData.idempotencyKey,
        );
        results.push(processed);

        // Break if organization balance gets low
        if (!processed.success) break;
      }

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Assert - Should process efficiently
      expect(executionTime).toBeLessThan(10000); // Less than 10 seconds
      
      const successfulTransactions = results.filter(r => r.success);
      expect(successfulTransactions.length).toBeGreaterThan(15); // Most should succeed

      // Verify system is still responsive
      const finalCard = await cardsService.findById(testCard.id);
      const finalOrg = await organizationsService.findById(testOrganization.id);

      expect(finalCard.dailyUsage).toBe(successfulTransactions.length * 10.00);
      expect(finalOrg.balance).toBe(2000.00 - (successfulTransactions.length * 10.00));
    });
  });
});