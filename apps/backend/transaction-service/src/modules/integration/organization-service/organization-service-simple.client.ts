import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface ValidateOrganizationRequest {
  organizationId: string;
  amount: number;
  transactionId: string;
}

export interface ValidateOrganizationResponse {
  success: boolean;
  currentBalance?: number;
  error?: string;
}

export interface ReserveBalanceRequest {
  organizationId: string;
  amount: number;
  transactionId: string;
}

export interface ReserveBalanceResponse {
  success: boolean;
  reservationId?: string;
  error?: string;
}

export interface CommitBalanceRequest {
  organizationId: string;
  reservationId: string;
  transactionId: string;
}

export interface CommitBalanceResponse {
  success: boolean;
  balanceAfter?: number;
  error?: string;
}

export interface ReleaseBalanceRequest {
  organizationId: string;
  reservationId: string;
}

export interface ReleaseBalanceResponse {
  success: boolean;
  error?: string;
}

@Injectable()
export class OrganizationServiceClient {
  private readonly logger = new Logger(OrganizationServiceClient.name);
  private readonly httpClient: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    const baseURL = this.configService.get<string>('ORGANIZATION_SERVICE_URL', 'http://organization-service:3003');
    
    this.httpClient = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'X-Service': 'transaction-service'
      }
    });
  }

  async validateOrganization(request: ValidateOrganizationRequest): Promise<ValidateOrganizationResponse> {
    this.logger.log(`Validating organization: ${request.organizationId}`);
    
    try {
      const response = await this.httpClient.post('/internal/validate', request);
      
      this.logger.log(`Organization validation response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Organization validation failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Organization service unavailable'
      };
    }
  }

  async reserveBalance(request: ReserveBalanceRequest): Promise<ReserveBalanceResponse> {
    this.logger.log(`Reserving balance for organization: ${request.organizationId}`);
    
    try {
      const response = await this.httpClient.post('/internal/balance/reserve', request);
      
      this.logger.log(`Balance reservation response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Balance reservation failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Organization service unavailable'
      };
    }
  }

  async commitBalance(request: CommitBalanceRequest): Promise<CommitBalanceResponse> {
    this.logger.log(`Committing balance for organization: ${request.organizationId}`);
    
    try {
      const response = await this.httpClient.post('/internal/balance/commit', request);
      
      this.logger.log(`Balance commit response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Balance commit failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Organization service unavailable'
      };
    }
  }

  async releaseBalance(request: ReleaseBalanceRequest): Promise<ReleaseBalanceResponse> {
    this.logger.log(`Releasing balance for organization: ${request.organizationId}`);
    
    try {
      const response = await this.httpClient.post('/internal/balance/release', request);
      
      this.logger.log(`Balance release response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Balance release failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Organization service unavailable'
      };
    }
  }
}