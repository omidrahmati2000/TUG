import { Injectable, Logger } from '@nestjs/common';
import { SagaContext } from '../orchestrator/transaction-saga.orchestrator';
import { CardServiceClient } from '../../integration/card-service/card-service-simple.client';

export interface UpdateLimitsResult {
  success: boolean;
  error?: string;
}

@Injectable()
export class UpdateLimitsStep {
  private readonly logger = new Logger(UpdateLimitsStep.name);

  constructor(private readonly cardServiceClient: CardServiceClient) {}

  async execute(context: SagaContext): Promise<UpdateLimitsResult> {
    this.logger.log(`Updating limits for card: ${context.cardId}, amount: ${context.amount}`);

    try {
      const updateResult = await this.cardServiceClient.updateLimits({
        cardId: context.cardId,
        amount: context.amount,
        transactionId: context.transactionId
      });

      if (!updateResult.success) {
        this.logger.warn(`Limits update failed: ${updateResult.error}`);
        return {
          success: false,
          error: updateResult.error
        };
      }

      this.logger.log(`Limits updated successfully for card: ${context.cardId}`);
      return {
        success: true
      };

    } catch (error) {
      this.logger.error(`Limits update error:`, error);
      return {
        success: false,
        error: 'Limits update service unavailable'
      };
    }
  }
}