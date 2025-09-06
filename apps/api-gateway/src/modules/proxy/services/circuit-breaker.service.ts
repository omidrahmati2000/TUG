import { Injectable, Logger } from '@nestjs/common';

export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN'
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  resetTimeout: number;
  monitoringPeriod: number;
}

export interface CircuitStats {
  state: CircuitState;
  failureCount: number;
  successCount: number;
  lastFailureTime: number;
  nextAttemptTime: number;
}

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  private readonly circuits = new Map<string, CircuitStats>();
  private readonly configs = new Map<string, CircuitBreakerConfig>();

  /**
   * Register a circuit breaker for a service
   */
  registerCircuit(serviceName: string, config: CircuitBreakerConfig): void {
    this.configs.set(serviceName, config);
    this.circuits.set(serviceName, {
      state: CircuitState.CLOSED,
      failureCount: 0,
      successCount: 0,
      lastFailureTime: 0,
      nextAttemptTime: 0
    });

    this.logger.log(`Circuit breaker registered for service: ${serviceName}`);
  }

  /**
   * Check if request should be allowed
   */
  canExecute(serviceName: string): boolean {
    const stats = this.circuits.get(serviceName);
    const config = this.configs.get(serviceName);

    if (!stats || !config) {
      // If not configured, allow request
      return true;
    }

    const now = Date.now();

    switch (stats.state) {
      case CircuitState.CLOSED:
        return true;

      case CircuitState.OPEN:
        if (now >= stats.nextAttemptTime) {
          // Move to half-open state
          stats.state = CircuitState.HALF_OPEN;
          this.logger.log(`Circuit breaker for ${serviceName} moved to HALF_OPEN`);
          return true;
        }
        return false;

      case CircuitState.HALF_OPEN:
        return true;

      default:
        return true;
    }
  }

  /**
   * Record successful request
   */
  recordSuccess(serviceName: string): void {
    const stats = this.circuits.get(serviceName);
    if (!stats) return;

    stats.successCount++;
    stats.failureCount = 0; // Reset failure count on success

    if (stats.state === CircuitState.HALF_OPEN) {
      // Close the circuit after successful request in half-open state
      stats.state = CircuitState.CLOSED;
      this.logger.log(`Circuit breaker for ${serviceName} moved to CLOSED`);
    }
  }

  /**
   * Record failed request
   */
  recordFailure(serviceName: string): void {
    const stats = this.circuits.get(serviceName);
    const config = this.configs.get(serviceName);

    if (!stats || !config) return;

    stats.failureCount++;
    stats.lastFailureTime = Date.now();

    // Check if we should open the circuit
    if (stats.failureCount >= config.failureThreshold) {
      if (stats.state !== CircuitState.OPEN) {
        stats.state = CircuitState.OPEN;
        stats.nextAttemptTime = Date.now() + config.resetTimeout;
        
        this.logger.warn(
          `Circuit breaker for ${serviceName} OPENED due to ${stats.failureCount} failures`
        );
      }
    }
  }

  /**
   * Get circuit statistics
   */
  getStats(serviceName: string): CircuitStats | null {
    return this.circuits.get(serviceName) || null;
  }

  /**
   * Get all circuit statistics
   */
  getAllStats(): Record<string, CircuitStats> {
    const result: Record<string, CircuitStats> = {};
    
    for (const [serviceName, stats] of this.circuits.entries()) {
      result[serviceName] = { ...stats };
    }

    return result;
  }

  /**
   * Manually open a circuit
   */
  openCircuit(serviceName: string, resetAfterMs?: number): void {
    const stats = this.circuits.get(serviceName);
    const config = this.configs.get(serviceName);

    if (!stats || !config) return;

    stats.state = CircuitState.OPEN;
    stats.nextAttemptTime = Date.now() + (resetAfterMs || config.resetTimeout);

    this.logger.warn(`Circuit breaker for ${serviceName} manually OPENED`);
  }

  /**
   * Manually close a circuit
   */
  closeCircuit(serviceName: string): void {
    const stats = this.circuits.get(serviceName);
    if (!stats) return;

    stats.state = CircuitState.CLOSED;
    stats.failureCount = 0;
    stats.nextAttemptTime = 0;

    this.logger.log(`Circuit breaker for ${serviceName} manually CLOSED`);
  }

  /**
   * Reset circuit statistics
   */
  resetStats(serviceName: string): void {
    const stats = this.circuits.get(serviceName);
    if (!stats) return;

    stats.failureCount = 0;
    stats.successCount = 0;
    stats.lastFailureTime = 0;
    stats.nextAttemptTime = 0;
    stats.state = CircuitState.CLOSED;

    this.logger.log(`Circuit breaker stats reset for ${serviceName}`);
  }
}