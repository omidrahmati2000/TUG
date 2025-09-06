import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Check,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import * as bcrypt from 'bcrypt';

export enum CardStatus {
  INACTIVE = 'INACTIVE',
  ACTIVE = 'ACTIVE',
  BLOCKED = 'BLOCKED',
  SUSPENDED = 'SUSPENDED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

/**
 * Card Entity - Represents fleet fuel cards
 * 
 * Domain Model:
 * - Each card belongs to an organization (via organizationId)
 * - Manages daily and monthly spending limits
 * - Tracks usage and automatically resets limits
 * - Implements security through PIN hashing
 * - Supports card lifecycle management (activation, blocking, expiry)
 */
@Entity('cards')
@Index(['cardNumber'], { unique: true })
@Index(['organizationId'])
@Index(['status'])
@Index(['expiryDate'])
@Index(['cardHolderName'])
@Index(['dailyResetDate', 'monthlyResetDate'])
@Index(['createdAt'])
@Check(`"daily_limit" >= 0`)
@Check(`"monthly_limit" >= 0`)
@Check(`"daily_usage" >= 0`)
@Check(`"monthly_usage" >= 0`)
@Check(`"monthly_limit" >= "daily_limit"`)
@Check(`"daily_usage" <= "daily_limit" OR "daily_limit" = 0`)
@Check(`"monthly_usage" <= "monthly_limit" OR "monthly_limit" = 0`)
export class Card {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Organization reference (microservices pattern - no FK)
  @Column({ name: 'organization_id', type: 'varchar', length: 255 })
  organizationId: string;

  // Card identification
  @Column({
    name: 'card_number',
    type: 'varchar',
    length: 16,
    unique: true,
  })
  cardNumber: string;

  @Column({ name: 'card_holder_name', type: 'varchar', length: 255 })
  cardHolderName: string;

  @Column({ name: 'card_type', type: 'varchar', length: 50, default: 'FUEL' })
  cardType: string;

  // Financial limits
  @Column({
    name: 'daily_limit',
    type: 'real',
    default: 0.00,
  })
  dailyLimit: number;

  @Column({
    name: 'monthly_limit',
    type: 'real',
    default: 0.00,
  })
  monthlyLimit: number;

  @Column({
    name: 'weekly_limit',
    type: 'real',
    default: 0.00,
  })
  weeklyLimit: number;

  // Usage tracking
  @Column({
    name: 'daily_usage',
    type: 'real',
    default: 0.00,
  })
  dailyUsage: number;

  @Column({
    name: 'monthly_usage',
    type: 'real',
    default: 0.00,
  })
  monthlyUsage: number;

  @Column({
    name: 'weekly_usage',
    type: 'real',
    default: 0.00,
  })
  weeklyUsage: number;

  @Column({
    name: 'transaction_count_daily',
    type: 'integer',
    default: 0,
  })
  transactionCountDaily: number;

  @Column({
    name: 'transaction_count_monthly',
    type: 'integer',
    default: 0,
  })
  transactionCountMonthly: number;

  // Reset tracking
  @Column({
    name: 'daily_reset_date',
    type: 'text',
    default: () => "date('now')",
  })
  dailyResetDate: Date;

  @Column({
    name: 'monthly_reset_date',
    type: 'text',
    default: () => "date('now', 'start of month')",
  })
  monthlyResetDate: Date;

  @Column({
    name: 'weekly_reset_date',
    type: 'text',
    default: () => "date('now')",
  })
  weeklyResetDate: Date;

  @Column({
    name: 'last_transaction_at',
    type: 'text',
    nullable: true,
  })
  lastTransactionAt: Date;

  // Security
  @Column({ name: 'pin_hash', type: 'varchar', length: 255, nullable: true })
  pinHash: string;

  @Column({ name: 'pin_attempts', type: 'integer', default: 0 })
  pinAttempts: number;

  @Column({
    name: 'pin_locked_until',
    type: 'text',
    nullable: true,
  })
  pinLockedUntil: Date;

  // Card status and lifecycle
  @Column({
    type: 'varchar',
    length: 50,
    default: CardStatus.INACTIVE,
  })
  status: CardStatus;

  @Column({ name: 'expiry_date', type: 'text' })
  expiryDate: Date;

  @Column({ name: 'activated_at', type: 'text', nullable: true })
  activatedAt: Date;

  @Column({ name: 'blocked_at', type: 'text', nullable: true })
  blockedAt: Date;

  @Column({ name: 'block_reason', type: 'varchar', length: 255, nullable: true })
  blockReason: string;

  // Metadata
  @Column({ name: 'metadata', type: 'text', nullable: true })
  metadata: string;

  @Column({ name: 'tags', type: 'text', nullable: true })
  tags: string;

