import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GatewayInfoResponseDto } from '../dto/gateway-response.dto';

@ApiTags('Gateway')
@Controller('v1')
export class GatewayController {
  @Get()
  @ApiOperation({
    summary: 'Gateway information',
    description: 'Returns basic information about the API Gateway',
  })
  @ApiResponse({
    status: 200,
    description: 'Gateway information',
    type: GatewayInfoResponseDto
  })
  getInfo() {
    return {
      service: 'TUG MyFuel API Gateway',
      version: '1.0.0',
      description: 'REST API Gateway for MyFuel microservices',
      timestamp: new Date().toISOString(),
      endpoints: {
        transactions: '/api/v1/transactions',
        cards: '/api/v1/cards',
        organizations: '/api/v1/organizations',
        health: '/health',
        docs: '/api/docs'
      }
    };
  }
}