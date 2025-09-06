import { Injectable, Logger } from '@nestjs/common';
import { SagaContext } from '../orchestrator/transaction-saga.orchestrator';
import { CardServiceClient } from '../../integration/card-service/card-service-simple.client';

export interface ValidateCardResult {
  success: boolean;
  cardId?: string;
  organizationId?: string;
  error?: string;
}

@Injectable()
export class ValidateCardStep {
  private readonly logger = new Logger(ValidateCardStep.name);

  constructor(private readonly cardServiceClient: CardServiceClient) {}

  async execute(context: SagaContext): Promise<ValidateCardResult> {
    this.logger.log(`Validating card: ${context.cardNumber} for transaction: ${context.transactionId}`);

    try {
      const validationResult = await this.cardServiceClient.validateCard({
        cardNumber: context.cardNumber,
        amount: context.amount,
        transactionId: context.transactionId
      });

      if (!validationResult.success) {
        this.logger.warn(`Card validation failed: ${validationResult.error}`);
        return {
          success: false,
          error: validationResult.error
        };
      }

      this.logger.log(`Card validated successfully: ${context.cardNumber}`);
      return {
        success: true,
        cardId: validationResult.cardId,
        organizationId: validationResult.organizationId
      };

    } catch (error) {
      this.logger.error(`Card validation error for ${context.cardNumber}:`, error);
      return {
        success: false,
        error: 'Card validation service unavailable'
      };
    }
  }
}