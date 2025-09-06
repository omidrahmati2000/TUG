import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../../proxy/decorators/auth.decorators';
import { HttpClientService } from '../../../core/services/http-client.service';
import { CircuitBreakerService } from '../../../core/services/circuit-breaker.service';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    [serviceName: string]: {
      status: 'healthy' | 'unhealthy';
      responseTime?: number;
      lastCheck: string;
    };
  };
  circuitBreakers: {
    [serviceName: string]: {
      state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
      stats: any;
    };
  };
  apiGateway: {
    status: 'healthy';
    version: string;
    uptime: number;
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
  };
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();

  constructor(
    private readonly httpClientService: HttpClientService,
    private readonly circuitBreakerService: CircuitBreakerService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get API Gateway health status' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Health status of API Gateway and connected services',
  })
  async getHealth(): Promise<HealthStatus> {
    const timestamp = new Date().toISOString();
    const uptime = Date.now() - this.startTime;
    const memUsage = process.memoryUsage();

    // Check all microservices health
    const servicesHealth = await this.httpClientService.healthCheckAll();

    // Get circuit breaker stats
    const circuitBreakerStats = this.httpClientService.getCircuitBreakerStats();

    // Convert service health to required format
    const services: HealthStatus['services'] = {};
    Object.entries(servicesHealth).forEach(([serviceName, isHealthy]) => {
      services[serviceName] = {
        status: isHealthy ? 'healthy' : 'unhealthy',
        lastCheck: timestamp,
      };
    });

    // Convert circuit breaker stats to required format
    const circuitBreakers: HealthStatus['circuitBreakers'] = {};
    Object.entries(circuitBreakerStats).forEach(([serviceName, stats]) => {
      circuitBreakers[serviceName] = {
        state: stats.state,
        stats: stats.stats,
      };
    });

    // Determine overall status
    const healthyServices = Object.values(services).filter(s => s.status === 'healthy').length;
    const totalServices = Object.keys(services).length;
    
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
    if (totalServices > 0) {
      const healthPercentage = (healthyServices / totalServices) * 100;
      if (healthPercentage < 50) {
        overallStatus = 'unhealthy';
      } else if (healthPercentage < 100) {
        overallStatus = 'degraded';
      }
    }

    return {
      status: overallStatus,
      timestamp,
      services,
      circuitBreakers,
      apiGateway: {
        status: 'healthy',
        version: process.env.npm_package_version || '1.0.0',
        uptime,
        memory: {
          used: memUsage.heapUsed,
          total: memUsage.heapTotal,
          percentage: Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100),
        },
      },
    };
  }

  @Public()
  @Get('ready')
  @ApiOperation({ summary: 'Check if API Gateway is ready' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'API Gateway readiness status',
  })
  async getReadiness() {
    const servicesHealth = await this.httpClientService.healthCheckAll();
    const healthyServices = Object.values(servicesHealth).filter(Boolean).length;
    const totalServices = Object.keys(servicesHealth).length;
    
    const isReady = totalServices === 0 || healthyServices >= Math.ceil(totalServices / 2);
    
    return {
      ready: isReady,
      timestamp: new Date().toISOString(),
      healthyServices,
      totalServices,
    };
  }

  @Public()
  @Get('live')
  @ApiOperation({ summary: 'Check if API Gateway is live' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'API Gateway liveness status',
  })
  async getLiveness() {
    return {
      live: true,
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.startTime,
    };
  }

  @Get('circuit-breakers')
  @ApiOperation({ summary: 'Get circuit breaker statistics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Circuit breaker statistics for all services',
  })
  async getCircuitBreakerStats() {
    return {
      circuitBreakers: this.httpClientService.getCircuitBreakerStats(),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('circuit-breakers/reset')
  @ApiOperation({ summary: 'Reset all circuit breakers' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All circuit breakers have been reset',
  })
  async resetCircuitBreakers() {
    this.httpClientService.resetCircuitBreakers();
    return {
      message: 'All circuit breakers have been reset',
      timestamp: new Date().toISOString(),
    };
  }
}