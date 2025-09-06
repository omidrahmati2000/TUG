import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface ValidateCardRequest {
  cardNumber: string;
  amount: number;
  transactionId: string;
}

export interface ValidateCardResponse {
  success: boolean;
  cardId?: string;
  organizationId?: string;
  error?: string;
}

export interface UpdateLimitsRequest {
  cardId: string;
  amount: number;
  transactionId: string;
}

export interface UpdateLimitsResponse {
  success: boolean;
  error?: string;
}

export interface RollbackLimitsRequest {
  cardId: string;
  amount: number;
  transactionId: string;
}

export interface RollbackLimitsResponse {
  success: boolean;
  error?: string;
}

@Injectable()
export class CardServiceClient {
  private readonly logger = new Logger(CardServiceClient.name);
  private readonly httpClient: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    const baseURL = this.configService.get<string>('CARD_SERVICE_URL', 'http://card-service:3002');
    
    this.httpClient = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'X-Service': 'transaction-service'
      }
    });
  }

  async validateCard(request: ValidateCardRequest): Promise<ValidateCardResponse> {
    this.logger.log(`Validating card: ${request.cardNumber}`);
    
    try {
      const response = await this.httpClient.post('/internal/validate', request);
      
      this.logger.log(`Card validation response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Card validation failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Card service unavailable'
      };
    }
  }

  async updateLimits(request: UpdateLimitsRequest): Promise<UpdateLimitsResponse> {
    this.logger.log(`Updating limits for card: ${request.cardId}`);
    
    try {
      const response = await this.httpClient.post('/internal/limits/update', request);
      
      this.logger.log(`Limits update response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Limits update failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Card service unavailable'
      };
    }
  }

  async rollbackLimits(request: RollbackLimitsRequest): Promise<RollbackLimitsResponse> {
    this.logger.log(`Rolling back limits for card: ${request.cardId}`);
    
    try {
      const response = await this.httpClient.post('/internal/limits/rollback', request);
      
      this.logger.log(`Limits rollback response: ${response.data.success}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Limits rollback failed:`, error.message);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        error: 'Card service unavailable'
      };
    }
  }
}