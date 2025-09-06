import { Injectable, Logger } from '@nestjs/common';
import { SagaContext } from '../orchestrator/transaction-saga.orchestrator';
import { OrganizationServiceClient } from '../../integration/organization-service/organization-service-simple.client';

export interface ValidateOrganizationResult {
  success: boolean;
  currentBalance?: number;
  error?: string;
}

@Injectable()
export class ValidateOrganizationStep {
  private readonly logger = new Logger(ValidateOrganizationStep.name);

  constructor(private readonly organizationServiceClient: OrganizationServiceClient) {}

  async execute(context: SagaContext): Promise<ValidateOrganizationResult> {
    this.logger.log(`Validating organization: ${context.organizationId} for transaction: ${context.transactionId}`);

    try {
      const validationResult = await this.organizationServiceClient.validateOrganization({
        organizationId: context.organizationId,
        amount: context.amount,
        transactionId: context.transactionId
      });

      if (!validationResult.success) {
        this.logger.warn(`Organization validation failed: ${validationResult.error}`);
        return {
          success: false,
          error: validationResult.error
        };
      }

      this.logger.log(`Organization validated successfully: ${context.organizationId}`);
      return {
        success: true,
        currentBalance: validationResult.currentBalance
      };

    } catch (error) {
      this.logger.error(`Organization validation error for ${context.organizationId}:`, error);
      return {
        success: false,
        error: 'Organization validation service unavailable'
      };
    }
  }
}