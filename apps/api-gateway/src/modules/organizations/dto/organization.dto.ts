import { IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { API_CONSTANTS } from '../../../core/constants/api.constants';

export class BalanceHistoryQueryDto {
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
    description: 'Number of records to return',
    example: 50,
    minimum: 1,
    maximum: 100,
    default: 50
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(API_CONSTANTS.DEFAULT_VALUES.MAX_LIMIT)
  limit?: number;
}

export class ValidateOrganizationQueryDto {
  @ApiPropertyOptional({
    description: 'Transaction amount to validate',
    example: 100.50,
    minimum: 0.01
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;
}