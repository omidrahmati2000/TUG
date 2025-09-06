import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import { toast } from "react-hot-toast";
import {
  mockDashboardStats,
  mockCards,
  mockTransactions,
} from "../data/mockData";
import type {
  ApiResponse,
  User,
  Card,
  Transaction,
  Analytics,
  Notification,
  DashboardData,
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  UpdateProfileRequest,
  AuthTokens,
  PaginationParams,
  FilterParams,
  SupportTicket,
  FAQ,
  HelpCategory,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/v1";
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === "true" || true;

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // Response interceptor to handle common errors
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Try to refresh token
          const refreshed = await this.refreshToken();
          if (refreshed && error.config) {
            // Retry the original request
            return this.client.request(error.config);
          } else {
            // Redirect to login
            this.handleLogout();
          }
        }

        // Handle other common errors
        this.handleApiError(error);
        return Promise.reject(error);
      },
    );
  }

  private handleApiError(error: AxiosError) {
    if (error.response) {
      const message =
        (error.response.data as any)?.message || "An error occurred";
      if (error.response.status >= 500) {
        toast.error("Server error. Please try again later.");
      } else if (error.response.status === 429) {
        toast.error("Too many requests. Please wait and try again.");
      } else {
        toast.error(message);
      }
    } else if (error.request) {
      toast.error("Network error. Please check your connection.");
    }
  }

  private getAccessToken(): string | null {
    return localStorage.getItem("accessToken");
  }

  private setTokens(tokens: AuthTokens) {
    localStorage.setItem("accessToken", tokens.accessToken);
    localStorage.setItem("refreshToken", tokens.refreshToken);
    localStorage.setItem("tokenExpiresAt", tokens.expiresAt.toString());
  }

  private clearTokens() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("tokenExpiresAt");
  }

  private handleLogout() {
    this.clearTokens();
    window.location.href = "/login";
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) return false;

      const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
        refreshToken,
      });

      if (response.data.success) {
        this.setTokens(response.data.data);
        return true;
      }
    } catch (error) {
      console.error("Token refresh failed:", error);
    }
    return false;
  }

  // Authentication APIs
  async login(
    data: LoginRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    // Use mock authentication if enabled
    if (USE_MOCK_DATA) {
      return this.mockLogin(data);
    }

    try {
      const response = await this.client.post("/auth/login", data);
      if (response.data.success) {
        this.setTokens(response.data.data.tokens);
      }
      return response.data;
    } catch (error) {
      // Fallback to mock authentication on network error
      console.warn("API login failed, using mock authentication", error);
      return this.mockLogin(data);
    }
  }

  private async mockLogin(
    data: LoginRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Mock user credentials
    const mockCredentials = [
      {
        email: "admin@parslogistics.ir",
        password: "Pars@2024",
        user: {
          id: "user_admin_1",
          email: "admin@parslogistics.ir",
          firstName: "Admin",
          lastName: "User",
          fullName: "Admin User",
          role: "ORGANIZATION_ADMIN" as any,
          organizationId: "org_1",
          organizationName: "Pars Logistics Corp.",
          isActive: true,
          createdAt: "2024-01-15T10:00:00Z",
          updatedAt: "2024-01-20T14:30:00Z",
        },
      },
      {
        email: "operator@parslogistics.ir",
        password: "Operator@123",
        user: {
          id: "user_operator_1",
          email: "operator@parslogistics.ir",
          firstName: "Operator",
          lastName: "User",
          fullName: "Operator User",
          role: "ORGANIZATION_USER" as any,
          organizationId: "org_1",
          organizationName: "Pars Logistics Corp.",
          isActive: true,
          createdAt: "2024-02-01T09:00:00Z",
          updatedAt: "2024-02-10T16:45:00Z",
        },
      },
    ];

    const mockUser = mockCredentials.find(
      (cred) => cred.email === data.email && cred.password === data.password,
    );

    if (!mockUser) {
      return {
        success: false,
        message: "Invalid email or password",
        error: "INVALID_CREDENTIALS",
        data: null as any,
      };
    }

    // Generate mock tokens
    const mockTokens: AuthTokens = {
      accessToken: `mock-access-token-${Date.now()}`,
      refreshToken: `mock-refresh-token-${Date.now()}`,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      tokenType: "Bearer",
    };

    this.setTokens(mockTokens);

    return {
      success: true,
      message: "Login successful",
      data: {
        user: mockUser.user,
        tokens: mockTokens,
      },
    };
  }

  async register(
    data: RegisterRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> {
    const response = await this.client.post("/auth/register", data);
    if (response.data.success) {
      this.setTokens(response.data.data.tokens);
    }
    return response.data;
  }

  async forgotPassword(
    data: ForgotPasswordRequest,
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.post("/auth/forgot-password", data);
    return response.data;
  }

  async resetPassword(
    data: ResetPasswordRequest,
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.post("/auth/reset-password", data);
    return response.data;
  }

  async changePassword(
    data: ChangePasswordRequest,
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.post("/auth/change-password", data);
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.client.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      this.handleLogout();
    }
  }

  // User APIs
  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await this.client.get("/users/profile");
    return response.data;
  }

  async updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<User>> {
    const response = await this.client.put("/users/profile", data);
    return response.data;
  }

  // Dashboard APIs
  async getDashboardData(): Promise<ApiResponse<DashboardData>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        success: true,
        message: "Dashboard data loaded",
        data: mockDashboardStats,
      };
    }

    try {
      const response = await this.client.get("/dashboard");
      return response.data;
    } catch (error) {
      console.warn("Dashboard API failed, using mock data", error);
      return {
        success: true,
        message: "Dashboard data loaded (mock)",
        data: mockDashboardStats,
      };
    }
  }

  // Card APIs
  async getMyCards(): Promise<ApiResponse<Card[]>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        success: true,
        message: "Cards loaded",
        data: mockCards as any[],
      };
    }

    try {
      const response = await this.client.get("/cards/my-cards");
      return response.data;
    } catch (error) {
      console.warn("Cards API failed, using mock data", error);
      return {
        success: true,
        message: "Cards loaded (mock)",
        data: mockCards as any[],
      };
    }
  }

  async getCardById(cardId: string): Promise<ApiResponse<Card>> {
    const response = await this.client.get(`/cards/${cardId}`);
    return response.data;
  }

  async getCardBalance(
    cardId: string,
  ): Promise<ApiResponse<{ balance: number; currency: string }>> {
    const response = await this.client.get(`/cards/${cardId}/balance`);
    return response.data;
  }

  async blockCard(
    cardId: string,
    reason: string,
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.post(`/cards/${cardId}/block`, {
      reason,
    });
    return response.data;
  }

  async unblockCard(cardId: string): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.post(`/cards/${cardId}/unblock`);
    return response.data;
  }

  // Transaction APIs
  async getMyTransactions(
    params: PaginationParams & FilterParams = {},
  ): Promise<ApiResponse<Transaction[]>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return {
        success: true,
        message: "Transactions loaded",
        data: mockTransactions as any[],
      };
    }

    try {
      const response = await this.client.get("/transactions/my-transactions", {
        params,
      });
      return response.data;
    } catch (error) {
      console.warn("Transactions API failed, using mock data", error);
      return {
        success: true,
        message: "Transactions loaded (mock)",
        data: mockTransactions as any[],
      };
    }
  }

  async getTransactionById(
    transactionId: string,
  ): Promise<ApiResponse<Transaction>> {
    const response = await this.client.get(`/transactions/${transactionId}`);
    return response.data;
  }

  async downloadTransactionReceipt(transactionId: string): Promise<Blob> {
    const response = await this.client.get(
      `/transactions/${transactionId}/receipt`,
      { responseType: "blob" },
    );
    return response.data;
  }

  async exportTransactions(
    params: FilterParams & { format: "csv" | "xlsx" | "pdf" },
  ): Promise<Blob> {
    const response = await this.client.get("/transactions/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  }

  // Analytics APIs
  async getAnalytics(
    period: "WEEK" | "MONTH" | "QUARTER" | "YEAR" = "MONTH",
    cardId?: string,
  ): Promise<ApiResponse<Analytics>> {
    const params: any = { period };
    if (cardId) params.cardId = cardId;

    const response = await this.client.get("/analytics", { params });
    return response.data;
  }

  async getSpendingTrends(
    period: "WEEK" | "MONTH" | "QUARTER" | "YEAR" = "MONTH",
    cardId?: string,
  ): Promise<ApiResponse<any[]>> {
    const params: any = { period };
    if (cardId) params.cardId = cardId;

    const response = await this.client.get("/analytics/spending-trends", {
      params,
    });
    return response.data;
  }

  // Notification APIs
  async getNotifications(
    params: PaginationParams & { isRead?: boolean } = {},
  ): Promise<ApiResponse<Notification[]>> {
    const response = await this.client.get("/notifications", { params });
    return response.data;
  }

  async markNotificationAsRead(
    notificationId: string,
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.post(
      `/notifications/${notificationId}/read`,
    );
    return response.data;
  }

  async markAllNotificationsAsRead(): Promise<
    ApiResponse<{ message: string }>
  > {
    const response = await this.client.post("/notifications/read-all");
    return response.data;
  }

  async deleteNotification(
    notificationId: string,
  ): Promise<ApiResponse<{ message: string }>> {
    const response = await this.client.delete(
      `/notifications/${notificationId}`,
    );
    return response.data;
  }

  // Support APIs
  async createSupportTicket(data: {
    subject: string;
    description: string;
    category: string;
    priority: string;
    attachments?: File[];
  }): Promise<ApiResponse<SupportTicket>> {
    const formData = new FormData();
    formData.append("subject", data.subject);
    formData.append("description", data.description);
    formData.append("category", data.category);
    formData.append("priority", data.priority);

    if (data.attachments) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file);
      });
    }

    const response = await this.client.post("/support/tickets", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }

  async getSupportTickets(
    params: PaginationParams & { status?: string } = {},
  ): Promise<ApiResponse<SupportTicket[]>> {
    const response = await this.client.get("/support/tickets", { params });
    return response.data;
  }

  async getSupportTicketById(
    ticketId: string,
  ): Promise<ApiResponse<SupportTicket>> {
    const response = await this.client.get(`/support/tickets/${ticketId}`);
    return response.data;
  }

  async addTicketResponse(
    ticketId: string,
    data: {
      message: string;
      attachments?: File[];
    },
  ): Promise<ApiResponse<{ message: string }>> {
    const formData = new FormData();
    formData.append("message", data.message);

    if (data.attachments) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachments[${index}]`, file);
      });
    }

    const response = await this.client.post(
      `/support/tickets/${ticketId}/responses`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  }

  async getFAQs(category?: string): Promise<ApiResponse<FAQ[]>> {
    const params = category ? { category } : {};
    const response = await this.client.get("/support/faq", { params });
    return response.data;
  }

  async getHelpCategories(): Promise<ApiResponse<HelpCategory[]>> {
    const response = await this.client.get("/support/help");
    return response.data;
  }

  async searchHelp(query: string): Promise<ApiResponse<any[]>> {
    const response = await this.client.get("/support/help/search", {
      params: { q: query },
    });
    return response.data;
  }

  // File upload helper
  async uploadFile(
    file: File,
    type: "avatar" | "document" = "document",
  ): Promise<ApiResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    const response = await this.client.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
