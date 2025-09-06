import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthResponseDto } from './dto/health-response.dto';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({
    summary: 'API Gateway health check',
    description: 'Simple health check for API Gateway',
  })
  @ApiResponse({
    status: 200,
    description: 'Gateway is healthy',
    type: HealthResponseDto
  })
  check() {
    return {
      status: 'OK',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0'
    };
  }
}