  // Timestamps
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'text', nullable: true })
  deletedAt: Date;

  // Organization snapshot (for performance and historical integrity)
  @Column({ name: 'organization_snapshot', type: 'text', nullable: true })
  organizationSnapshot: string;

  // Virtual/computed properties
  get isActive(): boolean {
    return (
      this.status === CardStatus.ACTIVE &&
      !this.deletedAt &&
      new Date() <= new Date(this.expiryDate) &&
      (!this.pinLockedUntil || new Date() > this.pinLockedUntil)
    );
  }

  get isExpired(): boolean {
    return new Date() > new Date(this.expiryDate);
  }

  get isBlocked(): boolean {
    return this.status === CardStatus.BLOCKED || this.isPinLocked;
  }

  get isPinLocked(): boolean {
    return this.pinLockedUntil && new Date() < this.pinLockedUntil;
  }

  get dailyRemaining(): number {
    if (this.dailyLimit === 0) return Infinity;
    return Math.max(0, this.dailyLimit - this.dailyUsage);
  }

  get monthlyRemaining(): number {
    if (this.monthlyLimit === 0) return Infinity;
    return Math.max(0, this.monthlyLimit - this.monthlyUsage);
  }

  get weeklyRemaining(): number {
    if (this.weeklyLimit === 0) return Infinity;
    return Math.max(0, this.weeklyLimit - this.weeklyUsage);
  }

  get dailyUsagePercent(): number {
    if (this.dailyLimit === 0) return 0;
    return Math.min(100, (this.dailyUsage / this.dailyLimit) * 100);
  }

  get monthlyUsagePercent(): number {
    if (this.monthlyLimit === 0) return 0;
    return Math.min(100, (this.monthlyUsage / this.monthlyLimit) * 100);
  }

  get weeklyUsagePercent(): number {
    if (this.weeklyLimit === 0) return 0;
    return Math.min(100, (this.weeklyUsage / this.weeklyLimit) * 100);
  }

  get daysUntilExpiry(): number {
    const now = new Date();
    const expiry = new Date(this.expiryDate);
    const diffTime = expiry.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get averageDailySpend(): number {
    const daysSinceActivation = this.getDaysSinceActivation();
    return daysSinceActivation > 0 ? this.monthlyUsage / daysSinceActivation : 0;
  }

  get maskedCardNumber(): string {
    return `****-****-****-${this.cardNumber.slice(-4)}`;
  }

  // Business methods
  canProcessTransaction(amount: number): {
    allowed: boolean;
    reason?: string;
    details?: Record<string, any>;
  } {
    if (!this.isActive) {
      return {
        allowed: false,
        reason: this.getInactiveReason(),
        details: { status: this.status, expired: this.isExpired },
      };
    }

    // Reset limits if needed
    this.checkAndResetLimits();

    // Check daily limit
    if (this.dailyLimit > 0 && (this.dailyUsage + amount) > this.dailyLimit) {
      return {
        allowed: false,
        reason: 'Daily limit exceeded',
        details: {
          dailyLimit: this.dailyLimit,
          dailyUsage: this.dailyUsage,
          attemptedAmount: amount,
          dailyRemaining: this.dailyRemaining,
        },
      };
    }

    // Check weekly limit
    if (this.weeklyLimit > 0 && (this.weeklyUsage + amount) > this.weeklyLimit) {
      return {
        allowed: false,
        reason: 'Weekly limit exceeded',
        details: {
          weeklyLimit: this.weeklyLimit,
          weeklyUsage: this.weeklyUsage,
          attemptedAmount: amount,
          weeklyRemaining: this.weeklyRemaining,
        },
      };
    }

    // Check monthly limit
    if (this.monthlyLimit > 0 && (this.monthlyUsage + amount) > this.monthlyLimit) {
      return {
        allowed: false,
        reason: 'Monthly limit exceeded',
        details: {
          monthlyLimit: this.monthlyLimit,
          monthlyUsage: this.monthlyUsage,
          attemptedAmount: amount,
          monthlyRemaining: this.monthlyRemaining,
        },
      };
    }

    return { allowed: true };
  }

  updateUsage(amount: number, transactionDate: Date = new Date()): void {
    if (amount <= 0) {
      throw new Error('Transaction amount must be positive');
    }

    // Reset limits if needed before updating
    this.checkAndResetLimits();

    // Update usage amounts
    this.dailyUsage = Math.round((this.dailyUsage + amount) * 100) / 100;
    this.weeklyUsage = Math.round((this.weeklyUsage + amount) * 100) / 100;
    this.monthlyUsage = Math.round((this.monthlyUsage + amount) * 100) / 100;

    // Update transaction counts
    this.transactionCountDaily += 1;
    this.transactionCountMonthly += 1;

    // Update last transaction timestamp
    this.lastTransactionAt = transactionDate;
  }

  checkAndResetLimits(): boolean {
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentWeek = this.getStartOfWeek(today);
    let wasReset = false;

    // Reset daily usage if date changed
    if (this.dailyResetDate.getTime() !== new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) {
      this.dailyUsage = 0;
      this.transactionCountDaily = 0;
      this.dailyResetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      wasReset = true;
    }

    // Reset weekly usage if week changed
    if (this.weeklyResetDate.getTime() !== currentWeek.getTime()) {
      this.weeklyUsage = 0;
      this.weeklyResetDate = currentWeek;
      wasReset = true;
    }

    // Reset monthly usage if month changed
    if (this.monthlyResetDate.getTime() !== currentMonth.getTime()) {
      this.monthlyUsage = 0;
      this.transactionCountMonthly = 0;
      this.monthlyResetDate = currentMonth;
      wasReset = true;
    }

    return wasReset;
  }

  // Card lifecycle management
  activate(): void {
    if (this.isExpired) {
      throw new Error('Cannot activate expired card');
    }
    
    this.status = CardStatus.ACTIVE;
    this.activatedAt = new Date();
    this.blockedAt = null;
    this.blockReason = null;
  }

  block(reason: string): void {
    this.status = CardStatus.BLOCKED;
    this.blockedAt = new Date();
    this.blockReason = reason;
  }

  unblock(): void {
    if (this.isExpired) {
      throw new Error('Cannot unblock expired card');
    }

    this.status = CardStatus.ACTIVE;
    this.blockedAt = null;
    this.blockReason = null;
  }

  suspend(): void {
    this.status = CardStatus.SUSPENDED;
  }

  cancel(reason: string): void {
    this.status = CardStatus.CANCELLED;
    this.blockReason = reason;
    this.deletedAt = new Date();
  }

  extend(newExpiryDate: Date): void {
    if (newExpiryDate <= new Date()) {
      throw new Error('New expiry date must be in the future');
    }
    
    if (newExpiryDate <= this.expiryDate) {
      throw new Error('New expiry date must be after current expiry date');
    }

    this.expiryDate = newExpiryDate;
    
    // If card was expired but is being extended, reactivate it
    if (this.status === CardStatus.EXPIRED && this.blockedAt) {
      this.status = CardStatus.ACTIVE;
      this.blockedAt = null;
      this.blockReason = null;
    }
  }

  // Limits management
  updateLimits(limits: {
    dailyLimit?: number;
    weeklyLimit?: number;
    monthlyLimit?: number;
  }): void {
    if (limits.dailyLimit !== undefined) {
      if (limits.dailyLimit < 0) {
        throw new Error('Daily limit cannot be negative');
      }
      this.dailyLimit = limits.dailyLimit;
    }

    if (limits.weeklyLimit !== undefined) {
      if (limits.weeklyLimit < 0) {
        throw new Error('Weekly limit cannot be negative');
      }
      this.weeklyLimit = limits.weeklyLimit;
    }

    if (limits.monthlyLimit !== undefined) {
      if (limits.monthlyLimit < 0) {
        throw new Error('Monthly limit cannot be negative');
      }
      this.monthlyLimit = limits.monthlyLimit;
    }

    // Validate limit hierarchy
    if (this.monthlyLimit > 0 && this.dailyLimit > 0 && this.monthlyLimit < this.dailyLimit) {
      throw new Error('Monthly limit cannot be less than daily limit');
    }

    if (this.weeklyLimit > 0 && this.dailyLimit > 0 && this.weeklyLimit < this.dailyLimit) {
      throw new Error('Weekly limit cannot be less than daily limit');
    }
  }

  resetLimits(): void {
    this.dailyUsage = 0;
    this.weeklyUsage = 0;
    this.monthlyUsage = 0;
    this.transactionCountDaily = 0;
    this.transactionCountMonthly = 0;
    
    const today = new Date();
    this.dailyResetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    this.weeklyResetDate = this.getStartOfWeek(today);
    this.monthlyResetDate = new Date(today.getFullYear(), today.getMonth(), 1);
  }

  // PIN management
  async setPin(pin: string, saltRounds: number = 12): Promise<void> {
    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      throw new Error('PIN must be exactly 4 digits');
    }

    this.pinHash = await bcrypt.hash(pin, saltRounds);
    this.pinAttempts = 0;
    this.pinLockedUntil = null;
  }

  async verifyPin(pin: string, maxAttempts: number = 3, lockDurationMinutes: number = 30): Promise<boolean> {
    if (this.isPinLocked) {
      throw new Error('PIN is locked due to too many failed attempts');
    }

    if (!this.pinHash) {
      throw new Error('PIN not set for this card');
    }

    const isValid = await bcrypt.compare(pin, this.pinHash);
    
    if (isValid) {
      this.pinAttempts = 0;
      this.pinLockedUntil = null;
      return true;
    } else {
      this.pinAttempts += 1;
      
      if (this.pinAttempts >= maxAttempts) {
        this.pinLockedUntil = new Date(Date.now() + lockDurationMinutes * 60 * 1000);
      }
      
      return false;
    }
  }

  unlockPin(): void {
    this.pinAttempts = 0;
    this.pinLockedUntil = null;
  }

  // Static factory methods
  static create(data: {
    organizationId: string;
    cardNumber: string;
    cardHolderName: string;
    cardType?: string;
    dailyLimit?: number;
    weeklyLimit?: number;
    monthlyLimit?: number;
    expiryDate?: Date;
  }): Card {
    const card = new Card();
    
    card.organizationId = data.organizationId;
    card.cardNumber = data.cardNumber;
    card.cardHolderName = data.cardHolderName;
    card.cardType = data.cardType || 'FUEL';
    card.dailyLimit = data.dailyLimit || 0;
    card.weeklyLimit = data.weeklyLimit || 0;
    card.monthlyLimit = data.monthlyLimit || 0;
    
    // Default expiry date: 3 years from now
    card.expiryDate = data.expiryDate || new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000);
    
    card.status = CardStatus.INACTIVE;
    card.metadata = JSON.stringify({});
    card.tags = JSON.stringify([]);

    return card;
  }

  static generateCardNumber(): string {
    // Generate a 16-digit card number (simplified for demo)
    // In production, this should follow industry standards (Luhn algorithm, etc.)
    const prefix = '4532'; // Example prefix
    const middle = Math.floor(Math.random() * 1000000000).toString().padStart(8, '0');
    const suffix = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    return prefix + middle + suffix;
  }

  // Utility methods
  private getInactiveReason(): string {
    if (this.deletedAt) return 'Card is cancelled';
    if (this.isExpired) return 'Card is expired';
    if (this.isPinLocked) return 'PIN is locked';
    if (this.status === CardStatus.BLOCKED) return 'Card is blocked';
    if (this.status === CardStatus.SUSPENDED) return 'Card is suspended';
    if (this.status === CardStatus.INACTIVE) return 'Card is inactive';
    if (this.status === CardStatus.EXPIRED) return 'Card is expired';
    return 'Card is not active';
  }

  private getDaysSinceActivation(): number {
    if (!this.activatedAt) return 0;
    const now = new Date();
    const diffTime = now.getTime() - this.activatedAt.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private getStartOfWeek(date: Date): Date {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday as start of week
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    return start;
  }

  // Hooks
  @BeforeInsert()
  @BeforeUpdate()
  private validateEntity(): void {
    // Ensure card number is valid
    if (!this.cardNumber || this.cardNumber.length !== 16) {
      throw new Error('Card number must be exactly 16 digits');
    }

    // Ensure limits are valid
    if (this.monthlyLimit > 0 && this.dailyLimit > 0 && this.monthlyLimit < this.dailyLimit) {
      throw new Error('Monthly limit cannot be less than daily limit');
    }

    // Set expiry status if card is expired
    if (this.isExpired && this.status === CardStatus.ACTIVE) {
      this.status = CardStatus.EXPIRED;
    }
  }

  // Serialization
  toJSON(): Record<string, any> {
    return {
      id: this.id,
      organizationId: this.organizationId,
      cardNumber: this.maskedCardNumber,
      cardHolderName: this.cardHolderName,
      cardType: this.cardType,
      status: this.status,
      limits: {
        daily: this.dailyLimit,
        weekly: this.weeklyLimit,
        monthly: this.monthlyLimit,
      },
      usage: {
        daily: this.dailyUsage,
        weekly: this.weeklyUsage,
        monthly: this.monthlyUsage,
        dailyPercent: this.dailyUsagePercent,
        weeklyPercent: this.weeklyUsagePercent,
        monthlyPercent: this.monthlyUsagePercent,
      },
      remaining: {
        daily: this.dailyRemaining,
        weekly: this.weeklyRemaining,
        monthly: this.monthlyRemaining,
      },
      expiryDate: this.expiryDate,
      daysUntilExpiry: this.daysUntilExpiry,
      isActive: this.isActive,
      isExpired: this.isExpired,
      isBlocked: this.isBlocked,
      lastTransactionAt: this.lastTransactionAt,
      activatedAt: this.activatedAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      metadata: this.metadata,
      tags: this.tags,
    };
  }
}