import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Check,
} from 'typeorm';
import { TransactionStatus } from '../enums/transaction-status.enum';

/**
 * Transaction Entity - Represents fuel transactions
 * 
 * Domain Model:
 * - Each transaction represents a fuel purchase at a petrol station
 * - Links to external services via IDs only (microservices pattern)
 * - Stores snapshots of related data for historical integrity
 * - Implements business rules through validation methods
 */
@Entity('transactions')
@Index(['transactionRef'], { unique: true })
@Index(['cardId'])
@Index(['organizationId'])
@Index(['stationId'])
@Index(['status'])
@Index(['transactionDate'])
@Index(['processedAt'])
@Index(['cardId', 'transactionDate'])
@Index(['organizationId', 'transactionDate'])
@Check(`"amount" > 0`)
@Check(`"fuel_quantity" IS NULL OR "fuel_quantity" > 0`)
@Check(`"fuel_unit_price" IS NULL OR "fuel_unit_price" > 0`)
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // External service references (no foreign keys in microservices)
  @Column({ name: 'card_id', type: 'varchar', length: 255 })
  cardId: string;

  @Column({ name: 'organization_id', type: 'varchar', length: 255 })
  organizationId: string;

  @Column({ name: 'station_id', type: 'varchar', length: 255 })
  stationId: string;

  // Transaction identification
  @Column({
    name: 'transaction_ref',
    type: 'varchar',
    length: 255,
    unique: true,
  })
  transactionRef: string;

  @Column({ name: 'idempotency_key', type: 'varchar', length: 255, nullable: true })
  idempotencyKey: string;

  // Financial details
  @Column({ type: 'real' })
  amount: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  // Fuel details
  @Column({ name: 'fuel_type', type: 'varchar', length: 50, nullable: true })
  fuelType: string;

  @Column({ name: 'fuel_quantity', type: 'real', nullable: true })
  fuelQuantity: number;

  @Column({ name: 'fuel_unit_price', type: 'real', nullable: true })
  fuelUnitPrice: number;

  // Transaction status and processing
  @Column({
    type: 'varchar',
    length: 20,
    default: TransactionStatus.PENDING,
  })
  status: string;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason: string;

  // Balance tracking (snapshot at transaction time)
  @Column({ name: 'balance_before', type: 'real', nullable: true })
  balanceBefore: number;

  @Column({ name: 'balance_after', type: 'real', nullable: true })
  balanceAfter: number;

  // Timestamps
  @Column({ name: 'transaction_date', type: 'datetime' })
  transactionDate: Date;

  @Column({ name: 'processed_at', type: 'datetime', nullable: true })
  processedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Metadata and snapshots
  @Column({ name: 'webhook_payload', type: 'text', nullable: true })
  webhookPayloadRaw: string;

  @Column({ name: 'card_snapshot', type: 'text', nullable: true })
  cardSnapshotRaw: string;

  get webhookPayload(): Record<string, any> {
    if (!this.webhookPayloadRaw) return {};
    try { return JSON.parse(this.webhookPayloadRaw); } catch { return {}; }
  }

  set webhookPayload(value: Record<string, any>) {
    this.webhookPayloadRaw = value ? JSON.stringify(value) : null;
  }
  get cardSnapshot(): {
    cardNumber: string; cardHolderName: string; dailyLimit: number;
    monthlyLimit: number; dailyUsage: number; monthlyUsage: number; status: string;
  } {
    if (!this.cardSnapshotRaw) return null;
    try { return JSON.parse(this.cardSnapshotRaw); } catch { return null; }
  }

  set cardSnapshot(value: any) {
    this.cardSnapshotRaw = value ? JSON.stringify(value) : null;
  }

  @Column({ name: 'organization_snapshot', type: 'text', nullable: true })
  organizationSnapshotRaw: string;

  get organizationSnapshot(): {
    name: string; email: string; balanceBefore: number;
    balanceAfter: number; currency: string;
  } {
    if (!this.organizationSnapshotRaw) return null;
    try { return JSON.parse(this.organizationSnapshotRaw); } catch { return null; }
  }

  set organizationSnapshot(value: any) {
    this.organizationSnapshotRaw = value ? JSON.stringify(value) : null;
  }

  @Column({ name: 'station_snapshot', type: 'text', nullable: true })
  stationSnapshotRaw: string;

  get stationSnapshot(): {
    stationCode: string; name: string; address: string;
    coordinates?: { latitude: number; longitude: number; };
  } {
    if (!this.stationSnapshotRaw) return null;
    try { return JSON.parse(this.stationSnapshotRaw); } catch { return null; }
  }

  set stationSnapshot(value: any) {
    this.stationSnapshotRaw = value ? JSON.stringify(value) : null;
  }

  // Saga tracking
  @Column({ name: 'saga_id', type: 'varchar', length: 255, nullable: true })
  sagaId: string;

  @Column({ name: 'saga_status', type: 'varchar', length: 50, nullable: true })
  sagaStatus: string;

  // Virtual/computed properties
  get isApproved(): boolean {
    return this.status === TransactionStatus.APPROVED;
  }

  get isRejected(): boolean {
    return this.status === TransactionStatus.REJECTED;
  }

  get isPending(): boolean {
    return this.status === TransactionStatus.PENDING;
  }

  get isCancelled(): boolean {
    return this.status === TransactionStatus.CANCELLED;
  }

  get processingTimeMs(): number | null {
    if (!this.processedAt || !this.createdAt) {
      return null;
    }
    return this.processedAt.getTime() - this.createdAt.getTime();
  }

  get fuelCostPerLiter(): number | null {
    return this.fuelUnitPrice || null;
  }

  get totalFuelCost(): number | null {
    if (!this.fuelQuantity || !this.fuelUnitPrice) {
      return null;
    }
    return this.fuelQuantity * this.fuelUnitPrice;
  }

  // Business methods
  approve(balanceBefore: number, balanceAfter: number): void {
    if (this.status !== TransactionStatus.PENDING) {
      throw new Error('Only pending transactions can be approved');
    }

    this.status = TransactionStatus.APPROVED;
    this.balanceBefore = balanceBefore;
    this.balanceAfter = balanceAfter;
    this.processedAt = new Date();
    this.rejectionReason = null;
  }

  reject(reason: string): void {
    if (this.status !== TransactionStatus.PENDING) {
      throw new Error('Only pending transactions can be rejected');
    }

    this.status = TransactionStatus.REJECTED;
    this.rejectionReason = reason;
    this.processedAt = new Date();
  }

  cancel(reason?: string): void {
    if (this.status === TransactionStatus.APPROVED) {
      throw new Error('Approved transactions cannot be cancelled');
    }

    this.status = TransactionStatus.CANCELLED;
    this.rejectionReason = reason || 'Transaction cancelled';
    this.processedAt = new Date();
  }

  // Static factory methods
  static generateTransactionRef(
    stationCode: string,
    cardNumber: string,
    timestamp: Date = new Date(),
  ): string {
    const dateStr = timestamp.toISOString().slice(0, 10).replace(/-/g, '');
    const timeStr = timestamp.toISOString().slice(11, 19).replace(/:/g, '');
    const cardSuffix = cardNumber.slice(-4);
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();

    return `TXN-${stationCode}-${cardSuffix}-${dateStr}-${timeStr}-${randomSuffix}`;
  }

  static fromWebhookData(data: {
    cardId: string;
    organizationId: string;
    stationId: string;
    transactionRef?: string;
    idempotencyKey: string;
    amount: number;
    currency?: string;
    fuelType?: string;
    fuelQuantity?: number;
    fuelUnitPrice?: number;
    transactionDate?: Date;
    webhookPayload?: Record<string, any>;
  }): Transaction {
    const transaction = new Transaction();
    
    transaction.cardId = data.cardId;
    transaction.organizationId = data.organizationId;
    transaction.stationId = data.stationId;
    transaction.transactionRef = data.transactionRef;
    transaction.idempotencyKey = data.idempotencyKey;
    transaction.amount = data.amount;
    transaction.currency = data.currency || 'USD';
    transaction.fuelType = data.fuelType;
    transaction.fuelQuantity = data.fuelQuantity;
    transaction.fuelUnitPrice = data.fuelUnitPrice;
    transaction.transactionDate = data.transactionDate || new Date();
    transaction.webhookPayload = data.webhookPayload || {};
    transaction.status = TransactionStatus.PENDING;

    return transaction;
  }

  // Validation methods
  validateAmount(): boolean {
    return this.amount > 0 && this.amount <= 9999999.99;
  }

  validateFuelData(): boolean {
    if (!this.fuelType && !this.fuelQuantity && !this.fuelUnitPrice) {
      return true; // All fuel data is optional
    }

    if (this.fuelQuantity && this.fuelQuantity <= 0) {
      return false;
    }

    if (this.fuelUnitPrice && this.fuelUnitPrice <= 0) {
      return false;
    }

    // If both quantity and unit price are provided, validate total
    if (this.fuelQuantity && this.fuelUnitPrice) {
      const calculatedAmount = Math.round(this.fuelQuantity * this.fuelUnitPrice * 100) / 100;
      const tolerance = 0.01; // Allow 1 cent difference for rounding
      return Math.abs(calculatedAmount - this.amount) <= tolerance;
    }

    return true;
  }

  validateCurrency(): boolean {
    const validCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD'];
    return validCurrencies.includes(this.currency);
  }

  validate(): string[] {
    const errors: string[] = [];

    if (!this.validateAmount()) {
      errors.push('Invalid transaction amount');
    }

    if (!this.validateFuelData()) {
      errors.push('Invalid fuel data');
    }

    if (!this.validateCurrency()) {
      errors.push('Invalid currency code');
    }

    if (!this.transactionRef || this.transactionRef.trim().length === 0) {
      errors.push('Transaction reference is required');
    }

    if (!this.cardId) {
      errors.push('Card ID is required');
    }

    if (!this.organizationId) {
      errors.push('Organization ID is required');
    }

    if (!this.stationId) {
      errors.push('Station ID is required');
    }

    if (!this.transactionDate) {
      errors.push('Transaction date is required');
    }

    return errors;
  }

  // Snapshot methods for storing external service data
  setCardSnapshot(cardData: any): void {
    this.cardSnapshot = {
      cardNumber: `****${cardData.cardNumber?.slice(-4)}`, // Security: only store last 4 digits
      cardHolderName: cardData.cardHolderName,
      dailyLimit: cardData.dailyLimit,
      monthlyLimit: cardData.monthlyLimit,
      dailyUsage: cardData.dailyUsage,
      monthlyUsage: cardData.monthlyUsage,
      status: cardData.status,
    };
  }

  setOrganizationSnapshot(orgData: any): void {
    this.organizationSnapshot = {
      name: orgData.name,
      email: orgData.email,
      balanceBefore: this.balanceBefore,
      balanceAfter: this.balanceAfter,
      currency: orgData.currency || 'USD',
    };
  }

  setStationSnapshot(stationData: any): void {
    this.stationSnapshot = {
      stationCode: stationData.stationCode,
      name: stationData.name,
      address: stationData.address,
      coordinates: stationData.coordinates,
    };
  }

  setSagaTracking(sagaId: string, status: string): void {
    this.sagaId = sagaId;
    this.sagaStatus = status;
  }

  // Utility methods
  toJSON(): Record<string, any> {
    return {
      id: this.id,
      transactionRef: this.transactionRef,
      amount: this.amount,
      currency: this.currency,
      status: this.status,
      transactionDate: this.transactionDate,
      processedAt: this.processedAt,
      fuelType: this.fuelType,
      fuelQuantity: this.fuelQuantity,
      fuelUnitPrice: this.fuelUnitPrice,
      balanceBefore: this.balanceBefore,
      balanceAfter: this.balanceAfter,
      rejectionReason: this.rejectionReason,
      cardSnapshot: this.cardSnapshot,
      organizationSnapshot: this.organizationSnapshot,
      stationSnapshot: this.stationSnapshot,
      processingTimeMs: this.processingTimeMs,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}