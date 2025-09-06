export enum UserRole {
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',      // ادمین سیستم - دسترسی کامل
  ORGANIZATION_ADMIN = 'ORGANIZATION_ADMIN', // ادمین سازمان - مدیریت سازمان خاص
  ORGANIZATION_USER = 'ORGANIZATION_USER',   // کاربر سازمان - دسترسی محدود
  STATION_OPERATOR = 'STATION_OPERATOR',     // اپراتور جایگاه - POS Terminal
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  BLOCKED = 'blocked',
}

export enum UserType {
  SUPER_ADMIN = 'super_admin',
  SYSTEM_ADMIN = 'system_admin',
  ORGANIZATION_ADMIN = 'organization_admin',
  STATION_OPERATOR = 'station_operator',
  CUSTOMER = 'customer',
}

export interface User {
  id: string;
  email: string;
  password: string; // Hashed
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  organizationId?: string; // For organization admins/users
  stationId?: string;      // For station operators
  permissions: string[];
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  metadata?: {
    department?: string;
    position?: string;
    employeeId?: string;
    [key: string]: any;
  };
}

export interface ApiKey {
  id: string;
  keyHash: string;
  name: string;
  description?: string;
  type: 'STATION' | 'SERVICE' | 'EXTERNAL';
  stationId?: string;
  organizationId?: string;
  permissions: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'REVOKED';
  expiresAt?: Date;
  lastUsedAt?: Date;
  usageCount: number;
  maxUsage?: number;
  ipWhitelist?: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JwtPayload {
  sub: string; // User ID
  email: string;
  role: UserRole;
  organizationId?: string;
  stationId?: string;
  permissions: string[];
  iat: number;
  exp?: number; // Optional - let JWT service handle it
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ApiKeyValidationResult {
  isValid: boolean;
  apiKey?: ApiKey;
  reason?: string;
}