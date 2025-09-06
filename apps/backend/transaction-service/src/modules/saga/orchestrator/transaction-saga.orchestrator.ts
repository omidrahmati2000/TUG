import { Injectable, Logger } from '@nestjs/common';
import { ValidateCardStep } from '../steps/validate-card.step';
import { ValidateOrganizationStep } from '../steps/validate-organization.step';
import { ReserveBalanceStep } from '../steps/reserve-balance.step';
import { UpdateLimitsStep } from '../steps/update-limits.step';
import { CommitTransactionStep } from '../steps/commit-transaction.step';
import { CompensationService } from './compensation.service';

export interface SagaContext {
  transactionId: string;
  cardNumber: string;
  amount: number;
  organizationId?: string;
  cardId?: string;
  reservationId?: string;
  idempotencyKey?: string;
  completedSteps: string[];
}

export interface SagaResult {
  success: boolean;
  transactionId?: string;
  error?: string;
  balanceAfter?: number;
}

@Injectable()
export class TransactionSagaOrchestrator {
  private readonly logger = new Logger(TransactionSagaOrchestrator.name);

  constructor(
    private readonly validateCardStep: ValidateCardStep,
    private readonly validateOrganizationStep: ValidateOrganizationStep,
    private readonly reserveBalanceStep: ReserveBalanceStep,
    private readonly updateLimitsStep: UpdateLimitsStep,
    private readonly commitTransactionStep: CommitTransactionStep,
    private readonly compensationService: CompensationService,
  ) {}

  async executeTransaction(context: SagaContext): Promise<SagaResult> {
    this.logger.log(`Starting transaction saga: ${context.transactionId}`);
    
    try {
      // Step 1: Validate Card
      const cardValidation = await this.validateCardStep.execute(context);
      if (!cardValidation.success) {
        return { success: false, error: cardValidation.error };
      }
      context.cardId = cardValidation.cardId;
      context.organizationId = cardValidation.organizationId;
      context.completedSteps.push('VALIDATE_CARD');

      // Step 2: Validate Organization
      const orgValidation = await this.validateOrganizationStep.execute(context);
      if (!orgValidation.success) {
        await this.compensationService.compensate(context);
        return { success: false, error: orgValidation.error };
      }
      context.completedSteps.push('VALIDATE_ORGANIZATION');

      // Step 3: Reserve Balance
      const balanceReservation = await this.reserveBalanceStep.execute(context);
      if (!balanceReservation.success) {
        await this.compensationService.compensate(context);
        return { success: false, error: balanceReservation.error };
      }
      context.reservationId = balanceReservation.reservationId;
      context.completedSteps.push('RESERVE_BALANCE');

      // Step 4: Update Card Limits
      const limitsUpdate = await this.updateLimitsStep.execute(context);
      if (!limitsUpdate.success) {
        await this.compensationService.compensate(context);
        return { success: false, error: limitsUpdate.error };
      }
      context.completedSteps.push('UPDATE_LIMITS');

      // Step 5: Commit Transaction
      const transactionCommit = await this.commitTransactionStep.execute(context);
      if (!transactionCommit.success) {
        await this.compensationService.compensate(context);
        return { success: false, error: transactionCommit.error };
      }
      context.completedSteps.push('COMMIT_TRANSACTION');

      this.logger.log(`Transaction saga completed successfully: ${context.transactionId}`);
      return {
        success: true,
        transactionId: context.transactionId,
        balanceAfter: transactionCommit.balanceAfter
      };

    } catch (error) {
      this.logger.error(`Transaction saga failed: ${context.transactionId}`, error);
      await this.compensationService.compensate(context);
      return {
        success: false,
        error: error.message || 'Unknown error occurred'
      };
    }
  }
}