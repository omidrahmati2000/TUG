import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '../../../core/services/http-client.service';
import { AuthValidationResult, UserContext } from '../interfaces/proxy.interface';
import { AxiosError } from 'axios';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly tokenCache = new Map<string, { userContext: UserContext; expiry: number }>();
  private readonly authServiceUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpClient: HttpClientService,
  ) {
    // Clean expired tokens every 5 minutes
    setInterval(() => this.cleanExpiredTokens(), 5 * 60 * 1000);
    
    // Get auth service URL from config
    this.authServiceUrl = this.configService.get<string>(
      'AUTH_SERVICE_HTTP_URL',
      'http://myfuel-auth-service:3004'
    );
    
    this.logger.log(`Auth Service URL: ${this.authServiceUrl}`);
  }

  /**
   * Validate JWT token and get user context
   */
  async validateToken(token: string): Promise<AuthValidationResult> {
    try {
      // Check cache first
      const cached = this.tokenCache.get(token);
      if (cached && cached.expiry > Date.now()) {
        this.logger.debug(`Token found in cache for user: ${cached.userContext.userId}`);
        return {
          isValid: true,
          userContext: cached.userContext
        };
      }

      this.logger.debug('Validating token with auth service via HTTP');

      // Call auth service to validate token via HTTP
      const response = await this.httpClient.post<any>(
        'auth-service',
        '/auth/validate',
        { token },
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
        }
      );

      const data = response.data;
      if (data && data.valid) {
        const userData = data.user;
        
        const userContext: UserContext = {
          userId: userData.id,
          organizationId: userData.organizationId,
          roles: userData.roles || [],
          permissions: userData.permissions || [],
          email: userData.email,
          isActive: userData.isActive,
          tokenExp: userData.exp || (Date.now() + 24 * 60 * 60 * 1000) // Default 24h if not provided
        };

        // Cache the validated token
        this.tokenCache.set(token, {
          userContext,
          expiry: userContext.tokenExp
        });

        this.logger.log(`Token validated successfully for user: ${userContext.userId}`);

        return {
          isValid: true,
          userContext
        };
      }

      return {
        isValid: false,
        error: 'Invalid token',
        errorCode: 'INVALID_TOKEN'
      };

    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      // Default fallback - return invalid token instead of throwing
      this.logger.error('Token validation unexpected error:', error.message);
      return {
        isValid: false,
        error: 'Token validation failed',
        errorCode: 'VALIDATION_ERROR'
      };
    }
  }

  /**
   * Login user and get token
   */
  async login(email: string, password: string): Promise<{ token: string; user: UserContext }> {
    try {
      this.logger.log(`Attempting login for email: ${email}`);
      this.logger.debug(`Login request data: ${JSON.stringify({ email, password: '***MASKED***' })}`);

      const requestData = { email, password };
      this.logger.debug(`Actual request data being sent: ${JSON.stringify(requestData)}`);

      const response = await this.httpClient.post<any>(
        'auth-service',
        '/auth/login',
        requestData,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
        }
      );

      const data = response.data;
      if (data) {
        this.logger.log('Login successful, extracting data...');
        
        // Handle multiple token field formats
        const token = data.access_token || data.accessToken || data.token;
        const user = data.user;
        
        if (!token) {
          throw new HttpException(
            {
              statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
              message: 'Authentication service returned invalid response',
              error: 'Internal Server Error'
            },
            HttpStatus.INTERNAL_SERVER_ERROR
          );
        }
        
        const userContext: UserContext = {
          userId: user.id,
          organizationId: user.organizationId,
          roles: user.roles || (user.role ? [user.role] : []),
          permissions: user.permissions || [],
          email: user.email,
          isActive: user.isActive !== undefined ? user.isActive : (user.status === 'active'),
          tokenExp: (data.expires_in || 86400) * 1000 + Date.now()
        };

        // Cache the token
        if (token) {
          this.tokenCache.set(token, {
            userContext,
            expiry: userContext.tokenExp
          });
        }

        this.logger.log(`Login successful for user: ${userContext.userId}`);
        return { token, user: userContext };
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid email or password',
          error: 'Unauthorized'
        },
        HttpStatus.UNAUTHORIZED
      );

    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error('Login unexpected error:', error.message);
      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'An unexpected error occurred during login',
          error: 'Internal Server Error'
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Logout user and invalidate token
   */
  async logout(token: string): Promise<void> {
    try {
      // Get user ID from cached token before removing
      const cached = this.tokenCache.get(token);
      const userId = cached?.userContext.userId || '';

      // Remove from cache
      this.tokenCache.delete(token);

      // Call auth service to blacklist token via HTTP
      if (userId) {
        await this.httpClient.post<any>(
          'auth-service',
          '/auth/logout',
          { userId },
          {
            enableCircuitBreaker: true,
            retries: 1,
            retryDelay: 1000,
          }
        );
      }

      this.logger.log('Logout successful');

    } catch (error) {
      this.logger.error('Logout failed:', error.message);
      // Don't throw error, just log it
    }
  }

  /**
   * Check if user has required permission
   */
  hasPermission(userContext: UserContext, requiredPermission: string): boolean {
    return userContext.permissions.includes(requiredPermission) || 
           userContext.roles.includes('admin'); // Admin has all permissions
  }

  /**
   * Check if user has required role
   */
  hasRole(userContext: UserContext, requiredRole: string): boolean {
    return userContext.roles.includes(requiredRole);
  }

  /**
   * Check if user belongs to organization
   */
  belongsToOrganization(userContext: UserContext, organizationId: string): boolean {
    return userContext.organizationId === organizationId;
  }

  /**
   * Clean expired tokens from cache
   */
  private cleanExpiredTokens(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [token, cached] of this.tokenCache.entries()) {
      if (cached.expiry <= now) {
        this.tokenCache.delete(token);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.logger.debug(`Cleaned ${cleanedCount} expired tokens from cache`);
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; validTokens: number; expiredTokens: number } {
    const now = Date.now();
    let validTokens = 0;
    let expiredTokens = 0;

    for (const cached of this.tokenCache.values()) {
      if (cached.expiry > now) {
        validTokens++;
      } else {
        expiredTokens++;
      }
    }

    return {
      size: this.tokenCache.size,
      validTokens,
      expiredTokens
    };
  }

  /**
   * Handle HTTP errors with clean exception mapping
   */
  private handleHttpError(error: AxiosError, context: string): HttpException {
    const status = error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR;
    const message = (error.response?.data as any)?.message || error.message || context;

    switch (status) {
      case HttpStatus.UNAUTHORIZED:
        return new HttpException(
          {
            statusCode: HttpStatus.UNAUTHORIZED,
            message: 'Invalid credentials',
            error: 'Unauthorized'
          },
          HttpStatus.UNAUTHORIZED
        );
      case HttpStatus.FORBIDDEN:
        return new HttpException(
          {
            statusCode: HttpStatus.FORBIDDEN,
            message: 'Access denied',
            error: 'Forbidden'
          },
          HttpStatus.FORBIDDEN
        );
      case HttpStatus.NOT_FOUND:
        return new HttpException(
          {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Resource not found',
            error: 'Not Found'
          },
          HttpStatus.NOT_FOUND
        );
      case HttpStatus.BAD_REQUEST:
        return new HttpException(
          {
            statusCode: HttpStatus.BAD_REQUEST,
            message: message || 'Bad request',
            error: 'Bad Request'
          },
          HttpStatus.BAD_REQUEST
        );
      default:
        return new HttpException(
          {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'An unexpected error occurred',
            error: 'Internal Server Error'
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
    }
  }
}