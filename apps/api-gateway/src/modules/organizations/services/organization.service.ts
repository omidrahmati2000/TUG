import { Injectable, Logger, BadRequestException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '../../../core/services/http-client.service';
import { AxiosError } from 'axios';

export interface Organization {
  id: string;
  name: string;
  type: 'PETROL_STATION' | 'CORPORATE' | 'GOVERNMENT';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  balance: number;
  creditLimit: number;
  contactInfo: {
    email: string;
    phone: string;
    address: string;
  };
  settings: {
    autoRecharge: boolean;
    rechargeThreshold: number;
    rechargeAmount: number;
    allowNegativeBalance: boolean;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationBalance {
  organizationId: string;
  currentBalance: number;
  creditLimit: number;
  availableCredit: number;
  pendingTransactions: number;
  lastUpdated: string;
}

export interface OrganizationValidation {
  isValid: boolean;
  organizationStatus: string;
  balance: number;
  creditAvailable: number;
  reasons?: string[];
}

export interface BalanceHistoryEntry {
  id: string;
  organizationId: string;
  balanceBefore: number;
  balanceAfter: number;
  amount: number;
  transactionType: 'DEBIT' | 'CREDIT' | 'RECHARGE' | 'ADJUSTMENT';
  transactionId: string | null;
  description: string;
  createdAt: string;
}

export interface BalanceHistoryResponse {
  balanceHistory: BalanceHistoryEntry[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface CreateOrganizationRequest {
  name: string;
  type: 'PETROL_STATION' | 'CORPORATE' | 'GOVERNMENT';
  creditLimit: number;
  contactInfo: {
    email: string;
    phone: string;
    address: string;
  };
  settings?: {
    autoRecharge?: boolean;
    rechargeThreshold?: number;
    rechargeAmount?: number;
    allowNegativeBalance?: boolean;
  };
}

export interface UpdateOrganizationRequest {
  name?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  creditLimit?: number;
  contactInfo?: {
    email?: string;
    phone?: string;
    address?: string;
  };
  settings?: {
    autoRecharge?: boolean;
    rechargeThreshold?: number;
    rechargeAmount?: number;
    allowNegativeBalance?: boolean;
  };
}

export interface RechargeRequest {
  amount: number;
  description?: string;
  reference?: string;
}

@Injectable()
export class OrganizationService {
  private readonly logger = new Logger(OrganizationService.name);
  private readonly serviceName = 'organization-service';

  constructor(
    private readonly httpClient: HttpClientService,
    private readonly configService: ConfigService,
  ) {}

  async getOrganization(organizationId: string, authToken: string): Promise<Organization> {
    try {
      this.logger.log(`Getting organization info for ID: ${organizationId}`);

      const response = await this.httpClient.get<Organization>(
        this.serviceName,
        `/organizations/${organizationId}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Organization info retrieved successfully for: ${organizationId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get organization info for: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Organization not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid organization request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      throw new ServiceUnavailableException('Organization service unavailable');
    }
  }

  async getOrganizationBalance(organizationId: string, authToken: string): Promise<OrganizationBalance> {
    try {
      this.logger.log(`Getting organization balance for ID: ${organizationId}`);

      const response = await this.httpClient.get<OrganizationBalance>(
        this.serviceName,
        `/organizations/${organizationId}/balance`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Organization balance retrieved successfully for: ${organizationId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get organization balance for: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Organization not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid balance request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      throw new ServiceUnavailableException('Organization service unavailable');
    }
  }

  async validateOrganization(organizationId: string, authToken: string): Promise<OrganizationValidation> {
    try {
      this.logger.log(`Validating organization ID: ${organizationId}`);

      const response = await this.httpClient.get<OrganizationValidation>(
        this.serviceName,
        `/organizations/${organizationId}/validate`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Organization validation completed for: ${organizationId}, valid: ${response.data.isValid}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to validate organization: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Organization not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid organization validation request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      // Return a failed validation instead of throwing for service unavailable
      return {
        isValid: false,
        organizationStatus: 'UNKNOWN',
        balance: 0,
        creditAvailable: 0,
        reasons: ['Organization service unavailable'],
      };
    }
  }

  async getBalanceHistory(
    organizationId: string,
    authToken: string,
    startDate?: string,
    endDate?: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<BalanceHistoryResponse> {
    try {
      this.logger.log(`Getting balance history for organization ID: ${organizationId}`);

      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });

      if (startDate) {
        queryParams.append('startDate', startDate);
      }
      if (endDate) {
        queryParams.append('endDate', endDate);
      }

      const response = await this.httpClient.get<BalanceHistoryResponse>(
        this.serviceName,
        `/organizations/${organizationId}/balance/history?${queryParams.toString()}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Balance history retrieved successfully for: ${organizationId}, count: ${response.data.balanceHistory.length}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get balance history for: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Organization not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid balance history request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      // Return empty history instead of throwing for service unavailable
      return {
        balanceHistory: [],
        total: 0,
        limit,
        offset,
        hasMore: false,
      };
    }
  }

  async createOrganization(organizationData: CreateOrganizationRequest, authToken: string): Promise<Organization> {
    try {
      this.logger.log(`Creating organization: ${organizationData.name}`);

      const response = await this.httpClient.post<Organization>(
        this.serviceName,
        '/organizations',
        organizationData,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Organization created successfully: ${response.data.id}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to create organization: ${organizationData.name}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid organization creation request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      throw new ServiceUnavailableException('Organization service unavailable');
    }
  }

  async updateOrganization(organizationId: string, updateData: UpdateOrganizationRequest, authToken: string): Promise<Organization> {
    try {
      this.logger.log(`Updating organization: ${organizationId}`);

      const response = await this.httpClient.put<Organization>(
        this.serviceName,
        `/organizations/${organizationId}`,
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

      this.logger.log(`Organization updated successfully: ${organizationId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to update organization: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Organization not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid organization update request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      throw new ServiceUnavailableException('Organization service unavailable');
    }
  }

  async rechargeOrganization(organizationId: string, rechargeData: RechargeRequest, authToken: string): Promise<OrganizationBalance> {
    try {
      this.logger.log(`Recharging organization: ${organizationId}, amount: ${rechargeData.amount}`);

      const response = await this.httpClient.post<OrganizationBalance>(
        this.serviceName,
        `/organizations/${organizationId}/recharge`,
        rechargeData,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Organization recharged successfully: ${organizationId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to recharge organization: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Organization not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid recharge request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      throw new ServiceUnavailableException('Organization service unavailable');
    }
  }

  async getAllOrganizations(authToken: string, limit: number = 50, offset: number = 0): Promise<Organization[]> {
    try {
      this.logger.log(`Getting all organizations`);

      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });

      const response = await this.httpClient.get<Organization[]>(
        this.serviceName,
        `/organizations?${queryParams.toString()}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Organizations retrieved successfully, count: ${response.data.length}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get organizations`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid organizations request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Organization service unavailable');
        }
      }

      throw new ServiceUnavailableException('Organization service unavailable');
    }
  }

  async checkHealth(): Promise<boolean> {
    return this.httpClient.healthCheck(this.serviceName);
  }
}