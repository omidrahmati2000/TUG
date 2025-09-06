import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { CardsRepository } from './cards.repository';
import { Card, CardStatus } from './card.entity';

/**
 * CardService - Manages fuel cards and their restrictions
 * 
 * This service handles:
 * - Card lifecycle management (creation, activation, blocking)
 * - Limit management and validation
 * - Usage tracking and reset operations
 * - Security features (PIN management, fraud detection)
 * - Business logic validation
 */
@Injectable()
export class CardsService {
  private readonly logger = new Logger(CardsService.name);

  constructor(
    private readonly cardsRepository: CardsRepository,
  ) {}

  /**
   * Creates a new card with specified limits and restrictions
   */
  async createCard(data: {
    organizationId: string;
    cardHolderName: string;
    cardType?: string;
    dailyLimit?: number;
    weeklyLimit?: number;
    monthlyLimit?: number;
    expiryDate?: Date;
  }): Promise<Card> {
    this.logger.log(`Creating new card for organization: ${data.organizationId}`);

    // Business validation
    if (!data.organizationId || !data.cardHolderName) {
      throw new BadRequestException('Organization ID and card holder name are required');
    }

    // Generate unique card number
    let cardNumber: string;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
      cardNumber = Card.generateCardNumber();
      attempts++;
      if (attempts > maxAttempts) {
        throw new BadRequestException('Unable to generate unique card number');
      }
    } while (await this.cardsRepository.cardNumberExists(cardNumber));

    const cardData = Card.create({
      organizationId: data.organizationId,
      cardNumber,
      cardHolderName: data.cardHolderName,
      cardType: data.cardType,
      dailyLimit: data.dailyLimit,
      weeklyLimit: data.weeklyLimit,
      monthlyLimit: data.monthlyLimit,
      expiryDate: data.expiryDate,
    });

    const savedCard = await this.cardsRepository.save(cardData);
    this.logger.log(`Card created successfully: ${savedCard.id} (${savedCard.maskedCardNumber})`);
    
