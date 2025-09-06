import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrganizationDetailsDto {
  @ApiProperty({ description: 'Organization ID' })
  id: string;

  @ApiProperty({ description: 'Organization name' })
  name: string;

  @ApiProperty({ description: 'Organization code' })
  code: string;

  @ApiProperty({ description: 'Current balance' })
  balance: number;

  @ApiProperty({ description: 'Daily spending limit' })
  daily_limit: number;

  @ApiProperty({ description: 'Monthly spending limit' })
  monthly_limit: number;

  @ApiProperty({ description: 'Current daily usage' })
  daily_usage: number;

  @ApiProperty({ description: 'Current monthly usage' })
  monthly_usage: number;

  @ApiProperty({ description: 'Organization status' })
  status: string;

  @ApiProperty({ description: 'Creation timestamp' })
  created_at: number;

  @ApiProperty({ description: 'Last update timestamp' })
  updated_at: number;

  @ApiProperty({ description: 'Whether the organization is active' })
  is_active: boolean;
}

export class OrganizationResponseDto {
  @ApiProperty({ description: 'Organization details', type: OrganizationDetailsDto })
  organization: OrganizationDetailsDto;
}

export class OrganizationBalanceResponseDto {
  @ApiProperty({ description: 'Current balance' })
  balance: number;

  @ApiProperty({ description: 'Daily spending limit' })
  daily_limit: number;

  @ApiProperty({ description: 'Monthly spending limit' })
  monthly_limit: number;

  @ApiProperty({ description: 'Current daily usage' })
  daily_usage: number;

  @ApiProperty({ description: 'Current monthly usage' })
  monthly_usage: number;

  @ApiProperty({ description: 'Remaining daily limit' })
  daily_remaining: number;

  @ApiProperty({ description: 'Remaining monthly limit' })
  monthly_remaining: number;

  @ApiPropertyOptional({ description: 'Last transaction date timestamp' })
  last_transaction_date?: number;

  @ApiProperty({ description: 'Organization status' })
  status: string;
}

export class OrganizationValidationResponseDto {
  @ApiProperty({ description: 'Whether the organization can process the amount' })
  valid: boolean;

  @ApiProperty({ description: 'Validation result reason' })
  reason: string;

  @ApiProperty({ description: 'Error code if validation failed' })
  error_code: string;

  @ApiProperty({ description: 'Available balance' })
  available_balance: number;

  @ApiProperty({ description: 'Remaining daily limit' })
  daily_remaining: number;

  @ApiProperty({ description: 'Remaining monthly limit' })
  monthly_remaining: number;

  @ApiProperty({ description: 'Whether balance is sufficient' })
  balance_sufficient: boolean;

  @ApiProperty({ description: 'Whether daily limit would be exceeded' })
  daily_limit_exceeded: boolean;

  @ApiProperty({ description: 'Whether monthly limit would be exceeded' })
  monthly_limit_exceeded: boolean;
}

export class BalanceHistoryRecordDto {
  @ApiProperty({ description: 'History record ID' })
  id: string;

  @ApiProperty({ description: 'Transaction ID associated with balance change' })
  transaction_id: string;

  @ApiProperty({ description: 'Balance change amount' })
  amount: number;

  @ApiProperty({ description: 'Operation type (DEBIT, CREDIT, etc.)' })
  operation_type: string;

  @ApiProperty({ description: 'Balance before operation' })
  balance_before: number;

  @ApiProperty({ description: 'Balance after operation' })
  balance_after: number;

  @ApiProperty({ description: 'Operation description' })
  description: string;

  @ApiProperty({ description: 'Operation timestamp' })
  created_at: number;
}

export class BalanceHistoryResponseDto {
  @ApiProperty({ description: 'Balance history records', type: [BalanceHistoryRecordDto] })
  history: BalanceHistoryRecordDto[];

  @ApiProperty({ description: 'Total number of records' })
  total_count: number;

  @ApiProperty({ description: 'Whether more records are available' })
  has_more: boolean;

  @ApiProperty({ description: 'Current organization balance' })
  current_balance: number;
}