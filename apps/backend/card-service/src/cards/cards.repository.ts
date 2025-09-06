import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, UpdateResult, DeleteResult, FindManyOptions } from 'typeorm';
import { Card, CardStatus } from './card.entity';

@Injectable()
export class CardsRepository {
  constructor(
    @InjectRepository(Card)
    private readonly repository: Repository<Card>,
  ) {}

  async findById(id: string): Promise<Card | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByCardNumber(cardNumber: string): Promise<Card | null> {
    return this.repository.findOne({ where: { cardNumber } });
  }

  async findByOrganizationId(
    organizationId: string,
    options?: {
      page?: number;
      limit?: number;
      status?: CardStatus;
    }
  ): Promise<{ cards: Card[]; total: number }> {
    const whereClause: any = { organizationId };
    if (options?.status) {
      whereClause.status = options.status;
    }

    const queryOptions: FindManyOptions<Card> = {
      where: whereClause,
      order: { createdAt: 'DESC' },
    };

    if (options?.page && options?.limit) {
      queryOptions.skip = (options.page - 1) * options.limit;
      queryOptions.take = options.limit;
    }

    const [cards, total] = await this.repository.findAndCount(queryOptions);
    return { cards, total };
  }

  async findByStatus(status: CardStatus): Promise<Card[]> {
    return this.repository.find({ where: { status } });
  }

  async findActiveCards(): Promise<Card[]> {
    return this.repository.find({
      where: { status: CardStatus.ACTIVE },
    });
  }

  async findExpiredCards(): Promise<Card[]> {
    return this.repository
      .createQueryBuilder('card')
      .where('card.expiryDate < :now', { now: new Date() })
      .andWhere('card.status != :cancelled', { cancelled: CardStatus.CANCELLED })
      .getMany();
  }

  async findCardsNearExpiry(days: number = 30): Promise<Card[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.repository
      .createQueryBuilder('card')
      .where('card.expiryDate BETWEEN :now AND :futureDate', {
        now: new Date(),
        futureDate,
      })
      .andWhere('card.status = :active', { active: CardStatus.ACTIVE })
      .getMany();
  }

  async findCardsByIdList(ids: string[]): Promise<Card[]> {
    return this.repository
      .createQueryBuilder('card')
      .where('card.id IN (:...ids)', { ids })
      .getMany();
  }

  async findCardsByUsageAbove(
    organizationId: string,
    usageType: 'daily' | 'monthly',
    threshold: number
  ): Promise<Card[]> {
    const field = usageType === 'daily' ? 'dailyUsage' : 'monthlyUsage';
    
    return this.repository
      .createQueryBuilder('card')
      .where(`card.${field} > :threshold`, { threshold })
      .andWhere('card.organizationId = :organizationId', { organizationId })
      .getMany();
  }

  async create(cardData: Partial<Card>): Promise<Card> {
    const card = this.repository.create(cardData);
    return this.repository.save(card);
  }

  async save(card: Card): Promise<Card> {
    return this.repository.save(card);
  }

  async saveBatch(cards: Card[]): Promise<Card[]> {
    return this.repository.save(cards);
  }

  async update(id: string, updateData: Partial<Card>): Promise<UpdateResult> {
    return this.repository.update(id, updateData);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.repository.delete(id);
  }

  async softDelete(id: string): Promise<UpdateResult> {
    return this.repository.softDelete(id);
  }

  async count(options?: FindManyOptions<Card>): Promise<number> {
    return this.repository.count(options);
  }

  async countByOrganization(organizationId: string): Promise<number> {
    return this.repository.count({ where: { organizationId } });
  }

  async countByStatus(status: CardStatus): Promise<number> {
    return this.repository.count({ where: { status } });
  }

  async countByOrganizationAndStatus(
    organizationId: string,
    status: CardStatus
  ): Promise<number> {
    return this.repository.count({
      where: { organizationId, status },
    });
  }

  async getTotalUsageByOrganization(
    organizationId: string,
    usageType: 'daily' | 'monthly'
  ): Promise<number> {
    const field = usageType === 'daily' ? 'dailyUsage' : 'monthlyUsage';
    
    const result = await this.repository
      .createQueryBuilder('card')
      .select(`SUM(card.${field})`, 'total')
      .where('card.organizationId = :organizationId', { organizationId })
      .getRawOne();

    return parseFloat(result?.total || '0');
  }

  async findCardsForLimitReset(batchSize: number = 100, offset: number = 0): Promise<Card[]> {
    return this.repository
      .createQueryBuilder('card')
      .where('card.status = :status', { status: CardStatus.ACTIVE })
      .orderBy('card.id')
      .skip(offset)
      .take(batchSize)
      .getMany();
  }

  async getOrganizationStats(organizationId: string): Promise<{
    totalCards: number;
    activeCards: number;
    blockedCards: number;
    expiredCards: number;
    cancelledCards: number;
    totalDailyUsage: number;
    totalMonthlyUsage: number;
  }> {
    const [
      totalCards,
      activeCards,
      blockedCards,
      expiredCards,
      cancelledCards,
      dailyUsage,
      monthlyUsage,
    ] = await Promise.all([
      this.countByOrganization(organizationId),
      this.countByOrganizationAndStatus(organizationId, CardStatus.ACTIVE),
      this.countByOrganizationAndStatus(organizationId, CardStatus.BLOCKED),
      this.countByOrganizationAndStatus(organizationId, CardStatus.EXPIRED),
      this.countByOrganizationAndStatus(organizationId, CardStatus.CANCELLED),
      this.getTotalUsageByOrganization(organizationId, 'daily'),
      this.getTotalUsageByOrganization(organizationId, 'monthly'),
    ]);

    return {
      totalCards,
      activeCards,
      blockedCards,
      expiredCards,
      cancelledCards,
      totalDailyUsage: dailyUsage,
      totalMonthlyUsage: monthlyUsage,
    };
  }

  async findAll(options?: FindManyOptions<Card>): Promise<Card[]> {
    return this.repository.find(options);
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.repository.count({ where: { id } });
    return count > 0;
  }

  async cardNumberExists(cardNumber: string): Promise<boolean> {
    const count = await this.repository.count({ where: { cardNumber } });
    return count > 0;
  }
}