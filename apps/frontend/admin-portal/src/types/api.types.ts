// Re-export all type definitions from modular type files
export * from "./user.types";
export * from "./organization.types";
export * from "./card.types";
export * from "./transaction.types";
export * from "./petrol-station.types";

// Common API response structure
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
  path: string;
  method: string;
  statusCode: number;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T = any> {
  items: T[];
  pagination: PaginationMeta;
}

// Error types
export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
  timestamp: string;
  path: string;
  service?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  value?: any;
}

// Dashboard types
export interface DashboardStats {
  organizations: {
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    newThisMonth: number;
  };
  cards: {
    total: number;
    active: number;
    blocked: number;
    expired: number;
    newThisMonth: number;
  };
  transactions: {
    total: number;
    pending: number;
    settled: number;
    failed: number;
    todayCount: number;
    todayAmount: number;
    monthlyAmount: number;
  };
  balance: {
    totalBalance: number;
    averageBalance: number;
    lowBalanceAlerts: number;
  };
  revenue: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
  };
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    fill?: boolean;
  }[];
}

// Query and filter types
export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  filters?: Record<string, any>;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

// Auth types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

// System health types
export interface ServiceHealth {
  service: string;
  status: "healthy" | "unhealthy" | "unknown";
  responseTime: number;
  timestamp: string;
  error?: string;
}

export interface SystemHealth {
  overall: "healthy" | "degraded" | "unhealthy";
  gateway: {
    status: string;
    uptime: number;
    memory: any;
    version: string;
  };
  services: ServiceHealth[];
  timestamp: string;
}
