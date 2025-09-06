import { Injectable, Logger, UnauthorizedException, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '../../../core/services/http-client.service';
import { AxiosError } from 'axios';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    userId: string;
    organizationId: string;
    email: string;
    roles: string[];
    permissions: string[];
    isActive: boolean;
  };
  expiresAt: string;
}

export interface LogoutRequest {
  token: string;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}

export interface ValidateTokenRequest {
  token: string;
}

export interface TokenValidationResult {
  isValid: boolean;
  error?: string;
  userContext?: {
    userId: string;
    organizationId: string;
    email: string;
    roles: string[];
    permissions: string[];
    isActive: boolean;
    tokenExp: number;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  token: string;
  expiresAt: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly serviceName = 'auth-service';

  constructor(
    private readonly httpClient: HttpClientService,
    private readonly configService: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      this.logger.log(`Attempting login for email: ${email}`);

      const request: LoginRequest = { email, password };
      
      const response = await this.httpClient.post<LoginResponse>(
        this.serviceName,
        '/auth/login',
        request,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          enableFallback: false, // No fallback for authentication
        }
      );

      if (!response.data.success) {
        throw new UnauthorizedException(response.data.token || 'Login failed');
      }

      this.logger.log(`Login successful for user: ${response.data.user.userId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Login failed for email: ${email}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new UnauthorizedException('Invalid credentials');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid login request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Authentication service unavailable');
        }
      }

      throw new ServiceUnavailableException('Authentication service unavailable');
    }
  }

  async logout(token: string): Promise<LogoutResponse> {
    try {
      this.logger.log(`Attempting logout for token`);

      const request: LogoutRequest = { token };
      
      const response = await this.httpClient.post<LogoutResponse>(
        this.serviceName,
        '/auth/logout',
        request,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      this.logger.log(`Logout successful`);
      return response.data;

    } catch (error) {
      this.logger.error(`Logout failed`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new UnauthorizedException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid logout request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Authentication service unavailable');
        }
      }

      throw new ServiceUnavailableException('Authentication service unavailable');
    }
  }

  async validateToken(token: string): Promise<TokenValidationResult> {
    try {
      this.logger.debug(`Validating token`);

      const request: ValidateTokenRequest = { token };
      
      const response = await this.httpClient.post<TokenValidationResult>(
        this.serviceName,
        '/auth/validate',
        request,
        {
          enableCircuitBreaker: true,
          retries: 1,
          retryDelay: 500,
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      this.logger.debug(`Token validation result: ${response.data.isValid}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Token validation failed`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          return {
            isValid: false,
            error: 'Invalid or expired token',
          };
        } else if (error.response?.status === 400) {
          return {
            isValid: false,
            error: error.response.data?.message || 'Invalid validation request',
          };
        }
      }

      return {
        isValid: false,
        error: 'Token validation service unavailable',
      };
    }
  }

  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    try {
      this.logger.log(`Refreshing token`);

      const request: RefreshTokenRequest = { refreshToken };
      
      const response = await this.httpClient.post<RefreshTokenResponse>(
        this.serviceName,
        '/auth/refresh',
        request,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
        }
      );

      if (!response.data.success) {
        throw new UnauthorizedException('Token refresh failed');
      }

      this.logger.log(`Token refresh successful`);
      return response.data;

    } catch (error) {
      this.logger.error(`Token refresh failed`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new UnauthorizedException('Invalid or expired refresh token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid refresh request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Authentication service unavailable');
        }
      }

      throw new ServiceUnavailableException('Authentication service unavailable');
    }
  }

  async getUser(userId: string, authToken: string): Promise<any> {
    try {
      this.logger.log(`Getting user info for: ${userId}`);

      const response = await this.httpClient.get(
        this.serviceName,
        `/users/${userId}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`User info retrieved successfully for: ${userId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get user info for: ${userId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new UnauthorizedException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new BadRequestException('User not found');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Authentication service unavailable');
        }
      }

      throw new ServiceUnavailableException('Authentication service unavailable');
    }
  }

  async updateUserProfile(userId: string, updateData: any, authToken: string): Promise<any> {
    try {
      this.logger.log(`Updating user profile for: ${userId}`);

      const response = await this.httpClient.put(
        this.serviceName,
        `/users/${userId}`,
        updateData,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`User profile updated successfully for: ${userId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to update user profile for: ${userId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new UnauthorizedException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new BadRequestException('User not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid update data');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Authentication service unavailable');
        }
      }

      throw new ServiceUnavailableException('Authentication service unavailable');
    }
  }

  async checkHealth(): Promise<boolean> {
    return this.httpClient.healthCheck(this.serviceName);
  }
}