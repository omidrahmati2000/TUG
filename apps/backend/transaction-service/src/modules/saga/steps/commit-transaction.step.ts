import { Injectable, Logger } from '@nestjs/common';
import { SagaContext } from '../orchestrator/transaction-saga.orchestrator';
import { OrganizationServiceClient } from '../../integration/organization-service/organization-service-simple.client';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Transaction } from '../../transaction/entities/transaction.entity';
import { TransactionStatus } from '../../transaction/enums/transaction-status.enum';

export interface CommitTransactionResult {
  success: boolean;
  balanceAfter?: number;
  error?: string;
}

@Injectable()
export class CommitTransactionStep {
  private readonly logger = new Logger(CommitTransactionStep.name);

  constructor(
    private readonly organizationServiceClient: OrganizationServiceClient,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async execute(context: SagaContext): Promise<CommitTransactionResult> {
    this.logger.log(`Committing transaction: ${context.transactionId}`);

    try {
      // First commit the balance reservation
      const commitResult = await this.organizationServiceClient.commitBalance({
        organizationId: context.organizationId,
        reservationId: context.reservationId,
        transactionId: context.transactionId
      });

      if (!commitResult.success) {
        this.logger.warn(`Balance commit failed: ${commitResult.error}`);
        return {
          success: false,
          error: commitResult.error
        };
      }

      // Update transaction status to approved
      await this.transactionRepository.update(context.transactionId, {
        status: TransactionStatus.APPROVED,
        processedAt: new Date()
      });

      this.logger.log(`Transaction committed successfully: ${context.transactionId}`);
      return {
        success: true,
        balanceAfter: commitResult.balanceAfter
      };

    } catch (error) {
      this.logger.error(`Transaction commit error:`, error);
      return {
        success: false,
        error: 'Transaction commit service unavailable'
      };
    }
  }
}