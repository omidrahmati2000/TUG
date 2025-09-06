import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, UpdateResult, DeleteResult, FindManyOptions, Between, In } from 'typeorm';
import { Transaction } from '../modules/transaction/entities/transaction.entity';
import { TransactionStatus } from '../modules/transaction/enums/transaction-status.enum';

@Injectable()
export class TransactionsRepository {
  constructor(
    @InjectRepository(Transaction)
    private readonly repository: Repository<Transaction>,
  ) {}

  async findById(id: string): Promise<Transaction | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByTransactionRef(transactionRef: string): Promise<Transaction | null> {
    return this.repository.findOne({ where: { transactionRef } });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<Transaction | null> {
    return this.repository.findOne({ where: { idempotencyKey } });
  }

  async findByCardId(
    cardId: string,
    options?: {
      page?: number;
      limit?: number;
      status?: TransactionStatus;
      fromDate?: Date;
      toDate?: Date;
    }
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const whereClause: any = { cardId };
    
    if (options?.status) {
      whereClause.status = options.status;
    }

    if (options?.fromDate && options?.toDate) {
      whereClause.transactionDate = Between(options.fromDate, options.toDate);
    }

    const queryOptions: FindManyOptions<Transaction> = {
      where: whereClause,
      order: { transactionDate: 'DESC' },
    };

    if (options?.page && options?.limit) {
      queryOptions.skip = (options.page - 1) * options.limit;
      queryOptions.take = options.limit;
    }

    const [transactions, total] = await this.repository.findAndCount(queryOptions);
    return { transactions, total };
  }

  async findByOrganizationId(
    organizationId: string,
    options?: {
      page?: number;
      limit?: number;
      status?: TransactionStatus;
      fromDate?: Date;
      toDate?: Date;
    }
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const whereClause: any = { organizationId };
    
    if (options?.status) {
      whereClause.status = options.status;
    }

    if (options?.fromDate && options?.toDate) {
      whereClause.transactionDate = Between(options.fromDate, options.toDate);
    }

    const queryOptions: FindManyOptions<Transaction> = {
      where: whereClause,
      order: { transactionDate: 'DESC' },
    };

    if (options?.page && options?.limit) {
      queryOptions.skip = (options.page - 1) * options.limit;
      queryOptions.take = options.limit;
    }

    const [transactions, total] = await this.repository.findAndCount(queryOptions);
    return { transactions, total };
  }

  async findByStationId(
    stationId: string,
    options?: {
      page?: number;
      limit?: number;
      fromDate?: Date;
      toDate?: Date;
    }
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const whereClause: any = { stationId };

    if (options?.fromDate && options?.toDate) {
      whereClause.transactionDate = Between(options.fromDate, options.toDate);
    }

    const queryOptions: FindManyOptions<Transaction> = {
      where: whereClause,
      order: { transactionDate: 'DESC' },
    };

    if (options?.page && options?.limit) {
      queryOptions.skip = (options.page - 1) * options.limit;
      queryOptions.take = options.limit;
    }

    const [transactions, total] = await this.repository.findAndCount(queryOptions);
    return { transactions, total };
  }

  async findByStatus(status: TransactionStatus): Promise<Transaction[]> {
    return this.repository.find({ 
      where: { status },
      order: { createdAt: 'ASC' },
    });
  }

  async findPendingTransactions(limit: number = 100): Promise<Transaction[]> {
    return this.repository.find({
      where: { status: TransactionStatus.PENDING },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  async findByDateRange(
    fromDate: Date,
    toDate: Date,
    options?: {
      page?: number;
      limit?: number;
      status?: TransactionStatus;
    }
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const whereClause: any = {
      transactionDate: Between(fromDate, toDate),
    };

    if (options?.status) {
      whereClause.status = options.status;
    }

    const queryOptions: FindManyOptions<Transaction> = {
      where: whereClause,
      order: { transactionDate: 'DESC' },
    };

    if (options?.page && options?.limit) {
      queryOptions.skip = (options.page - 1) * options.limit;
      queryOptions.take = options.limit;
    }

    const [transactions, total] = await this.repository.findAndCount(queryOptions);
    return { transactions, total };
  }

  async findRecentTransactions(
    hours: number = 24,
    limit: number = 100
  ): Promise<Transaction[]> {
    const dateThreshold = new Date();
    dateThreshold.setHours(dateThreshold.getHours() - hours);

    return this.repository.find({
      where: {
        createdAt: Between(dateThreshold, new Date()),
      },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findFailedTransactions(
    fromDate?: Date,
    toDate?: Date
  ): Promise<Transaction[]> {
    const whereClause: any = {
      status: In([TransactionStatus.REJECTED, TransactionStatus.CANCELLED]),
    };

    if (fromDate && toDate) {
      whereClause.transactionDate = Between(fromDate, toDate);
    }

    return this.repository.find({
      where: whereClause,
      order: { transactionDate: 'DESC' },
    });
  }

  async findLargeTransactions(
    amountThreshold: number,
    fromDate?: Date,
    toDate?: Date
  ): Promise<Transaction[]> {
    const queryBuilder = this.repository
      .createQueryBuilder('txn')
      .where('txn.amount >= :threshold', { threshold: amountThreshold })
      .orderBy('txn.amount', 'DESC');

    if (fromDate && toDate) {
      queryBuilder.andWhere('txn.transactionDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      });
    }

    return queryBuilder.getMany();
  }

  async create(transactionData: Partial<Transaction>): Promise<Transaction> {
    const transaction = this.repository.create(transactionData);
    return this.repository.save(transaction);
  }

  async save(transaction: Transaction): Promise<Transaction> {
    return this.repository.save(transaction);
  }

  async saveBatch(transactions: Transaction[]): Promise<Transaction[]> {
    return this.repository.save(transactions);
  }

  async update(id: string, updateData: Partial<Transaction>): Promise<UpdateResult> {
    return this.repository.update(id, updateData);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.repository.delete(id);
  }

  async softDelete(id: string): Promise<UpdateResult> {
    return this.repository.softDelete(id);
  }

  async count(options?: FindManyOptions<Transaction>): Promise<number> {
    return this.repository.count(options);
  }

  async countByStatus(status: TransactionStatus): Promise<number> {
    return this.repository.count({ where: { status } });
  }

  async countByCardId(cardId: string): Promise<number> {
    return this.repository.count({ where: { cardId } });
  }

  async countByOrganizationId(organizationId: string): Promise<number> {
    return this.repository.count({ where: { organizationId } });
  }

  async countByStationId(stationId: string): Promise<number> {
    return this.repository.count({ where: { stationId } });
  }

  async getTransactionStatistics(
    organizationId?: string,
    cardId?: string,
    stationId?: string,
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
    let queryBuilder = this.repository.createQueryBuilder('txn');

    if (organizationId) {
      queryBuilder = queryBuilder.andWhere('txn.organizationId = :organizationId', { organizationId });
    }

    if (cardId) {
      queryBuilder = queryBuilder.andWhere('txn.cardId = :cardId', { cardId });
    }

    if (stationId) {
      queryBuilder = queryBuilder.andWhere('txn.stationId = :stationId', { stationId });
    }

    if (fromDate && toDate) {
      queryBuilder = queryBuilder.andWhere('txn.transactionDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      });
    }

    const transactions = await queryBuilder.getMany();

    const totalTransactions = transactions.length;
    const approvedTransactions = transactions.filter(t => t.isApproved).length;
    const rejectedTransactions = transactions.filter(t => t.isRejected).length;
    const pendingTransactions = transactions.filter(t => t.isPending).length;
    
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    const approvedAmount = transactions.filter(t => t.isApproved).reduce((sum, t) => sum + t.amount, 0);
    const averageAmount = totalTransactions > 0 ? totalAmount / totalTransactions : 0;
    
    const processedTransactions = transactions.filter(t => t.processingTimeMs !== null);
    const totalProcessingTime = processedTransactions.reduce((sum, t) => sum + (t.processingTimeMs || 0), 0);
    const averageProcessingTime = processedTransactions.length > 0 
      ? totalProcessingTime / processedTransactions.length 
      : 0;

    return {
      totalTransactions,
      approvedTransactions,
      rejectedTransactions,
      pendingTransactions,
      totalAmount,
      approvedAmount,
      averageAmount,
      averageProcessingTime,
    };
  }

  async getDailyTransactionSummary(
    organizationId?: string,
    days: number = 30
  ): Promise<{
    date: string;
    totalTransactions: number;
    totalAmount: number;
    approvedTransactions: number;
    approvedAmount: number;
  }[]> {
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);

    let queryBuilder = this.repository
      .createQueryBuilder('txn')
      .select([
        "DATE(txn.transactionDate) as date",
        "COUNT(*) as totalTransactions",
        "SUM(txn.amount) as totalAmount",
        "SUM(CASE WHEN txn.status = 'APPROVED' THEN 1 ELSE 0 END) as approvedTransactions",
        "SUM(CASE WHEN txn.status = 'APPROVED' THEN txn.amount ELSE 0 END) as approvedAmount",
      ])
      .where('txn.transactionDate >= :dateThreshold', { dateThreshold })
      .groupBy('DATE(txn.transactionDate)')
      .orderBy('date', 'DESC');

    if (organizationId) {
      queryBuilder = queryBuilder.andWhere('txn.organizationId = :organizationId', { organizationId });
    }

    const rawResults = await queryBuilder.getRawMany();

    return rawResults.map(row => ({
      date: row.date,
      totalTransactions: parseInt(row.totalTransactions),
      totalAmount: parseFloat(row.totalAmount || '0'),
      approvedTransactions: parseInt(row.approvedTransactions),
      approvedAmount: parseFloat(row.approvedAmount || '0'),
    }));
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.repository.count({ where: { id } });
    return count > 0;
  }

  async transactionRefExists(transactionRef: string): Promise<boolean> {
    const count = await this.repository.count({ where: { transactionRef } });
    return count > 0;
  }

  async idempotencyKeyExists(idempotencyKey: string): Promise<boolean> {
    const count = await this.repository.count({ where: { idempotencyKey } });
    return count > 0;
  }

  async findAll(options?: FindManyOptions<Transaction>): Promise<Transaction[]> {
    return this.repository.find(options);
  }
}