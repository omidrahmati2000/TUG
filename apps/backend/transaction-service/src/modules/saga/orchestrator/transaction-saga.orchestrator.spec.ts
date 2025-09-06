import { Test, TestingModule } from '@nestjs/testing';
import { TransactionSagaOrchestrator, SagaContext } from './transaction-saga.orchestrator';
import { ValidateCardStep } from '../steps/validate-card.step';
import { ValidateOrganizationStep } from '../steps/validate-organization.step';
import { ReserveBalanceStep } from '../steps/reserve-balance.step';
import { UpdateLimitsStep } from '../steps/update-limits.step';
import { CommitTransactionStep } from '../steps/commit-transaction.step';
import { CompensationService } from './compensation.service';

describe('TransactionSagaOrchestrator', () => {
  let orchestrator: TransactionSagaOrchestrator;
  let validateCardStep: ValidateCardStep;
  let validateOrganizationStep: ValidateOrganizationStep;
  let reserveBalanceStep: ReserveBalanceStep;
  let updateLimitsStep: UpdateLimitsStep;
  let commitTransactionStep: CommitTransactionStep;
  let compensationService: CompensationService;

  const mockValidateCardStep = {
    execute: jest.fn(),
  };

  const mockValidateOrganizationStep = {
    execute: jest.fn(),
  };

  const mockReserveBalanceStep = {
    execute: jest.fn(),
  };

  const mockUpdateLimitsStep = {
    execute: jest.fn(),
  };

  const mockCommitTransactionStep = {
    execute: jest.fn(),
  };

  const mockCompensationService = {
    compensate: jest.fn(),
  };

  const baseSagaContext: SagaContext = {
    transactionId: 'txn-uuid-123',
    cardNumber: '4532123456789012',
    amount: 50.75,
    completedSteps: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionSagaOrchestrator,
        {
          provide: ValidateCardStep,
          useValue: mockValidateCardStep,
        },
        {
          provide: ValidateOrganizationStep,
          useValue: mockValidateOrganizationStep,
        },
        {
          provide: ReserveBalanceStep,
          useValue: mockReserveBalanceStep,
        },
        {
          provide: UpdateLimitsStep,
          useValue: mockUpdateLimitsStep,
        },
        {
          provide: CommitTransactionStep,
          useValue: mockCommitTransactionStep,
        },
        {
          provide: CompensationService,
          useValue: mockCompensationService,
        },
      ],
    }).compile();

    orchestrator = module.get<TransactionSagaOrchestrator>(TransactionSagaOrchestrator);
    validateCardStep = module.get<ValidateCardStep>(ValidateCardStep);
    validateOrganizationStep = module.get<ValidateOrganizationStep>(ValidateOrganizationStep);
    reserveBalanceStep = module.get<ReserveBalanceStep>(ReserveBalanceStep);
    updateLimitsStep = module.get<UpdateLimitsStep>(UpdateLimitsStep);
    commitTransactionStep = module.get<CommitTransactionStep>(CommitTransactionStep);
    compensationService = module.get<CompensationService>(CompensationService);

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('executeTransaction - Success Flow', () => {
    it('should execute all steps successfully', async () => {
      const context = { ...baseSagaContext };

      // Mock successful step responses
      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: true,
      });

      mockReserveBalanceStep.execute.mockResolvedValue({
        success: true,
        reservationId: 'reservation-uuid-123',
      });

      mockUpdateLimitsStep.execute.mockResolvedValue({
        success: true,
      });

      mockCommitTransactionStep.execute.mockResolvedValue({
        success: true,
        balanceAfter: 949.25,
      });

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: true,
        transactionId: 'txn-uuid-123',
        balanceAfter: 949.25,
      });

      expect(mockValidateCardStep.execute).toHaveBeenCalledWith(context);
      expect(mockValidateOrganizationStep.execute).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        completedSteps: ['VALIDATE_CARD'],
      });
      expect(mockReserveBalanceStep.execute).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION'],
      });
      expect(mockUpdateLimitsStep.execute).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        reservationId: 'reservation-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION', 'RESERVE_BALANCE'],
      });
      expect(mockCommitTransactionStep.execute).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        reservationId: 'reservation-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION', 'RESERVE_BALANCE', 'UPDATE_LIMITS'],
      });

      expect(mockCompensationService.compensate).not.toHaveBeenCalled();
    });
  });

  describe('executeTransaction - Failure Scenarios', () => {
    it('should fail at card validation step', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: false,
        error: 'Card is blocked',
      });

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Card is blocked',
      });

      expect(mockValidateCardStep.execute).toHaveBeenCalledWith(context);
      expect(mockValidateOrganizationStep.execute).not.toHaveBeenCalled();
      expect(mockCompensationService.compensate).not.toHaveBeenCalled();
    });

    it('should fail at organization validation and trigger compensation', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: false,
        error: 'Organization is suspended',
      });

      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Organization is suspended',
      });

      expect(mockValidateCardStep.execute).toHaveBeenCalled();
      expect(mockValidateOrganizationStep.execute).toHaveBeenCalled();
      expect(mockCompensationService.compensate).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        completedSteps: ['VALIDATE_CARD'],
      });
      expect(mockReserveBalanceStep.execute).not.toHaveBeenCalled();
    });

    it('should fail at balance reservation and trigger compensation', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: true,
      });

      mockReserveBalanceStep.execute.mockResolvedValue({
        success: false,
        error: 'Insufficient balance',
      });

      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Insufficient balance',
      });

      expect(mockCompensationService.compensate).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION'],
      });
      expect(mockUpdateLimitsStep.execute).not.toHaveBeenCalled();
    });

    it('should fail at limits update and trigger compensation', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: true,
      });

      mockReserveBalanceStep.execute.mockResolvedValue({
        success: true,
        reservationId: 'reservation-uuid-123',
      });

      mockUpdateLimitsStep.execute.mockResolvedValue({
        success: false,
        error: 'Card limit update failed',
      });

      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Card limit update failed',
      });

      expect(mockCompensationService.compensate).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        reservationId: 'reservation-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION', 'RESERVE_BALANCE'],
      });
      expect(mockCommitTransactionStep.execute).not.toHaveBeenCalled();
    });

    it('should fail at transaction commit and trigger compensation', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: true,
      });

      mockReserveBalanceStep.execute.mockResolvedValue({
        success: true,
        reservationId: 'reservation-uuid-123',
      });

      mockUpdateLimitsStep.execute.mockResolvedValue({
        success: true,
      });

      mockCommitTransactionStep.execute.mockResolvedValue({
        success: false,
        error: 'Transaction commit failed',
      });

      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Transaction commit failed',
      });

      expect(mockCompensationService.compensate).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        reservationId: 'reservation-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION', 'RESERVE_BALANCE', 'UPDATE_LIMITS'],
      });
    });
  });

  describe('executeTransaction - Exception Handling', () => {
    it('should handle unexpected exceptions and trigger compensation', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: true,
      });

      const unexpectedException = new Error('Unexpected network error');
      mockReserveBalanceStep.execute.mockRejectedValue(unexpectedException);
      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Unexpected network error',
      });

      expect(mockCompensationService.compensate).toHaveBeenCalledWith({
        ...context,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
        completedSteps: ['VALIDATE_CARD', 'VALIDATE_ORGANIZATION'],
      });
    });

    it('should handle exceptions with no message', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockRejectedValue(new Error());
      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Unknown error occurred',
      });

      expect(mockCompensationService.compensate).toHaveBeenCalledWith(context);
    });

    it('should handle non-Error exceptions', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockRejectedValue('String error');
      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(context);

      expect(result).toEqual({
        success: false,
        error: 'Unknown error occurred',
      });
    });
  });

  describe('Context Updates', () => {
    it('should properly update context throughout the saga', async () => {
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockImplementation((ctx) => {
        expect(ctx.completedSteps).toEqual([]);
        return Promise.resolve({
          success: true,
          cardId: 'card-uuid-123',
          organizationId: 'org-uuid-123',
        });
      });

      mockValidateOrganizationStep.execute.mockImplementation((ctx) => {
        expect(ctx.cardId).toBe('card-uuid-123');
        expect(ctx.organizationId).toBe('org-uuid-123');
        expect(ctx.completedSteps).toEqual(['VALIDATE_CARD']);
        return Promise.resolve({ success: true });
      });

      mockReserveBalanceStep.execute.mockImplementation((ctx) => {
        expect(ctx.completedSteps).toEqual(['VALIDATE_CARD', 'VALIDATE_ORGANIZATION']);
        return Promise.resolve({
          success: true,
          reservationId: 'reservation-uuid-123',
        });
      });

      mockUpdateLimitsStep.execute.mockImplementation((ctx) => {
        expect(ctx.reservationId).toBe('reservation-uuid-123');
        expect(ctx.completedSteps).toEqual(['VALIDATE_CARD', 'VALIDATE_ORGANIZATION', 'RESERVE_BALANCE']);
        return Promise.resolve({ success: true });
      });

      mockCommitTransactionStep.execute.mockImplementation((ctx) => {
        expect(ctx.completedSteps).toEqual(['VALIDATE_CARD', 'VALIDATE_ORGANIZATION', 'RESERVE_BALANCE', 'UPDATE_LIMITS']);
        return Promise.resolve({
          success: true,
          balanceAfter: 949.25,
        });
      });

      const result = await orchestrator.executeTransaction(context);

      expect(result.success).toBe(true);
    });

    it('should maintain original context immutability', async () => {
      const originalContext = { ...baseSagaContext };
      const context = { ...baseSagaContext };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });

      mockValidateOrganizationStep.execute.mockResolvedValue({
        success: true,
      });

      mockReserveBalanceStep.execute.mockResolvedValue({
        success: true,
        reservationId: 'reservation-uuid-123',
      });

      mockUpdateLimitsStep.execute.mockResolvedValue({
        success: true,
      });

      mockCommitTransactionStep.execute.mockResolvedValue({
        success: true,
        balanceAfter: 949.25,
      });

      await orchestrator.executeTransaction(context);

      // Original context should remain unchanged
      expect(originalContext.completedSteps).toEqual([]);
      expect(originalContext.cardId).toBeUndefined();
      expect(originalContext.organizationId).toBeUndefined();
      expect(originalContext.reservationId).toBeUndefined();
    });
  });

  describe('Logging', () => {
    it('should log saga start and completion', async () => {
      const loggerSpy = jest.spyOn(orchestrator['logger'], 'log').mockImplementation();

      const context = { ...baseSagaContext };

      // Mock all steps to succeed
      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });
      mockValidateOrganizationStep.execute.mockResolvedValue({ success: true });
      mockReserveBalanceStep.execute.mockResolvedValue({ 
        success: true, 
        reservationId: 'reservation-uuid-123' 
      });
      mockUpdateLimitsStep.execute.mockResolvedValue({ success: true });
      mockCommitTransactionStep.execute.mockResolvedValue({ 
        success: true, 
        balanceAfter: 949.25 
      });

      await orchestrator.executeTransaction(context);

      expect(loggerSpy).toHaveBeenCalledWith(
        'Starting transaction saga: txn-uuid-123'
      );
      expect(loggerSpy).toHaveBeenCalledWith(
        'Transaction saga completed successfully: txn-uuid-123'
      );

      loggerSpy.mockRestore();
    });

    it('should log saga failure', async () => {
      const loggerErrorSpy = jest.spyOn(orchestrator['logger'], 'error').mockImplementation();

      const context = { ...baseSagaContext };
      const error = new Error('Test error');

      mockValidateCardStep.execute.mockRejectedValue(error);
      mockCompensationService.compensate.mockResolvedValue();

      await orchestrator.executeTransaction(context);

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        'Transaction saga failed: txn-uuid-123',
        error
      );

      loggerErrorSpy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty context gracefully', async () => {
      const emptyContext = {} as SagaContext;

      mockValidateCardStep.execute.mockRejectedValue(new Error('Invalid context'));
      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(emptyContext);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid context');
    });

    it('should handle context with missing required fields', async () => {
      const incompleteContext = {
        transactionId: 'txn-uuid-123',
        // Missing cardNumber and amount
      } as SagaContext;

      mockValidateCardStep.execute.mockRejectedValue(new Error('Missing required fields'));
      mockCompensationService.compensate.mockResolvedValue();

      const result = await orchestrator.executeTransaction(incompleteContext);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Missing required fields');
    });

    it('should handle very large transaction amounts', async () => {
      const largeAmountContext = {
        ...baseSagaContext,
        amount: 999999.99,
      };

      // Mock all steps to succeed with large amount
      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });
      mockValidateOrganizationStep.execute.mockResolvedValue({ success: true });
      mockReserveBalanceStep.execute.mockResolvedValue({ 
        success: true, 
        reservationId: 'large-reservation' 
      });
      mockUpdateLimitsStep.execute.mockResolvedValue({ success: true });
      mockCommitTransactionStep.execute.mockResolvedValue({ 
        success: true, 
        balanceAfter: 1000.01 
      });

      const result = await orchestrator.executeTransaction(largeAmountContext);

      expect(result.success).toBe(true);
      expect(result.balanceAfter).toBe(1000.01);

      // Verify large amount was passed through all steps
      expect(mockValidateCardStep.execute).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 999999.99 })
      );
    });

    it('should handle concurrent saga executions', async () => {
      const contexts = Array.from({ length: 5 }, (_, index) => ({
        ...baseSagaContext,
        transactionId: `txn-uuid-${index}`,
      }));

      // Mock all steps to succeed for all contexts
      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });
      mockValidateOrganizationStep.execute.mockResolvedValue({ success: true });
      mockReserveBalanceStep.execute.mockResolvedValue({ 
        success: true, 
        reservationId: 'concurrent-reservation' 
      });
      mockUpdateLimitsStep.execute.mockResolvedValue({ success: true });
      mockCommitTransactionStep.execute.mockResolvedValue({ 
        success: true, 
        balanceAfter: 949.25 
      });

      // Execute sagas concurrently
      const promises = contexts.map(context => 
        orchestrator.executeTransaction(context)
      );
      
      const results = await Promise.all(promises);

      // All should succeed
      expect(results).toHaveLength(5);
      results.forEach(result => {
        expect(result.success).toBe(true);
      });

      // Each step should be called 5 times (once per saga)
      expect(mockValidateCardStep.execute).toHaveBeenCalledTimes(5);
      expect(mockValidateOrganizationStep.execute).toHaveBeenCalledTimes(5);
      expect(mockReserveBalanceStep.execute).toHaveBeenCalledTimes(5);
      expect(mockUpdateLimitsStep.execute).toHaveBeenCalledTimes(5);
      expect(mockCommitTransactionStep.execute).toHaveBeenCalledTimes(5);
    });
  });

  describe('Performance Tests', () => {
    it('should execute saga steps efficiently', async () => {
      const context = { ...baseSagaContext };

      // Add small delays to simulate real processing time
      mockValidateCardStep.execute.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          success: true,
          cardId: 'card-uuid-123',
          organizationId: 'org-uuid-123',
        }), 10))
      );

      mockValidateOrganizationStep.execute.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve({ success: true }), 10))
      );

      mockReserveBalanceStep.execute.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve({ 
          success: true, 
          reservationId: 'reservation-uuid-123' 
        }), 10))
      );

      mockUpdateLimitsStep.execute.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve({ success: true }), 10))
      );

      mockCommitTransactionStep.execute.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve({ 
          success: true, 
          balanceAfter: 949.25 
        }), 10))
      );

      const startTime = Date.now();
      const result = await orchestrator.executeTransaction(context);
      const endTime = Date.now();

      const executionTime = endTime - startTime;

      expect(result.success).toBe(true);
      // Should complete within reasonable time (all delays + processing overhead)
      expect(executionTime).toBeLessThan(200); // 50ms delays + 150ms buffer
    });

    it('should handle high volume of saga executions', async () => {
      // Mock all steps to succeed quickly
      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });
      mockValidateOrganizationStep.execute.mockResolvedValue({ success: true });
      mockReserveBalanceStep.execute.mockResolvedValue({ 
        success: true, 
        reservationId: 'bulk-reservation' 
      });
      mockUpdateLimitsStep.execute.mockResolvedValue({ success: true });
      mockCommitTransactionStep.execute.mockResolvedValue({ 
        success: true, 
        balanceAfter: 949.25 
      });

      const startTime = Date.now();

      // Execute 50 sagas concurrently
      const promises = Array.from({ length: 50 }, (_, index) =>
        orchestrator.executeTransaction({
          ...baseSagaContext,
          transactionId: `bulk-txn-${index}`,
        })
      );

      const results = await Promise.all(promises);
      const endTime = Date.now();

      const executionTime = endTime - startTime;

      expect(results).toHaveLength(50);
      results.forEach(result => {
        expect(result.success).toBe(true);
      });

      // Should handle bulk operations efficiently
      expect(executionTime).toBeLessThan(1000); // Less than 1 second for 50 sagas
    });
  });

  describe('Idempotency Key Handling', () => {
    it('should pass idempotency key through all steps', async () => {
      const context = {
        ...baseSagaContext,
        idempotencyKey: 'idempotency-key-123',
      };

      mockValidateCardStep.execute.mockResolvedValue({
        success: true,
        cardId: 'card-uuid-123',
        organizationId: 'org-uuid-123',
      });
      mockValidateOrganizationStep.execute.mockResolvedValue({ success: true });
      mockReserveBalanceStep.execute.mockResolvedValue({ 
        success: true, 
        reservationId: 'reservation-uuid-123' 
      });
      mockUpdateLimitsStep.execute.mockResolvedValue({ success: true });
      mockCommitTransactionStep.execute.mockResolvedValue({ 
        success: true, 
        balanceAfter: 949.25 
      });

      await orchestrator.executeTransaction(context);

      // Verify idempotency key is passed to all steps
      expect(mockValidateCardStep.execute).toHaveBeenCalledWith(
        expect.objectContaining({ idempotencyKey: 'idempotency-key-123' })
      );
      expect(mockValidateOrganizationStep.execute).toHaveBeenCalledWith(
        expect.objectContaining({ idempotencyKey: 'idempotency-key-123' })
      );
      expect(mockReserveBalanceStep.execute).toHaveBeenCalledWith(
        expect.objectContaining({ idempotencyKey: 'idempotency-key-123' })
      );
      expect(mockUpdateLimitsStep.execute).toHaveBeenCalledWith(
        expect.objectContaining({ idempotencyKey: 'idempotency-key-123' })
      );
      expect(mockCommitTransactionStep.execute).toHaveBeenCalledWith(
        expect.objectContaining({ idempotencyKey: 'idempotency-key-123' })
      );
    });
  });
});