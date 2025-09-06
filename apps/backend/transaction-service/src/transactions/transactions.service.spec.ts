import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { Transaction } from '../modules/transaction/entities/transaction.entity';
import { TransactionStatus } from '../modules/transaction/enums/transaction-status.enum';
import { TransactionSagaOrchestrator, SagaContext } from '../modules/saga/orchestrator/transaction-saga.orchestrator';
import { IdempotencyService } from '../modules/idempotency/idempotency.service';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let transactionRepository: Repository<Transaction>;
  let sagaOrchestrator: TransactionSagaOrchestrator;
  let idempotencyService: IdempotencyService;

  // Mock data
  const mockTransaction = {
    id: 'txn-uuid-123',
    cardId: 'card-uuid-123',
    organizationId: 'org-uuid-123',
    stationId: 'station-uuid-123',
    transactionRef: 'TXN-STATION_001-9012-20240101-120000-ABCD',
    idempotencyKey: 'idempotency-key-123',
    amount: 50.75,
    currency: 'USD',
    fuelType: 'DIESEL',
    fuelQuantity: 25.5,
    fuelUnitPrice: 1.99,
    status: TransactionStatus.PENDING,
    transactionDate: new Date(),
    processedAt: null,
    balanceBefore: null,
    balanceAfter: null,
    rejectionReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    isApproved: false,
    isRejected: false,
    isPending: true,
    isCancelled: false,
    approve: jest.fn(),
    reject: jest.fn(),
    cancel: jest.fn(),
    validate: jest.fn(),
    toJSON: jest.fn(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockSagaOrchestrator = {
    executeTransaction: jest.fn(),
  };

  const mockIdempotencyService = {
    checkAndStore: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockRepository,
        },
        {
          provide: TransactionSagaOrchestrator,
          useValue: mockSagaOrchestrator,
        },
        {
          provide: IdempotencyService,
          useValue: mockIdempotencyService,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    transactionRepository = module.get<Repository<Transaction>>(getRepositoryToken(Transaction));
    sagaOrchestrator = module.get<TransactionSagaOrchestrator>(TransactionSagaOrchestrator);
    idempotencyService = module.get<IdempotencyService>(IdempotencyService);

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createTransaction', () => {
    const createTransactionData = {
      cardNumber: '4532123456789012',
      cardId: 'card-uuid-123',
      organizationId: 'org-uuid-123',
      stationId: 'station-uuid-123',
      amount: 50.75,
      currency: 'USD',
      fuelType: 'DIESEL',
      fuelQuantity: 25.5,
      fuelUnitPrice: 1.99,
      transactionDate: new Date(),
      webhookPayload: { pumpId: '001' },
      idempotencyKey: 'idempotency-key-123',
    };

    it('should create transaction successfully', async () => {
      const mockCreatedTransaction = { 
        ...mockTransaction, 
        ...createTransactionData,
        validate: jest.fn().mockReturnValue([]), // No validation errors
      };

      // Mock static methods
      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-STATION_001-9012-20240101-120000-ABCD');
      Transaction.fromWebhookData = jest.fn().mockReturnValue(mockCreatedTransaction);

      mockIdempotencyService.checkAndStore
        .mockResolvedValueOnce({ isRepeat: false }) // First call
        .mockResolvedValueOnce({ success: true }); // Second call

      mockRepository.findOne.mockResolvedValue(null); // No duplicate
      mockRepository.save.mockResolvedValue(mockCreatedTransaction);

      const result = await service.createTransaction(createTransactionData);

      expect(Transaction.generateTransactionRef).toHaveBeenCalledWith(
        'STATION_123',
        createTransactionData.cardNumber,
        createTransactionData.transactionDate
      );

      expect(Transaction.fromWebhookData).toHaveBeenCalledWith({
        ...createTransactionData,
        transactionRef: 'TXN-STATION_001-9012-20240101-120000-ABCD',
      });

      expect(mockCreatedTransaction.validate).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith(mockCreatedTransaction);
      expect(result).toEqual(mockCreatedTransaction);
    });

    it('should return cached result for duplicate idempotency key', async () => {
      const cachedResponse = { transactionId: 'cached-txn-123', status: 'created' };
      const cachedTransaction = { ...mockTransaction, id: 'cached-txn-123' };

      mockIdempotencyService.checkAndStore.mockResolvedValue({
        isRepeat: true,
        cachedResponse,
      });

      mockRepository.findOne.mockResolvedValue(cachedTransaction);

      const result = await service.createTransaction(createTransactionData);

      expect(result).toEqual(cachedTransaction);
      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(Transaction.fromWebhookData).not.toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate transaction reference', async () => {
      const existingTransaction = { ...mockTransaction };

      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-DUPLICATE-REF');
      mockIdempotencyService.checkAndStore.mockResolvedValue({ isRepeat: false });
      mockRepository.findOne.mockResolvedValue(existingTransaction);

      await expect(service.createTransaction(createTransactionData)).rejects.toThrow(
        new ConflictException('Transaction reference already exists: TXN-DUPLICATE-REF'),
      );
    });

    it('should throw error for validation failures', async () => {
      const invalidTransaction = {
        ...mockTransaction,
        validate: jest.fn().mockReturnValue(['Invalid amount', 'Invalid currency']),
      };

      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-VALID-REF');
      Transaction.fromWebhookData = jest.fn().mockReturnValue(invalidTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ isRepeat: false });
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.createTransaction(createTransactionData)).rejects.toThrow(
        'Transaction validation failed: Invalid amount, Invalid currency',
      );
    });

    it('should handle missing idempotency key', async () => {
      const dataWithoutIdempotency = { ...createTransactionData, idempotencyKey: undefined };
      const mockCreatedTransaction = { 
        ...mockTransaction,
        validate: jest.fn().mockReturnValue([]),
      };

      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-NO-IDEMPOTENCY');
      Transaction.fromWebhookData = jest.fn().mockReturnValue(mockCreatedTransaction);
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(mockCreatedTransaction);

      const result = await service.createTransaction(dataWithoutIdempotency);

      expect(mockIdempotencyService.checkAndStore).not.toHaveBeenCalled();
      expect(result).toEqual(mockCreatedTransaction);
    });
  });

  describe('processTransaction', () => {
    const processTransactionData = {
      transactionId: 'txn-uuid-123',
      cardNumber: '4532123456789012',
      amount: 50.75,
      idempotencyKey: 'process-key-123',
    };

    it('should process transaction successfully', async () => {
      const pendingTransaction = { 
        ...mockTransaction, 
        status: TransactionStatus.PENDING,
        approve: jest.fn(),
      };
      
      const sagaResult = {
        success: true,
        balanceAfter: 949.25,
      };

      const approvedTransaction = {
        ...pendingTransaction,
        status: TransactionStatus.APPROVED,
        balanceAfter: 949.25,
      };

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockSagaOrchestrator.executeTransaction.mockResolvedValue(sagaResult);
      mockRepository.save.mockResolvedValue(approvedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ success: true });

      const result = await service.processTransaction(
        processTransactionData.transactionId,
        processTransactionData.cardNumber,
        processTransactionData.amount,
        processTransactionData.idempotencyKey,
      );

      expect(mockSagaOrchestrator.executeTransaction).toHaveBeenCalledWith({
        transactionId: processTransactionData.transactionId,
        cardNumber: processTransactionData.cardNumber,
        amount: processTransactionData.amount,
        idempotencyKey: processTransactionData.idempotencyKey,
        completedSteps: [],
      });

      expect(pendingTransaction.approve).toHaveBeenCalledWith(0, 949.25);
      expect(mockRepository.save).toHaveBeenCalledWith(pendingTransaction);
      
      expect(result).toEqual({
        success: true,
        transaction: approvedTransaction,
        error: undefined,
      });
    });

    it('should reject transaction when saga fails', async () => {
      const pendingTransaction = { 
        ...mockTransaction, 
        status: TransactionStatus.PENDING,
        reject: jest.fn(),
      };
      
      const sagaResult = {
        success: false,
        error: 'Insufficient balance',
      };

      const rejectedTransaction = {
        ...pendingTransaction,
        status: TransactionStatus.REJECTED,
        rejectionReason: 'Insufficient balance',
      };

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockSagaOrchestrator.executeTransaction.mockResolvedValue(sagaResult);
      mockRepository.save.mockResolvedValue(rejectedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ success: true });

      const result = await service.processTransaction(
        processTransactionData.transactionId,
        processTransactionData.cardNumber,
        processTransactionData.amount,
      );

      expect(pendingTransaction.reject).toHaveBeenCalledWith('Insufficient balance');
      
      expect(result).toEqual({
        success: false,
        transaction: rejectedTransaction,
        error: 'Insufficient balance',
      });
    });

    it('should throw error for non-pending transaction', async () => {
      const approvedTransaction = { 
        ...mockTransaction, 
        status: TransactionStatus.APPROVED,
      };

      mockRepository.findOne.mockResolvedValue(approvedTransaction);

      await expect(
        service.processTransaction(
          processTransactionData.transactionId,
          processTransactionData.cardNumber,
          processTransactionData.amount,
        ),
      ).rejects.toThrow('Transaction is not in pending status: APPROVED');
    });

    it('should handle transaction not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.processTransaction(
          'non-existent-txn',
          processTransactionData.cardNumber,
          processTransactionData.amount,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should cache processing result with idempotency key', async () => {
      const pendingTransaction = { 
        ...mockTransaction,
        approve: jest.fn(),
      };
      
      const sagaResult = { success: true, balanceAfter: 949.25 };
      const approvedTransaction = { ...pendingTransaction, status: TransactionStatus.APPROVED };

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockSagaOrchestrator.executeTransaction.mockResolvedValue(sagaResult);
      mockRepository.save.mockResolvedValue(approvedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ success: true });

      await service.processTransaction(
        processTransactionData.transactionId,
        processTransactionData.cardNumber,
        processTransactionData.amount,
        processTransactionData.idempotencyKey,
      );

      expect(mockIdempotencyService.checkAndStore).toHaveBeenCalledWith(
        processTransactionData.idempotencyKey,
        {
          transactionId: processTransactionData.transactionId,
          success: true,
          status: 'approved',
          error: undefined,
        },
      );
    });
  });

  describe('findById', () => {
    it('should find transaction by ID successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockTransaction);

      const result = await service.findById('txn-uuid-123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'txn-uuid-123' },
      });
      expect(result).toEqual(mockTransaction);
    });

    it('should throw NotFoundException when transaction not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findById('non-existent-id')).rejects.toThrow(
        new NotFoundException('Transaction not found: non-existent-id'),
      );
    });
  });

  describe('findByReference', () => {
    it('should find transaction by reference successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockTransaction);

      const result = await service.findByReference('TXN-REF-123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { transactionRef: 'TXN-REF-123' },
      });
      expect(result).toEqual(mockTransaction);
    });

    it('should throw NotFoundException when transaction not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findByReference('non-existent-ref')).rejects.toThrow(
        new NotFoundException('Transaction not found: non-existent-ref'),
      );
    });
  });

  describe('findByCard', () => {
    it('should find transactions by card with pagination', async () => {
      const mockTransactions = [mockTransaction];
      const totalCount = 1;

      mockRepository.findAndCount.mockResolvedValue([mockTransactions, totalCount]);

      const result = await service.findByCard('card-uuid-123', 1, 20);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { cardId: 'card-uuid-123' },
        order: { transactionDate: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ transactions: mockTransactions, total: totalCount });
    });

    it('should find transactions by card with status filter', async () => {
      const mockTransactions = [mockTransaction];
      const totalCount = 1;

      mockRepository.findAndCount.mockResolvedValue([mockTransactions, totalCount]);

      const result = await service.findByCard('card-uuid-123', 1, 20, TransactionStatus.APPROVED);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { cardId: 'card-uuid-123', status: TransactionStatus.APPROVED },
        order: { transactionDate: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ transactions: mockTransactions, total: totalCount });
    });
  });

  describe('findByOrganization', () => {
    it('should find transactions by organization with pagination', async () => {
      const mockTransactions = [mockTransaction];
      const totalCount = 1;

      mockRepository.findAndCount.mockResolvedValue([mockTransactions, totalCount]);

      const result = await service.findByOrganization('org-uuid-123', 2, 10);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 'org-uuid-123' },
        order: { transactionDate: 'DESC' },
        skip: 10, // (2-1) * 10
        take: 10,
      });
      expect(result).toEqual({ transactions: mockTransactions, total: totalCount });
    });
  });

  describe('findByStation', () => {
    it('should find transactions by station with date range', async () => {
      const mockTransactions = [mockTransaction];
      const totalCount = 1;
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');

      mockRepository.findAndCount.mockResolvedValue([mockTransactions, totalCount]);

      const result = await service.findByStation('station-uuid-123', 1, 20, fromDate, toDate);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { 
          stationId: 'station-uuid-123',
          transactionDate: expect.any(Object), // Between clause
        },
        order: { transactionDate: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ transactions: mockTransactions, total: totalCount });
    });

    it('should find transactions by station without date range', async () => {
      const mockTransactions = [mockTransaction];
      const totalCount = 1;

      mockRepository.findAndCount.mockResolvedValue([mockTransactions, totalCount]);

      const result = await service.findByStation('station-uuid-123');

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { stationId: 'station-uuid-123' },
        order: { transactionDate: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ transactions: mockTransactions, total: totalCount });
    });
  });

  describe('getOrganizationStats', () => {
    it('should calculate organization statistics', async () => {
      const mockTransactions = [
        { ...mockTransaction, amount: 100, isApproved: true, isRejected: false },
        { ...mockTransaction, amount: 200, isApproved: true, isRejected: false },
        { ...mockTransaction, amount: 150, isApproved: false, isRejected: true },
        { ...mockTransaction, amount: 75, isApproved: false, isRejected: false }, // Pending
      ];

      mockRepository.find.mockResolvedValue(mockTransactions);

      const result = await service.getOrganizationStats('org-uuid-123');

      expect(result).toEqual({
        totalTransactions: 4,
        approvedTransactions: 2,
        rejectedTransactions: 1,
        totalAmount: 525, // 100 + 200 + 150 + 75
        approvedAmount: 300, // 100 + 200
        averageAmount: 131.25, // 525 / 4
      });
    });

    it('should calculate statistics with date range', async () => {
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');

      mockRepository.find.mockResolvedValue([mockTransaction]);

      await service.getOrganizationStats('org-uuid-123', fromDate, toDate);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: {
          organizationId: 'org-uuid-123',
          transactionDate: expect.any(Object), // Between clause
        },
      });
    });

    it('should handle empty transaction list', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.getOrganizationStats('org-uuid-empty');

      expect(result).toEqual({
        totalTransactions: 0,
        approvedTransactions: 0,
        rejectedTransactions: 0,
        totalAmount: 0,
        approvedAmount: 0,
        averageAmount: 0,
      });
    });
  });

  describe('cancelTransaction', () => {
    it('should cancel pending transaction successfully', async () => {
      const pendingTransaction = { 
        ...mockTransaction,
        status: TransactionStatus.PENDING,
        cancel: jest.fn(),
      };
      
      const cancelledTransaction = {
        ...pendingTransaction,
        status: TransactionStatus.CANCELLED,
      };

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockRepository.save.mockResolvedValue(cancelledTransaction);

      const result = await service.cancelTransaction('txn-uuid-123', 'User requested cancellation');

      expect(pendingTransaction.cancel).toHaveBeenCalledWith('User requested cancellation');
      expect(mockRepository.save).toHaveBeenCalledWith(pendingTransaction);
      expect(result).toEqual(cancelledTransaction);
    });

    it('should throw error for non-pending transaction', async () => {
      const approvedTransaction = { 
        ...mockTransaction,
        status: TransactionStatus.APPROVED,
      };

      mockRepository.findOne.mockResolvedValue(approvedTransaction);

      await expect(
        service.cancelTransaction('txn-uuid-123', 'Cannot cancel approved')
      ).rejects.toThrow('Cannot cancel transaction in status: APPROVED');
    });
  });

  describe('getPendingTransactions', () => {
    it('should get pending transactions with default limit', async () => {
      const pendingTransactions = [
        { ...mockTransaction, status: TransactionStatus.PENDING },
      ];

      mockRepository.find.mockResolvedValue(pendingTransactions);

      const result = await service.getPendingTransactions();

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: TransactionStatus.PENDING },
        order: { createdAt: 'ASC' },
        take: 100,
      });
      expect(result).toEqual(pendingTransactions);
    });

    it('should get pending transactions with custom limit', async () => {
      const pendingTransactions = [
        { ...mockTransaction, status: TransactionStatus.PENDING },
      ];

      mockRepository.find.mockResolvedValue(pendingTransactions);

      const result = await service.getPendingTransactions(50);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: TransactionStatus.PENDING },
        order: { createdAt: 'ASC' },
        take: 50,
      });
      expect(result).toEqual(pendingTransactions);
    });
  });

  describe('handleWebhook', () => {
    const webhookData = {
      stationApiKey: 'station-api-key-123',
      cardNumber: '4532123456789012',
      amount: 50.75,
      fuelType: 'DIESEL',
      fuelQuantity: 25.5,
      fuelUnitPrice: 1.99,
      timestamp: '2024-01-01T12:00:00Z',
      reference: 'STATION-REF-123',
    };

    it('should handle webhook successfully', async () => {
      const mockCreatedTransaction = { 
        ...mockTransaction,
        validate: jest.fn().mockReturnValue([]),
      };

      const processResult = {
        success: true,
        transaction: mockCreatedTransaction,
      };

      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-WEBHOOK-REF');
      Transaction.fromWebhookData = jest.fn().mockReturnValue(mockCreatedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ isRepeat: false });
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(mockCreatedTransaction);
      mockSagaOrchestrator.executeTransaction.mockResolvedValue({ success: true });

      // Mock the createTransaction and processTransaction methods
      jest.spyOn(service, 'createTransaction').mockResolvedValue(mockCreatedTransaction);
      jest.spyOn(service, 'processTransaction').mockResolvedValue(processResult);

      const result = await service.handleWebhook(webhookData);

      expect(result).toEqual({
        success: true,
        transactionId: mockCreatedTransaction.id,
        error: undefined,
      });
    });

    it('should handle webhook processing failure', async () => {
      const error = new Error('Card validation failed');

      jest.spyOn(service, 'createTransaction').mockRejectedValue(error);

      const result = await service.handleWebhook(webhookData);

      expect(result).toEqual({
        success: false,
        error: 'Card validation failed',
      });
    });

    it('should generate unique idempotency key for webhook', async () => {
      const mockCreatedTransaction = { 
        ...mockTransaction,
        validate: jest.fn().mockReturnValue([]),
      };

      jest.spyOn(service, 'createTransaction').mockResolvedValue(mockCreatedTransaction);
      jest.spyOn(service, 'processTransaction').mockResolvedValue({
        success: true,
        transaction: mockCreatedTransaction,
      });

      await service.handleWebhook(webhookData);

      expect(service.createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          idempotencyKey: expect.stringContaining('webhook_station-api-key-123_STATION-REF-123'),
        })
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors', async () => {
      const dbError = new Error('Database connection lost');
      mockRepository.findOne.mockRejectedValue(dbError);

      await expect(service.findById('txn-uuid-123')).rejects.toThrow(dbError);
    });

    it('should handle saga orchestrator errors', async () => {
      const pendingTransaction = { 
        ...mockTransaction,
        reject: jest.fn(),
      };
      
      const sagaError = new Error('Saga execution failed');

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockSagaOrchestrator.executeTransaction.mockRejectedValue(sagaError);

      await expect(
        service.processTransaction('txn-uuid-123', '4532123456789012', 50.75)
      ).rejects.toThrow(sagaError);
    });

    it('should handle idempotency service errors', async () => {
      const idempotencyError = new Error('Idempotency service unavailable');
      mockIdempotencyService.checkAndStore.mockRejectedValue(idempotencyError);

      await expect(
        service.createTransaction({
          cardNumber: '4532123456789012',
          cardId: 'card-uuid-123',
          organizationId: 'org-uuid-123',
          stationId: 'station-uuid-123',
          amount: 50.75,
          idempotencyKey: 'failing-key',
        })
      ).rejects.toThrow(idempotencyError);
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle concurrent transaction creations', async () => {
      const mockCreatedTransaction = { 
        ...mockTransaction,
        validate: jest.fn().mockReturnValue([]),
      };

      Transaction.generateTransactionRef = jest.fn((stationCode, cardNumber) => 
        `TXN-${stationCode}-${cardNumber.slice(-4)}-${Date.now()}`
      );
      Transaction.fromWebhookData = jest.fn().mockReturnValue(mockCreatedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ isRepeat: false });
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(mockCreatedTransaction);

      // Create multiple concurrent transactions
      const promises = Array.from({ length: 5 }, (_, index) =>
        service.createTransaction({
          cardNumber: `453212345678901${index}`,
          cardId: `card-uuid-${index}`,
          organizationId: 'org-uuid-123',
          stationId: 'station-uuid-123',
          amount: 50.75 + index,
          idempotencyKey: `concurrent-key-${index}`,
        })
      );

      const results = await Promise.all(promises);

      expect(results).toHaveLength(5);
      expect(mockRepository.save).toHaveBeenCalledTimes(5);
    });

    it('should handle concurrent processing of the same transaction', async () => {
      const pendingTransaction = { 
        ...mockTransaction,
        approve: jest.fn(),
      };
      
      const sagaResult = { success: true, balanceAfter: 949.25 };

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockSagaOrchestrator.executeTransaction.mockResolvedValue(sagaResult);
      mockRepository.save.mockResolvedValue(pendingTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ success: true });

      // Process same transaction concurrently
      const promises = Array.from({ length: 3 }, () =>
        service.processTransaction('txn-uuid-123', '4532123456789012', 50.75)
      );

      const results = await Promise.all(promises);

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result.success).toBe(true);
      });
    });
  });

  describe('Performance Tests', () => {
    it('should handle high volume transaction lookups efficiently', async () => {
      const startTime = Date.now();

      mockRepository.findOne.mockResolvedValue(mockTransaction);

      // Simulate 100 concurrent lookups
      const promises = Array.from({ length: 100 }, (_, index) =>
        service.findById(`txn-uuid-${index}`)
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Should complete within reasonable time
      expect(executionTime).toBeLessThan(1000);
      expect(mockRepository.findOne).toHaveBeenCalledTimes(100);
    });

    it('should efficiently process batch webhook operations', async () => {
      const mockCreatedTransaction = { 
        ...mockTransaction,
        validate: jest.fn().mockReturnValue([]),
      };

      jest.spyOn(service, 'createTransaction').mockResolvedValue(mockCreatedTransaction);
      jest.spyOn(service, 'processTransaction').mockResolvedValue({
        success: true,
        transaction: mockCreatedTransaction,
      });

      const startTime = Date.now();

      // Process 20 webhooks concurrently
      const promises = Array.from({ length: 20 }, (_, index) =>
        service.handleWebhook({
          stationApiKey: `station-${index}`,
          cardNumber: `453212345678${String(index).padStart(4, '0')}`,
          amount: 50 + index,
          reference: `ref-${index}`,
        })
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Should complete batch operations efficiently
      expect(executionTime).toBeLessThan(2000);
    });
  });

  describe('Security and Data Integrity', () => {
    it('should not expose sensitive data in logs', async () => {
      const loggerSpy = jest.spyOn(service['logger'], 'log').mockImplementation();

      mockRepository.findOne.mockResolvedValue(mockTransaction);

      await service.findById('txn-uuid-123');

      // Verify that sensitive data is not logged
      const logCalls = loggerSpy.mock.calls.flat();
      const hasSensitiveData = logCalls.some(call =>
        typeof call === 'string' && call.includes('4532123456789012')
      );

      expect(hasSensitiveData).toBe(false);

      loggerSpy.mockRestore();
    });

    it('should maintain transaction state consistency', async () => {
      const pendingTransaction = { 
        ...mockTransaction,
        status: TransactionStatus.PENDING,
        approve: jest.fn(),
      };
      
      const sagaResult = { success: true, balanceAfter: 949.25 };

      mockRepository.findOne.mockResolvedValue(pendingTransaction);
      mockSagaOrchestrator.executeTransaction.mockResolvedValue(sagaResult);
      mockRepository.save.mockResolvedValue(pendingTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ success: true });

      await service.processTransaction('txn-uuid-123', '4532123456789012', 50.75);

      // Verify transaction state is properly updated
      expect(pendingTransaction.approve).toHaveBeenCalledWith(0, 949.25);
      expect(mockRepository.save).toHaveBeenCalledWith(pendingTransaction);
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero amount transactions', async () => {
      const zeroAmountData = {
        cardNumber: '4532123456789012',
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        stationId: 'station-uuid-123',
        amount: 0,
        idempotencyKey: 'zero-amount-key',
      };

      const mockCreatedTransaction = { 
        ...mockTransaction,
        amount: 0,
        validate: jest.fn().mockReturnValue(['Invalid transaction amount']),
      };

      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-ZERO-AMOUNT');
      Transaction.fromWebhookData = jest.fn().mockReturnValue(mockCreatedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ isRepeat: false });
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.createTransaction(zeroAmountData)).rejects.toThrow(
        'Transaction validation failed: Invalid transaction amount'
      );
    });

    it('should handle very large transaction amounts', async () => {
      const largeAmountData = {
        cardNumber: '4532123456789012',
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        stationId: 'station-uuid-123',
        amount: 999999.99,
        idempotencyKey: 'large-amount-key',
      };

      const mockCreatedTransaction = { 
        ...mockTransaction,
        amount: 999999.99,
        validate: jest.fn().mockReturnValue([]),
      };

      Transaction.generateTransactionRef = jest.fn().mockReturnValue('TXN-LARGE-AMOUNT');
      Transaction.fromWebhookData = jest.fn().mockReturnValue(mockCreatedTransaction);
      mockIdempotencyService.checkAndStore.mockResolvedValue({ isRepeat: false });
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(mockCreatedTransaction);

      const result = await service.createTransaction(largeAmountData);

      expect(result.amount).toBe(999999.99);
      expect(mockRepository.save).toHaveBeenCalledWith(mockCreatedTransaction);
    });
  });
});