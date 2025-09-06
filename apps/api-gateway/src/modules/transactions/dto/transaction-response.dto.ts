import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TransactionValidationResponseDto {
  @ApiProperty({ description: 'Whether the transaction is valid' })
  valid: boolean;

  @ApiProperty({ description: 'Reason for validation result' })
  reason: string;

  @ApiProperty({ description: 'Error code if validation failed' })
  error_code: string;

  @ApiProperty({ description: 'Available organization balance' })
  available_balance: number;

  @ApiProperty({ description: 'Remaining daily limit' })
  daily_remaining: number;

  @ApiProperty({ description: 'Remaining monthly limit' })
  monthly_remaining: number;
}

export class TransactionProcessResponseDto {
  @ApiProperty({ description: 'Whether processing was successful' })
  success: boolean;

  @ApiProperty({ description: 'Generated transaction ID' })
  transaction_id: string;

  @ApiProperty({ description: 'External transaction reference' })
  transaction_ref: string;

  @ApiProperty({ description: 'Transaction status', enum: ['APPROVED', 'REJECTED', 'FAILED'] })
  status: string;

  @ApiProperty({ description: 'Processing reason or error message' })
  reason: string;

  @ApiProperty({ description: 'Error code if processing failed' })
  error_code: string;

  @ApiProperty({ description: 'Organization balance before transaction' })
  balance_before: number;

  @ApiProperty({ description: 'Organization balance after transaction' })
  balance_after: number;

  @ApiProperty({ description: 'Processing timestamp' })
  processed_at: number;
}

export class TransactionDetailsDto {
  @ApiProperty({ description: 'Transaction ID' })
  id: string;

  @ApiProperty({ description: 'Card ID used in transaction' })
  card_id: string;

  @ApiProperty({ description: 'Organization ID' })
  organization_id: string;

  @ApiProperty({ description: 'Gas station ID' })
  station_id: string;

  @ApiProperty({ description: 'Transaction amount' })
  amount: number;

  @ApiProperty({ description: 'Currency code' })
  currency: string;

  @ApiProperty({ description: 'Fuel type' })
  fuel_type: string;

  @ApiProperty({ description: 'Fuel quantity in liters' })
  fuel_quantity: number;

  @ApiProperty({ description: 'Fuel unit price' })
  fuel_unit_price: number;

  @ApiProperty({ description: 'External transaction reference' })
  transaction_ref: string;

  @ApiProperty({ description: 'Transaction status' })
  status: string;

  @ApiPropertyOptional({ description: 'Rejection reason if applicable' })
  rejection_reason?: string;

  @ApiProperty({ description: 'Balance before transaction' })
  balance_before: number;

  @ApiProperty({ description: 'Balance after transaction' })
  balance_after: number;

  @ApiProperty({ description: 'Transaction date timestamp' })
  transaction_date: number;

  @ApiProperty({ description: 'Processing timestamp' })
  processed_at: number;

  @ApiProperty({ description: 'Creation timestamp' })
  created_at: number;

  @ApiProperty({ description: 'Last update timestamp' })
  updated_at: number;

  @ApiPropertyOptional({ description: 'Transaction metadata' })
  metadata?: Record<string, any>;
}

export class TransactionResponseDto {
  @ApiProperty({ description: 'Transaction details', type: TransactionDetailsDto })
  transaction: TransactionDetailsDto;
}

export class TransactionHistoryResponseDto {
  @ApiProperty({ description: 'Array of transactions', type: [TransactionDetailsDto] })
  transactions: TransactionDetailsDto[];

  @ApiProperty({ description: 'Total number of transactions' })
  total_count: number;

  @ApiProperty({ description: 'Current page number' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  limit: number;

  @ApiProperty({ description: 'Whether more pages are available' })
  has_more: boolean;
}