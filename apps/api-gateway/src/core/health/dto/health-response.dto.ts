import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ description: 'Service status', example: 'OK' })
  status: string;

  @ApiProperty({ description: 'Service name', example: 'api-gateway' })
  service: string;

  @ApiProperty({ description: 'Current timestamp', example: '2024-12-03T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ description: 'Service uptime in seconds', example: 3600 })
  uptime: number;

  @ApiProperty({ description: 'Service version', example: '1.0.0' })
  version: string;
}