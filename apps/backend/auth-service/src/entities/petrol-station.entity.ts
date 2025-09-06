import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';

export enum PetrolStationStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
  SUSPENDED = 'suspended',
}

@Entity('petrol_stations')
@Index(['station_code'], { unique: true })
@Index(['status'])
export class PetrolStation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ 
    type: 'varchar', 
    length: 20, 
    unique: true,
    comment: 'Unique station identifier code' 
  })
  station_code: string;

  @Column({ 
    type: 'varchar', 
    length: 255,
    comment: 'Station name in Persian/English' 
  })
  name: string;

  @Column({ 
    type: 'text',
    comment: 'Complete address of the station' 
  })
  address: string;

  @Column({ 
    type: 'decimal', 
    precision: 10, 
    scale: 8, 
    nullable: true,
    comment: 'GPS latitude coordinate' 
  })
  latitude: number;

  @Column({ 
    type: 'decimal', 
    precision: 11, 
    scale: 8, 
    nullable: true,
    comment: 'GPS longitude coordinate' 
  })
  longitude: number;

  @Column({ 
    type: 'varchar', 
    length: 500, 
    nullable: true,
    comment: 'Webhook URL for transaction notifications' 
  })
  webhook_url: string;

  // TODO: For security reasons, API keys should be encrypted
  // Current implementation stores hashed keys for development
  // Production implementation should use proper encryption (AES-256-GCM)
  // When encryption is implemented, the following changes will be needed:
  // 1. Replace bcrypt with proper encryption/decryption
  // 2. Store encrypted keys instead of hashed ones
  // 3. Update validation logic to decrypt and compare
  // 4. Implement key rotation mechanism
  @Column({ 
    type: 'varchar', 
    length: 255,
    comment: 'Hashed API key for station authentication (TODO: should be encrypted)' 
  })
  api_key: string;

  @Column({
    type: 'enum',
    enum: PetrolStationStatus,
    default: PetrolStationStatus.ACTIVE,
    comment: 'Current status of the station'
  })
  status: PetrolStationStatus;

  @Column({ 
    type: 'varchar', 
    length: 20, 
    nullable: true,
    comment: 'Phone number for contact' 
  })
  phone: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    comment: 'Email address for notifications' 
  })
  email: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    comment: 'Station manager name' 
  })
  manager_name: string;

  @Column({ 
    type: 'json', 
    nullable: true,
    comment: 'Additional metadata like operating hours, fuel types, etc.' 
  })
  metadata: Record<string, any>;

  @CreateDateColumn({ 
    type: 'timestamp', 
    default: () => 'CURRENT_TIMESTAMP' 
  })
  created_at: Date;

  @UpdateDateColumn({ 
    type: 'timestamp', 
    default: () => 'CURRENT_TIMESTAMP' 
  })
  updated_at: Date;

  @BeforeInsert()
  generateId() {
    if (!this.id) {
      this.id = uuidv4();
    }
  }

  @BeforeUpdate()
  updateTimestamp() {
    this.updated_at = new Date();
  }

  // TODO: For security reasons, API keys should be encrypted
  // Current implementation uses bcrypt hash for development
  // Production should use AES-256-GCM or similar encryption
  async setApiKey(plainKey: string): Promise<void> {
    // TODO: Replace with proper encryption (AES-256-GCM or similar)
    // For now, using bcrypt hash which is one-way
    this.api_key = await bcrypt.hash(plainKey, 12);
  }

  async verifyApiKey(plainKey: string): Promise<boolean> {
    // TODO: When encryption is implemented, this should decrypt and compare
    // For now, using bcrypt verification
    return bcrypt.compare(plainKey, this.api_key);
  }

  // Business logic methods
  isActive(): boolean {
    return this.status === PetrolStationStatus.ACTIVE;
  }

  canProcessTransactions(): boolean {
    return this.status === PetrolStationStatus.ACTIVE && !!this.api_key;
  }

  activate(): void {
    this.status = PetrolStationStatus.ACTIVE;
    this.updated_at = new Date();
  }

  deactivate(): void {
    this.status = PetrolStationStatus.INACTIVE;
    this.updated_at = new Date();
  }

  suspend(reason?: string): void {
    this.status = PetrolStationStatus.SUSPENDED;
    if (reason && this.metadata) {
      this.metadata.suspension_reason = reason;
      this.metadata.suspended_at = new Date().toISOString();
    }
    this.updated_at = new Date();
  }

  setMaintenance(): void {
    this.status = PetrolStationStatus.MAINTENANCE;
    this.updated_at = new Date();
  }

  updateLocation(latitude: number, longitude: number): void {
    this.latitude = latitude;
    this.longitude = longitude;
    this.updated_at = new Date();
  }

  updateWebhookUrl(url: string): void {
    this.webhook_url = url;
    this.updated_at = new Date();
  }

  // Static factory method
  static create(data: {
    station_code: string;
    name: string;
    address: string;
    latitude?: number;
    longitude?: number;
    webhook_url?: string;
    phone?: string;
    email?: string;
    manager_name?: string;
    metadata?: Record<string, any>;
  }): PetrolStation {
    const station = new PetrolStation();
    station.id = uuidv4();
    station.station_code = data.station_code;
    station.name = data.name;
    station.address = data.address;
    station.latitude = data.latitude;
    station.longitude = data.longitude;
    station.webhook_url = data.webhook_url;
    station.phone = data.phone;
    station.email = data.email;
    station.manager_name = data.manager_name;
    station.metadata = data.metadata || {};
    station.status = PetrolStationStatus.ACTIVE;
    station.created_at = new Date();
    station.updated_at = new Date();
    
    return station;
  }
}