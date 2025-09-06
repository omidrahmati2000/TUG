import { apiClient } from "./api.client";
import {
  Transaction,
  TransactionStatus,
  TransactionType,
  PaginatedResponse,
  QueryParams,
} from "@/types/api.types";

export interface TransactionQueryParams extends QueryParams {
  status?: TransactionStatus;
  type?: TransactionType;
  organizationId?: string;
  cardId?: string;
  driverId?: string;
  vehicleId?: string;
  stationId?: string;
  stationCode?: string;
  fuelType?: string;
  minAmount?: number;
  maxAmount?: number;
  startDate?: string;
  endDate?: string;
  reference?: string;
  includeRefunded?: boolean;
  includeVoided?: boolean;
}

export interface TransactionStats {
  totalTransactions: number;
  totalAmount: number;
  averageAmount: number;
  statusBreakdown: Record<TransactionStatus, number>;
  typeBreakdown: Record<TransactionType, number>;
  dailyStats: Array<{
    date: string;
    count: number;
    amount: number;
  }>;
  topOrganizations: Array<{
    organizationId: string;
    organizationName: string;
    count: number;
    amount: number;
  }>;
  topStations: Array<{
    stationId: string;
    stationName: string;
    count: number;
    amount: number;
  }>;
  fuelTypeBreakdown: Record<
    string,
    {
      count: number;
      amount: number;
      averagePrice: number;
    }
  >;
}

export class TransactionsService {
  private readonly endpoint = "/transactions";

  async getTransactions(
    params?: TransactionQueryParams,
  ): Promise<PaginatedResponse<Transaction>> {
    const response = await apiClient.get<PaginatedResponse<Transaction>>(
      this.endpoint,
      params,
    );
    return response.data;
  }

