import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CircuitBreakerService, ServiceConfig } from './circuit-breaker.service';
import { AxiosResponse, AxiosRequestConfig, AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import * as uuid from 'uuid';

export interface HttpClientOptions extends AxiosRequestConfig {
  enableCircuitBreaker?: boolean;
  circuitBreakerOptions?: Partial<ServiceConfig>;
  retries?: number;
  retryDelay?: number;
  enableFallback?: boolean;
}

export interface HttpResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: any;
  config: AxiosRequestConfig;
  requestId: string;
}

export interface ServiceEndpoint {
  name: string;
  baseUrl: string;
  healthCheck?: string;
}

@Injectable()
export class HttpClientService {
  private readonly logger = new Logger(HttpClientService.name);
  private readonly defaultRetries: number = 3;
  private readonly defaultRetryDelay: number = 1000;
  
  private serviceEndpoints: Map<string, ServiceEndpoint> = new Map();

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly circuitBreakerService: CircuitBreakerService,
  ) {
    this.initializeServiceEndpoints();
  }

  private initializeServiceEndpoints(): void {
    const endpoints: ServiceEndpoint[] = [
      {
        name: 'auth-service',
        baseUrl: this.configService.get<string>('AUTH_SERVICE_HTTP_URL', 'http://myfuel-auth-service:3004'),
        healthCheck: '/health',
      },
      {
        name: 'card-service',
        baseUrl: this.configService.get<string>('CARD_SERVICE_HTTP_URL', 'http://myfuel-card-service:3006'),
        healthCheck: '/health',
      },
      {
        name: 'organization-service',
        baseUrl: this.configService.get<string>('ORGANIZATION_SERVICE_HTTP_URL', 'http://myfuel-organization-service:3007'),
        healthCheck: '/health',
      },
      {
        name: 'transaction-service',
        baseUrl: this.configService.get<string>('TRANSACTION_SERVICE_HTTP_URL', 'http://myfuel-transaction-service:3005'),
        healthCheck: '/health',
      },
    ];

    endpoints.forEach(endpoint => {
      this.serviceEndpoints.set(endpoint.name, endpoint);
    });

    this.logger.log('HTTP Client Service initialized with endpoints', {
      endpoints: Array.from(this.serviceEndpoints.keys()),
    });
  }

  async get<T = any>(
    serviceName: string,
    path: string,
    options?: HttpClientOptions
  ): Promise<HttpResponse<T>> {
    return this.makeRequest<T>('GET', serviceName, path, undefined, options);
  }

  async post<T = any>(
    serviceName: string,
    path: string,
    data?: any,
    options?: HttpClientOptions
  ): Promise<HttpResponse<T>> {
    return this.makeRequest<T>('POST', serviceName, path, data, options);
  }

  async put<T = any>(
    serviceName: string,
    path: string,
    data?: any,
    options?: HttpClientOptions
  ): Promise<HttpResponse<T>> {
    return this.makeRequest<T>('PUT', serviceName, path, data, options);
  }

  async patch<T = any>(
    serviceName: string,
    path: string,
    data?: any,
    options?: HttpClientOptions
  ): Promise<HttpResponse<T>> {
    return this.makeRequest<T>('PATCH', serviceName, path, data, options);
  }

  async delete<T = any>(
    serviceName: string,
    path: string,
    options?: HttpClientOptions
  ): Promise<HttpResponse<T>> {
    return this.makeRequest<T>('DELETE', serviceName, path, undefined, options);
  }

  private async makeRequest<T = any>(
    method: string,
    serviceName: string,
    path: string,
    data?: any,
    options: HttpClientOptions = {}
  ): Promise<HttpResponse<T>> {
    const requestId = uuid.v4();
    const endpoint = this.serviceEndpoints.get(serviceName);
    
    if (!endpoint) {
      throw new Error(`Service endpoint not found: ${serviceName}`);
    }

    const url = `${endpoint.baseUrl}${path}`;
    const {
      enableCircuitBreaker = true,
      circuitBreakerOptions = {},
      retries = this.defaultRetries,
      retryDelay = this.defaultRetryDelay,
      enableFallback = false,
      ...axiosOptions
    } = options;

    const config: AxiosRequestConfig = {
      method: method as any,
      url,
      data,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'x-request-id': requestId,
        'x-source': 'api-gateway',
        ...axiosOptions.headers,
      },
      ...axiosOptions,
    };

    this.logger.debug(`Making ${method} request to ${serviceName}`, {
      serviceName,
      path,
      requestId,
      url,
      enableCircuitBreaker,
      retries,
      data: data ? (typeof data === 'object' ? JSON.stringify(data) : data) : 'no data',
    });

    const executeRequest = async (): Promise<HttpResponse<T>> => {
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          let response: AxiosResponse<T>;

          if (enableCircuitBreaker) {
            const serviceConfig: ServiceConfig = {
              name: serviceName,
              baseUrl: endpoint.baseUrl,
              timeout: config.timeout,
              ...circuitBreakerOptions,
            };

            const makeRequest = async () => {
              try {
                return await firstValueFrom(this.httpService.request<T>(config));
              } catch (error) {
                throw error;
              }
            };

            const circuitBreaker = this.circuitBreakerService.createCircuitBreaker(
              serviceConfig,
              makeRequest
            );

            if (enableFallback) {
              circuitBreaker.fallback(() => this.getFallbackResponse<T>(serviceName, method, path));
            }

            response = await circuitBreaker.fire() as AxiosResponse<T>;
          } else {
            response = await firstValueFrom(this.httpService.request<T>(config));
          }

          this.logger.debug(`Request successful for ${serviceName}`, {
            serviceName,
            path,
            requestId,
            status: response.status,
            attempt,
          });

          return {
            data: response.data,
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
            config: response.config,
            requestId,
          };

        } catch (error) {
          lastError = error as Error;
          const axiosError = error as AxiosError;
          
          this.logger.error(`Request failed for ${serviceName} (attempt ${attempt}/${retries})`, {
            serviceName,
            path,
            requestId,
            attempt,
            status: axiosError.response?.status,
            message: axiosError.message,
            code: axiosError.code,
          });

          // Don't retry on 4xx errors (client errors)
          if (axiosError.response?.status && axiosError.response.status >= 400 && axiosError.response.status < 500) {
            break;
          }

          // Wait before retrying (exponential backoff)
          if (attempt < retries) {
            const delay = retryDelay * Math.pow(2, attempt - 1);
            await this.sleep(delay);
          }
        }
      }

      // All retries failed
      this.logger.error(`All retry attempts failed for ${serviceName}`, {
        serviceName,
        path,
        requestId,
        error: lastError?.message,
      });

      throw lastError;
    };

    return executeRequest();
  }

  private getFallbackResponse<T>(serviceName: string, method: string, path: string): HttpResponse<T> {
    this.logger.warn(`Fallback response triggered for ${serviceName}`, {
      serviceName,
      method,
      path,
    });

    return {
      data: {
        error: 'Service temporarily unavailable',
        code: 'CIRCUIT_BREAKER_FALLBACK',
        service: serviceName,
        fallback: true,
      } as any,
      status: 503,
      statusText: 'Service Unavailable',
      headers: {},
      config: {},
      requestId: uuid.v4(),
    };
  }

  async healthCheck(serviceName: string): Promise<boolean> {
    try {
      const endpoint = this.serviceEndpoints.get(serviceName);
      if (!endpoint || !endpoint.healthCheck) {
        return false;
      }

      const response = await this.get(serviceName, endpoint.healthCheck, {
        enableCircuitBreaker: false,
        retries: 1,
      });

      return response.status === 200;
    } catch (error) {
      this.logger.warn(`Health check failed for ${serviceName}`, {
        serviceName,
        error: (error as Error).message,
      });
      return false;
    }
  }

  async healthCheckAll(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    const promises = Array.from(this.serviceEndpoints.keys()).map(async (serviceName) => {
      results[serviceName] = await this.healthCheck(serviceName);
    });

    await Promise.all(promises);
    return results;
  }

  getServiceEndpoints(): ServiceEndpoint[] {
    return Array.from(this.serviceEndpoints.values());
  }

  getCircuitBreakerStats(): Record<string, any> {
    return this.circuitBreakerService.getAllCircuitBreakerStats();
  }

  resetCircuitBreakers(): void {
    this.circuitBreakerService.resetAllCircuitBreakers();
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}