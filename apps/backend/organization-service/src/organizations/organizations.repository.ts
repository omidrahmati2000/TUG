import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, UpdateResult, DeleteResult, FindManyOptions, Between } from 'typeorm';
import { Organization, OrganizationStatus } from '../entities/organization.entity';

@Injectable()
export class OrganizationsRepository {
  constructor(
    @InjectRepository(Organization)
    private readonly repository: Repository<Organization>,
  ) {}

  async findById(id: string): Promise<Organization | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<Organization | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findByName(name: string): Promise<Organization | null> {
    return this.repository.findOne({ where: { name } });
  }

  async findByStatus(status: OrganizationStatus): Promise<Organization[]> {
    return this.repository.find({ where: { status } });
  }

  async findActiveOrganizations(): Promise<Organization[]> {
    return this.repository.find({
      where: { 
        status: OrganizationStatus.ACTIVE,
        isActive: true 
      },
    });
  }

  async findAll(options?: {
    page?: number;
    limit?: number;
    status?: OrganizationStatus;
    isActive?: boolean;
  }): Promise<{ organizations: Organization[]; total: number }> {
    const whereClause: any = {};
    
    if (options?.status) {
      whereClause.status = options.status;
    }
    
    if (options?.isActive !== undefined) {
      whereClause.isActive = options.isActive;
    }

    const queryOptions: FindManyOptions<Organization> = {
      where: whereClause,
      order: { createdAt: 'DESC' },
    };

    if (options?.page && options?.limit) {
      queryOptions.skip = (options.page - 1) * options.limit;
      queryOptions.take = options.limit;
    }

    const [organizations, total] = await this.repository.findAndCount(queryOptions);
    return { organizations, total };
  }

  async findWithLowBalance(threshold: number): Promise<Organization[]> {
    return this.repository
      .createQueryBuilder('org')
      .where('org.balance < :threshold', { threshold })
      .andWhere('org.status = :status', { status: OrganizationStatus.ACTIVE })
      .orderBy('org.balance', 'ASC')
      .getMany();
  }

  async findByBalanceRange(minBalance: number, maxBalance: number): Promise<Organization[]> {
    return this.repository
      .createQueryBuilder('org')
      .where('org.balance BETWEEN :minBalance AND :maxBalance', { 
        minBalance, 
        maxBalance 
      })
      .orderBy('org.balance', 'DESC')
      .getMany();
  }

  async findByCreationDateRange(fromDate: Date, toDate: Date): Promise<Organization[]> {
    return this.repository.find({
      where: {
        createdAt: Between(fromDate, toDate),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async create(organizationData: Partial<Organization>): Promise<Organization> {
    const organization = this.repository.create(organizationData);
    return this.repository.save(organization);
  }

  async save(organization: Organization): Promise<Organization> {
    return this.repository.save(organization);
  }

  async saveBatch(organizations: Organization[]): Promise<Organization[]> {
    return this.repository.save(organizations);
  }

  async update(id: string, updateData: Partial<Organization>): Promise<UpdateResult> {
    return this.repository.update(id, updateData);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.repository.delete(id);
  }

  async softDelete(id: string): Promise<UpdateResult> {
    return this.repository.softDelete(id);
  }

  async count(options?: FindManyOptions<Organization>): Promise<number> {
    return this.repository.count(options);
  }

  async countByStatus(status: OrganizationStatus): Promise<number> {
    return this.repository.count({ where: { status } });
  }

  async countActiveOrganizations(): Promise<number> {
    return this.repository.count({
      where: {
        status: OrganizationStatus.ACTIVE,
        isActive: true,
      },
    });
  }

  async getTotalBalance(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('org')
      .select('SUM(org.balance)', 'total')
      .where('org.status = :status', { status: OrganizationStatus.ACTIVE })
      .getRawOne();

    return parseFloat(result?.total || '0');
  }

  async getTotalReservedBalance(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('org')
      .select('SUM(org.reservedBalance)', 'total')
      .where('org.status = :status', { status: OrganizationStatus.ACTIVE })
      .getRawOne();

    return parseFloat(result?.total || '0');
  }

  async getBalanceStatistics(): Promise<{
    totalBalance: number;
    totalReservedBalance: number;
    totalAvailableBalance: number;
    averageBalance: number;
    organizationCount: number;
  }> {
    const result = await this.repository
      .createQueryBuilder('org')
      .select([
        'SUM(org.balance) as totalBalance',
        'SUM(org.reservedBalance) as totalReservedBalance',
        'AVG(org.balance) as averageBalance',
        'COUNT(org.id) as organizationCount',
      ])
      .where('org.status = :status', { status: OrganizationStatus.ACTIVE })
      .getRawOne();

    const totalBalance = parseFloat(result?.totalBalance || '0');
    const totalReservedBalance = parseFloat(result?.totalReservedBalance || '0');
    
    return {
      totalBalance,
      totalReservedBalance,
      totalAvailableBalance: totalBalance - totalReservedBalance,
      averageBalance: parseFloat(result?.averageBalance || '0'),
      organizationCount: parseInt(result?.organizationCount || '0'),
    };
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.repository.count({ where: { id } });
    return count > 0;
  }

  async emailExists(email: string): Promise<boolean> {
    const count = await this.repository.count({ where: { email } });
    return count > 0;
  }

  async nameExists(name: string): Promise<boolean> {
    const count = await this.repository.count({ where: { name } });
    return count > 0;
  }

  async findTopByBalance(limit: number = 10): Promise<Organization[]> {
    return this.repository.find({
      where: { status: OrganizationStatus.ACTIVE },
      order: { balance: 'DESC' },
      take: limit,
    });
  }

  async findRecentlyCreated(days: number = 30): Promise<Organization[]> {
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);

    return this.repository
      .createQueryBuilder('org')
      .where('org.createdAt >= :dateThreshold', { dateThreshold })
      .orderBy('org.createdAt', 'DESC')
      .getMany();
  }

  async findInactiveOrganizations(): Promise<Organization[]> {
    return this.repository.find({
      where: [
        { status: OrganizationStatus.INACTIVE },
        { status: OrganizationStatus.SUSPENDED },
        { isActive: false },
      ],
      order: { updatedAt: 'DESC' },
    });
  }
}