  async getTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.get<Transaction>(`${this.endpoint}/${id}`);
    return response.data;
  }

  async getTransactionByReference(reference: string): Promise<Transaction> {
    const response = await apiClient.get<Transaction>(
      `${this.endpoint}/reference/${reference}`,
    );
    return response.data;
  }

  // Transaction status operations
  async authorizeTransaction(transactionData: {
    cardId: string;
    stationId: string;
    amount: number;
    fuelType?: string;
    quantity?: number;
    unitPrice?: number;
    location?: {
      latitude: number;
      longitude: number;
    };
  }): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/authorize`,
      transactionData,
    );
    return response.data;
  }

  async captureTransaction(
    id: string,
    captureData?: {
      actualAmount?: number;
      actualQuantity?: number;
      actualUnitPrice?: number;
      receiptUrl?: string;
      notes?: string;
    },
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/capture`,
      captureData,
    );
    return response.data;
  }

  async voidTransaction(id: string, reason?: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/void`,
      { reason },
    );
    return response.data;
  }

  async refundTransaction(
    id: string,
    refundData: {
      amount?: number;
      reason: string;
      refundMethod?: string;
      notes?: string;
    },
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/refund`,
      refundData,
    );
    return response.data;
  }

  async settleTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/settle`,
    );
    return response.data;
  }

  async adjustTransaction(
    id: string,
    adjustmentData: {
      newAmount: number;
      reason: string;
      approvedBy?: string;
      notes?: string;
    },
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/adjust`,
      adjustmentData,
    );
    return response.data;
  }

  // Transaction disputes
  async disputeTransaction(
    id: string,
    disputeData: {
      reason: string;
      description: string;
      evidenceUrls?: string[];
      contactInfo?: string;
    },
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/dispute`,
      disputeData,
    );
    return response.data;
  }

  async resolveDispute(
    id: string,
    resolutionData: {
      resolution: "approved" | "denied" | "partial";
      amount?: number;
      reason: string;
      notes?: string;
    },
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/resolve-dispute`,
      resolutionData,
    );
    return response.data;
  }

  // Transaction analytics and reporting
  async getTransactionStats(params?: {
    organizationId?: string;
    cardId?: string;
    stationId?: string;
    startDate?: string;
    endDate?: string;
    groupBy?: "day" | "week" | "month";
    includeBreakdowns?: boolean;
  }): Promise<TransactionStats> {
    const response = await apiClient.get<TransactionStats>(
      `${this.endpoint}/stats`,
      params,
    );
    return response.data;
  }

  async getDailyTransactionSummary(
    date: string,
    organizationId?: string,
  ): Promise<{
    date: string;
    totalTransactions: number;
    totalAmount: number;
    successfulTransactions: number;
    failedTransactions: number;
    refundedAmount: number;
    averageTransactionAmount: number;
    hourlyBreakdown: Array<{
      hour: number;
      count: number;
      amount: number;
    }>;
  }> {
    const response = await apiClient.get(`${this.endpoint}/daily-summary`, {
      date,
      organizationId,
    });
    return response.data;
  }

  async getTransactionTrends(params: {
    startDate: string;
    endDate: string;
    organizationId?: string;
    groupBy: "day" | "week" | "month";
  }): Promise<
    Array<{
      period: string;
      count: number;
      amount: number;
      averageAmount: number;
      uniqueCards: number;
      uniqueStations: number;
    }>
  > {
    const response = await apiClient.get(`${this.endpoint}/trends`, params);
    return response.data;
  }

  // Fraud detection and monitoring
  async getFlaggedTransactions(params?: {
    riskLevel?: "low" | "medium" | "high";
    flagType?: string;
    organizationId?: string;
    resolved?: boolean;
  }): Promise<
    PaginatedResponse<
      Transaction & {
        riskScore: number;
        riskLevel: string;
        flagReasons: string[];
        reviewStatus: "pending" | "approved" | "rejected";
      }
    >
  > {
    const response = await apiClient.get(`${this.endpoint}/flagged`, params);
    return response.data;
  }

  async reviewFlaggedTransaction(
    id: string,
    reviewData: {
      status: "approved" | "rejected";
      notes?: string;
      actionTaken?: string;
    },
  ): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/review`,
      reviewData,
    );
    return response.data;
  }

  // Bulk operations
  async bulkSettleTransactions(
    transactionIds: string[],
  ): Promise<Transaction[]> {
    const response = await apiClient.post<Transaction[]>(
      `${this.endpoint}/bulk-settle`,
      { transactionIds },
    );
    return response.data;
  }

  async bulkVoidTransactions(
    transactionIds: string[],
    reason: string,
  ): Promise<Transaction[]> {
    const response = await apiClient.post<Transaction[]>(
      `${this.endpoint}/bulk-void`,
      { transactionIds, reason },
    );
    return response.data;
  }

  async bulkRefundTransactions(
    refundData: Array<{
      transactionId: string;
      amount?: number;
      reason: string;
    }>,
  ): Promise<Transaction[]> {
    const response = await apiClient.post<Transaction[]>(
      `${this.endpoint}/bulk-refund`,
      { refunds: refundData },
    );
    return response.data;
  }

  // Export and reporting
  async exportTransactions(
    params?: TransactionQueryParams & {
      format?: "csv" | "excel" | "pdf";
      includeDetails?: boolean;
      includeReceipts?: boolean;
    },
  ): Promise<void> {
    const format = params?.format || "csv";
    const filename = `transactions_${new Date().toISOString().split("T")[0]}.${format === "excel" ? "xlsx" : format}`;
    await apiClient.downloadFile(`${this.endpoint}/export`, filename);
  }

  async generateTransactionReport(
    reportType: "summary" | "detailed" | "reconciliation",
    params: {
      organizationId?: string;
      startDate: string;
      endDate: string;
      includeCharts?: boolean;
      format?: "pdf" | "excel";
    },
  ): Promise<void> {
    const format = params.format || "pdf";
    const filename = `${reportType}_report_${params.startDate}_to_${params.endDate}.${format === "excel" ? "xlsx" : "pdf"}`;
    await apiClient.downloadFile(
      `${this.endpoint}/reports/${reportType}`,
      filename,
    );
  }

  // Search and filtering
  async searchTransactions(
    query: {
      q?: string;
      fields?: string[];
      fuzzy?: boolean;
      maxResults?: number;
    } & TransactionQueryParams,
  ): Promise<Transaction[]> {
    const response = await apiClient.get<Transaction[]>(
      `${this.endpoint}/search`,
      query,
    );
    return response.data;
  }

  async getTransactionsByCard(
    cardId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<Transaction>> {
    const response = await apiClient.get<PaginatedResponse<Transaction>>(
      `${this.endpoint}/card/${cardId}`,
      params,
    );
    return response.data;
  }

  async getTransactionsByOrganization(
    organizationId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<Transaction>> {
    const response = await apiClient.get<PaginatedResponse<Transaction>>(
      `${this.endpoint}/organization/${organizationId}`,
      params,
    );
    return response.data;
  }

  async getTransactionsByStation(
    stationId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<Transaction>> {
    const response = await apiClient.get<PaginatedResponse<Transaction>>(
      `${this.endpoint}/station/${stationId}`,
      params,
    );
    return response.data;
  }

  // Real-time monitoring
  async getRecentTransactions(limit: number = 50): Promise<Transaction[]> {
    const response = await apiClient.get<Transaction[]>(
      `${this.endpoint}/recent`,
      { limit },
    );
    return response.data;
  }

  async getFailedTransactions(params?: {
    startDate?: string;
    endDate?: string;
    organizationId?: string;
    errorCode?: string;
  }): Promise<
    PaginatedResponse<
      Transaction & {
        errorCode: string;
        errorMessage: string;
        retryCount: number;
        lastRetryAt?: string;
      }
    >
  > {
    const response = await apiClient.get(`${this.endpoint}/failed`, params);
    return response.data;
  }

  async retryFailedTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.post<Transaction>(
      `${this.endpoint}/${id}/retry`,
    );
    return response.data;
  }
}

export const transactionsService = new TransactionsService();
