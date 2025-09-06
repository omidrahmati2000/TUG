import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Organization } from './organization.entity';

export const OperationType = {
  CREDIT: 'CREDIT',
  DEBIT: 'DEBIT',
  RESERVE: 'RESERVE',
  CONFIRM: 'CONFIRM',
  RELEASE: 'RELEASE',
  REFUND: 'REFUND'
} as const;

@Entity('balance_history')
export class BalanceHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  organizationId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transactionId: string;

  @Column({ 
    type: 'varchar', 
    length: 20 
  })
  operationType: string;

  @Column({ type: 'real' })
  amount: number;

  @Column({ type: 'real' })
  balanceBefore: number;

  @Column({ type: 'real' })
  balanceAfter: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  // Metadata stored as JSON string for SQLite compatibility
  @Column({ type: 'text', nullable: true })
  metadata: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  // Helper methods for metadata
  setMetadata(data: Record<string, string>): void {
    this.metadata = JSON.stringify(data);
  }

  getMetadata(): Record<string, string> {
    if (!this.metadata) return {};
    try {
      return JSON.parse(this.metadata);
    } catch {
      return {};
    }
  }

  // Factory methods for creating different types of history entries
  static createCreditEntry(
    organizationId: string,
    amount: number,
    balanceBefore: number,
    balanceAfter: number,
    description?: string,
    transactionId?: string
  ): Partial<BalanceHistory> {
    return {
      organizationId,
      transactionId,
      operationType: OperationType.CREDIT,
      amount,
      balanceBefore,
      balanceAfter,
      description: description || 'Balance credit',
      currency: 'USD'
    };
  }

  static createDebitEntry(
    organizationId: string,
    amount: number,
    balanceBefore: number,
    balanceAfter: number,
    description?: string,
    transactionId?: string
  ): Partial<BalanceHistory> {
    return {
      organizationId,
      transactionId,
      operationType: OperationType.DEBIT,
      amount,
      balanceBefore,
      balanceAfter,
      description: description || 'Balance debit',
      currency: 'USD'
    };
  }

  static createReserveEntry(
    organizationId: string,
    amount: number,
    balanceBefore: number,
    balanceAfter: number,
    transactionId: string,
    description?: string
  ): Partial<BalanceHistory> {
    return {
      organizationId,
      transactionId,
      operationType: OperationType.RESERVE,
      amount,
      balanceBefore,
      balanceAfter,
      description: description || 'Balance reservation',
      currency: 'USD'
    };
  }

  static createConfirmEntry(
    organizationId: string,
    amount: number,
    balanceBefore: number,
    balanceAfter: number,
    transactionId: string,
    description?: string
  ): Partial<BalanceHistory> {
    return {
      organizationId,
      transactionId,
      operationType: OperationType.CONFIRM,
      amount,
      balanceBefore,
      balanceAfter,
      description: description || 'Balance confirmation',
      currency: 'USD'
    };
  }

  static createReleaseEntry(
    organizationId: string,
    amount: number,
    balanceBefore: number,
    balanceAfter: number,
    transactionId: string,
    description?: string
  ): Partial<BalanceHistory> {
    return {
      organizationId,
      transactionId,
      operationType: OperationType.RELEASE,
      amount,
      balanceBefore,
      balanceAfter,
      description: description || 'Balance release',
      currency: 'USD'
    };
  }
}