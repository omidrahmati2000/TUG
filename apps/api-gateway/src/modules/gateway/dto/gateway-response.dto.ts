import { ApiProperty } from '@nestjs/swagger';

export class GatewayEndpointsDto {
  @ApiProperty({ description: 'Transactions endpoint', example: '/api/v1/transactions' })
  transactions: string;

  @ApiProperty({ description: 'Cards endpoint', example: '/api/v1/cards' })
  cards: string;

  @ApiProperty({ description: 'Organizations endpoint', example: '/api/v1/organizations' })
  organizations: string;

  @ApiProperty({ description: 'Health check endpoint', example: '/health' })
  health: string;

  @ApiProperty({ description: 'API documentation endpoint', example: '/api/docs' })
  docs: string;
}

export class GatewayInfoResponseDto {
  @ApiProperty({ description: 'Service name', example: 'TUG MyFuel API Gateway' })
  service: string;

  @ApiProperty({ description: 'Service version', example: '1.0.0' })
  version: string;

  @ApiProperty({ description: 'Service description', example: 'REST API Gateway for MyFuel microservices' })
  description: string;

  @ApiProperty({ description: 'Current timestamp', example: '2024-12-03T10:30:00.000Z' })
  timestamp: string;

  @ApiProperty({ description: 'Available endpoints', type: GatewayEndpointsDto })
  endpoints: GatewayEndpointsDto;
}