import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CardDetailsDto {
  @ApiProperty({ description: 'Card ID' })
  id: string;

  @ApiProperty({ description: 'Organization ID that owns the card' })
  organization_id: string;

  @ApiProperty({ description: 'Card number' })
  card_number: string;

  @ApiProperty({ description: 'Cardholder name' })
  card_holder_name: string;

  @ApiProperty({ description: 'Daily spending limit' })
  daily_limit: number;

  @ApiProperty({ description: 'Monthly spending limit' })
  monthly_limit: number;

  @ApiProperty({ description: 'Current daily usage' })
  daily_usage: number;

  @ApiProperty({ description: 'Current monthly usage' })
  monthly_usage: number;

  @ApiProperty({ description: 'Daily limit reset date timestamp' })
  daily_reset_date: number;

  @ApiProperty({ description: 'Monthly limit reset date timestamp' })
  monthly_reset_date: number;

  @ApiProperty({ description: 'Card status' })
  status: string;

  @ApiProperty({ description: 'Card expiry date timestamp' })
  expiry_date: number;

  @ApiProperty({ description: 'Creation timestamp' })
  created_at: number;

  @ApiProperty({ description: 'Last update timestamp' })
  updated_at: number;

  @ApiProperty({ description: 'Whether the card is active' })
  is_active: boolean;
}

export class CardResponseDto {
  @ApiProperty({ description: 'Card details', type: CardDetailsDto })
  card: CardDetailsDto;
}

export class CardUsageResponseDto {
  @ApiProperty({ description: 'Current daily usage' })
  daily_usage: number;

  @ApiProperty({ description: 'Current monthly usage' })
  monthly_usage: number;

  @ApiProperty({ description: 'Daily spending limit' })
  daily_limit: number;

  @ApiProperty({ description: 'Monthly spending limit' })
  monthly_limit: number;

  @ApiProperty({ description: 'Total transaction count in period' })
  transaction_count: number;

  @ApiProperty({ description: 'Usage history records' })
  usage_history: any[];
}

export class CardValidationResponseDto {
  @ApiProperty({ description: 'Whether the card is valid for the amount' })
  valid: boolean;

  @ApiProperty({ description: 'Validation result reason' })
  reason: string;

  @ApiProperty({ description: 'Error code if validation failed' })
  error_code: string;

  @ApiProperty({ description: 'Remaining daily limit' })
  daily_remaining: number;

  @ApiProperty({ description: 'Remaining monthly limit' })
  monthly_remaining: number;

  @ApiProperty({ description: 'Whether daily limit would be exceeded' })
  daily_limit_exceeded: boolean;

  @ApiProperty({ description: 'Whether monthly limit would be exceeded' })
  monthly_limit_exceeded: boolean;
}

export class CardLimitsResponseDto {
  @ApiProperty({ description: 'Whether transaction is within limits' })
  within_limits: boolean;

  @ApiPropertyOptional({ description: 'Type of violation if any' })
  violation_type?: string;

  @ApiProperty({ description: 'Daily spending limit' })
  daily_limit: number;

  @ApiProperty({ description: 'Current daily usage' })
  daily_usage: number;

  @ApiProperty({ description: 'Monthly spending limit' })
  monthly_limit: number;

  @ApiProperty({ description: 'Current monthly usage' })
  monthly_usage: number;
}