import { Injectable, Logger, BadRequestException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '../../../core/services/http-client.service';
import { AxiosError } from 'axios';

export interface Card {
  id: string;
  organizationId: string;
  cardNumber: string;
  cardType: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'EXPIRED';
  balance: number;
  dailyLimit: number;
  monthlyLimit: number;
  isActive: boolean;
  expiryDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CardUsage {
  cardId: string;
  totalTransactions: number;
  dailyUsage: number;
  monthlyUsage: number;
  dailyTransactionCount: number;
  monthlyTransactionCount: number;
  lastTransactionDate: string | null;
  averageTransactionAmount: number;
}

export interface CardValidation {
  isValid: boolean;
  cardStatus: string;
  balance: number;
  dailyRemaining: number;
  monthlyRemaining: number;
  reasons?: string[];
}

export interface CardLimits {
  cardId: string;
  dailyLimit: number;
  monthlyLimit: number;
  dailyUsed: number;
  monthlyUsed: number;
  dailyRemaining: number;
  monthlyRemaining: number;
  restrictedCategories: string[];
  allowedStations: string[];
}

export interface CreateCardRequest {
  organizationId: string;
  cardType: string;
  dailyLimit: number;
  monthlyLimit: number;
  expiryDate: string;
  metadata?: Record<string, any>;
}

export interface UpdateCardRequest {
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  dailyLimit?: number;
  monthlyLimit?: number;
  expiryDate?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class CardService {
  private readonly logger = new Logger(CardService.name);
  private readonly serviceName = 'card-service';

  constructor(
    private readonly httpClient: HttpClientService,
    private readonly configService: ConfigService,
  ) {}

  async getCard(cardId: string, authToken: string): Promise<Card> {
    try {
      this.logger.log(`Getting card info for ID: ${cardId}`);

      const response = await this.httpClient.get<Card>(
        this.serviceName,
        `/cards/${cardId}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Card info retrieved successfully for: ${cardId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get card info for: ${cardId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Card not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid card request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      throw new ServiceUnavailableException('Card service unavailable');
    }
  }

  async getCardUsage(cardId: string, authToken: string): Promise<CardUsage> {
    try {
      this.logger.log(`Getting card usage for ID: ${cardId}`);

      const response = await this.httpClient.get<CardUsage>(
        this.serviceName,
        `/cards/${cardId}/usage`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Card usage retrieved successfully for: ${cardId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get card usage for: ${cardId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Card not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid card usage request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      throw new ServiceUnavailableException('Card service unavailable');
    }
  }

  async validateCard(cardId: string, authToken: string): Promise<CardValidation> {
    try {
      this.logger.log(`Validating card ID: ${cardId}`);

      const response = await this.httpClient.get<CardValidation>(
        this.serviceName,
        `/cards/${cardId}/validate`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Card validation completed for: ${cardId}, valid: ${response.data.isValid}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to validate card: ${cardId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Card not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid card validation request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      // Return a failed validation instead of throwing for service unavailable
      return {
        isValid: false,
        cardStatus: 'UNKNOWN',
        balance: 0,
        dailyRemaining: 0,
        monthlyRemaining: 0,
        reasons: ['Card service unavailable'],
      };
    }
  }

  async getCardLimits(cardId: string, authToken: string): Promise<CardLimits> {
    try {
      this.logger.log(`Getting card limits for ID: ${cardId}`);

      const response = await this.httpClient.get<CardLimits>(
        this.serviceName,
        `/cards/${cardId}/limits`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Card limits retrieved successfully for: ${cardId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get card limits for: ${cardId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Card not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid card limits request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      throw new ServiceUnavailableException('Card service unavailable');
    }
  }

  async createCard(cardData: CreateCardRequest, authToken: string): Promise<Card> {
    try {
      this.logger.log(`Creating card for organization: ${cardData.organizationId}`);

      const response = await this.httpClient.post<Card>(
        this.serviceName,
        '/cards',
        cardData,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Card created successfully: ${response.data.id}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to create card for organization: ${cardData.organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid card creation request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      throw new ServiceUnavailableException('Card service unavailable');
    }
  }

  async updateCard(cardId: string, updateData: UpdateCardRequest, authToken: string): Promise<Card> {
    try {
      this.logger.log(`Updating card: ${cardId}`);

      const response = await this.httpClient.put<Card>(
        this.serviceName,
        `/cards/${cardId}`,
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

      this.logger.log(`Card updated successfully: ${cardId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to update card: ${cardId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Card not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid card update request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      throw new ServiceUnavailableException('Card service unavailable');
    }
  }

  async getCardsByOrganization(organizationId: string, authToken: string): Promise<Card[]> {
    try {
      this.logger.log(`Getting cards for organization: ${organizationId}`);

      const response = await this.httpClient.get<Card[]>(
        this.serviceName,
        `/cards?organizationId=${organizationId}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Cards retrieved successfully for organization: ${organizationId}, count: ${response.data.length}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get cards for organization: ${organizationId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid organization cards request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Card service unavailable');
        }
      }

      throw new ServiceUnavailableException('Card service unavailable');
    }
  }

  async checkHealth(): Promise<boolean> {
    return this.httpClient.healthCheck(this.serviceName);
  }
}