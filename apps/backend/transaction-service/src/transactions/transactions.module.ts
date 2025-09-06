import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { TransactionsRepository } from './transactions.repository';
import { Transaction } from '../modules/transaction/entities/transaction.entity';
import { TransactionSagaOrchestrator } from '../modules/saga/orchestrator/transaction-saga.orchestrator';
import { CompensationService } from '../modules/saga/orchestrator/compensation.service';
import { ValidateCardStep } from '../modules/saga/steps/validate-card.step';
import { ValidateOrganizationStep } from '../modules/saga/steps/validate-organization.step';
import { ReserveBalanceStep } from '../modules/saga/steps/reserve-balance.step';
import { UpdateLimitsStep } from '../modules/saga/steps/update-limits.step';
import { CommitTransactionStep } from '../modules/saga/steps/commit-transaction.step';
import { CardServiceClient } from '../modules/integration/card-service/card-service-simple.client';
import { OrganizationServiceClient } from '../modules/integration/organization-service/organization-service-simple.client';
import { IdempotencyService } from '../modules/idempotency/idempotency.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction]),
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 3,
    }),
  ],
  controllers: [TransactionsController],
  providers: [
    TransactionsService,
    TransactionsRepository,
    TransactionSagaOrchestrator,
    CompensationService,
    ValidateCardStep,
    ValidateOrganizationStep,
    ReserveBalanceStep,
    UpdateLimitsStep,
    CommitTransactionStep,
    CardServiceClient,
    OrganizationServiceClient,
    IdempotencyService,
  ],
  exports: [
    TransactionsService,
    TransactionsRepository,
  ],
})
export class TransactionsModule {}