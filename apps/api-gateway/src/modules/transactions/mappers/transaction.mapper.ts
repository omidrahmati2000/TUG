import { 
  ValidateTransactionDto, 
  ProcessTransactionDto, 
  TransactionHistoryQueryDto 
} from '../dto/transaction.dto';
import {
  TransactionValidationResponseDto,
  TransactionProcessResponseDto,
  TransactionResponseDto,
  TransactionHistoryResponseDto,
  TransactionDetailsDto
} from '../dto/transaction-response.dto';
import {
  ValidateTransactionRequest,
  ProcessTransactionRequest,
  TransactionHistoryQuery,
  TransactionValidationResponse,
  TransactionProcessResponse,
  Transaction,
  TransactionHistoryResponse
} from '../services/transaction.service';

export class TransactionMapper {
  static toValidateTransactionRequest(dto: ValidateTransactionDto): ValidateTransactionRequest {
    return {
      card_id: dto.card_id,
      amount: dto.amount,
      fuel_type: 'UNKNOWN', // Not provided in validation DTO
      quantity: 0, // Not provided in validation DTO
      station_id: dto.station_id,
      metadata: {},
    };
  }

  static toProcessTransactionRequest(dto: ProcessTransactionDto): ProcessTransactionRequest {
    return {
      card_id: dto.card_id,
      amount: dto.amount,
      fuel_type: dto.fuel_type,
      quantity: dto.fuel_quantity,
      unit_price: dto.fuel_unit_price,
      station_id: dto.station_id,
      metadata: dto.metadata || {},
    };
  }

  static toTransactionHistoryQuery(dto: TransactionHistoryQueryDto): TransactionHistoryQuery {
    return {
      cardId: dto.card_id,
      organizationId: dto.organization_id,
      startDate: dto.from_date ? new Date(dto.from_date).toISOString() : undefined,
      endDate: dto.to_date ? new Date(dto.to_date).toISOString() : undefined,
      status: dto.status,
      limit: dto.limit || 50,
      offset: dto.page ? (dto.page - 1) * (dto.limit || 50) : 0,
    };
  }

  static toValidationResponseDto(response: TransactionValidationResponse): TransactionValidationResponseDto {
    return {
      valid: response.valid,
      reason: response.reason || '',
      error_code: response.error_code || '',
      available_balance: response.available_balance,
      daily_remaining: response.daily_remaining,
      monthly_remaining: response.monthly_remaining,
    };
  }

  static toProcessResponseDto(response: TransactionProcessResponse): TransactionProcessResponseDto {
    return {
      success: response.success,
      transaction_id: response.transaction_id,
      transaction_ref: response.transaction_ref,
      status: response.status,
      reason: response.reason || '',
      error_code: response.error_code || '',
      balance_before: response.balance_before,
      balance_after: response.balance_after,
      processed_at: response.processed_at,
    };
  }

  static toTransactionResponseDto(transaction: Transaction): TransactionResponseDto {
    return {
      transaction: this.toTransactionDetailsDto(transaction),
    };
  }

  static toTransactionDetailsDto(transaction: Transaction): TransactionDetailsDto {
    return {
      id: transaction.id,
      transaction_ref: transaction.transactionRef,
      card_id: transaction.cardId,
      organization_id: transaction.organizationId,
      station_id: transaction.location.stationId,
      amount: transaction.amount,
      currency: 'USD', // Default currency
      fuel_type: transaction.fuelType,
      fuel_quantity: transaction.quantity,
      fuel_unit_price: transaction.unitPrice,
      status: transaction.status,
      balance_before: 0, // Will be populated by transaction service
      balance_after: 0,  // Will be populated by transaction service
      transaction_date: new Date(transaction.createdAt).getTime(),
      processed_at: transaction.processedAt ? new Date(transaction.processedAt).getTime() : null,
      created_at: new Date(transaction.createdAt).getTime(),
      updated_at: new Date(transaction.updatedAt).getTime(),
      metadata: transaction.metadata,
    };
  }

  static toHistoryResponseDto(response: TransactionHistoryResponse): TransactionHistoryResponseDto {
    return {
      transactions: response.transactions.map(t => this.toTransactionDetailsDto(t)),
      total_count: response.total_count,
      page: response.page,
      limit: response.limit,
      has_more: response.has_more,
    };
  }
}