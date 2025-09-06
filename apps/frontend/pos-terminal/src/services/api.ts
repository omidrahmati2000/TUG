// API Service for TUG MyFuel POS Terminal

import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import {
  Transaction,
  TransactionRequest,
  CardValidationResult,
  StationInfo,
  AuthSession,
  DailyReport,
  ShiftReport,
  ApiError,
} from "../types";
import { API_BASE_URL, HTTP_STATUS, TIMEOUTS } from "../constants";

class ApiService {
  private api: AxiosInstance;
  private authSession: AuthSession | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: TIMEOUTS.API_REQUEST,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        if (this.authSession) {
          config.headers["X-API-Key"] = this.authSession.apiKey;
          config.headers["X-Station-Code"] = this.authSession.stationInfo.code;
          if (this.authSession.operatorId) {
            config.headers["X-Operator-ID"] = this.authSession.operatorId;
          }
        }

        // Add unique request ID for idempotency
        config.headers["X-Request-ID"] = this.generateRequestId();

        console.log(
          `[API] ${config.method?.toUpperCase()} ${config.url}`,
          config.data,
        );
        return config;
      },
      (error) => {
        console.error("[API] Request error:", error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`[API] Response ${response.status}:`, response.data);
        return response;
      },
      (error: AxiosError) => {
        console.error("[API] Response error:", error);
        return Promise.reject(this.handleApiError(error));
      },
    );
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private handleApiError(error: AxiosError): ApiError {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      return {
        code: `HTTP_${status}`,
        message: data?.message || error.message,
        messageFa: data?.messageFa || "خطای سرور رخ داده است",
        details: data,
      };
    } else if (error.request) {
      // Network error
      return {
        code: "NETWORK_ERROR",
        message: "Network connection failed",
        messageFa: "خطا در اتصال به شبکه",
        details: error.request,
      };
    } else {
      // Other error
      return {
        code: "UNKNOWN_ERROR",
        message: error.message || "Unknown error occurred",
        messageFa: "خطای نامشخص رخ داده است",
        details: error,
      };
    }
  }

  // Authentication
  async authenticateStation(
    apiKey: string,
  ): Promise<{
    success: boolean;
    stationInfo?: StationInfo;
    message?: string;
  }> {
    try {
      const response = await this.api.post("/auth/station-login", { apiKey });

      if (response.status === HTTP_STATUS.OK && response.data.success) {
        const stationInfo: StationInfo = response.data.stationInfo;
        this.authSession = {
          apiKey,
          stationInfo,
          shiftStartTime: new Date(),
          isAuthenticated: true,
        };
        return { success: true, stationInfo };
      } else {
        return {
          success: false,
          message: response.data.message || "Authentication failed",
        };
      }
    } catch (error) {
      const apiError = error as ApiError;
      return {
        success: false,
        message: apiError.message,
      };
    }
  }

  async authenticateOperator(
    username: string,
    password: string,
    stationCode: string,
  ): Promise<{ success: boolean; session?: AuthSession; message?: string }> {
    try {
      const response = await this.api.post("/auth/operator-login", {
        username,
        password,
        stationCode,
      });

      if (response.status === HTTP_STATUS.OK && response.data.success) {
        const { stationInfo, operatorInfo, apiKey } = response.data;
        this.authSession = {
          apiKey,
          stationInfo,
          operatorId: operatorInfo.id,
          operatorName: operatorInfo.name,
          shiftStartTime: new Date(),
          isAuthenticated: true,
        };
        return { success: true, session: this.authSession };
      } else {
        return {
          success: false,
          message: response.data.message || "Authentication failed",
        };
      }
    } catch (error) {
      const apiError = error as ApiError;
      return {
        success: false,
        message: apiError.message,
      };
    }
  }

  // Card validation
  async validateCard(cardNumber: string): Promise<CardValidationResult> {
    try {
      const response = await this.api.post("/cards/validate", { cardNumber });

      if (response.status === HTTP_STATUS.OK) {
        return {
          isValid: response.data.valid,
          cardId: response.data.cardId,
          organizationId: response.data.organizationId,
          balance: response.data.balance,
          cardType: response.data.cardType,
          holderName: response.data.holderName,
        };
      } else {
        return {
          isValid: false,
          errorMessage: response.data.message || "Card validation failed",
        };
      }
    } catch (error) {
      const apiError = error as ApiError;
      return {
        isValid: false,
        errorMessage: apiError.message,
      };
    }
  }

  // Transaction processing
  async processTransaction(
    transactionData: TransactionRequest,
  ): Promise<Transaction> {
    try {
      const idempotencyKey = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const response = await this.api.post(
        "/transactions/process",
        {
          ...transactionData,
          idempotencyKey,
        },
        {
          headers: {
            "X-Idempotency-Key": idempotencyKey,
          },
          timeout: TIMEOUTS.TRANSACTION_PROCESS,
        },
      );

      const transaction: Transaction = {
        id: response.data.transactionId || idempotencyKey,
        ...transactionData,
        status: response.data.status,
        timestamp: new Date(),
        receiptNumber: response.data.receiptNumber,
        totalAmount: response.data.totalAmount || transactionData.amount,
        balanceAfterOrg: response.data.balanceAfterOrg,
        balanceAfterCard: response.data.balanceAfterCard,
        vatAmount: response.data.vatAmount,
        discountAmount: response.data.discountAmount,
      };

      if (response.data.status === "rejected") {
        transaction.errorMessage =
          response.data.rejectionReason || "Transaction rejected";
      }

      return transaction;
    } catch (error) {
      const apiError = error as ApiError;
      const transaction: Transaction = {
        id: `failed_${Date.now()}`,
        ...transactionData,
        status: "rejected",
        timestamp: new Date(),
        totalAmount: transactionData.amount,
        errorMessage: apiError.message,
      };
      return transaction;
    }
  }

  // Reports
  async getDailyReport(
    date: string,
    stationCode?: string,
  ): Promise<DailyReport> {
    try {
      const params = new URLSearchParams({ date });
      if (stationCode) params.append("stationCode", stationCode);

      const response = await this.api.get(
        `/reports/daily?${params.toString()}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getShiftReport(shiftId: string): Promise<ShiftReport> {
    try {
      const response = await this.api.get(`/reports/shift/${shiftId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async startShift(
    operatorId: string,
  ): Promise<{ success: boolean; shiftId?: string }> {
    try {
      const response = await this.api.post("/shifts/start", { operatorId });
      return {
        success: true,
        shiftId: response.data.shiftId,
      };
    } catch (error) {
      return { success: false };
    }
  }

  async endShift(
    shiftId: string,
  ): Promise<{ success: boolean; report?: ShiftReport }> {
    try {
      const response = await this.api.post("/shifts/end", { shiftId });
      return {
        success: true,
        report: response.data.report,
      };
    } catch (error) {
      return { success: false };
    }
  }

  // Transaction history
  async getTransactionHistory(
    page: number = 1,
    pageSize: number = 20,
    filters?: {
      startDate?: string;
      endDate?: string;
      status?: string;
      cardNumber?: string;
    },
  ) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });

      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });
      }

      const response = await this.api.get(
        `/transactions/history?${params.toString()}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // System status
  async getSystemStatus() {
    try {
      const response = await this.api.get("/system/status");
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Sync offline transactions
  async syncOfflineTransactions(transactions: Transaction[]) {
    try {
      const response = await this.api.post("/transactions/sync", {
        transactions,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update auth session
  updateAuthSession(session: AuthSession | null) {
    this.authSession = session;
  }

  // Get current auth session
  getCurrentSession(): AuthSession | null {
    return this.authSession;
  }

  // Logout
  async logout(): Promise<void> {
    try {
      if (this.authSession) {
        await this.api.post("/auth/logout");
      }
    } catch (error) {
      console.warn("Logout API call failed:", error);
    } finally {
      this.authSession = null;
    }
  }
}

// Singleton instance
export const apiService = new ApiService();
export default apiService;
