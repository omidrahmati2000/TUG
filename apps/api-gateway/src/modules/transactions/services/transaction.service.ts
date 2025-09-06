import { Injectable, Logger, BadRequestException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClientService } from '../../../core/services/http-client.service';
import { AxiosError } from 'axios';

export interface Transaction {
  id: string;
  transactionRef: string;
  cardId: string;
  organizationId: string;
  amount: number;
  fuelType: string;
  quantity: number;
  unitPrice: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  location: {
    stationId: string;
    stationName: string;
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  metadata: {
    terminalId?: string;
    employeeId?: string;
    vehicleId?: string;
    odometer?: number;
    notes?: string;
  };
  createdAt: string;
  processedAt: string | null;
  updatedAt: string;
}

export interface ValidateTransactionRequest {
  card_id: string;
  amount: number;
  fuel_type: string;
  quantity: number;
  station_id: string;
  terminal_id?: string;
  employee_id?: string;
  vehicle_id?: string;
  metadata?: Record<string, any>;
}

export interface TransactionValidationResponse {
  valid: boolean;
  reason?: string;
  error_code?: string;
  available_balance: number;
  daily_remaining: number;
  monthly_remaining: number;
  warnings?: string[];
}

export interface ProcessTransactionRequest {
  card_id: string;
  amount: number;
  fuel_type: string;
  quantity: number;
  unit_price: number;
  station_id: string;
  terminal_id?: string;
  employee_id?: string;
  vehicle_id?: string;
  odometer?: number;
  location?: {
    latitude: number;
    longitude: number;
  };
  metadata?: Record<string, any>;
}

export interface TransactionProcessResponse {
  success: boolean;
  transaction_id: string;
  transaction_ref: string;
  status: 'COMPLETED' | 'FAILED' | 'PENDING';
  reason?: string;
  error_code?: string;
  balance_before: number;
  balance_after: number;
  processed_at: number;
  receipt?: {
    receiptNumber: string;
    receiptData: Record<string, any>;
  };
}

export interface TransactionHistoryQuery {
  cardId?: string;
  organizationId?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  fuelType?: string;
  stationId?: string;
  limit?: number;
  offset?: number;
}

export interface TransactionHistoryResponse {
  transactions: Transaction[];
  total_count: number;
  page: number;
  limit: number;
  has_more: boolean;
  summary?: {
    totalAmount: number;
    totalQuantity: number;
    averageAmount: number;
    transactionCount: number;
    fuelTypesBreakdown: Record<string, { amount: number; quantity: number; count: number }>;
  };
}

export interface TransactionStats {
  totalTransactions: number;
  totalAmount: number;
  totalQuantity: number;
  averageTransactionAmount: number;
  successRate: number;
  topFuelTypes: Array<{ fuelType: string; amount: number; count: number }>;
  topStations: Array<{ stationId: string; stationName: string; amount: number; count: number }>;
  dailyStats: Array<{ date: string; amount: number; count: number }>;
  monthlyStats: Array<{ month: string; amount: number; count: number }>;
}

export interface RefundTransactionRequest {
  reason: string;
  refund_amount?: number;
  notes?: string;
}

export interface RefundTransactionResponse {
  success: boolean;
  refund_id: string;
  refund_amount: number;
  original_transaction_id: string;
  reason: string;
  processed_at: string;
}

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);
  private readonly serviceName = 'transaction-service';

  constructor(
    private readonly httpClient: HttpClientService,
    private readonly configService: ConfigService,
  ) {}

  async validateTransaction(
    validateDto: ValidateTransactionRequest,
    authToken: string
  ): Promise<TransactionValidationResponse> {
    try {
      this.logger.log(`Validating transaction for card: ${validateDto.card_id}`);

      const response = await this.httpClient.post<TransactionValidationResponse>(
        this.serviceName,
        '/transactions/validate',
        validateDto,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction validation completed for card: ${validateDto.card_id}, valid: ${response.data.valid}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to validate transaction for card: ${validateDto.card_id}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid transaction validation request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      // Return a failed validation instead of throwing for service unavailable
      return {
        valid: false,
        reason: 'Transaction service unavailable',
        error_code: 'SERVICE_UNAVAILABLE',
        available_balance: 0,
        daily_remaining: 0,
        monthly_remaining: 0,
      };
    }
  }

  async processTransaction(
    processDto: ProcessTransactionRequest,
    authToken: string
  ): Promise<TransactionProcessResponse> {
    try {
      this.logger.log(`Processing transaction for card: ${processDto.card_id}`);

      const response = await this.httpClient.post<TransactionProcessResponse>(
        this.serviceName,
        '/transactions/process',
        processDto,
        {
          enableCircuitBreaker: true,
          retries: 1, // Only retry once for transactions to avoid duplicates
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction processed for card: ${processDto.card_id}, success: ${response.data.success}, transaction_id: ${response.data.transaction_id}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to process transaction for card: ${processDto.card_id}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid transaction processing request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      // Return a failed transaction response instead of throwing
      return {
        success: false,
        transaction_id: '',
        transaction_ref: '',
        status: 'FAILED',
        reason: 'Transaction service unavailable',
        error_code: 'SERVICE_UNAVAILABLE',
        balance_before: 0,
        balance_after: 0,
        processed_at: Date.now(),
      };
    }
  }

  async getTransaction(transactionId: string, authToken: string): Promise<Transaction> {
    try {
      this.logger.log(`Getting transaction details for ID: ${transactionId}`);

      const response = await this.httpClient.get<Transaction>(
        this.serviceName,
        `/transactions/${transactionId}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction details retrieved successfully for: ${transactionId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get transaction details for: ${transactionId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Transaction not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid transaction request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      throw new ServiceUnavailableException('Transaction service unavailable');
    }
  }

  async getTransactionHistory(
    queryDto: TransactionHistoryQuery,
    authToken: string
  ): Promise<TransactionHistoryResponse> {
    try {
      this.logger.log('Getting transaction history with filters:', JSON.stringify(queryDto));

      const queryParams = new URLSearchParams();
      
      Object.entries(queryDto).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });

      const response = await this.httpClient.get<TransactionHistoryResponse>(
        this.serviceName,
        `/transactions?${queryParams.toString()}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction history retrieved successfully, count: ${response.data.transactions.length}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get transaction history`, {
        error: (error as Error).message,
        filters: queryDto,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid transaction history request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      // Return empty history instead of throwing for service unavailable
      return {
        transactions: [],
        total_count: 0,
        page: 1,
        limit: queryDto.limit || 50,
        has_more: false,
      };
    }
  }

  async getTransactionStats(
    cardId?: string,
    organizationId?: string,
    startDate?: string,
    endDate?: string,
    authToken?: string
  ): Promise<TransactionStats> {
    try {
      this.logger.log('Getting transaction statistics');

      const queryParams = new URLSearchParams();
      if (cardId) queryParams.append('cardId', cardId);
      if (organizationId) queryParams.append('organizationId', organizationId);
      if (startDate) queryParams.append('startDate', startDate);
      if (endDate) queryParams.append('endDate', endDate);

      const response = await this.httpClient.get<TransactionStats>(
        this.serviceName,
        `/transactions/stats?${queryParams.toString()}`,
        {
          enableCircuitBreaker: true,
          retries: 2,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction statistics retrieved successfully`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to get transaction statistics`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid transaction stats request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      throw new ServiceUnavailableException('Transaction service unavailable');
    }
  }

  async refundTransaction(
    transactionId: string,
    refundData: RefundTransactionRequest,
    authToken: string
  ): Promise<RefundTransactionResponse> {
    try {
      this.logger.log(`Refunding transaction: ${transactionId}`);

      const response = await this.httpClient.post<RefundTransactionResponse>(
        this.serviceName,
        `/transactions/${transactionId}/refund`,
        refundData,
        {
          enableCircuitBreaker: true,
          retries: 1, // Only retry once for refunds to avoid duplicates
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction refund processed successfully: ${transactionId}, refund_id: ${response.data.refund_id}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to refund transaction: ${transactionId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Transaction not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid refund request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      throw new ServiceUnavailableException('Transaction service unavailable');
    }
  }

  async cancelTransaction(transactionId: string, reason: string, authToken: string): Promise<Transaction> {
    try {
      this.logger.log(`Cancelling transaction: ${transactionId}`);

      const response = await this.httpClient.patch<Transaction>(
        this.serviceName,
        `/transactions/${transactionId}/cancel`,
        { reason },
        {
          enableCircuitBreaker: true,
          retries: 1,
          retryDelay: 1000,
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );

      this.logger.log(`Transaction cancelled successfully: ${transactionId}`);
      return response.data;

    } catch (error) {
      this.logger.error(`Failed to cancel transaction: ${transactionId}`, {
        error: (error as Error).message,
      });

      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          throw new BadRequestException('Invalid or expired token');
        } else if (error.response?.status === 404) {
          throw new NotFoundException('Transaction not found');
        } else if (error.response?.status === 400) {
          throw new BadRequestException(error.response.data?.message || 'Invalid cancel request');
        } else if (error.response?.status >= 500) {
          throw new ServiceUnavailableException('Transaction service unavailable');
        }
      }

      throw new ServiceUnavailableException('Transaction service unavailable');
    }
  }

  async checkHealth(): Promise<boolean> {
    return this.httpClient.healthCheck(this.serviceName);
  }
}