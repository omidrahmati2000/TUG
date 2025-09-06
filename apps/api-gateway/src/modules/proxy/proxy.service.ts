import { Injectable, Logger, HttpException, HttpStatus, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { v4 as uuidv4 } from 'uuid';

import { 
  ProxyRequest, 
  ProxyResponse, 
  ServiceHealthResult, 
  ServiceType,
  UserContext,
  ServiceConfig
} from './interfaces/proxy.interface';
import { API_CONSTANTS } from '../../core/constants/api.constants';
import { AuthService } from './services/auth.service';
import { CircuitBreakerService, CircuitBreakerConfig } from '../../core/services/circuit-breaker.service';

@Injectable()
export class ProxyService implements OnModuleInit {
  private readonly logger = new Logger(ProxyService.name);
  private readonly httpClients: Map<string, AxiosInstance> = new Map();
  private readonly serviceConfigs: Map<string, ServiceConfig> = new Map();

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
    private readonly circuitBreaker: CircuitBreakerService,
  ) {}

  async onModuleInit() {
    this.initializeServices();
    this.initializeHttpClients();
    this.initializeCircuitBreakers();
  }

  /**
   * Initialize service configurations
   */
  private initializeServices(): void {
    const services = [
      {
        name: ServiceType.AUTH,
        url: this.configService.get('AUTH_SERVICE_URL', 'http://localhost:3004'),
        timeout: 10000,
        retries: 3,
        circuitBreaker: true
      },
      {
        name: ServiceType.TRANSACTIONS,
        url: this.configService.get('TRANSACTION_SERVICE_URL', 'http://localhost:3001'),
        timeout: API_CONSTANTS.TIMEOUTS.DEFAULT_REQUEST,
        retries: 2,
        circuitBreaker: true
      },
      {
        name: ServiceType.CARDS,
        url: this.configService.get('CARD_SERVICE_URL', 'http://localhost:3002'),
        timeout: API_CONSTANTS.TIMEOUTS.DEFAULT_REQUEST,
        retries: 2,
        circuitBreaker: true
      },
      {
        name: ServiceType.ORGANIZATIONS,
        url: this.configService.get('ORGANIZATION_SERVICE_URL', 'http://localhost:3003'),
        timeout: API_CONSTANTS.TIMEOUTS.DEFAULT_REQUEST,
        retries: 2,
        circuitBreaker: true
      }
    ];

    services.forEach(service => {
      this.serviceConfigs.set(service.name, service);
    });
  }

  /**
   * Initialize HTTP clients for each service
   */
  private initializeHttpClients(): void {
    for (const [serviceName, config] of this.serviceConfigs.entries()) {
      const client = axios.create({
        baseURL: config.url,
        timeout: config.timeout,
        headers: {
          [API_CONSTANTS.HEADERS.CONTENT_TYPE]: API_CONSTANTS.HEADERS.APPLICATION_JSON,
          [API_CONSTANTS.HEADERS.X_SOURCE_SERVICE]: 'api-gateway',
        }
      });

      // Add request interceptor for logging
      client.interceptors.request.use(
        (config) => {
          const correlationId = config.headers['X-Correlation-Id'] || uuidv4();
          config.headers['X-Correlation-Id'] = correlationId;
          
          this.logger.debug(`[${correlationId}] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
          return config;
        },
        (error) => {
          this.logger.error('Request interceptor error:', error);
          return Promise.reject(error);
        }
      );

      // Add response interceptor for logging
      client.interceptors.response.use(
        (response) => {
          const correlationId = response.config.headers['X-Correlation-Id'];
          this.logger.debug(`[${correlationId}] Response: ${response.status}`);
          return response;
        },
        (error) => {
          const correlationId = error.config?.headers['X-Correlation-Id'];
          this.logger.error(`[${correlationId}] Response error: ${error.response?.status || error.message}`);
          return Promise.reject(error);
        }
      );

      this.httpClients.set(serviceName, client);
    }

    this.logger.log(`Initialized HTTP clients for ${this.httpClients.size} services`);
  }

  /**
   * Initialize circuit breakers for services
   */
  private initializeCircuitBreakers(): void {
    const defaultConfig: CircuitBreakerConfig = {
      failureThreshold: 5,
      resetTimeout: 60000, // 1 minute
      monitoringPeriod: 10000 // 10 seconds
    };

    for (const serviceName of this.serviceConfigs.keys()) {
      this.circuitBreaker.registerCircuit(serviceName, {
        ...defaultConfig,
        failureThreshold: this.configService.get(`CIRCUIT_BREAKER_${serviceName.toUpperCase()}_THRESHOLD`, defaultConfig.failureThreshold),
        resetTimeout: this.configService.get(`CIRCUIT_BREAKER_${serviceName.toUpperCase()}_RESET_TIMEOUT`, defaultConfig.resetTimeout)
      });
    }
  }

  /**
   * Main proxy method with authentication and circuit breaker support
   */
  async proxyRequest(serviceName: string, request: ProxyRequest): Promise<ProxyResponse> {
    const httpClient = this.httpClients.get(serviceName);
    const serviceConfig = this.serviceConfigs.get(serviceName);
    
    if (!httpClient || !serviceConfig) {
      throw new HttpException(`Service ${serviceName} not found`, HttpStatus.NOT_FOUND);
    }

    // Check circuit breaker
    if (!this.circuitBreaker.canExecute(serviceName)) {
      throw new HttpException(
        `Service ${serviceName} is currently unavailable (circuit breaker open)`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }

    // Validate authentication if required
    if (request.requiresAuth) {
      const userContext = await this.validateAuthentication(request);
      request.userContext = userContext;
    }

    const correlationId = uuidv4();
    const startTime = Date.now();

    this.logger.log(`[${correlationId}] Proxying ${request.method} ${request.url} to ${serviceName}`);

    try {
      const response = await this.executeRequest(httpClient, request, correlationId, serviceName);
      
      // Record success for circuit breaker
      this.circuitBreaker.recordSuccess(serviceName);

      const duration = Date.now() - startTime;
      this.logger.log(`[${correlationId}] Success: ${response.status} (${duration}ms)`);

      return response;

    } catch (error) {
      // Record failure for circuit breaker
      this.circuitBreaker.recordFailure(serviceName);

      const duration = Date.now() - startTime;
      this.logger.error(`[${correlationId}] Failed: ${error.message} (${duration}ms)`);

      // Retry logic if configured
      if (serviceConfig.retries > 0 && this.shouldRetry(error)) {
        return this.retryRequest(serviceName, request, correlationId, serviceConfig.retries);
      }

      throw this.handleError(error, serviceName);
    }
  }

  /**
   * Validate authentication and get user context
   */
  private async validateAuthentication(request: ProxyRequest): Promise<UserContext> {
    const authHeader = request.headers[API_CONSTANTS.HEADERS.AUTHORIZATION] || 
                      request.headers['authorization'];

    if (!authHeader) {
      throw new HttpException('Authentication required', HttpStatus.UNAUTHORIZED);
    }

    const token = authHeader.replace('Bearer ', '');
    const validationResult = await this.authService.validateToken(token);

    if (!validationResult.isValid) {
      throw new HttpException(
        validationResult.error || 'Invalid token',
        HttpStatus.UNAUTHORIZED
      );
    }

    return validationResult.userContext!;
  }

  /**
   * Execute the actual HTTP request
   */
  private async executeRequest(
    httpClient: AxiosInstance,
    request: ProxyRequest,
    correlationId: string,
    serviceName: string
  ): Promise<ProxyResponse> {
    // Prepare headers
    const headers = {
      ...request.headers,
      [API_CONSTANTS.HEADERS.X_CORRELATION_ID]: correlationId,
      [API_CONSTANTS.HEADERS.X_SOURCE_SERVICE]: 'api-gateway',
    };

    // Add user context to headers if available
    if (request.userContext) {
      headers['X-User-Id'] = request.userContext.userId;
      headers['X-Organization-Id'] = request.userContext.organizationId;
      headers['X-User-Roles'] = request.userContext.roles.join(',');
      headers['X-User-Permissions'] = request.userContext.permissions.join(',');
    }

    const config: any = {
      method: request.method.toLowerCase(),
      url: request.url,
      headers,
    };

    if (request.body) {
      config.data = request.body;
    }

    if (request.query) {
      config.params = request.query;
    }

    const response: AxiosResponse = await httpClient.request(config);

    return {
      data: response.data,
      status: response.status,
      headers: this.extractResponseHeaders(response.headers),
    };
  }

  /**
   * Retry failed requests
   */
  private async retryRequest(
    serviceName: string,
    request: ProxyRequest,
    originalCorrelationId: string,
    remainingRetries: number
  ): Promise<ProxyResponse> {
    if (remainingRetries <= 0) {
      throw new HttpException(
        `Service ${serviceName} failed after all retries`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }

    // Wait before retry (exponential backoff)
    const delay = Math.pow(2, 3 - remainingRetries) * 1000; // 1s, 2s, 4s
    await new Promise(resolve => setTimeout(resolve, delay));

    this.logger.warn(`[${originalCorrelationId}] Retrying request to ${serviceName} (${remainingRetries} attempts left)`);

    try {
      return await this.proxyRequest(serviceName, {
        ...request,
        requiresAuth: false // Skip auth validation on retry
      });
    } catch (error) {
      return this.retryRequest(serviceName, request, originalCorrelationId, remainingRetries - 1);
    }
  }

  /**
   * Check if error should trigger a retry
   */
  private shouldRetry(error: any): boolean {
    if (!error.response) {
      // Network errors should be retried
      return ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND'].includes(error.code);
    }

    // HTTP errors that can be retried
    const retryableStatuses = [502, 503, 504];
    return retryableStatuses.includes(error.response.status);
  }

  /**
   * Handle and transform errors
   */
  private handleError(error: any, serviceName: string): HttpException {
    if (error instanceof HttpException) {
      return error;
    }

    if (error.response) {
      return new HttpException(
        error.response.data || { error: `Service ${serviceName} error` },
        error.response.status
      );
    }

    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return new HttpException(
        `Service ${serviceName} is unavailable`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }

    return new HttpException(
      'Internal server error',
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }

  private extractResponseHeaders(headers: any): Record<string, string> {
    const allowedHeaders = [
      'content-type',
      'x-request-id',
      'x-correlation-id',
      'x-rate-limit-remaining',
      'x-rate-limit-reset',
    ];

    const result: Record<string, string> = {};
    
    for (const header of allowedHeaders) {
      if (headers[header]) {
        result[header] = headers[header];
      }
    }

    return result;
  }

  /**
   * Get service metrics and statistics
   */
  getServiceMetrics(): Record<string, any> {
    const metrics: Record<string, any> = {};

    for (const serviceName of this.serviceConfigs.keys()) {
      const circuitStats = this.circuitBreaker.getStats(serviceName);
      metrics[serviceName] = {
        circuitBreaker: circuitStats,
        config: this.serviceConfigs.get(serviceName)
      };
    }

    return {
      services: metrics,
      auth: this.getAuthCacheStats(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Login user and get JWT token
   */
  async login(email: string, password: string): Promise<{ token: string; user: UserContext }> {
    return this.authService.login(email, password);
  }

  /**
   * Logout user and invalidate token
   */
  async logout(token: string): Promise<void> {
    return this.authService.logout(token);
  }

  /**
   * Check if user has required permission
   */
  hasPermission(userContext: UserContext, permission: string): boolean {
    return this.authService.hasPermission(userContext, permission);
  }

  /**
   * Check if user has required role
   */
  hasRole(userContext: UserContext, role: string): boolean {
    return this.authService.hasRole(userContext, role);
  }

  /**
   * Get service configuration
   */
  getServiceConfig(serviceName: string): ServiceConfig | null {
    return this.serviceConfigs.get(serviceName) || null;
  }

  /**
   * Get all service configurations
   */
  getAllServiceConfigs(): Record<string, ServiceConfig> {
    const configs: Record<string, ServiceConfig> = {};
    for (const [name, config] of this.serviceConfigs.entries()) {
      configs[name] = config;
    }
    return configs;
  }

  /**
   * Get circuit breaker statistics
   */
  getCircuitBreakerStats(): Record<string, any> {
    return this.circuitBreaker.getAllStats();
  }

  /**
   * Manually open circuit breaker
   */
  openCircuitBreaker(serviceName: string): void {
    this.circuitBreaker.openCircuit(serviceName);
  }

  /**
   * Manually close circuit breaker
   */
  closeCircuitBreaker(serviceName: string): void {
    this.circuitBreaker.closeCircuit(serviceName);
  }

  /**
   * Health check for all services
   */
  async healthCheck(): Promise<ServiceHealthResult> {
    const results: Record<string, any> = {};
    const healthCheckPromises: Array<Promise<void>> = [];

    for (const [serviceName, httpClient] of this.httpClients) {
      healthCheckPromises.push(
        (async () => {
          const startTime = Date.now();
          try {
            const response = await httpClient.get('/health', {
              timeout: API_CONSTANTS.TIMEOUTS.HEALTH_CHECK,
            });
            
            const responseTime = Date.now() - startTime;
            results[serviceName] = {
              status: 'healthy',
              responseTime: `${responseTime}ms`,
              data: response.data,
            };
          } catch (error) {
            const responseTime = Date.now() - startTime;
            results[serviceName] = {
              status: 'unhealthy',
              error: error.message,
              responseTime: `${responseTime}ms`,
            };
          }
        })()
      );
    }

    // Wait for all health checks to complete
    await Promise.all(healthCheckPromises);

    return results;
  }

  /**
   * Get auth service cache statistics
   */
  getAuthCacheStats(): { size: number; validTokens: number; expiredTokens: number } {
    return this.authService.getCacheStats();
  }
}