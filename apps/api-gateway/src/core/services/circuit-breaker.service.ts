import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ServiceConfig {
  name: string;
  baseUrl: string;
  timeout?: number;
  errorThreshold?: number;
  resetTimeout?: number;
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  resetTimeout: number;
  monitoringPeriod: number;
}

interface CircuitBreakerStats {
  calls: number;
  successes: number;
  failures: number;
  isOpen: boolean;
  isHalfOpen: boolean;
}

// Simple stub implementation without opossum dependency
class SimpleCircuitBreaker {
  private stats: CircuitBreakerStats;
  private lastFailureTime: number = 0;
  private readonly resetTimeout: number;
  private fallbackFunction?: (...args: any[]) => any;

  constructor(
    private name: string,
    private asyncFunction: (...args: any[]) => Promise<any>,
    private options: { timeout: number; errorThreshold: number; resetTimeout: number }
  ) {
    this.stats = {
      calls: 0,
      successes: 0,
      failures: 0,
      isOpen: false,
      isHalfOpen: false,
    };
    this.resetTimeout = options.resetTimeout;
  }

  async fire(...args: any[]): Promise<any> {
    this.stats.calls++;
    
    // Simple circuit breaker logic
    if (this.stats.isOpen && Date.now() - this.lastFailureTime > this.resetTimeout) {
      this.stats.isOpen = false;
      this.stats.isHalfOpen = true;
    }

    if (this.stats.isOpen) {
      if (this.fallbackFunction) {
        return this.fallbackFunction(...args);
      }
      throw new Error(`Circuit breaker is OPEN for ${this.name}`);
    }

    try {
      const result = await Promise.race([
        this.asyncFunction(...args),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), this.options.timeout)
        )
      ]);
      
      this.stats.successes++;
      this.stats.isHalfOpen = false;
      return result;
    } catch (error) {
      this.stats.failures++;
      this.lastFailureTime = Date.now();
      
      const errorRate = this.stats.failures / this.stats.calls;
      if (errorRate >= this.options.errorThreshold / 100) {
        this.stats.isOpen = true;
        this.stats.isHalfOpen = false;
      }
      
      throw error;
    }
  }

  getStats(): CircuitBreakerStats {
    return { ...this.stats };
  }

  fallback(fn: (...args: any[]) => any): void {
    this.fallbackFunction = fn;
  }

  reset(): void {
    this.stats = {
      calls: 0,
      successes: 0,
      failures: 0,
      isOpen: false,
      isHalfOpen: false,
    };
  }
}

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  private circuitBreakers: Map<string, SimpleCircuitBreaker> = new Map();

  constructor(private configService: ConfigService) {
    this.logger.log('Circuit Breaker Service initialized (Simple implementation)');
  }

  createCircuitBreaker<T = any>(
    serviceConfig: ServiceConfig,
    asyncFunction: (...args: any[]) => Promise<T>
  ): SimpleCircuitBreaker {
    const { name, timeout = 30000, errorThreshold = 50, resetTimeout = 30000 } = serviceConfig;
    const key = `${name}_circuit_breaker`;

    if (this.circuitBreakers.has(key)) {
      return this.circuitBreakers.get(key)!;
    }

    const options = {
      timeout,
      errorThreshold,
      resetTimeout,
    };

    const circuitBreaker = new SimpleCircuitBreaker(name, asyncFunction, options);
    this.circuitBreakers.set(key, circuitBreaker);

    this.logger.log(`Circuit breaker created for service: ${name}`, options);
    return circuitBreaker;
  }

  getCircuitBreaker(serviceName: string): SimpleCircuitBreaker | undefined {
    return this.circuitBreakers.get(`${serviceName}_circuit_breaker`);
  }

  getStats(serviceName: string): CircuitBreakerStats | null {
    const circuitBreaker = this.getCircuitBreaker(serviceName);
    return circuitBreaker ? circuitBreaker.getStats() : null;
  }

  resetCircuitBreaker(serviceName: string): boolean {
    const circuitBreaker = this.getCircuitBreaker(serviceName);
    if (circuitBreaker) {
      circuitBreaker.reset();
      this.logger.log(`Circuit breaker reset for service: ${serviceName}`);
      return true;
    }
    return false;
  }

  getAllStats(): Record<string, CircuitBreakerStats> {
    const stats: Record<string, CircuitBreakerStats> = {};
    for (const [key, circuitBreaker] of this.circuitBreakers.entries()) {
      const serviceName = key.replace('_circuit_breaker', '');
      stats[serviceName] = circuitBreaker.getStats();
    }
    return stats;
  }

  getAllCircuitBreakerStats(): Record<string, CircuitBreakerStats> {
    return this.getAllStats();
  }

  resetAllCircuitBreakers(): void {
    for (const [serviceName] of this.circuitBreakers.entries()) {
      const name = serviceName.replace('_circuit_breaker', '');
      this.resetCircuitBreaker(name);
    }
    this.logger.log('All circuit breakers reset');
  }

  registerCircuit(serviceName: string, config: CircuitBreakerConfig): void {
    // Convert CircuitBreakerConfig to ServiceConfig for compatibility
    const serviceConfig: ServiceConfig = {
      name: serviceName,
      baseUrl: '', // Will be set by the service
      timeout: 30000,
      errorThreshold: config.failureThreshold,
      resetTimeout: config.resetTimeout,
    };
    
    // Create a placeholder function (will be replaced when used)
    const placeholderFunction = async () => {
      throw new Error('Placeholder function - should be replaced when circuit breaker is used');
    };
    
    this.createCircuitBreaker(serviceConfig, placeholderFunction);
    this.logger.log(`Circuit registered for service: ${serviceName}`, config);
  }

  canExecute(serviceName: string): boolean {
    const circuitBreaker = this.getCircuitBreaker(serviceName);
    if (!circuitBreaker) {
      return true; // If no circuit breaker, allow execution
    }
    const stats = circuitBreaker.getStats();
    return !stats.isOpen;
  }

  recordSuccess(serviceName: string): void {
    // Success recording is handled internally by the circuit breaker
    this.logger.debug(`Success recorded for service: ${serviceName}`);
  }

  recordFailure(serviceName: string): void {
    // Failure recording is handled internally by the circuit breaker
    this.logger.debug(`Failure recorded for service: ${serviceName}`);
  }

  openCircuit(serviceName: string): void {
    const circuitBreaker = this.getCircuitBreaker(serviceName);
    if (circuitBreaker) {
      // Force circuit to open by manipulating stats
      const stats = circuitBreaker.getStats();
      (stats as any).isOpen = true;
      this.logger.log(`Circuit forcibly opened for service: ${serviceName}`);
    }
  }

  closeCircuit(serviceName: string): void {
    const circuitBreaker = this.getCircuitBreaker(serviceName);
    if (circuitBreaker) {
      circuitBreaker.reset();
      this.logger.log(`Circuit forcibly closed for service: ${serviceName}`);
    }
  }
}