    return savedCard;
  }

  /**
   * Finds card by ID with organization filtering for security
   */
  async findById(cardId: string, organizationId?: string): Promise<Card> {
    if (!cardId) {
      throw new BadRequestException('Card ID is required');
    }

    const card = await this.cardsRepository.findById(cardId);

    if (!card) {
      throw new NotFoundException(`Card not found: ${cardId}`);
    }

    // Security check: ensure organization access
    if (organizationId && card.organizationId !== organizationId) {
      throw new NotFoundException(`Card not found: ${cardId}`);
    }

    return card;
  }

  /**
   * Finds card by card number (used by POS terminals)
   */
  async findByCardNumber(cardNumber: string): Promise<Card> {
    if (!cardNumber) {
      throw new BadRequestException('Card number is required');
    }

    const card = await this.cardsRepository.findByCardNumber(cardNumber);

    if (!card) {
      throw new NotFoundException(`Card not found`);
    }

    return card;
  }

  /**
   * Gets all cards for an organization with pagination
   */
  async findByOrganization(
    organizationId: string,
    page: number = 1,
    limit: number = 20,
    status?: CardStatus
  ): Promise<{ cards: Card[]; total: number }> {
    if (!organizationId) {
      throw new BadRequestException('Organization ID is required');
    }

    // Validate pagination parameters
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 20;

    return this.cardsRepository.findByOrganizationId(organizationId, {
      page,
      limit,
      status,
    });
  }

  /**
   * Validates if a card can process a transaction
   * This is the core business logic for transaction validation
   */
  async validateCardForTransaction(
    cardNumber: string,
    amount: number,
    transactionData?: {
      stationId?: string;
      fuelType?: string;
      location?: string;
    }
  ): Promise<{
    valid: boolean;
    card?: Card;
    reason?: string;
    details?: any;
  }> {
    try {
      // Input validation
      if (!cardNumber || amount <= 0) {
        return {
          valid: false,
          reason: 'Invalid card number or amount',
        };
      }

      const card = await this.findByCardNumber(cardNumber);

      // Use card's built-in validation logic
      const validationResult = card.canProcessTransaction(amount);

      if (!validationResult.allowed) {
        return {
          valid: false,
          card,
          reason: validationResult.reason,
          details: validationResult.details,
        };
      }

      // Additional business rules can be added here
      // For example: station restrictions, fuel type restrictions, etc.
      if (transactionData?.stationId) {
        // TODO: Add station restriction logic if needed
      }

      if (transactionData?.fuelType) {
        // TODO: Add fuel type restriction logic if needed
      }

      return {
        valid: true,
        card,
      };

    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        return {
          valid: false,
          reason: error.message,
        };
      }

      this.logger.error(`Card validation error: ${error.message}`, error.stack);
      return {
        valid: false,
        reason: 'Validation failed',
      };
    }
  }

  /**
   * Updates card usage after successful transaction
   * Should be called only after transaction is confirmed
   */
  async updateCardUsage(
    cardId: string,
    amount: number,
    transactionId: string
  ): Promise<Card> {
    if (!cardId || !transactionId || amount <= 0) {
      throw new BadRequestException('Invalid parameters for usage update');
    }

    const card = await this.findById(cardId);

    // Business logic: Update usage using card's built-in method
    card.updateUsage(amount, new Date());

    // Save the updated card
    const updatedCard = await this.cardsRepository.save(card);

    this.logger.log(
      `Card usage updated: ${cardId} - Transaction: ${transactionId} - Amount: ${amount}, Daily: ${updatedCard.dailyUsage}, Monthly: ${updatedCard.monthlyUsage}`
    );

    return updatedCard;
  }

  /**
   * Activates a card
   */
  async activateCard(cardId: string, organizationId?: string): Promise<Card> {
    const card = await this.findById(cardId, organizationId);
    
    // Business logic: Check if card can be activated
    if (card.status === CardStatus.CANCELLED) {
      throw new BadRequestException('Cannot activate cancelled card');
    }

    card.activate();
    
    const activatedCard = await this.cardsRepository.save(card);
    this.logger.log(`Card activated: ${cardId}`);
    
    return activatedCard;
  }

  /**
   * Blocks a card with reason
   */
  async blockCard(cardId: string, reason: string, organizationId?: string): Promise<Card> {
    if (!reason?.trim()) {
      throw new BadRequestException('Block reason is required');
    }

    const card = await this.findById(cardId, organizationId);
    
    // Business logic: Check if card can be blocked
    if (card.status === CardStatus.CANCELLED) {
      throw new BadRequestException('Cannot block cancelled card');
    }

    card.block(reason);
    
    const blockedCard = await this.cardsRepository.save(card);
    this.logger.log(`Card blocked: ${cardId} - Reason: ${reason}`);
    
    return blockedCard;
  }

  /**
   * Unblocks a card
   */
  async unblockCard(cardId: string, organizationId?: string): Promise<Card> {
    const card = await this.findById(cardId, organizationId);
    
    // Business logic: Check if card can be unblocked
    if (card.status !== CardStatus.BLOCKED) {
      throw new BadRequestException('Card is not blocked');
    }

    card.unblock();
    
    const unblockedCard = await this.cardsRepository.save(card);
    this.logger.log(`Card unblocked: ${cardId}`);
    
    return unblockedCard;
  }

  /**
   * Updates card limits
   */
  async updateCardLimits(
    cardId: string,
    limits: {
      dailyLimit?: number;
      weeklyLimit?: number;
      monthlyLimit?: number;
    },
    organizationId?: string
  ): Promise<Card> {
    // Business validation
    if (limits.dailyLimit !== undefined && limits.dailyLimit < 0) {
      throw new BadRequestException('Daily limit cannot be negative');
    }
    if (limits.weeklyLimit !== undefined && limits.weeklyLimit < 0) {
      throw new BadRequestException('Weekly limit cannot be negative');
    }
    if (limits.monthlyLimit !== undefined && limits.monthlyLimit < 0) {
      throw new BadRequestException('Monthly limit cannot be negative');
    }

    const card = await this.findById(cardId, organizationId);
    
    card.updateLimits(limits);
    
    const updatedCard = await this.cardsRepository.save(card);
    this.logger.log(`Card limits updated: ${cardId}`, limits);
    
    return updatedCard;
  }

  /**
   * Sets or updates PIN for a card
   */
  async setCardPin(cardId: string, pin: string, organizationId?: string): Promise<void> {
    // Business validation
    if (!pin || pin.length < 4 || pin.length > 6) {
      throw new BadRequestException('PIN must be between 4 and 6 digits');
    }

    if (!/^\d+$/.test(pin)) {
      throw new BadRequestException('PIN must contain only digits');
    }

    const card = await this.findById(cardId, organizationId);
    
    await card.setPin(pin);
    
    await this.cardsRepository.save(card);
    this.logger.log(`PIN set for card: ${cardId}`);
  }

  /**
   * Verifies PIN for a card
   */
  async verifyCardPin(cardNumber: string, pin: string): Promise<boolean> {
    if (!pin) {
      throw new BadRequestException('PIN is required');
    }

    const card = await this.findByCardNumber(cardNumber);
    
    const isValid = await card.verifyPin(pin);
    
    if (!isValid) {
      // Save the updated attempt count
      await this.cardsRepository.save(card);
      this.logger.warn(`Invalid PIN attempt for card: ${card.maskedCardNumber}`);
    }
    
    return isValid;
  }

  /**
   * Extends card expiry date
   */
  async extendCard(cardId: string, newExpiryDate: Date, organizationId?: string): Promise<Card> {
    // Business validation
    if (!newExpiryDate || newExpiryDate <= new Date()) {
      throw new BadRequestException('New expiry date must be in the future');
    }

    const card = await this.findById(cardId, organizationId);
    
    // Business logic: Check if card can be extended
    if (card.status === CardStatus.CANCELLED) {
      throw new BadRequestException('Cannot extend cancelled card');
    }

    card.extend(newExpiryDate);
    
    const extendedCard = await this.cardsRepository.save(card);
    this.logger.log(`Card extended: ${cardId} - New expiry: ${newExpiryDate.toISOString()}`);
    
    return extendedCard;
  }

  /**
   * Cancels a card
   */
  async cancelCard(cardId: string, reason: string, organizationId?: string): Promise<Card> {
    if (!reason?.trim()) {
      throw new BadRequestException('Cancellation reason is required');
    }

    const card = await this.findById(cardId, organizationId);
    
    // Business logic: Check if card can be cancelled
    if (card.status === CardStatus.CANCELLED) {
      throw new BadRequestException('Card is already cancelled');
    }

    card.cancel(reason);
    
    const cancelledCard = await this.cardsRepository.save(card);
    this.logger.log(`Card cancelled: ${cardId} - Reason: ${reason}`);
    
    return cancelledCard;
  }

  /**
   * Gets card statistics for an organization
   */
  async getOrganizationCardStats(organizationId: string): Promise<{
    totalCards: number;
    activeCards: number;
    blockedCards: number;
    expiredCards: number;
    cancelledCards: number;
    totalMonthlyUsage: number;
    totalDailyUsage: number;
  }> {
    if (!organizationId) {
      throw new BadRequestException('Organization ID is required');
    }

    return this.cardsRepository.getOrganizationStats(organizationId);
  }

  /**
   * Gets cards near expiry for proactive notifications
   */
  async getCardsNearExpiry(days: number = 30): Promise<Card[]> {
    if (days < 1 || days > 365) {
      throw new BadRequestException('Days must be between 1 and 365');
    }

    return this.cardsRepository.findCardsNearExpiry(days);
  }

  /**
   * Cleanup method to automatically reset daily/monthly limits
   * Should be called by scheduled jobs
   */
  async performScheduledLimitReset(): Promise<{ resetCount: number }> {
    this.logger.log('Starting scheduled limit reset...');

    let resetCount = 0;
    const batchSize = 100;
    let offset = 0;

    while (true) {
      const cards = await this.cardsRepository.findCardsForLimitReset(batchSize, offset);
      
      if (cards.length === 0) {
        break; // No more cards to process
      }

      const updates: Card[] = [];

      for (const card of cards) {
        const wasReset = card.checkAndResetLimits();
        if (wasReset) {
          updates.push(card);
          resetCount++;
        }
      }

      if (updates.length > 0) {
        await this.cardsRepository.saveBatch(updates);
      }

      offset += batchSize;
    }

    this.logger.log(`Scheduled limit reset completed: ${resetCount} cards updated`);
    return { resetCount };
  }

  /**
   * Reset limits for a specific card (manual operation)
   */
  async resetCardLimits(cardId: string): Promise<Card> {
    const card = await this.cardsRepository.findById(cardId);
    
    if (!card) {
      throw new NotFoundException(`Card not found: ${cardId}`);
    }
    
    const wasReset = card.checkAndResetLimits();
    
    if (wasReset) {
      const resetCard = await this.cardsRepository.save(card);
      this.logger.log(`Card limits reset: ${cardId}`);
      return resetCard;
    }
    
    return card;
  }
}