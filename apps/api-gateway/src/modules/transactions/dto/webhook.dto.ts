import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min, IsIn } from 'class-validator';
import { API_CONSTANTS, FuelType } from '../../../core/constants/api.constants';

export class TransactionWebhookDto {
  @ApiProperty({
    description: 'Card number from fuel station',
    example: '1234567890123456'
  })
  @IsString()
  cardNumber: string;

  @ApiProperty({
    description: 'Transaction amount',
    example: 100.50,
    minimum: 0.01
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @ApiProperty({
    description: 'External transaction reference from station',
    example: 'STATION_TXN_20241203_001'
  })
  @IsString()
  transactionRef: string;

  @ApiProperty({
    description: 'Station identification code',
    example: 'STN_001'
  })
  @IsString()
  stationCode: string;

  @ApiPropertyOptional({
    description: 'Transaction date (ISO string)',
    example: '2024-12-03T10:30:00Z'
  })
  @IsOptional()
  @IsString()
  transactionDate?: string;

  @ApiPropertyOptional({
    description: 'Type of fuel purchased',
    example: 'DIESEL',
    enum: API_CONSTANTS.FUEL_TYPES
  })
  @IsOptional()
  @IsIn(API_CONSTANTS.FUEL_TYPES)
  fuelType?: FuelType;

  @ApiPropertyOptional({
    description: 'Quantity of fuel in liters',
    example: 25.75,
    minimum: 0.01
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  fuelQuantity?: number;

  @ApiPropertyOptional({
    description: 'Price per unit of fuel',
    example: 3.95,
    minimum: 0.01
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  fuelUnitPrice?: number;
}