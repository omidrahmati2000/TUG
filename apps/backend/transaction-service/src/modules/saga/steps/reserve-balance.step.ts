import { Injectable, Logger } from '@nestjs/common';
import { SagaContext } from '../orchestrator/transaction-saga.orchestrator';
import { OrganizationServiceClient } from '../../integration/organization-service/organization-service-simple.client';

export interface ReserveBalanceResult {
  success: boolean;
  reservationId?: string;
  error?: string;
}

@Injectable()
export class ReserveBalanceStep {
  private readonly logger = new Logger(ReserveBalanceStep.name);

  constructor(private readonly organizationServiceClient: OrganizationServiceClient) {}

  async execute(context: SagaContext): Promise<ReserveBalanceResult> {
    this.logger.log(`Reserving balance for organization: ${context.organizationId}, amount: ${context.amount}`);

    try {
      const reservationResult = await this.organizationServiceClient.reserveBalance({
        organizationId: context.organizationId,
        amount: context.amount,
        transactionId: context.transactionId
      });

      if (!reservationResult.success) {
        this.logger.warn(`Balance reservation failed: ${reservationResult.error}`);
        return {
          success: false,
          error: reservationResult.error
        };
      }

      this.logger.log(`Balance reserved successfully: ${reservationResult.reservationId}`);
      return {
        success: true,
        reservationId: reservationResult.reservationId
      };

    } catch (error) {
      this.logger.error(`Balance reservation error:`, error);
      return {
        success: false,
        error: 'Balance reservation service unavailable'
      };
    }
  }
}