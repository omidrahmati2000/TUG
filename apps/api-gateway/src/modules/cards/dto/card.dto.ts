import { IsOptional, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CardUsageQueryDto {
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
}

export class ValidateCardQueryDto {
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

export class CheckLimitsQueryDto {
  @ApiPropertyOptional({
    description: 'Check limits for specific transaction amount',
    example: 100.50,
    minimum: 0.01
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount?: number;
}