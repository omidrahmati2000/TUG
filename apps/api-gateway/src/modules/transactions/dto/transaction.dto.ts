import { IsString, IsNumber, IsOptional, IsObject, Min, Max, IsEnum, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { API_CONSTANTS, FuelType, TransactionStatus } from '../../../core/constants/api.constants';

export class ValidateTransactionDto {
  @ApiProperty({
    description: 'Card ID to validate',
    example: 'card_1234567890'
  })
  @IsString()
  card_id: string;

  @ApiProperty({
    description: 'Organization ID that owns the card',
    example: 'org_1234567890'
  })
  @IsString()
  organization_id: string;

  @ApiProperty({
    description: 'Transaction amount in the specified currency',
    example: 100.50,
    minimum: 0.01
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @ApiProperty({
    description: 'Currency code (ISO 4217)',
    example: API_CONSTANTS.DEFAULT_VALUES.CURRENCY,
    default: API_CONSTANTS.DEFAULT_VALUES.CURRENCY
  })
  @IsString()
  currency: string;

  @ApiProperty({
    description: 'Gas station ID where the transaction occurs',
    example: 'station_1234567890'
  })
  @IsString()
  station_id: string;

  @ApiPropertyOptional({
    description: 'Unique key to prevent duplicate transaction processing',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsOptional()
  @IsString()
  idempotency_key?: string;
}

export class ProcessTransactionDto extends ValidateTransactionDto {
  @ApiProperty({
    description: 'Type of fuel purchased',
    example: 'DIESEL',
    enum: API_CONSTANTS.FUEL_TYPES
  })
  @IsIn(API_CONSTANTS.FUEL_TYPES)
  fuel_type: FuelType;

  @ApiProperty({
    description: 'Quantity of fuel in liters',
    example: 25.75,
    minimum: 0.01
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  fuel_quantity: number;

  @ApiProperty({
    description: 'Price per unit of fuel',
    example: 3.95,
    minimum: 0.01
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  fuel_unit_price: number;

  @ApiProperty({
    description: 'External transaction reference from the gas station',
    example: 'STATION_TXN_20241203_001'
  })
  @IsString()
  transaction_ref: string;

  @ApiPropertyOptional({
    description: 'Additional metadata for the transaction',
    example: {
      pump_number: '3',
      attendant_id: 'emp_123',
      receipt_number: 'R20241203001'
    }
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, string>;
}

export class TransactionHistoryQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by organization ID',
    example: 'org_1234567890'
  })
  @IsOptional()
  @IsString()
  organization_id?: string;

  @ApiPropertyOptional({
    description: 'Filter by card ID',
    example: 'card_1234567890'
  })
  @IsOptional()
  @IsString()
  card_id?: string;

  @ApiPropertyOptional({
    description: 'Start date filter (Unix timestamp)',
    example: 1701648000000
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  from_date?: number;

  @ApiPropertyOptional({
    description: 'End date filter (Unix timestamp)',
    example: 1704326399999
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  to_date?: number;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: API_CONSTANTS.DEFAULT_VALUES.PAGE,
    minimum: 1,
    default: API_CONSTANTS.DEFAULT_VALUES.PAGE
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: API_CONSTANTS.DEFAULT_VALUES.LIMIT,
    minimum: 1,
    maximum: API_CONSTANTS.DEFAULT_VALUES.MAX_LIMIT,
    default: API_CONSTANTS.DEFAULT_VALUES.LIMIT
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(API_CONSTANTS.DEFAULT_VALUES.MAX_LIMIT)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Filter by transaction status',
    example: 'APPROVED',
    enum: API_CONSTANTS.TRANSACTION_STATUS
  })
  @IsOptional()
  @IsIn(API_CONSTANTS.TRANSACTION_STATUS)
  status?: TransactionStatus;
}