import { Controller, Get, Post, Body, Param, Query, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiHeader } from '@nestjs/swagger';
import { ProxyService } from '../proxy.service';
import { RequireRoles, RequirePermissions } from '../decorators/auth.decorators';

export class ServiceHealthDto {
  status: 'healthy' | 'unhealthy';
  responseTime: string;
  data?: any;
  error?: string;
}

export class ServiceMetricsDto {
  services: Record<string, {
    circuitBreaker: {
      state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
      failureCount: number;
      lastFailureTime: Date | null;
      nextAttempt: Date | null;
    };
    config: {
      name: string;
      url: string;
      timeout: number;
      retries: number;
      circuitBreaker: boolean;
    };
  }>;
  auth: {
    size: number;
    validTokens: number;
    expiredTokens: number;
  };
  timestamp: string;
}

export class CircuitBreakerStatsDto {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  lastFailureTime: Date | null;
  nextAttempt: Date | null;
}

@ApiTags('Service Management')
@Controller('proxy')
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:monitor', 'services:health:read')
  @Get('health')
  @ApiOperation({
    summary: 'Health check all microservices (Admin Only)',
    description: 'Check the health status of all registered microservices. Requires admin role and system monitoring permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Health check results for all services',
    type: ServiceHealthDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  async healthCheck(): Promise<Record<string, ServiceHealthDto>> {
    return await this.proxyService.healthCheck();
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:monitor', 'services:metrics:read')
  @Get('metrics')
  @ApiOperation({
    summary: 'Get service metrics (Admin Only)',
    description: 'Get metrics and statistics for all services including circuit breaker status. Requires admin role and system monitoring permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service metrics and statistics',
    type: ServiceMetricsDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  getMetrics(): ServiceMetricsDto {
    return this.proxyService.getServiceMetrics() as ServiceMetricsDto;
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:config:read', 'services:config:read')
  @Get('services')
  @ApiOperation({
    summary: 'Get service configurations (Admin Only)',
    description: 'Get configuration details for all registered services. Requires admin role and system configuration permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service configurations'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  getServices() {
    return this.proxyService.getAllServiceConfigs();
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:config:read', 'services:config:read')
  @Get('services/:serviceName')
  @ApiOperation({
    summary: 'Get specific service configuration (Admin Only)',
    description: 'Get configuration details for a specific service. Requires admin role and system configuration permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiParam({
    name: 'serviceName',
    description: 'Name of the service',
    example: 'AUTH'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service configuration'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Service not found'
  })
  getServiceConfig(@Param('serviceName') serviceName: string) {
    const config = this.proxyService.getServiceConfig(serviceName.toUpperCase());
    if (!config) {
      return { error: 'Service not found' };
    }
    return config;
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:monitor', 'circuit_breaker:read')
  @Get('circuit-breaker/stats')
  @ApiOperation({
    summary: 'Get circuit breaker statistics (Admin Only)',
    description: 'Get current circuit breaker statistics for all services. Requires admin role and circuit breaker monitoring permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Circuit breaker statistics',
    type: CircuitBreakerStatsDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  getCircuitBreakerStats(): Record<string, CircuitBreakerStatsDto> {
    return this.proxyService.getCircuitBreakerStats();
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:control', 'circuit_breaker:write')
  @Post('circuit-breaker/:serviceName/open')
  @ApiOperation({
    summary: 'Open circuit breaker (Admin Only)',
    description: 'Manually open circuit breaker for a specific service. Requires admin role and circuit breaker control permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiParam({
    name: 'serviceName',
    description: 'Name of the service',
    example: 'AUTH'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Circuit breaker opened successfully'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  openCircuitBreaker(@Param('serviceName') serviceName: string) {
    this.proxyService.openCircuitBreaker(serviceName.toUpperCase());
    return { 
      message: `Circuit breaker opened for service ${serviceName}`,
      service: serviceName.toUpperCase(),
      action: 'OPEN'
    };
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:control', 'circuit_breaker:write')
  @Post('circuit-breaker/:serviceName/close')
  @ApiOperation({
    summary: 'Close circuit breaker (Admin Only)',
    description: 'Manually close circuit breaker for a specific service. Requires admin role and circuit breaker control permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiParam({
    name: 'serviceName',
    description: 'Name of the service',
    example: 'AUTH'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Circuit breaker closed successfully'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  closeCircuitBreaker(@Param('serviceName') serviceName: string) {
    this.proxyService.closeCircuitBreaker(serviceName.toUpperCase());
    return { 
      message: `Circuit breaker closed for service ${serviceName}`,
      service: serviceName.toUpperCase(),
      action: 'CLOSE'
    };
  }

  @RequireRoles('admin', 'system_admin')
  @RequirePermissions('system:monitor', 'auth:cache:read')
  @Get('auth/cache/stats')
  @ApiOperation({
    summary: 'Get authentication cache statistics (Admin Only)',
    description: 'Get statistics about the authentication token cache. Requires admin role and authentication monitoring permission.'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token with admin privileges',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Authentication cache statistics'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - admin role required'
  })
  getAuthCacheStats() {
    return this.proxyService.getAuthCacheStats();
  }
}