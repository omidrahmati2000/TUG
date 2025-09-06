import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Card, CardStatus } from '../cards/card.entity';

@Injectable()
export class CardSeeder {
  private readonly logger = new Logger(CardSeeder.name);

  constructor(
    @InjectRepository(Card)
    private readonly cardRepository: Repository<Card>,
  ) {}

  async seed() {
    this.logger.log('Starting card seeding...');

    const sampleCards = [
      {
        organizationId: 'org-fake-uuid-for-pars-logistics', // This should match the auth service seeded org
        cardNumber: '4532123456780001',
        cardHolderName: 'Ahmad Rezaei',
        cardType: 'FUEL',
        dailyLimit: 500.0,
        monthlyLimit: 15000.0,
        weeklyLimit: 3500.0,
        expiryDate: new Date(2026, 11, 31), // December 31, 2026
        status: CardStatus.ACTIVE,
      },
      {
        organizationId: 'org-fake-uuid-for-pars-logistics',
        cardNumber: '4532123456780002',
        cardHolderName: 'Maryam Hosseini',
        cardType: 'FUEL',
        dailyLimit: 300.0,
        monthlyLimit: 9000.0,
        weeklyLimit: 2100.0,
        expiryDate: new Date(2026, 11, 31),
        status: CardStatus.ACTIVE,
      },
      {
        organizationId: 'org-fake-uuid-for-pars-logistics',
        cardNumber: '4532123456780003',
        cardHolderName: 'Ali Mohammadi',
        cardType: 'FUEL',
        dailyLimit: 400.0,
        monthlyLimit: 12000.0,
        weeklyLimit: 2800.0,
        expiryDate: new Date(2026, 11, 31),
        status: CardStatus.INACTIVE, // Not yet activated
      },
      {
        organizationId: 'org-fake-uuid-for-test-org-2',
        cardNumber: '4532123456780004',
        cardHolderName: 'Sara Karimi',
        cardType: 'FUEL',
        dailyLimit: 250.0,
        monthlyLimit: 7500.0,
        weeklyLimit: 1750.0,
        expiryDate: new Date(2026, 11, 31),
        status: CardStatus.ACTIVE,
      },
    ];

    for (const cardData of sampleCards) {
      const existingCard = await this.cardRepository.findOne({
        where: { cardNumber: cardData.cardNumber },
      });

      if (!existingCard) {
        // Create card using the Card entity's factory method
        const card = Card.create({
          organizationId: cardData.organizationId,
          cardNumber: cardData.cardNumber,
          cardHolderName: cardData.cardHolderName,
          cardType: cardData.cardType,
          dailyLimit: cardData.dailyLimit,
          monthlyLimit: cardData.monthlyLimit,
          weeklyLimit: cardData.weeklyLimit,
          expiryDate: cardData.expiryDate,
        });

        // Set status
        if (cardData.status === CardStatus.ACTIVE) {
          card.activate();
        }

        const savedCard = await this.cardRepository.save(card);
        this.logger.log(`Created card: ${cardData.cardNumber} for ${cardData.cardHolderName}`);
      }
    }

    this.logger.log('Card seeding completed');
  }
}