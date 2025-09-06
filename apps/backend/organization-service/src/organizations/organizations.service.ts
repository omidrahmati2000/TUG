import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization, OrganizationStatus } from '../entities/organization.entity';
import { BalanceHistory, OperationType } from '../entities/balance-history.entity';
import { OrganizationsRepository } from './organizations.repository';

/**
 * OrganizationsService - Manages organizations and their balance operations
 * 
 * This service handles:
 * - Organization CRUD operations
 * - Balance management (reserve, confirm, release)
 * - Balance history tracking
 * - Transaction integrity for balance operations
 */
@Injectable()
export class OrganizationsService {
  private readonly logger = new Logger(OrganizationsService.name);

  constructor(
    private readonly organizationsRepository: OrganizationsRepository,
    @InjectRepository(BalanceHistory)
    private readonly balanceHistoryRepository: Repository<BalanceHistory>,
  ) {}

  /**
   * Creates a new organization
   */
  async createOrganization(data: {
    name: string;
    email: string;
    phone?: string;
    address?: string;
    initialBalance?: number;
  }): Promise<Organization> {
    this.logger.log(`Creating new organization: ${data.name}`);

    // Business validation
    if (!data.name || !data.email) {
      throw new BadRequestException('Organization name and email are required');
    }

    // Check for existing organization with same email
    if (await this.organizationsRepository.emailExists(data.email)) {
      throw new BadRequestException('Organization with this email already exists');
    }

    // Check for existing organization with same name
    if (await this.organizationsRepository.nameExists(data.name)) {
      throw new BadRequestException('Organization with this name already exists');
    }

    const organizationData = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      balance: data.initialBalance || 0,
      reservedBalance: 0,
      currency: 'USD',
      status: OrganizationStatus.ACTIVE,
      isActive: true,
    };

    const savedOrganization = await this.organizationsRepository.create(organizationData);

    // Create initial balance history entry if there's an initial balance
    if (data.initialBalance && data.initialBalance > 0) {
      const historyEntry = this.balanceHistoryRepository.create(
        BalanceHistory.createCreditEntry(
          savedOrganization.id,
          data.initialBalance,
          0,
          data.initialBalance,
          'Initial balance'
        )
      );
      await this.balanceHistoryRepository.save(historyEntry);
    }

