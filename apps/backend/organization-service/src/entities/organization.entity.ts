import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn 
} from 'typeorm';

export enum OrganizationStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING'
}

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  // Balance fields - using real for SQLite compatibility
  @Column({ type: 'real', default: 0 })
  balance: number;

  @Column({ type: 'real', default: 0 })
  reservedBalance: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ 
    type: 'varchar', 
    length: 20, 
    default: OrganizationStatus.ACTIVE 
  })
  status: OrganizationStatus;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Business logic methods for balance management
  get availableBalance(): number {
    return Math.max(0, this.balance - this.reservedBalance);
  }

  canReserveAmount(amount: number): boolean {
    return this.availableBalance >= amount && this.isActive && this.status === OrganizationStatus.ACTIVE;
  }

  reserveBalance(amount: number): boolean {
    if (this.canReserveAmount(amount)) {
      this.reservedBalance += amount;
      return true;
    }
    return false;
  }

  confirmReservation(amount: number): boolean {
    if (this.reservedBalance >= amount && this.balance >= amount) {
      this.reservedBalance -= amount;
      this.balance -= amount;
      return true;
    }
    return false;
  }

  releaseReservation(amount: number): boolean {
    if (this.reservedBalance >= amount) {
      this.reservedBalance -= amount;
      return true;
    }
    return false;
  }

  addBalance(amount: number): void {
    this.balance += amount;
  }

  deductBalance(amount: number): boolean {
    if (this.balance >= amount) {
      this.balance -= amount;
      return true;
    }
    return false;
  }
}