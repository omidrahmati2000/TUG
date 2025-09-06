import { Injectable, Logger, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { Transaction } from '../modules/transaction/entities/transaction.entity';
import { TransactionStatus } from '../modules/transaction/enums/transaction-status.enum';
import { TransactionSagaOrchestrator, SagaContext } from '../modules/saga/orchestrator/transaction-saga.orchestrator';
import { IdempotencyService } from '../modules/idempotency/idempotency.service';
import { TransactionsRepository } from './transactions.repository';

/**
 * TransactionsService - Manages fuel transactions and orchestrates business logic
 * 
 * This service handles:
 * - Transaction creation and lifecycle management
 * - Integration with Saga orchestrator for distributed transactions
 * - Idempotency handling to prevent duplicate transactions
 * - Transaction querying and reporting
 * - Business rule validation
 */
@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly sagaOrchestrator: TransactionSagaOrchestrator,
    private readonly idempotencyService: IdempotencyService,
  ) {}

  /**
   * Creates a new transaction from webhook data
   */
  async createTransaction(data: {
    cardNumber: string;
    cardId: string;
    organizationId: string;
    stationId: string;
    amount: number;
    currency?: string;
    fuelType?: string;
    fuelQuantity?: number;
    fuelUnitPrice?: number;
    transactionDate?: Date;
    webhookPayload?: Record<string, any>;
    idempotencyKey: string;
  }): Promise<Transaction> {
    this.logger.log(`Creating transaction: ${data.cardNumber} - Amount: ${data.amount}`);

    // Check for idempotency
    if (data.idempotencyKey) {
      const existingResult = await this.idempotencyService.checkAndStore(data.idempotencyKey);
      if (existingResult.isRepeat && existingResult.cachedResponse) {
        this.logger.log(`Returning cached result for idempotency key: ${data.idempotencyKey}`);
        return await this.findById((existingResult.cachedResponse as any).transactionId);
      }
    }

    // Generate transaction reference
    const transactionRef = Transaction.generateTransactionRef(
      `STATION_${data.stationId.slice(-3)}`,
      data.cardNumber,
      data.transactionDate || new Date()
    );

    // Check for duplicate transaction reference
    if (await this.transactionsRepository.transactionRefExists(transactionRef)) {
      throw new ConflictException(`Transaction reference already exists: ${transactionRef}`);
    }

    // Create transaction entity
    const transaction = Transaction.fromWebhookData({
      ...data,
      transactionRef,
    });

    // Validate the transaction
    const validationErrors = transaction.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Transaction validation failed: ${validationErrors.join(', ')}`);
    }

    // Save transaction as pending
    const savedTransaction = await this.transactionsRepository.save(transaction);

    // Cache the result for idempotency
    if (data.idempotencyKey) {
      await this.idempotencyService.checkAndStore(data.idempotencyKey, {
        transactionId: savedTransaction.id,
        status: 'created',
      });
    }

    this.logger.log(`Transaction created successfully: ${savedTransaction.id} (${transactionRef})`);
    return savedTransaction;
  }

  /**
   * Processes a transaction using the Saga orchestrator
   */
  async processTransaction(
    transactionId: string,
    cardNumber: string,
    amount: number,
    idempotencyKey?: string
  ): Promise<{
    success: boolean;
    transaction: Transaction;
    error?: string;
  }> {
    this.logger.log(`Processing transaction: ${transactionId}`);

    const transaction = await this.findById(transactionId);

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new Error(`Transaction is not in pending status: ${transaction.status}`);
    }

    // Create saga context
    const sagaContext: SagaContext = {
      transactionId,
      cardNumber,
      amount,
      idempotencyKey,
      completedSteps: [],
    };

    // Execute the saga
    const result = await this.sagaOrchestrator.executeTransaction(sagaContext);

    // Update transaction status based on saga result
    if (result.success) {
      transaction.approve(0, result.balanceAfter || 0); // Balance details will be updated by saga steps
    } else {
      transaction.reject(result.error || 'Transaction processing failed');
    }

    const updatedTransaction = await this.transactionsRepository.save(transaction);

    // Cache the result for idempotency
    if (idempotencyKey) {
      await this.idempotencyService.checkAndStore(idempotencyKey, {
        transactionId,
        success: result.success,
        status: result.success ? 'approved' : 'rejected',
        error: result.error,
      });
    }

    this.logger.log(
      `Transaction processing completed: ${transactionId} - ${result.success ? 'APPROVED' : 'REJECTED'}`
    );

    return {
      success: result.success,
      transaction: updatedTransaction,
      error: result.error,
    };
  }

  /**
   * Finds transaction by ID
   */
  async findById(transactionId: string): Promise<Transaction> {
    if (!transactionId) {
      throw new BadRequestException('Transaction ID is required');
    }

    const transaction = await this.transactionsRepository.findById(transactionId);

    if (!transaction) {
      throw new NotFoundException(`Transaction not found: ${transactionId}`);
    }

    return transaction;
  }

  /**
   * Finds transaction by reference
   */
  async findByReference(transactionRef: string): Promise<Transaction> {
    if (!transactionRef) {
      throw new BadRequestException('Transaction reference is required');
    }

    const transaction = await this.transactionsRepository.findByTransactionRef(transactionRef);

    if (!transaction) {
      throw new NotFoundException(`Transaction not found: ${transactionRef}`);
    }

    return transaction;
  }

  /**
   * Gets transactions for a card with pagination
   */
  async findByCard(
    cardId: string,
    page: number = 1,
    limit: number = 20,
    status?: TransactionStatus,
    fromDate?: Date,
    toDate?: Date
  ): Promise<{ transactions: Transaction[]; total: number }> {
    if (!cardId) {
      throw new BadRequestException('Card ID is required');
    }

    // Business validation
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 20;

    return this.transactionsRepository.findByCardId(cardId, {
      page,
      limit,
      status,
      fromDate,
      toDate,
    });
  }

  /**
   * Gets transactions for an organization with pagination
   */
  async findByOrganization(
    organizationId: string,
    page: number = 1,
    limit: number = 20,
    status?: TransactionStatus,
    fromDate?: Date,
    toDate?: Date
  ): Promise<{ transactions: Transaction[]; total: number }> {
    if (!organizationId) {
      throw new BadRequestException('Organization ID is required');
    }

    // Business validation
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 20;

    return this.transactionsRepository.findByOrganizationId(organizationId, {
      page,
      limit,
      status,
      fromDate,
      toDate,
    });
  }

  /**
   * Gets transactions for a station with pagination
   */
  async findByStation(
    stationId: string,
    page: number = 1,
    limit: number = 20,
    fromDate?: Date,
    toDate?: Date
  ): Promise<{ transactions: Transaction[]; total: number }> {
    if (!stationId) {
      throw new BadRequestException('Station ID is required');
    }

    // Business validation
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 20;

    return this.transactionsRepository.findByStationId(stationId, {
      page,
      limit,
      fromDate,
      toDate,
    });
  }

  /**
   * Gets transaction statistics for an organization
   */
  async getOrganizationStats(
    organizationId: string,
    fromDate?: Date,
    toDate?: Date
  ): Promise<{
    totalTransactions: number;
    approvedTransactions: number;
    rejectedTransactions: number;
    pendingTransactions: number;
    totalAmount: number;
    approvedAmount: number;
    averageAmount: number;
    averageProcessingTime: number;
  }> {
    if (!organizationId) {
      throw new BadRequestException('Organization ID is required');
    }

    return this.transactionsRepository.getTransactionStatistics(
      organizationId,
      undefined, // cardId
      undefined, // stationId
      fromDate,
      toDate
    );
  }

  /**
   * Cancels a pending transaction
   */
  async cancelTransaction(transactionId: string, reason: string): Promise<Transaction> {
    const transaction = await this.findById(transactionId);

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new Error(`Cannot cancel transaction in status: ${transaction.status}`);
    }

    transaction.cancel(reason);
    const cancelledTransaction = await this.transactionsRepository.save(transaction);

    this.logger.log(`Transaction cancelled: ${transactionId} - Reason: ${reason}`);
    return cancelledTransaction;
  }

  /**
   * Gets pending transactions that need processing
   */
  async getPendingTransactions(limit: number = 100): Promise<Transaction[]> {
    // Business validation
    if (limit < 1 || limit > 1000) limit = 100;
    
    return this.transactionsRepository.findPendingTransactions(limit);
  }

  /**
   * Handles transaction webhook from petrol stations
   */
  async handleWebhook(webhookData: {
    stationApiKey: string;
    cardNumber: string;
    amount: number;
    fuelType?: string;
    fuelQuantity?: number;
    fuelUnitPrice?: number;
    timestamp?: string;
    reference?: string;
    [key: string]: any;
  }): Promise<{
    success: boolean;
    transactionId?: string;
    error?: string;
  }> {
    this.logger.log(`Processing webhook from station: ${webhookData.cardNumber}`);

    try {
      // Generate idempotency key from webhook data
      const idempotencyKey = `webhook_${webhookData.stationApiKey}_${webhookData.reference || Date.now()}_${webhookData.cardNumber}_${webhookData.amount}`;

      // For now, we'll need to resolve card details from card number
      // In a real implementation, this would call the card service
      const cardData = {
        cardId: `card-lookup-${webhookData.cardNumber.slice(-4)}`,
        organizationId: 'org-fake-uuid-for-pars-logistics', // Default for now
        stationId: `station-${webhookData.stationApiKey}`,
      };

      // Create transaction
      const transaction = await this.createTransaction({
        cardNumber: webhookData.cardNumber,
        cardId: cardData.cardId,
        organizationId: cardData.organizationId,
        stationId: cardData.stationId,
        amount: webhookData.amount,
        fuelType: webhookData.fuelType,
        fuelQuantity: webhookData.fuelQuantity,
        fuelUnitPrice: webhookData.fuelUnitPrice,
        transactionDate: webhookData.timestamp ? new Date(webhookData.timestamp) : new Date(),
        webhookPayload: webhookData,
        idempotencyKey,
      });

      // Process the transaction immediately
      const result = await this.processTransaction(
        transaction.id,
        webhookData.cardNumber,
        webhookData.amount,
        idempotencyKey
      );

      return {
        success: result.success,
        transactionId: transaction.id,
        error: result.error,
      };
    } catch (error) {
      this.logger.error(`Webhook processing failed:`, error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}