    this.logger.log(`Organization created successfully: ${savedOrganization.id}`);
    return savedOrganization;
  }

  /**
   * Finds organization by ID
   */
  async findById(organizationId: string): Promise<Organization> {
    if (!organizationId) {
      throw new BadRequestException('Organization ID is required');
    }

    const organization = await this.organizationsRepository.findById(organizationId);

    if (!organization) {
      throw new NotFoundException(`Organization not found: ${organizationId}`);
    }

    return organization;
  }

  /**
   * Finds organization by email
   */
  async findByEmail(email: string): Promise<Organization> {
    if (!email) {
      throw new BadRequestException('Email is required');
    }

    const organization = await this.organizationsRepository.findByEmail(email);

    if (!organization) {
      throw new NotFoundException(`Organization not found: ${email}`);
    }

    return organization;
  }

  /**
   * Gets all organizations with pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 20,
    status?: OrganizationStatus,
    isActive?: boolean
  ): Promise<{ organizations: Organization[]; total: number }> {
    // Business validation
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 20;

    return this.organizationsRepository.findAll({
      page,
      limit,
      status,
      isActive,
    });
  }

  /**
   * Updates organization information
   */
  async updateOrganization(
    organizationId: string,
    updates: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
    }
  ): Promise<Organization> {
    const organization = await this.findById(organizationId);

    if (updates.name) organization.name = updates.name;
    if (updates.email) organization.email = updates.email;
    if (updates.phone !== undefined) organization.phone = updates.phone;
    if (updates.address !== undefined) organization.address = updates.address;

    const updatedOrganization = await this.organizationRepository.save(organization);
    this.logger.log(`Organization updated: ${organizationId}`);

    return updatedOrganization;
  }

  /**
   * Activates an organization
   */
  async activateOrganization(organizationId: string): Promise<Organization> {
    const organization = await this.findById(organizationId);
    
    organization.status = OrganizationStatus.ACTIVE;
    organization.isActive = true;
    
    const activatedOrganization = await this.organizationRepository.save(organization);
    this.logger.log(`Organization activated: ${organizationId}`);
    
    return activatedOrganization;
  }

  /**
   * Suspends an organization
   */
  async suspendOrganization(organizationId: string, reason: string): Promise<Organization> {
    const organization = await this.findById(organizationId);
    
    organization.status = OrganizationStatus.SUSPENDED;
    organization.isActive = false;
    
    const suspendedOrganization = await this.organizationRepository.save(organization);
    this.logger.log(`Organization suspended: ${organizationId} - Reason: ${reason}`);
    
    return suspendedOrganization;
  }

  /**
   * Checks if organization has sufficient balance for the amount
   */
  async checkBalance(organizationId: string, amount: number): Promise<{
    sufficient: boolean;
    availableBalance: number;
    reservedBalance: number;
    totalBalance: number;
  }> {
    const organization = await this.findById(organizationId);
    
    const availableBalance = organization.availableBalance;
    const sufficient = organization.canReserveAmount(amount);
    
    return {
      sufficient,
      availableBalance,
      reservedBalance: organization.reservedBalance,
      totalBalance: organization.balance,
    };
  }

  /**
   * Reserves balance for a transaction
   */
  async reserveBalance(
    organizationId: string,
    amount: number,
    transactionId: string,
    reason?: string
  ): Promise<{
    success: boolean;
    reservationId?: string;
    availableBalance: number;
    reservedBalance: number;
    reason: string;
  }> {
    const organization = await this.findById(organizationId);
    
    const balanceBefore = organization.balance + organization.reservedBalance;
    
    if (!organization.reserveBalance(amount)) {
      return {
        success: false,
        availableBalance: organization.availableBalance,
        reservedBalance: organization.reservedBalance,
        reason: 'Insufficient balance or inactive organization',
      };
    }
    
    await this.organizationsRepository.save(organization);
    
    // Create balance history entry
    const historyEntry = this.balanceHistoryRepository.create(
      BalanceHistory.createReserveEntry(
        organizationId,
        amount,
        balanceBefore,
        organization.balance,
        transactionId,
        reason
      )
    );
    const savedHistory = await this.balanceHistoryRepository.save(historyEntry);
    
    this.logger.log(`Balance reserved: ${organizationId} - Amount: ${amount}`);
    
    return {
      success: true,
      reservationId: savedHistory.id,
      availableBalance: organization.availableBalance,
      reservedBalance: organization.reservedBalance,
      reason: 'Balance reserved successfully',
    };
  }

  /**
   * Confirms a balance reservation (deducts from actual balance)
   */
  async confirmBalance(
    organizationId: string,
    reservationId: string,
    amount: number,
    transactionId: string
  ): Promise<{
    success: boolean;
    newBalance: number;
    balanceHistoryId?: string;
    reason: string;
  }> {
    const organization = await this.findById(organizationId);
    
    const balanceBefore = organization.balance;
    
    if (!organization.confirmReservation(amount)) {
      return {
        success: false,
        newBalance: organization.balance,
        reason: 'Insufficient reserved balance',
      };
    }
    
    await this.organizationsRepository.save(organization);
    
    // Create balance history entry
    const historyEntry = this.balanceHistoryRepository.create(
      BalanceHistory.createConfirmEntry(
        organizationId,
        amount,
        balanceBefore,
        organization.balance,
        transactionId
      )
    );
    const savedHistory = await this.balanceHistoryRepository.save(historyEntry);
    
    this.logger.log(`Balance confirmed: ${organizationId} - Amount: ${amount}`);
    
    return {
      success: true,
      newBalance: organization.balance,
      balanceHistoryId: savedHistory.id,
      reason: 'Balance confirmed successfully',
    };
  }

  /**
   * Releases a balance reservation
   */
  async releaseBalance(
    organizationId: string,
    reservationId: string,
    reason?: string
  ): Promise<{
    success: boolean;
    availableBalance: number;
    reservedBalance: number;
    reason: string;
  }> {
    const organization = await this.findById(organizationId);
    
    // Find the reservation history to get the amount
    const reservation = await this.balanceHistoryRepository.findOne({
      where: { 
        id: reservationId,
        organizationId,
        operationType: OperationType.RESERVE
      }
    });
    
    if (!reservation) {
      return {
        success: false,
        availableBalance: organization.availableBalance,
        reservedBalance: organization.reservedBalance,
        reason: 'Reservation not found',
      };
    }
    
    const balanceBefore = organization.balance;
    
    if (!organization.releaseReservation(reservation.amount)) {
      return {
        success: false,
        availableBalance: organization.availableBalance,
        reservedBalance: organization.reservedBalance,
        reason: 'Cannot release reservation',
      };
    }
    
    await this.organizationsRepository.save(organization);
    
    // Create balance history entry
    const historyEntry = this.balanceHistoryRepository.create(
      BalanceHistory.createReleaseEntry(
        organizationId,
        reservation.amount,
        balanceBefore,
        organization.balance,
        reservation.transactionId || '',
        reason
      )
    );
    await this.balanceHistoryRepository.save(historyEntry);
    
    this.logger.log(`Balance released: ${organizationId} - Amount: ${reservation.amount}`);
    
    return {
      success: true,
      availableBalance: organization.availableBalance,
      reservedBalance: organization.reservedBalance,
      reason: 'Balance released successfully',
    };
  }

  /**
   * Adds balance to an organization (credit operation)
   */
  async addBalance(
    organizationId: string,
    amount: number,
    reason: string,
    transactionId?: string
  ): Promise<Organization> {
    const organization = await this.findById(organizationId);
    
    const balanceBefore = organization.balance;
    organization.addBalance(amount);
    
    const updatedOrganization = await this.organizationRepository.save(organization);
    
    // Create balance history entry
    const historyEntry = this.balanceHistoryRepository.create(
      BalanceHistory.createCreditEntry(
        organizationId,
        amount,
        balanceBefore,
        organization.balance,
        reason,
        transactionId
      )
    );
    await this.balanceHistoryRepository.save(historyEntry);
    
    this.logger.log(`Balance added: ${organizationId} - Amount: ${amount}`);
    
    return updatedOrganization;
  }

  /**
   * Gets balance history for an organization
   */
  async getBalanceHistory(
    organizationId: string,
    options: {
      fromDate?: Date;
      toDate?: Date;
      page?: number;
      limit?: number;
      operationType?: string;
    } = {}
  ): Promise<{
    history: BalanceHistory[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = options.page || 1;
    const limit = Math.min(options.limit || 50, 100);
    const offset = (page - 1) * limit;

    const whereConditions: any = {
      organizationId,
    };

    if (options.fromDate && options.toDate) {
      whereConditions.createdAt = {
        $gte: options.fromDate,
        $lte: options.toDate,
      };
    }

    if (options.operationType) {
      whereConditions.operationType = options.operationType.toUpperCase();
    }

    const [history, total] = await this.balanceHistoryRepository.findAndCount({
      where: whereConditions,
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });

    return {
      history,
      total,
      page,
      limit,
    };
  }
}