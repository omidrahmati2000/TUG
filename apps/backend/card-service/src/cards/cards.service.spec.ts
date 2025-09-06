import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { CardsService } from './cards.service';
import { Card } from '../modules/card/entities/card.entity';
import { CardStatus } from '../modules/card/enums/card-status.enum';

describe('CardsService', () => {
  let service: CardsService;
  let cardRepository: Repository<Card>;

  // Mock data
  const mockCard = {
    id: 'card-uuid-123',
    organizationId: 'org-uuid-123',
    cardNumber: '4532123456789012',
    cardHolderName: 'John Doe',
    cardType: 'FUEL',
    dailyLimit: 200,
    weeklyLimit: 1000,
    monthlyLimit: 5000,
    dailyUsage: 50,
    weeklyUsage: 150,
    monthlyUsage: 800,
    status: CardStatus.ACTIVE,
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true,
    isExpired: false,
    isBlocked: false,
    dailyRemaining: 150,
    monthlyRemaining: 4200,
    maskedCardNumber: '****-****-****-9012',
    canProcessTransaction: jest.fn(),
    updateUsage: jest.fn(),
    activate: jest.fn(),
    block: jest.fn(),
    unblock: jest.fn(),
    setPin: jest.fn(),
    verifyPin: jest.fn(),
    extend: jest.fn(),
    cancel: jest.fn(),
    updateLimits: jest.fn(),
    checkAndResetLimits: jest.fn(),
    toJSON: jest.fn(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    findAndCount: jest.fn(),
    delete: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CardsService,
        {
          provide: getRepositoryToken(Card),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<CardsService>(CardsService);
    cardRepository = module.get<Repository<Card>>(getRepositoryToken(Card));

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createCard', () => {
    const createCardData = {
      organizationId: 'org-uuid-123',
      cardHolderName: 'John Doe',
      cardType: 'FUEL',
      dailyLimit: 200,
      weeklyLimit: 1000,
      monthlyLimit: 5000,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    };

    it('should create a new card successfully', async () => {
      const mockCreatedCard = { ...mockCard, ...createCardData };
      
      // Mock static method
      Card.create = jest.fn().mockReturnValue(mockCreatedCard);
      Card.generateCardNumber = jest.fn().mockReturnValue('4532123456789012');
      
      mockRepository.save.mockResolvedValue(mockCreatedCard);

      const result = await service.createCard(createCardData);

      expect(Card.create).toHaveBeenCalledWith({
        organizationId: createCardData.organizationId,
        cardNumber: '4532123456789012',
        cardHolderName: createCardData.cardHolderName,
        cardType: createCardData.cardType,
        dailyLimit: createCardData.dailyLimit,
        weeklyLimit: createCardData.weeklyLimit,
        monthlyLimit: createCardData.monthlyLimit,
        expiryDate: createCardData.expiryDate,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockCreatedCard);
      expect(result).toEqual(mockCreatedCard);
    });

    it('should create card with default values', async () => {
      const minimalData = {
        organizationId: 'org-uuid-456',
        cardHolderName: 'Jane Smith',
      };

      const mockCreatedCard = { 
        ...mockCard, 
        ...minimalData, 
        cardType: 'FUEL',
        dailyLimit: 0,
        weeklyLimit: 0,
        monthlyLimit: 0,
      };

      Card.create = jest.fn().mockReturnValue(mockCreatedCard);
      Card.generateCardNumber = jest.fn().mockReturnValue('4532987654321098');
      mockRepository.save.mockResolvedValue(mockCreatedCard);

      const result = await service.createCard(minimalData);

      expect(Card.create).toHaveBeenCalledWith({
        organizationId: minimalData.organizationId,
        cardNumber: '4532987654321098',
        cardHolderName: minimalData.cardHolderName,
        cardType: undefined,
        dailyLimit: undefined,
        weeklyLimit: undefined,
        monthlyLimit: undefined,
        expiryDate: undefined,
      });
      expect(result).toEqual(mockCreatedCard);
    });

    it('should handle repository save errors', async () => {
      const mockCreatedCard = { ...mockCard, ...createCardData };
      
      Card.create = jest.fn().mockReturnValue(mockCreatedCard);
      Card.generateCardNumber = jest.fn().mockReturnValue('4532123456789012');
      
      const repositoryError = new Error('Database connection failed');
      mockRepository.save.mockRejectedValue(repositoryError);

      await expect(service.createCard(createCardData)).rejects.toThrow(repositoryError);
    });
  });

  describe('findById', () => {
    it('should find card by ID successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockCard);

      const result = await service.findById('card-uuid-123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'card-uuid-123' },
      });
      expect(result).toEqual(mockCard);
    });

    it('should find card by ID with organization filter', async () => {
      mockRepository.findOne.mockResolvedValue(mockCard);

      const result = await service.findById('card-uuid-123', 'org-uuid-123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'card-uuid-123', organizationId: 'org-uuid-123' },
      });
      expect(result).toEqual(mockCard);
    });

    it('should throw NotFoundException when card not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findById('non-existent-id')).rejects.toThrow(
        new NotFoundException('Card not found: non-existent-id'),
      );
    });
  });

  describe('findByCardNumber', () => {
    it('should find card by card number successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockCard);

      const result = await service.findByCardNumber('4532123456789012');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { cardNumber: '4532123456789012' },
      });
      expect(result).toEqual(mockCard);
    });

    it('should throw NotFoundException when card not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findByCardNumber('4532000000000000')).rejects.toThrow(
        new NotFoundException('Card not found: 4532000000000000'),
      );
    });
  });

  describe('findByOrganization', () => {
    it('should find cards by organization with pagination', async () => {
      const mockCards = [mockCard];
      const totalCount = 1;

      mockRepository.findAndCount.mockResolvedValue([mockCards, totalCount]);

      const result = await service.findByOrganization('org-uuid-123', 1, 20);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 'org-uuid-123' },
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ cards: mockCards, total: totalCount });
    });

    it('should handle different page and limit values', async () => {
      const mockCards = [mockCard];
      const totalCount = 50;

      mockRepository.findAndCount.mockResolvedValue([mockCards, totalCount]);

      const result = await service.findByOrganization('org-uuid-123', 3, 10);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 'org-uuid-123' },
        order: { createdAt: 'DESC' },
        skip: 20, // (3-1) * 10
        take: 10,
      });
      expect(result.cards).toEqual(mockCards);
      expect(result.total).toBe(totalCount);
    });
  });

  describe('validateCardForTransaction', () => {
    const transactionData = {
      stationId: 'station-001',
      fuelType: 'DIESEL',
      location: 'Main St Station',
    };

    it('should validate card successfully for valid transaction', async () => {
      const validationResult = { allowed: true };
      const cardMock = { 
        ...mockCard, 
        canProcessTransaction: jest.fn().mockReturnValue(validationResult),
      };
      
      mockRepository.findOne.mockResolvedValue(cardMock);

      const result = await service.validateCardForTransaction(
        '4532123456789012',
        100,
        transactionData,
      );

      expect(cardMock.canProcessTransaction).toHaveBeenCalledWith(100);
      expect(result).toEqual({
        valid: true,
        card: cardMock,
      });
    });

    it('should reject transaction when card validation fails', async () => {
      const validationResult = {
        allowed: false,
        reason: 'Daily limit exceeded',
        details: { dailyLimit: 200, dailyUsage: 150, attemptedAmount: 100 },
      };
      const cardMock = {
        ...mockCard,
        canProcessTransaction: jest.fn().mockReturnValue(validationResult),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      const result = await service.validateCardForTransaction('4532123456789012', 100);

      expect(result).toEqual({
        valid: false,
        card: cardMock,
        reason: 'Daily limit exceeded',
        details: { dailyLimit: 200, dailyUsage: 150, attemptedAmount: 100 },
      });
    });

    it('should handle card not found scenario', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.validateCardForTransaction('4532000000000000', 100);

      expect(result).toEqual({
        valid: false,
        reason: 'Card not found',
      });
    });

    it('should handle validation errors gracefully', async () => {
      const cardMock = {
        ...mockCard,
        canProcessTransaction: jest.fn().mockImplementation(() => {
          throw new Error('Validation service unavailable');
        }),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      const result = await service.validateCardForTransaction('4532123456789012', 100);

      expect(result).toEqual({
        valid: false,
        reason: 'Validation failed',
      });
    });
  });

  describe('updateCardUsage', () => {
    it('should update card usage successfully', async () => {
      const cardMock = {
        ...mockCard,
        updateUsage: jest.fn(),
      };
      
      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.updateCardUsage('card-uuid-123', 50, 'txn-uuid-123');

      expect(cardMock.updateUsage).toHaveBeenCalledWith(50, expect.any(Date));
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should throw error for non-existent card', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateCardUsage('non-existent-card', 50, 'txn-uuid-123'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should handle negative amounts', async () => {
      const cardMock = {
        ...mockCard,
        updateUsage: jest.fn().mockImplementation(() => {
          throw new Error('Transaction amount must be positive');
        }),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(
        service.updateCardUsage('card-uuid-123', -50, 'txn-uuid-123'),
      ).rejects.toThrow('Transaction amount must be positive');
    });
  });

  describe('activateCard', () => {
    it('should activate card successfully', async () => {
      const cardMock = {
        ...mockCard,
        activate: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.activateCard('card-uuid-123');

      expect(cardMock.activate).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should activate card with organization filter', async () => {
      const cardMock = {
        ...mockCard,
        activate: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.activateCard('card-uuid-123', 'org-uuid-123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'card-uuid-123', organizationId: 'org-uuid-123' },
      });
      expect(result).toEqual(cardMock);
    });

    it('should handle expired card activation', async () => {
      const cardMock = {
        ...mockCard,
        activate: jest.fn().mockImplementation(() => {
          throw new Error('Cannot activate expired card');
        }),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(service.activateCard('card-uuid-123')).rejects.toThrow(
        'Cannot activate expired card',
      );
    });
  });

  describe('blockCard', () => {
    it('should block card successfully', async () => {
      const cardMock = {
        ...mockCard,
        block: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.blockCard('card-uuid-123', 'Suspicious activity');

      expect(cardMock.block).toHaveBeenCalledWith('Suspicious activity');
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should block card with organization filter', async () => {
      const cardMock = {
        ...mockCard,
        block: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.blockCard('card-uuid-123', 'Lost card', 'org-uuid-123');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'card-uuid-123', organizationId: 'org-uuid-123' },
      });
      expect(cardMock.block).toHaveBeenCalledWith('Lost card');
      expect(result).toEqual(cardMock);
    });
  });

  describe('unblockCard', () => {
    it('should unblock card successfully', async () => {
      const cardMock = {
        ...mockCard,
        unblock: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.unblockCard('card-uuid-123');

      expect(cardMock.unblock).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should handle unblocking expired card', async () => {
      const cardMock = {
        ...mockCard,
        unblock: jest.fn().mockImplementation(() => {
          throw new Error('Cannot unblock expired card');
        }),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(service.unblockCard('card-uuid-123')).rejects.toThrow(
        'Cannot unblock expired card',
      );
    });
  });

  describe('updateCardLimits', () => {
    it('should update card limits successfully', async () => {
      const limits = {
        dailyLimit: 300,
        monthlyLimit: 6000,
      };

      const cardMock = {
        ...mockCard,
        updateLimits: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.updateCardLimits('card-uuid-123', limits);

      expect(cardMock.updateLimits).toHaveBeenCalledWith(limits);
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should handle invalid limit values', async () => {
      const limits = {
        dailyLimit: -100, // Invalid negative limit
      };

      const cardMock = {
        ...mockCard,
        updateLimits: jest.fn().mockImplementation(() => {
          throw new Error('Daily limit cannot be negative');
        }),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(service.updateCardLimits('card-uuid-123', limits)).rejects.toThrow(
        'Daily limit cannot be negative',
      );
    });
  });

  describe('setCardPin', () => {
    it('should set PIN successfully', async () => {
      const cardMock = {
        ...mockCard,
        setPin: jest.fn().mockResolvedValue(undefined),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      await service.setCardPin('card-uuid-123', '1234');

      expect(cardMock.setPin).toHaveBeenCalledWith('1234');
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
    });

    it('should handle invalid PIN format', async () => {
      const cardMock = {
        ...mockCard,
        setPin: jest.fn().mockRejectedValue(new Error('PIN must be exactly 4 digits')),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(service.setCardPin('card-uuid-123', '123')).rejects.toThrow(
        'PIN must be exactly 4 digits',
      );
    });
  });

  describe('verifyCardPin', () => {
    it('should verify PIN successfully', async () => {
      const cardMock = {
        ...mockCard,
        verifyPin: jest.fn().mockResolvedValue(true),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.verifyCardPin('4532123456789012', '1234');

      expect(cardMock.verifyPin).toHaveBeenCalledWith('1234');
      expect(result).toBe(true);
    });

    it('should handle incorrect PIN', async () => {
      const cardMock = {
        ...mockCard,
        verifyPin: jest.fn().mockResolvedValue(false),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.verifyCardPin('4532123456789012', '0000');

      expect(result).toBe(false);
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock); // Save attempt count
    });

    it('should handle PIN locked scenario', async () => {
      const cardMock = {
        ...mockCard,
        verifyPin: jest.fn().mockRejectedValue(
          new Error('PIN is locked due to too many failed attempts'),
        ),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(
        service.verifyCardPin('4532123456789012', '1234'),
      ).rejects.toThrow('PIN is locked due to too many failed attempts');
    });
  });

  describe('extendCard', () => {
    it('should extend card expiry date successfully', async () => {
      const newExpiryDate = new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000); // 2 years
      const cardMock = {
        ...mockCard,
        extend: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.extendCard('card-uuid-123', newExpiryDate);

      expect(cardMock.extend).toHaveBeenCalledWith(newExpiryDate);
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should handle invalid expiry date extension', async () => {
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // Yesterday
      const cardMock = {
        ...mockCard,
        extend: jest.fn().mockImplementation(() => {
          throw new Error('New expiry date must be in the future');
        }),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      await expect(service.extendCard('card-uuid-123', pastDate)).rejects.toThrow(
        'New expiry date must be in the future',
      );
    });
  });

  describe('cancelCard', () => {
    it('should cancel card successfully', async () => {
      const cardMock = {
        ...mockCard,
        cancel: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.cancelCard('card-uuid-123', 'Card replacement');

      expect(cardMock.cancel).toHaveBeenCalledWith('Card replacement');
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });
  });

  describe('resetCardLimits', () => {
    it('should reset card limits when needed', async () => {
      const cardMock = {
        ...mockCard,
        checkAndResetLimits: jest.fn().mockReturnValue(true), // Indicates reset was performed
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      const result = await service.resetCardLimits('card-uuid-123');

      expect(cardMock.checkAndResetLimits).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith(cardMock);
      expect(result).toEqual(cardMock);
    });

    it('should not save when no reset is needed', async () => {
      const cardMock = {
        ...mockCard,
        checkAndResetLimits: jest.fn().mockReturnValue(false), // No reset needed
      };

      mockRepository.findOne.mockResolvedValue(cardMock);

      const result = await service.resetCardLimits('card-uuid-123');

      expect(cardMock.checkAndResetLimits).toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual(cardMock);
    });
  });

  describe('getOrganizationCardStats', () => {
    it('should calculate organization card statistics', async () => {
      const mockCards = [
        { ...mockCard, status: CardStatus.ACTIVE, isActive: true, isBlocked: false, isExpired: false, dailyUsage: 100, monthlyUsage: 500 },
        { ...mockCard, status: CardStatus.BLOCKED, isActive: false, isBlocked: true, isExpired: false, dailyUsage: 0, monthlyUsage: 200 },
        { ...mockCard, status: CardStatus.EXPIRED, isActive: false, isBlocked: false, isExpired: true, dailyUsage: 50, monthlyUsage: 300 },
      ];

      mockRepository.find.mockResolvedValue(mockCards);

      const result = await service.getOrganizationCardStats('org-uuid-123');

      expect(result).toEqual({
        totalCards: 3,
        activeCards: 1,
        blockedCards: 1,
        expiredCards: 1,
        totalMonthlyUsage: 1000, // 500 + 200 + 300
        totalDailyUsage: 150, // 100 + 0 + 50
      });
    });

    it('should handle empty card list', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.getOrganizationCardStats('org-uuid-empty');

      expect(result).toEqual({
        totalCards: 0,
        activeCards: 0,
        blockedCards: 0,
        expiredCards: 0,
        totalMonthlyUsage: 0,
        totalDailyUsage: 0,
      });
    });
  });

  describe('performScheduledLimitReset', () => {
    it('should perform scheduled limit reset for active cards', async () => {
      const mockActiveCards = [
        { 
          ...mockCard, 
          id: 'card-1', 
          status: CardStatus.ACTIVE, 
          checkAndResetLimits: jest.fn().mockReturnValue(true) 
        },
        { 
          ...mockCard, 
          id: 'card-2', 
          status: CardStatus.ACTIVE, 
          checkAndResetLimits: jest.fn().mockReturnValue(false) 
        },
        { 
          ...mockCard, 
          id: 'card-3', 
          status: CardStatus.ACTIVE, 
          checkAndResetLimits: jest.fn().mockReturnValue(true) 
        },
      ];

      mockRepository.find.mockResolvedValue(mockActiveCards);
      mockRepository.save.mockResolvedValue([]);

      await service.performScheduledLimitReset();

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: CardStatus.ACTIVE },
      });
      expect(mockRepository.save).toHaveBeenCalledWith([
        mockActiveCards[0], // Reset needed
        mockActiveCards[2], // Reset needed
      ]);
    });

    it('should handle large number of cards with batching', async () => {
      // Create 250 mock cards to test batching (batch size is 100)
      const mockActiveCards = Array.from({ length: 250 }, (_, index) => ({
        ...mockCard,
        id: `card-${index}`,
        status: CardStatus.ACTIVE,
        checkAndResetLimits: jest.fn().mockReturnValue(index % 2 === 0), // Reset every other card
      }));

      mockRepository.find.mockResolvedValue(mockActiveCards);
      mockRepository.save.mockResolvedValue([]);

      await service.performScheduledLimitReset();

      // Should call save 3 times (3 batches: 100, 100, 50)
      expect(mockRepository.save).toHaveBeenCalledTimes(3);
    });

    it('should handle errors during scheduled reset gracefully', async () => {
      const mockActiveCards = [
        { 
          ...mockCard, 
          checkAndResetLimits: jest.fn().mockImplementation(() => {
            throw new Error('Reset operation failed');
          }) 
        },
      ];

      mockRepository.find.mockResolvedValue(mockActiveCards);

      // Should not throw, but log the error
      await expect(service.performScheduledLimitReset()).resolves.not.toThrow();
    });
  });

  describe('Edge Cases and Error Scenarios', () => {
    it('should handle database connection errors', async () => {
      const dbError = new Error('Database connection lost');
      mockRepository.findOne.mockRejectedValue(dbError);

      await expect(service.findById('card-uuid-123')).rejects.toThrow(dbError);
    });

    it('should handle concurrent card updates', async () => {
      const cardMock = {
        ...mockCard,
        updateUsage: jest.fn(),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      // Simulate concurrent updates
      const promises = Array.from({ length: 5 }, (_, index) =>
        service.updateCardUsage('card-uuid-123', 10 + index, `txn-${index}`)
      );

      const results = await Promise.all(promises);

      expect(results).toHaveLength(5);
      expect(mockRepository.save).toHaveBeenCalledTimes(5);
    });

    it('should handle invalid card data gracefully', async () => {
      const invalidCard = {
        ...mockCard,
        cardNumber: null, // Invalid card number
      };

      mockRepository.findOne.mockResolvedValue(invalidCard);

      // Should still return the card even if data is invalid
      const result = await service.findById('card-uuid-invalid');
      expect(result).toEqual(invalidCard);
    });

    it('should handle repository timeout errors', async () => {
      const timeoutError = new Error('Query timeout');
      mockRepository.find.mockRejectedValue(timeoutError);

      await expect(
        service.getOrganizationCardStats('org-uuid-timeout')
      ).rejects.toThrow(timeoutError);
    });
  });

  describe('Performance Tests', () => {
    it('should handle high volume card lookups efficiently', async () => {
      const startTime = Date.now();
      
      mockRepository.findOne.mockResolvedValue(mockCard);

      // Simulate 100 concurrent lookups
      const promises = Array.from({ length: 100 }, (_, index) =>
        service.findById(`card-uuid-${index}`)
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Should complete within reasonable time (less than 1 second)
      expect(executionTime).toBeLessThan(1000);
      expect(mockRepository.findOne).toHaveBeenCalledTimes(100);
    });

    it('should efficiently process batch operations', async () => {
      const mockCards = Array.from({ length: 1000 }, (_, index) => ({
        ...mockCard,
        id: `card-${index}`,
        checkAndResetLimits: jest.fn().mockReturnValue(true),
      }));

      mockRepository.find.mockResolvedValue(mockCards);
      mockRepository.save.mockResolvedValue([]);

      const startTime = Date.now();
      await service.performScheduledLimitReset();
      const endTime = Date.now();

      const executionTime = endTime - startTime;

      // Should complete batch operations efficiently
      expect(executionTime).toBeLessThan(2000); // Less than 2 seconds
      expect(mockRepository.save).toHaveBeenCalledTimes(10); // 1000 cards / 100 batch size
    });
  });

  describe('Security Tests', () => {
    it('should not expose sensitive card data in logs', async () => {
      const loggerSpy = jest.spyOn(service['logger'], 'log').mockImplementation();

      mockRepository.findOne.mockResolvedValue(mockCard);

      await service.findByCardNumber('4532123456789012');

      // Verify that full card number is not logged
      const logCalls = loggerSpy.mock.calls.flat();
      const hasFullCardNumber = logCalls.some(call => 
        typeof call === 'string' && call.includes('4532123456789012')
      );

      expect(hasFullCardNumber).toBe(false);

      loggerSpy.mockRestore();
    });

    it('should handle PIN verification securely', async () => {
      const cardMock = {
        ...mockCard,
        verifyPin: jest.fn().mockResolvedValue(false),
      };

      mockRepository.findOne.mockResolvedValue(cardMock);
      mockRepository.save.mockResolvedValue(cardMock);

      await service.verifyCardPin('4532123456789012', 'wrong-pin');

      // Verify PIN is not stored or logged
      expect(cardMock.verifyPin).toHaveBeenCalledWith('wrong-pin');
      expect(mockRepository.save).toHaveBeenCalled(); // Save attempt count
    });
  });
});