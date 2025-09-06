import { Injectable, Logger } from '@nestjs/common';
import { SagaContext } from './transaction-saga.orchestrator';
import { CardServiceClient } from '../../integration/card-service/card-service-simple.client';
import { OrganizationServiceClient } from '../../integration/organization-service/organization-service-simple.client';

@Injectable()
export class CompensationService {
  private readonly logger = new Logger(CompensationService.name);

  constructor(
    private readonly cardServiceClient: CardServiceClient,
    private readonly organizationServiceClient: OrganizationServiceClient,
  ) {}

  async compensate(context: SagaContext): Promise<void> {
    this.logger.warn(`Starting compensation for transaction: ${context.transactionId}`);

    const completedSteps = [...context.completedSteps].reverse();

    for (const step of completedSteps) {
      try {
        await this.compensateStep(step, context);
        this.logger.log(`Compensated step: ${step}`);
      } catch (error) {
        this.logger.error(`Failed to compensate step: ${step}`, error);
        // Continue with other compensations even if one fails
      }
    }

    this.logger.log(`Compensation completed for transaction: ${context.transactionId}`);
  }

  private async compensateStep(step: string, context: SagaContext): Promise<void> {
    switch (step) {
      case 'UPDATE_LIMITS':
        if (context.cardId) {
          await this.cardServiceClient.rollbackLimits({
            cardId: context.cardId,
            amount: context.amount,
            transactionId: context.transactionId
          });
        }
        break;

      case 'RESERVE_BALANCE':
        if (context.organizationId && context.reservationId) {
          await this.organizationServiceClient.releaseBalance({
            organizationId: context.organizationId,
            reservationId: context.reservationId
          });
        }
        break;

      case 'VALIDATE_ORGANIZATION':
      case 'VALIDATE_CARD':
        // These steps don't need compensation as they don't modify data
        break;

      default:
        this.logger.warn(`Unknown step for compensation: ${step}`);
    }
  }
}