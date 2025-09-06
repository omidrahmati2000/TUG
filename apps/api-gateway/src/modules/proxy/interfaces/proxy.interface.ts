export interface ProxyRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: any;
  query?: Record<string, string>;
  requiresAuth?: boolean;
  userContext?: UserContext;
}

export interface ProxyResponse {
  data: any;
  status: number;
  headers: Record<string, string>;
}

export interface UserContext {
  userId: string;
  organizationId: string;
  roles: string[];
  permissions: string[];
  email: string;
  isActive: boolean;
  tokenExp: number;
}

export interface AuthValidationResult {
  isValid: boolean;
  userContext?: UserContext;
  error?: string;
  errorCode?: string;
}

export interface ServiceHealthStatus {
  status: 'healthy' | 'unhealthy';
  responseTime: string;
  data?: any;
  error?: string;
}

export interface ServiceConfig {
  name: string;
  url: string;
  timeout: number;
  retries: number;
  circuitBreaker: boolean;
}

export type ServiceHealthResult = Record<string, ServiceHealthStatus>;

export enum ServiceType {
  AUTH = 'auth',
  TRANSACTIONS = 'transactions',
  CARDS = 'cards',
  ORGANIZATIONS = 'organizations',
}

export interface ProxyConfig {
  services: Record<ServiceType, ServiceConfig>;
  auth: {
    enabled: boolean;
    tokenHeader: string;
    authServiceUrl: string;
  };
  circuitBreaker: {
    enabled: boolean;
    threshold: number;
    timeout: number;
  };
  rateLimit: {
    enabled: boolean;
    windowMs: number;
    maxRequests: number;
  };
}