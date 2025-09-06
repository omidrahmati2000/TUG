import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { performance } from 'perf_hooks';

// Import services and entities
import { TransactionsService } from '../../apps/backend/transaction-service/src/transactions/transactions.service';
import { CardsService } from '../../apps/backend/card-service/src/cards/cards.service';
import { OrganizationsService } from '../../apps/backend/organization-service/src/organizations/organizations.service';

import { Transaction } from '../../apps/backend/transaction-service/src/modules/transaction/entities/transaction.entity';
import { Card } from '../../apps/backend/card-service/src/modules/card/entities/card.entity';
import { Organization } from '../../apps/backend/organization-service/src/entities/organization.entity';
import { BalanceHistory } from '../../apps/backend/organization-service/src/entities/balance-history.entity';

import { CardStatus } from '../../apps/backend/card-service/src/modules/card/enums/card-status.enum';
import { TransactionStatus } from '../../apps/backend/transaction-service/src/modules/transaction/enums/transaction-status.enum';

interface PerformanceMetrics {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  totalExecutionTime: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  throughput: number; // Transactions per second
  responseTimes: number[];
  memoryUsage: NodeJS.MemoryUsage;
}

describe('High Volume Transaction Performance Tests', () => {
  let app: INestApplication;
  let transactionsService: TransactionsService;
  let cardsService: CardsService;
  let organizationsService: OrganizationsService;
  
  let transactionRepository: Repository<Transaction>;
  let cardRepository: Repository<Card>;
  let organizationRepository: Repository<Organization>;

  // Test data
  let testOrganizations: Organization[] = [];
  let testCards: Card[] = [];
  const apiKey = 'perf-test-api-key';
  const stationCode = 'PERF_STATION';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // Use SQLite for performance testing
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Transaction, Card, Organization, BalanceHistory],
          synchronize: true,
          logging: false, // Disable logging for performance
        }),
        TypeOrmModule.forFeature([Transaction, Card, Organization, BalanceHistory]),
      ],
      providers: [TransactionsService, CardsService, OrganizationsService],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    transactionsService = moduleFixture.get<TransactionsService>(TransactionsService);
    cardsService = moduleFixture.get<CardsService>(CardsService);
    organizationsService = moduleFixture.get<OrganizationsService>(OrganizationsService);
    
    transactionRepository = moduleFixture.get<Repository<Transaction>>(getRepositoryToken(Transaction));
    cardRepository = moduleFixture.get<Repository<Card>>(getRepositoryToken(Card));
    organizationRepository = moduleFixture.get<Repository<Organization>>(getRepositoryToken(Organization));

    await app.init();
  });

  beforeEach(async () => {
    // Clean up previous test data
    await cleanupDatabase();
    // Set up fresh test data for each performance test
    await setupPerformanceTestData();
  });

  afterAll(async () => {
    await cleanupDatabase();
    await app.close();
  });

  async function cleanupDatabase() {
    await transactionRepository.clear();
    await cardRepository.clear();
    await organizationRepository.clear();
    testOrganizations = [];
    testCards = [];
  }

  async function setupPerformanceTestData() {
    // Create multiple organizations with high balances for performance testing
    for (let i = 0; i < 10; i++) {
      const organization = organizationRepository.create({
        name: `Perf Test Org ${i}`,
        email: `perftest${i}@example.com`,
        balance: 100000.00, // High balance for sustained testing
        reservedBalance: 0,
        currency: 'USD',
        status: 'ACTIVE',
        isActive: true,
      });
      const savedOrg = await organizationRepository.save(organization);
      testOrganizations.push(savedOrg);
    }

    // Create multiple cards per organization
    for (const org of testOrganizations) {
      for (let j = 0; j < 5; j++) {
        const card = cardRepository.create({
          organizationId: org.id,
          cardNumber: `453200000000${String(testCards.length).padStart(4, '0')}`,
          cardHolderName: `Perf Driver ${testCards.length}`,
          cardType: 'FUEL',
          dailyLimit: 10000.00,   // High limits for performance testing
          weeklyLimit: 50000.00,
          monthlyLimit: 200000.00,
          dailyUsage: 0,
          weeklyUsage: 0,
          monthlyUsage: 0,
          status: CardStatus.ACTIVE,
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          dailyResetDate: new Date(),
          weeklyResetDate: new Date(),
          monthlyResetDate: new Date(),
        });
        const savedCard = await cardRepository.save(card);
        testCards.push(savedCard);
      }
    }
  }

  function calculateMetrics(responseTimes: number[], executionTime: number, successCount: number, failCount: number): PerformanceMetrics {
    const totalTransactions = successCount + failCount;
    
    return {
      totalTransactions,
      successfulTransactions: successCount,
      failedTransactions: failCount,
      totalExecutionTime: executionTime,
      averageResponseTime: responseTimes.length > 0 ? responseTimes.reduce((a, b) => a + b) / responseTimes.length : 0,
      minResponseTime: responseTimes.length > 0 ? Math.min(...responseTimes) : 0,
      maxResponseTime: responseTimes.length > 0 ? Math.max(...responseTimes) : 0,
      throughput: totalTransactions > 0 ? (totalTransactions / executionTime) * 1000 : 0,
      responseTimes,
      memoryUsage: process.memoryUsage(),
    };
  }

  function logPerformanceMetrics(testName: string, metrics: PerformanceMetrics) {
    console.log(`\n=== ${testName} Performance Results ===`);
    console.log(`Total Transactions: ${metrics.totalTransactions}`);
    console.log(`Successful: ${metrics.successfulTransactions}`);
    console.log(`Failed: ${metrics.failedTransactions}`);
    console.log(`Success Rate: ${((metrics.successfulTransactions / metrics.totalTransactions) * 100).toFixed(2)}%`);
    console.log(`Total Execution Time: ${metrics.totalExecutionTime.toFixed(2)}ms`);
    console.log(`Average Response Time: ${metrics.averageResponseTime.toFixed(2)}ms`);
    console.log(`Min Response Time: ${metrics.minResponseTime.toFixed(2)}ms`);
    console.log(`Max Response Time: ${metrics.maxResponseTime.toFixed(2)}ms`);
    console.log(`Throughput: ${metrics.throughput.toFixed(2)} transactions/second`);
    console.log(`Memory Usage: ${(metrics.memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB heap used`);
    console.log(`RSS: ${(metrics.memoryUsage.rss / 1024 / 1024).toFixed(2)}MB`);
  }

  describe('Concurrent Transaction Load Tests', () => {
    it('should handle 100 concurrent transactions efficiently', async () => {
      const concurrentTransactionCount = 100;
      const responseTimes: number[] = [];
      let successCount = 0;
      let failCount = 0;

      const startTime = performance.now();

      // Create concurrent transaction promises
      const transactionPromises = Array.from({ length: concurrentTransactionCount }, (_, index) => {
        const card = testCards[index % testCards.length];
        const transactionData = {
          cardNumber: card.cardNumber,
          cardId: card.id,
          organizationId: card.organizationId,
          stationId: `PERF-STATION-${index}`,
          amount: 25.00 + (index % 10), // Varying amounts
          currency: 'USD',
          idempotencyKey: `perf-concurrent-${index}`,
        };

        const requestStart = performance.now();
        return transactionsService.createTransaction(transactionData)
          .then(transaction => 
            transactionsService.processTransaction(
              transaction.id,
              transactionData.cardNumber,
              transactionData.amount,
              transactionData.idempotencyKey,
            )
          )
          .then(result => {
            const requestEnd = performance.now();
            responseTimes.push(requestEnd - requestStart);
            
            if (result.success) {
              successCount++;
            } else {
              failCount++;
            }
            return result;
          })
          .catch(error => {
            const requestEnd = performance.now();
            responseTimes.push(requestEnd - requestStart);
            failCount++;
            return { success: false, error: error.message };
          });
      });

      // Wait for all transactions to complete
      await Promise.all(transactionPromises);

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      const metrics = calculateMetrics(responseTimes, executionTime, successCount, failCount);
      logPerformanceMetrics('100 Concurrent Transactions', metrics);

      // Performance assertions
      expect(metrics.successRate).toBeGreaterThan(80); // At least 80% success rate
      expect(metrics.averageResponseTime).toBeLessThan(1000); // Less than 1 second average
      expect(metrics.throughput).toBeGreaterThan(10); // At least 10 TPS
      expect(metrics.memoryUsage.heapUsed).toBeLessThan(100 * 1024 * 1024); // Less than 100MB
    }, 30000); // 30 second timeout

    it('should handle 500 concurrent transactions with acceptable performance', async () => {
      const concurrentTransactionCount = 500;
      const responseTimes: number[] = [];
      let successCount = 0;
      let failCount = 0;

      const startTime = performance.now();

      // Process in batches to avoid overwhelming the system
      const batchSize = 100;
      const batches = Math.ceil(concurrentTransactionCount / batchSize);

      for (let batch = 0; batch < batches; batch++) {
        const batchStart = batch * batchSize;
        const batchEnd = Math.min(batchStart + batchSize, concurrentTransactionCount);
        
        const batchPromises = [];
        
        for (let index = batchStart; index < batchEnd; index++) {
          const card = testCards[index % testCards.length];
          const transactionData = {
            cardNumber: card.cardNumber,
            cardId: card.id,
            organizationId: card.organizationId,
            stationId: `PERF-BATCH-${batch}-${index}`,
            amount: 15.00 + (index % 20),
            currency: 'USD',
            idempotencyKey: `perf-batch-${batch}-${index}`,
          };

          const requestStart = performance.now();
          const promise = transactionsService.createTransaction(transactionData)
            .then(transaction => 
              transactionsService.processTransaction(
                transaction.id,
                transactionData.cardNumber,
                transactionData.amount,
                transactionData.idempotencyKey,
              )
            )
            .then(result => {
              const requestEnd = performance.now();
              responseTimes.push(requestEnd - requestStart);
              
              if (result.success) {
                successCount++;
              } else {
                failCount++;
              }
              return result;
            })
            .catch(error => {
              const requestEnd = performance.now();
              responseTimes.push(requestEnd - requestStart);
              failCount++;
              return { success: false, error: error.message };
            });

          batchPromises.push(promise);
        }

        // Wait for batch to complete before starting next batch
        await Promise.all(batchPromises);
        
        // Small delay between batches to allow system recovery
        if (batch < batches - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      const metrics = calculateMetrics(responseTimes, executionTime, successCount, failCount);
      logPerformanceMetrics('500 Concurrent Transactions (Batched)', metrics);

      // Performance assertions for higher load
      expect(metrics.successRate).toBeGreaterThan(70); // At least 70% success rate
      expect(metrics.averageResponseTime).toBeLessThan(2000); // Less than 2 seconds average
      expect(metrics.throughput).toBeGreaterThan(5); // At least 5 TPS
      expect(metrics.memoryUsage.heapUsed).toBeLessThan(200 * 1024 * 1024); // Less than 200MB
    }, 60000); // 60 second timeout
  });

  describe('Sustained Load Tests', () => {
    it('should maintain performance over sustained transaction load', async () => {
      const testDurationMs = 30000; // 30 seconds
      const transactionInterval = 100; // New transaction every 100ms
      
      const responseTimes: number[] = [];
      let successCount = 0;
      let failCount = 0;
      let transactionCounter = 0;

      const startTime = performance.now();
      let currentTime = startTime;

      // Run sustained load for specified duration
      while ((currentTime - startTime) < testDurationMs) {
        const card = testCards[transactionCounter % testCards.length];
        const transactionData = {
          cardNumber: card.cardNumber,
          cardId: card.id,
          organizationId: card.organizationId,
          stationId: `PERF-SUSTAINED-${transactionCounter}`,
          amount: 20.00 + (transactionCounter % 15),
          currency: 'USD',
          idempotencyKey: `perf-sustained-${transactionCounter}`,
        };

        const requestStart = performance.now();
        
        try {
          const transaction = await transactionsService.createTransaction(transactionData);
          const result = await transactionsService.processTransaction(
            transaction.id,
            transactionData.cardNumber,
            transactionData.amount,
            transactionData.idempotencyKey,
          );

          const requestEnd = performance.now();
          responseTimes.push(requestEnd - requestStart);

          if (result.success) {
            successCount++;
          } else {
            failCount++;
          }
        } catch (error) {
          const requestEnd = performance.now();
          responseTimes.push(requestEnd - requestStart);
          failCount++;
        }

        transactionCounter++;

        // Wait for interval before next transaction
        await new Promise(resolve => setTimeout(resolve, transactionInterval));
        currentTime = performance.now();
      }

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      const metrics = calculateMetrics(responseTimes, executionTime, successCount, failCount);
      logPerformanceMetrics('30-Second Sustained Load', metrics);

      // Performance assertions for sustained load
      expect(metrics.successRate).toBeGreaterThan(85); // High success rate over time
      expect(metrics.averageResponseTime).toBeLessThan(500); // Consistent response times
      expect(metrics.maxResponseTime).toBeLessThan(2000); // No extreme outliers
      
      // Check for performance degradation over time
      const firstQuarter = responseTimes.slice(0, Math.floor(responseTimes.length / 4));
      const lastQuarter = responseTimes.slice(-Math.floor(responseTimes.length / 4));
      
      const firstQuarterAvg = firstQuarter.reduce((a, b) => a + b) / firstQuarter.length;
      const lastQuarterAvg = lastQuarter.reduce((a, b) => a + b) / lastQuarter.length;

      // Last quarter shouldn't be significantly slower than first quarter
      expect(lastQuarterAvg).toBeLessThan(firstQuarterAvg * 1.5);
    }, 45000); // 45 second timeout

    it('should handle burst traffic patterns efficiently', async () => {
      const burstCount = 50;
      const burstInterval = 5000; // 5 seconds between bursts
      const numberOfBursts = 5;
      
      const allResponseTimes: number[] = [];
      let totalSuccessCount = 0;
      let totalFailCount = 0;
      let transactionCounter = 0;

      const overallStartTime = performance.now();

      for (let burst = 0; burst < numberOfBursts; burst++) {
        console.log(`Starting burst ${burst + 1}/${numberOfBursts}`);
        
        const burstStartTime = performance.now();
        const burstPromises = [];

        // Create burst of concurrent transactions
        for (let i = 0; i < burstCount; i++) {
          const card = testCards[(transactionCounter + i) % testCards.length];
          const transactionData = {
            cardNumber: card.cardNumber,
            cardId: card.id,
            organizationId: card.organizationId,
            stationId: `PERF-BURST-${burst}-${i}`,
            amount: 30.00 + (i % 25),
            currency: 'USD',
            idempotencyKey: `perf-burst-${burst}-${i}`,
          };

          const requestStart = performance.now();
          const promise = transactionsService.createTransaction(transactionData)
            .then(transaction => 
              transactionsService.processTransaction(
                transaction.id,
                transactionData.cardNumber,
                transactionData.amount,
                transactionData.idempotencyKey,
              )
            )
            .then(result => {
              const requestEnd = performance.now();
              allResponseTimes.push(requestEnd - requestStart);
              
              if (result.success) {
                totalSuccessCount++;
              } else {
                totalFailCount++;
              }
              return result;
            })
            .catch(error => {
              const requestEnd = performance.now();
              allResponseTimes.push(requestEnd - requestStart);
              totalFailCount++;
              return { success: false, error: error.message };
            });

          burstPromises.push(promise);
        }

        // Wait for burst to complete
        await Promise.all(burstPromises);
        
        const burstEndTime = performance.now();
        const burstDuration = burstEndTime - burstStartTime;
        
        console.log(`Burst ${burst + 1} completed in ${burstDuration.toFixed(2)}ms`);
        
        transactionCounter += burstCount;

        // Wait before next burst (except for last burst)
        if (burst < numberOfBursts - 1) {
          await new Promise(resolve => setTimeout(resolve, burstInterval));
        }
      }

      const overallEndTime = performance.now();
      const totalExecutionTime = overallEndTime - overallStartTime;

      const metrics = calculateMetrics(allResponseTimes, totalExecutionTime, totalSuccessCount, totalFailCount);
      logPerformanceMetrics('Burst Traffic Pattern', metrics);

      // Performance assertions for burst patterns
      expect(metrics.successRate).toBeGreaterThan(75); // Good success rate despite bursts
      expect(metrics.averageResponseTime).toBeLessThan(1500); // Reasonable average despite spikes
      expect(metrics.throughput).toBeGreaterThan(8); // Good overall throughput
    }, 90000); // 90 second timeout
  });

  describe('Memory and Resource Usage Tests', () => {
    it('should not have memory leaks under continuous load', async () => {
      const initialMemory = process.memoryUsage();
      const transactionCount = 200;
      
      let successCount = 0;
      let failCount = 0;
      
      // Force garbage collection before test (if available)
      if (global.gc) {
        global.gc();
      }

      const startTime = performance.now();

      // Process transactions in batches to monitor memory usage
      const batchSize = 25;
      const batches = Math.ceil(transactionCount / batchSize);
      
      for (let batch = 0; batch < batches; batch++) {
        const batchPromises = [];
        
        for (let i = 0; i < batchSize; i++) {
          const index = batch * batchSize + i;
          if (index >= transactionCount) break;

          const card = testCards[index % testCards.length];
          const transactionData = {
            cardNumber: card.cardNumber,
            cardId: card.id,
            organizationId: card.organizationId,
            stationId: `PERF-MEMORY-${index}`,
            amount: 40.00 + (index % 30),
            currency: 'USD',
            idempotencyKey: `perf-memory-${index}`,
          };

          const promise = transactionsService.createTransaction(transactionData)
            .then(transaction => 
              transactionsService.processTransaction(
                transaction.id,
                transactionData.cardNumber,
                transactionData.amount,
                transactionData.idempotencyKey,
              )
            )
            .then(result => {
              if (result.success) {
                successCount++;
              } else {
                failCount++;
              }
              return result;
            })
            .catch(() => {
              failCount++;
            });

          batchPromises.push(promise);
        }

        await Promise.all(batchPromises);
        
        // Monitor memory usage between batches
        const currentMemory = process.memoryUsage();
        console.log(`Batch ${batch + 1}/${batches} - Heap Used: ${(currentMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      }

      const endTime = performance.now();
      const finalMemory = process.memoryUsage();

      // Force garbage collection after test (if available)
      if (global.gc) {
        global.gc();
      }

      const postGcMemory = process.memoryUsage();

      console.log('\n=== Memory Usage Analysis ===');
      console.log(`Initial Heap: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`Final Heap: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`Post-GC Heap: ${(postGcMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`Memory Growth: ${((finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024).toFixed(2)}MB`);
      console.log(`Success Rate: ${((successCount / (successCount + failCount)) * 100).toFixed(2)}%`);

      // Memory leak assertions
      const memoryGrowthMB = (finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024;
      const acceptableGrowthMB = 50; // 50MB growth acceptable for this load

      expect(memoryGrowthMB).toBeLessThan(acceptableGrowthMB);
      expect(finalMemory.heapUsed).toBeLessThan(300 * 1024 * 1024); // Less than 300MB total
      
      // Success rate should remain high
      expect(successCount / (successCount + failCount)).toBeGreaterThan(0.8);
    }, 60000);

    it('should handle database connection pooling efficiently', async () => {
      // Test database connection efficiency under load
      const concurrentQueries = 100;
      const queryPromises = [];
      
      const startTime = performance.now();

      // Create multiple concurrent database operations
      for (let i = 0; i < concurrentQueries; i++) {
        const cardId = testCards[i % testCards.length].id;
        
        // Mix of different database operations
        if (i % 3 === 0) {
          queryPromises.push(cardsService.findById(cardId));
        } else if (i % 3 === 1) {
          queryPromises.push(organizationsService.findById(testOrganizations[i % testOrganizations.length].id));
        } else {
          queryPromises.push(transactionRepository.find({
            where: { cardId },
            take: 5,
          }));
        }
      }

      const results = await Promise.all(queryPromises.map(p => 
        p.catch(error => ({ error: error.message }))
      ));

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      const successfulQueries = results.filter(r => !r.error).length;
      const failedQueries = results.filter(r => r.error).length;

      console.log('\n=== Database Connection Pool Performance ===');
      console.log(`Total Queries: ${concurrentQueries}`);
      console.log(`Successful: ${successfulQueries}`);
      console.log(`Failed: ${failedQueries}`);
      console.log(`Execution Time: ${executionTime.toFixed(2)}ms`);
      console.log(`Average Query Time: ${(executionTime / concurrentQueries).toFixed(2)}ms`);

      // Database performance assertions
      expect(successfulQueries / concurrentQueries).toBeGreaterThan(0.95); // 95% success rate
      expect(executionTime / concurrentQueries).toBeLessThan(100); // Average query under 100ms
      expect(executionTime).toBeLessThan(5000); // Total execution under 5 seconds
    }, 30000);
  });

  describe('Stress Testing', () => {
    it('should gracefully handle system overload', async () => {
      // Intentionally overload the system to test degradation behavior
      const overloadTransactionCount = 1000;
      const responseTimes: number[] = [];
      let successCount = 0;
      let failCount = 0;
      let timeoutCount = 0;

      const startTime = performance.now();

      // Create all promises at once to simulate overload
      const overloadPromises = Array.from({ length: overloadTransactionCount }, (_, index) => {
        const card = testCards[index % testCards.length];
        const transactionData = {
          cardNumber: card.cardNumber,
          cardId: card.id,
          organizationId: card.organizationId,
          stationId: `PERF-OVERLOAD-${index}`,
          amount: 10.00 + (index % 50),
          currency: 'USD',
          idempotencyKey: `perf-overload-${index}`,
        };

        const requestStart = performance.now();
        
        return Promise.race([
          // Actual transaction processing
          transactionsService.createTransaction(transactionData)
            .then(transaction => 
              transactionsService.processTransaction(
                transaction.id,
                transactionData.cardNumber,
                transactionData.amount,
                transactionData.idempotencyKey,
              )
            )
            .then(result => {
              const requestEnd = performance.now();
              responseTimes.push(requestEnd - requestStart);
              
              if (result.success) {
                successCount++;
              } else {
                failCount++;
              }
              return { ...result, type: 'completed' };
            })
            .catch(error => {
              const requestEnd = performance.now();
              responseTimes.push(requestEnd - requestStart);
              failCount++;
              return { success: false, error: error.message, type: 'error' };
            }),
          
          // Timeout after 10 seconds
          new Promise(resolve => 
            setTimeout(() => {
              timeoutCount++;
              resolve({ success: false, error: 'Timeout', type: 'timeout' });
            }, 10000)
          ),
        ]);
      });

      const results = await Promise.all(overloadPromises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      const metrics = calculateMetrics(responseTimes, executionTime, successCount, failCount);
      
      console.log('\n=== Stress Test Results ===');
      console.log(`Total Transactions Attempted: ${overloadTransactionCount}`);
      console.log(`Successful: ${successCount}`);
      console.log(`Failed: ${failCount}`);
      console.log(`Timeouts: ${timeoutCount}`);
      console.log(`Success Rate: ${((successCount / overloadTransactionCount) * 100).toFixed(2)}%`);
      console.log(`Timeout Rate: ${((timeoutCount / overloadTransactionCount) * 100).toFixed(2)}%`);
      
      logPerformanceMetrics('System Overload Stress Test', metrics);

      // Stress test assertions - system should degrade gracefully
      expect(successCount).toBeGreaterThan(0); // Some transactions should succeed
      expect(successCount / overloadTransactionCount).toBeGreaterThan(0.3); // At least 30% success rate
      expect(timeoutCount / overloadTransactionCount).toBeLessThan(0.2); // Less than 20% timeouts
      
      // System should not crash
      expect(metrics.memoryUsage.heapUsed).toBeLessThan(500 * 1024 * 1024); // Less than 500MB
    }, 120000); // 2 minute timeout for stress test
  });

  describe('Transaction Pattern Analysis', () => {
    it('should analyze performance across different transaction patterns', async () => {
      const patterns = [
        { name: 'Small Amounts', amount: 10, count: 50 },
        { name: 'Medium Amounts', amount: 100, count: 50 },
        { name: 'Large Amounts', amount: 500, count: 50 },
        { name: 'Mixed Amounts', amount: null, count: 50 }, // Will use random amounts
      ];

      const patternResults = [];

      for (const pattern of patterns) {
        console.log(`\nTesting pattern: ${pattern.name}`);
        
        const responseTimes: number[] = [];
        let successCount = 0;
        let failCount = 0;

        const startTime = performance.now();

        const promises = Array.from({ length: pattern.count }, (_, index) => {
          const card = testCards[index % testCards.length];
          const amount = pattern.amount || (Math.random() * 490 + 10); // Random 10-500 if mixed
          
          const transactionData = {
            cardNumber: card.cardNumber,
            cardId: card.id,
            organizationId: card.organizationId,
            stationId: `PATTERN-${pattern.name}-${index}`,
            amount,
            currency: 'USD',
            idempotencyKey: `pattern-${pattern.name.toLowerCase()}-${index}`,
          };

          const requestStart = performance.now();
          return transactionsService.createTransaction(transactionData)
            .then(transaction => 
              transactionsService.processTransaction(
                transaction.id,
                transactionData.cardNumber,
                transactionData.amount,
                transactionData.idempotencyKey,
              )
            )
            .then(result => {
              const requestEnd = performance.now();
              responseTimes.push(requestEnd - requestStart);
              
              if (result.success) {
                successCount++;
              } else {
                failCount++;
              }
              return result;
            })
            .catch(error => {
              const requestEnd = performance.now();
              responseTimes.push(requestEnd - requestStart);
              failCount++;
              return { success: false, error: error.message };
            });
        });

        await Promise.all(promises);
        
        const endTime = performance.now();
        const executionTime = endTime - startTime;
        
        const metrics = calculateMetrics(responseTimes, executionTime, successCount, failCount);
        patternResults.push({ pattern: pattern.name, metrics });
        
        logPerformanceMetrics(`${pattern.name} Pattern`, metrics);
      }

      // Analyze patterns
      console.log('\n=== Pattern Performance Comparison ===');
      patternResults.forEach(({ pattern, metrics }) => {
        console.log(`${pattern}: ${metrics.averageResponseTime.toFixed(2)}ms avg, ${metrics.throughput.toFixed(2)} TPS, ${(metrics.successfulTransactions / metrics.totalTransactions * 100).toFixed(1)}% success`);
      });

      // All patterns should have reasonable performance
      patternResults.forEach(({ pattern, metrics }) => {
        expect(metrics.successRate, `${pattern} success rate`).toBeGreaterThan(70);
        expect(metrics.averageResponseTime, `${pattern} response time`).toBeLessThan(1000);
      });
    }, 90000);
  });
});