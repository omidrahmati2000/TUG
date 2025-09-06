import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { Organization, OrganizationStatus } from '../entities/organization.entity';
import { BalanceHistory, OperationType } from '../entities/balance-history.entity';

describe('OrganizationsService', () => {
  let service: OrganizationsService;
  let organizationRepository: Repository<Organization>;
  let balanceHistoryRepository: Repository<BalanceHistory>;

  // Mock data
  const mockOrganization = {
    id: 'org-uuid-123',
    name: 'Pars Logistics',
    email: 'admin@parslogistics.com',
    phone: '+1-555-0123',
    address: '123 Main St, City, State 12345',
    balance: 1000.00,
    reservedBalance: 100.00,
    currency: 'USD',
    status: OrganizationStatus.ACTIVE,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    availableBalance: 900.00,
    canReserveAmount: jest.fn(),
    reserveBalance: jest.fn(),
    confirmReservation: jest.fn(),
    releaseReservation: jest.fn(),
    addBalance: jest.fn(),
  };

  const mockBalanceHistory = {
    id: 'history-uuid-123',
    organizationId: 'org-uuid-123',
    operationType: OperationType.CREDIT,
    amount: 100.00,
    balanceBefore: 900.00,
    balanceAfter: 1000.00,
    description: 'Test credit',
    transactionId: 'txn-uuid-123',
    createdAt: new Date(),
  };

  const mockOrganizationRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockBalanceHistoryRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    findAndCount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        {
          provide: getRepositoryToken(Organization),
          useValue: mockOrganizationRepository,
        },
        {
          provide: getRepositoryToken(BalanceHistory),
          useValue: mockBalanceHistoryRepository,
        },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);
    organizationRepository = module.get<Repository<Organization>>(getRepositoryToken(Organization));
    balanceHistoryRepository = module.get<Repository<BalanceHistory>>(getRepositoryToken(BalanceHistory));

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrganization', () => {
    const createOrgData = {
      name: 'Test Logistics',
      email: 'test@testlogistics.com',
      phone: '+1-555-0456',
      address: '456 Test Ave',
      initialBalance: 500.00,
    };

    it('should create organization with initial balance', async () => {
      const mockCreatedOrg = { ...mockOrganization, ...createOrgData, balance: 500.00 };
      const mockHistoryEntry = { ...mockBalanceHistory, amount: 500.00 };

      mockOrganizationRepository.create.mockReturnValue(mockCreatedOrg);
      mockOrganizationRepository.save.mockResolvedValue(mockCreatedOrg);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      // Mock static method
      BalanceHistory.createCreditEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const result = await service.createOrganization(createOrgData);

      expect(mockOrganizationRepository.create).toHaveBeenCalledWith({
        name: createOrgData.name,
        email: createOrgData.email,
        phone: createOrgData.phone,
        address: createOrgData.address,
        balance: 500.00,
        reservedBalance: 0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true,
      });

      expect(BalanceHistory.createCreditEntry).toHaveBeenCalledWith(
        mockCreatedOrg.id,
        500.00,
        0,
        500.00,
        'Initial balance'
      );

      expect(result).toEqual(mockCreatedOrg);
    });

    it('should create organization without initial balance', async () => {
      const dataWithoutBalance = {
        name: 'Test Logistics 2',
        email: 'test2@testlogistics.com',
      };

      const mockCreatedOrg = { 
        ...mockOrganization, 
        ...dataWithoutBalance, 
        balance: 0,
        phone: undefined,
        address: undefined,
      };

      mockOrganizationRepository.create.mockReturnValue(mockCreatedOrg);
      mockOrganizationRepository.save.mockResolvedValue(mockCreatedOrg);

      const result = await service.createOrganization(dataWithoutBalance);

      expect(mockOrganizationRepository.create).toHaveBeenCalledWith({
        name: dataWithoutBalance.name,
        email: dataWithoutBalance.email,
        phone: undefined,
        address: undefined,
        balance: 0,
        reservedBalance: 0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true,
      });

      // Should not create history entry for zero balance
      expect(mockBalanceHistoryRepository.create).not.toHaveBeenCalled();
      expect(result).toEqual(mockCreatedOrg);
    });

    it('should handle repository save errors', async () => {
      const mockCreatedOrg = { ...mockOrganization, ...createOrgData };
      mockOrganizationRepository.create.mockReturnValue(mockCreatedOrg);

      const repositoryError = new Error('Database connection failed');
      mockOrganizationRepository.save.mockRejectedValue(repositoryError);

      await expect(service.createOrganization(createOrgData)).rejects.toThrow(repositoryError);
    });
  });

  describe('findById', () => {
    it('should find organization by ID successfully', async () => {
      mockOrganizationRepository.findOne.mockResolvedValue(mockOrganization);

      const result = await service.findById('org-uuid-123');

      expect(mockOrganizationRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'org-uuid-123' },
      });
      expect(result).toEqual(mockOrganization);
    });

    it('should throw NotFoundException when organization not found', async () => {
      mockOrganizationRepository.findOne.mockResolvedValue(null);

      await expect(service.findById('non-existent-id')).rejects.toThrow(
        new NotFoundException('Organization not found: non-existent-id'),
      );
    });
  });

  describe('findByEmail', () => {
    it('should find organization by email successfully', async () => {
      mockOrganizationRepository.findOne.mockResolvedValue(mockOrganization);

      const result = await service.findByEmail('admin@parslogistics.com');

      expect(mockOrganizationRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'admin@parslogistics.com' },
      });
      expect(result).toEqual(mockOrganization);
    });

    it('should throw NotFoundException when organization not found', async () => {
      mockOrganizationRepository.findOne.mockResolvedValue(null);

      await expect(service.findByEmail('nonexistent@test.com')).rejects.toThrow(
        new NotFoundException('Organization not found: nonexistent@test.com'),
      );
    });
  });

  describe('findAll', () => {
    it('should find all organizations with pagination', async () => {
      const mockOrganizations = [mockOrganization];
      const totalCount = 1;

      mockOrganizationRepository.findAndCount.mockResolvedValue([mockOrganizations, totalCount]);

      const result = await service.findAll(1, 20);

      expect(mockOrganizationRepository.findAndCount).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ organizations: mockOrganizations, total: totalCount });
    });

    it('should handle different page and limit values', async () => {
      const mockOrganizations = [mockOrganization];
      const totalCount = 50;

      mockOrganizationRepository.findAndCount.mockResolvedValue([mockOrganizations, totalCount]);

      const result = await service.findAll(3, 10);

      expect(mockOrganizationRepository.findAndCount).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
        skip: 20, // (3-1) * 10
        take: 10,
      });
      expect(result.organizations).toEqual(mockOrganizations);
      expect(result.total).toBe(totalCount);
    });
  });

  describe('updateOrganization', () => {
    it('should update organization successfully', async () => {
      const updates = {
        name: 'Updated Logistics',
        email: 'updated@logistics.com',
        phone: '+1-555-9999',
        address: '999 Updated St',
      };

      const orgMock = { ...mockOrganization };
      const updatedOrg = { ...mockOrganization, ...updates };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(updatedOrg);

      const result = await service.updateOrganization('org-uuid-123', updates);

      expect(orgMock.name).toBe(updates.name);
      expect(orgMock.email).toBe(updates.email);
      expect(orgMock.phone).toBe(updates.phone);
      expect(orgMock.address).toBe(updates.address);
      expect(mockOrganizationRepository.save).toHaveBeenCalledWith(orgMock);
      expect(result).toEqual(updatedOrg);
    });

    it('should handle partial updates', async () => {
      const updates = { name: 'Partially Updated' };
      const orgMock = { ...mockOrganization };
      const updatedOrg = { ...mockOrganization, name: 'Partially Updated' };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(updatedOrg);

      const result = await service.updateOrganization('org-uuid-123', updates);

      expect(orgMock.name).toBe(updates.name);
      expect(result).toEqual(updatedOrg);
    });

    it('should handle undefined values correctly', async () => {
      const updates = { phone: undefined, address: undefined };
      const orgMock = { ...mockOrganization };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);

      await service.updateOrganization('org-uuid-123', updates);

      expect(orgMock.phone).toBeUndefined();
      expect(orgMock.address).toBeUndefined();
    });
  });

  describe('activateOrganization', () => {
    it('should activate organization successfully', async () => {
      const orgMock = { 
        ...mockOrganization, 
        status: OrganizationStatus.SUSPENDED, 
        isActive: false 
      };
      const activatedOrg = { 
        ...orgMock, 
        status: OrganizationStatus.ACTIVE, 
        isActive: true 
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(activatedOrg);

      const result = await service.activateOrganization('org-uuid-123');

      expect(orgMock.status).toBe(OrganizationStatus.ACTIVE);
      expect(orgMock.isActive).toBe(true);
      expect(result).toEqual(activatedOrg);
    });
  });

  describe('suspendOrganization', () => {
    it('should suspend organization successfully', async () => {
      const orgMock = { ...mockOrganization };
      const suspendedOrg = { 
        ...orgMock, 
        status: OrganizationStatus.SUSPENDED, 
        isActive: false 
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(suspendedOrg);

      const result = await service.suspendOrganization('org-uuid-123', 'Payment overdue');

      expect(orgMock.status).toBe(OrganizationStatus.SUSPENDED);
      expect(orgMock.isActive).toBe(false);
      expect(result).toEqual(suspendedOrg);
    });
  });

  describe('checkBalance', () => {
    it('should check balance successfully', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        reservedBalance: 200,
        availableBalance: 800,
        canReserveAmount: jest.fn().mockReturnValue(true),
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);

      const result = await service.checkBalance('org-uuid-123', 500);

      expect(orgMock.canReserveAmount).toHaveBeenCalledWith(500);
      expect(result).toEqual({
        sufficient: true,
        availableBalance: 800,
        reservedBalance: 200,
        totalBalance: 1000,
      });
    });

    it('should detect insufficient balance', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        reservedBalance: 200,
        availableBalance: 800,
        canReserveAmount: jest.fn().mockReturnValue(false),
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);

      const result = await service.checkBalance('org-uuid-123', 1000);

      expect(result).toEqual({
        sufficient: false,
        availableBalance: 800,
        reservedBalance: 200,
        totalBalance: 1000,
      });
    });
  });

  describe('reserveBalance', () => {
    it('should reserve balance successfully', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        reservedBalance: 100,
        availableBalance: 800,
        reserveBalance: jest.fn().mockReturnValue(true),
      };

      const mockHistoryEntry = { ...mockBalanceHistory, id: 'reservation-123' };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createReserveEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const result = await service.reserveBalance(
        'org-uuid-123',
        200,
        'txn-uuid-123',
        'Fuel purchase reservation'
      );

      expect(orgMock.reserveBalance).toHaveBeenCalledWith(200);
      expect(mockOrganizationRepository.save).toHaveBeenCalledWith(orgMock);
      expect(BalanceHistory.createReserveEntry).toHaveBeenCalledWith(
        'org-uuid-123',
        200,
        1100, // balance + reservedBalance before
        1000, // balance after
        'txn-uuid-123',
        'Fuel purchase reservation'
      );

      expect(result).toEqual({
        success: true,
        reservationId: 'reservation-123',
        availableBalance: 800,
        reservedBalance: 100,
        reason: 'Balance reserved successfully',
      });
    });

    it('should fail when balance reservation fails', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 100,
        reservedBalance: 50,
        availableBalance: 50,
        reserveBalance: jest.fn().mockReturnValue(false),
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);

      const result = await service.reserveBalance('org-uuid-123', 200, 'txn-uuid-123');

      expect(result).toEqual({
        success: false,
        availableBalance: 50,
        reservedBalance: 50,
        reason: 'Insufficient balance or inactive organization',
      });

      expect(mockOrganizationRepository.save).not.toHaveBeenCalled();
      expect(mockBalanceHistoryRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('confirmBalance', () => {
    it('should confirm balance reservation successfully', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 900,
        confirmReservation: jest.fn().mockReturnValue(true),
      };

      const mockHistoryEntry = { ...mockBalanceHistory, id: 'confirm-123' };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createConfirmEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const result = await service.confirmBalance(
        'org-uuid-123',
        'reservation-123',
        200,
        'txn-uuid-123'
      );

      expect(orgMock.confirmReservation).toHaveBeenCalledWith(200);
      expect(mockOrganizationRepository.save).toHaveBeenCalledWith(orgMock);

      expect(result).toEqual({
        success: true,
        newBalance: 900,
        balanceHistoryId: 'confirm-123',
        reason: 'Balance confirmed successfully',
      });
    });

    it('should fail when confirmation fails', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        confirmReservation: jest.fn().mockReturnValue(false),
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);

      const result = await service.confirmBalance(
        'org-uuid-123',
        'reservation-123',
        200,
        'txn-uuid-123'
      );

      expect(result).toEqual({
        success: false,
        newBalance: 1000,
        reason: 'Insufficient reserved balance',
      });

      expect(mockOrganizationRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('releaseBalance', () => {
    it('should release balance reservation successfully', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        availableBalance: 800,
        reservedBalance: 100,
        releaseReservation: jest.fn().mockReturnValue(true),
      };

      const mockReservation = {
        id: 'reservation-123',
        organizationId: 'org-uuid-123',
        operationType: OperationType.RESERVE,
        amount: 200,
        transactionId: 'txn-uuid-123',
      };

      const mockHistoryEntry = { ...mockBalanceHistory, id: 'release-123' };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.findOne.mockResolvedValue(mockReservation);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createReleaseEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const result = await service.releaseBalance(
        'org-uuid-123',
        'reservation-123',
        'Transaction cancelled'
      );

      expect(mockBalanceHistoryRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'reservation-123',
          organizationId: 'org-uuid-123',
          operationType: OperationType.RESERVE,
        },
      });

      expect(orgMock.releaseReservation).toHaveBeenCalledWith(200);
      expect(mockOrganizationRepository.save).toHaveBeenCalledWith(orgMock);

      expect(result).toEqual({
        success: true,
        availableBalance: 800,
        reservedBalance: 100,
        reason: 'Balance released successfully',
      });
    });

    it('should fail when reservation not found', async () => {
      const orgMock = {
        ...mockOrganization,
        availableBalance: 800,
        reservedBalance: 100,
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.findOne.mockResolvedValue(null);

      const result = await service.releaseBalance('org-uuid-123', 'non-existent-reservation');

      expect(result).toEqual({
        success: false,
        availableBalance: 800,
        reservedBalance: 100,
        reason: 'Reservation not found',
      });

      expect(mockOrganizationRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when release operation fails', async () => {
      const orgMock = {
        ...mockOrganization,
        availableBalance: 800,
        reservedBalance: 100,
        releaseReservation: jest.fn().mockReturnValue(false),
      };

      const mockReservation = {
        id: 'reservation-123',
        organizationId: 'org-uuid-123',
        operationType: OperationType.RESERVE,
        amount: 200,
        transactionId: 'txn-uuid-123',
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.findOne.mockResolvedValue(mockReservation);

      const result = await service.releaseBalance('org-uuid-123', 'reservation-123');

      expect(result).toEqual({
        success: false,
        availableBalance: 800,
        reservedBalance: 100,
        reason: 'Cannot release reservation',
      });

      expect(mockOrganizationRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('addBalance', () => {
    it('should add balance successfully', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        addBalance: jest.fn(),
      };

      const updatedOrg = { ...orgMock, balance: 1500 };
      const mockHistoryEntry = { ...mockBalanceHistory, amount: 500 };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(updatedOrg);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createCreditEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const result = await service.addBalance(
        'org-uuid-123',
        500,
        'Top-up payment',
        'payment-uuid-123'
      );

      expect(orgMock.addBalance).toHaveBeenCalledWith(500);
      expect(mockOrganizationRepository.save).toHaveBeenCalledWith(orgMock);
      expect(BalanceHistory.createCreditEntry).toHaveBeenCalledWith(
        'org-uuid-123',
        500,
        1000,
        orgMock.balance,
        'Top-up payment',
        'payment-uuid-123'
      );

      expect(result).toEqual(updatedOrg);
    });
  });

  describe('getBalanceHistory', () => {
    it('should get balance history with default options', async () => {
      const mockHistory = [mockBalanceHistory];
      const totalCount = 1;

      mockBalanceHistoryRepository.findAndCount.mockResolvedValue([mockHistory, totalCount]);

      const result = await service.getBalanceHistory('org-uuid-123');

      expect(mockBalanceHistoryRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 'org-uuid-123' },
        order: { createdAt: 'DESC' },
        take: 50,
        skip: 0,
      });

      expect(result).toEqual({
        history: mockHistory,
        total: totalCount,
        page: 1,
        limit: 50,
      });
    });

    it('should get balance history with custom options', async () => {
      const mockHistory = [mockBalanceHistory];
      const totalCount = 10;

      const options = {
        fromDate: new Date('2024-01-01'),
        toDate: new Date('2024-12-31'),
        page: 2,
        limit: 10,
        operationType: 'CREDIT',
      };

      mockBalanceHistoryRepository.findAndCount.mockResolvedValue([mockHistory, totalCount]);

      const result = await service.getBalanceHistory('org-uuid-123', options);

      expect(mockBalanceHistoryRepository.findAndCount).toHaveBeenCalledWith({
        where: {
          organizationId: 'org-uuid-123',
          createdAt: {
            $gte: options.fromDate,
            $lte: options.toDate,
          },
          operationType: 'CREDIT',
        },
        order: { createdAt: 'DESC' },
        take: 10,
        skip: 10, // (2-1) * 10
      });

      expect(result).toEqual({
        history: mockHistory,
        total: totalCount,
        page: 2,
        limit: 10,
      });
    });

    it('should limit maximum page size', async () => {
      const mockHistory = [mockBalanceHistory];
      const totalCount = 1;

      mockBalanceHistoryRepository.findAndCount.mockResolvedValue([mockHistory, totalCount]);

      const result = await service.getBalanceHistory('org-uuid-123', { limit: 200 });

      expect(mockBalanceHistoryRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 'org-uuid-123' },
        order: { createdAt: 'DESC' },
        take: 100, // Maximum limit enforced
        skip: 0,
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors', async () => {
      const dbError = new Error('Database connection lost');
      mockOrganizationRepository.findOne.mockRejectedValue(dbError);

      await expect(service.findById('org-uuid-123')).rejects.toThrow(dbError);
    });

    it('should handle invalid organization data gracefully', async () => {
      const invalidOrg = {
        ...mockOrganization,
        email: null, // Invalid email
      };

      mockOrganizationRepository.findOne.mockResolvedValue(invalidOrg);

      // Should still return the organization even if data is invalid
      const result = await service.findById('org-uuid-invalid');
      expect(result).toEqual(invalidOrg);
    });

    it('should handle repository timeout errors', async () => {
      const timeoutError = new Error('Query timeout');
      mockOrganizationRepository.findAndCount.mockRejectedValue(timeoutError);

      await expect(service.findAll(1, 20)).rejects.toThrow(timeoutError);
    });

    it('should handle balance history creation errors', async () => {
      const orgMock = {
        ...mockOrganization,
        reserveBalance: jest.fn().mockReturnValue(true),
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      
      const historyError = new Error('History creation failed');
      mockBalanceHistoryRepository.save.mockRejectedValue(historyError);

      BalanceHistory.createReserveEntry = jest.fn().mockReturnValue(mockBalanceHistory);
      mockBalanceHistoryRepository.create.mockReturnValue(mockBalanceHistory);

      await expect(
        service.reserveBalance('org-uuid-123', 200, 'txn-uuid-123')
      ).rejects.toThrow(historyError);
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle concurrent balance reservations', async () => {
      const orgMock = {
        ...mockOrganization,
        reserveBalance: jest.fn().mockReturnValue(true),
        availableBalance: 800,
        reservedBalance: 100,
      };

      const mockHistoryEntry = { ...mockBalanceHistory, id: 'concurrent-reservation' };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createReserveEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      // Simulate concurrent reservations
      const promises = Array.from({ length: 5 }, (_, index) =>
        service.reserveBalance('org-uuid-123', 50, `txn-${index}`, `Concurrent reservation ${index}`)
      );

      const results = await Promise.all(promises);

      expect(results).toHaveLength(5);
      results.forEach(result => {
        expect(result.success).toBe(true);
      });

      expect(mockOrganizationRepository.save).toHaveBeenCalledTimes(5);
      expect(mockBalanceHistoryRepository.save).toHaveBeenCalledTimes(5);
    });

    it('should handle concurrent balance operations correctly', async () => {
      const orgMock = {
        ...mockOrganization,
        addBalance: jest.fn(),
        balance: 1000,
      };

      const mockHistoryEntry = { ...mockBalanceHistory };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createCreditEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      // Simulate concurrent balance additions
      const promises = Array.from({ length: 3 }, (_, index) =>
        service.addBalance('org-uuid-123', 100, `Credit ${index}`, `credit-${index}`)
      );

      await Promise.all(promises);

      expect(mockOrganizationRepository.save).toHaveBeenCalledTimes(3);
      expect(mockBalanceHistoryRepository.save).toHaveBeenCalledTimes(3);
    });
  });

  describe('Performance Tests', () => {
    it('should handle high volume organization lookups efficiently', async () => {
      const startTime = Date.now();

      mockOrganizationRepository.findOne.mockResolvedValue(mockOrganization);

      // Simulate 100 concurrent lookups
      const promises = Array.from({ length: 100 }, (_, index) =>
        service.findById(`org-uuid-${index}`)
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Should complete within reasonable time (less than 1 second)
      expect(executionTime).toBeLessThan(1000);
      expect(mockOrganizationRepository.findOne).toHaveBeenCalledTimes(100);
    });

    it('should efficiently process bulk balance operations', async () => {
      const orgMock = {
        ...mockOrganization,
        reserveBalance: jest.fn().mockReturnValue(true),
      };

      const mockHistoryEntry = { ...mockBalanceHistory };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createReserveEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const startTime = Date.now();

      // Process 50 balance reservations
      const promises = Array.from({ length: 50 }, (_, index) =>
        service.reserveBalance('org-uuid-123', 10, `bulk-txn-${index}`)
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Should complete bulk operations efficiently
      expect(executionTime).toBeLessThan(2000); // Less than 2 seconds
      expect(mockOrganizationRepository.save).toHaveBeenCalledTimes(50);
    });
  });

  describe('Security and Data Integrity', () => {
    it('should not expose sensitive organization data in logs', async () => {
      const loggerSpy = jest.spyOn(service['logger'], 'log').mockImplementation();

      mockOrganizationRepository.findOne.mockResolvedValue(mockOrganization);

      await service.findById('org-uuid-123');

      // Verify that sensitive data is not logged
      const logCalls = loggerSpy.mock.calls.flat();
      const hasSensitiveData = logCalls.some(call =>
        typeof call === 'string' && (
          call.includes('admin@parslogistics.com') ||
          call.includes('+1-555-0123')
        )
      );

      expect(hasSensitiveData).toBe(false);

      loggerSpy.mockRestore();
    });

    it('should maintain balance history integrity', async () => {
      const orgMock = {
        ...mockOrganization,
        balance: 1000,
        reserveBalance: jest.fn().mockReturnValue(true),
      };

      const mockHistoryEntry = {
        ...mockBalanceHistory,
        balanceBefore: 1000,
        balanceAfter: 800,
        amount: 200,
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createReserveEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      await service.reserveBalance('org-uuid-123', 200, 'txn-uuid-123');

      expect(BalanceHistory.createReserveEntry).toHaveBeenCalledWith(
        'org-uuid-123',
        200,
        1100, // total balance before (balance + reserved)
        1000, // balance after operation
        'txn-uuid-123',
        undefined
      );
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero amount operations', async () => {
      const orgMock = {
        ...mockOrganization,
        addBalance: jest.fn(),
      };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockBalanceHistory);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockBalanceHistory);

      BalanceHistory.createCreditEntry = jest.fn().mockReturnValue(mockBalanceHistory);

      await service.addBalance('org-uuid-123', 0, 'Zero amount test');

      expect(orgMock.addBalance).toHaveBeenCalledWith(0);
    });

    it('should handle very large balance amounts', async () => {
      const largeAmount = 999999999.99;
      const orgMock = {
        ...mockOrganization,
        reserveBalance: jest.fn().mockReturnValue(true),
        availableBalance: largeAmount,
      };

      const mockHistoryEntry = { ...mockBalanceHistory, amount: largeAmount };

      mockOrganizationRepository.findOne.mockResolvedValue(orgMock);
      mockOrganizationRepository.save.mockResolvedValue(orgMock);
      mockBalanceHistoryRepository.create.mockReturnValue(mockHistoryEntry);
      mockBalanceHistoryRepository.save.mockResolvedValue(mockHistoryEntry);

      BalanceHistory.createReserveEntry = jest.fn().mockReturnValue(mockHistoryEntry);

      const result = await service.reserveBalance('org-uuid-123', largeAmount, 'large-txn');

      expect(result.success).toBe(true);
      expect(orgMock.reserveBalance).toHaveBeenCalledWith(largeAmount);
    });
  });
});