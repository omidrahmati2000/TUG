import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import { ApiResponse, ApiError } from "@/types/api.types";
import toast from "react-hot-toast";
import { mockService } from "./mock.service";

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;
  private useMockData: boolean;

  constructor() {
    this.baseURL =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/v1";
    this.useMockData = import.meta.env.VITE_USE_MOCK_DATA === "true" || false;

    this.client = axios.create({
      baseURL: this.baseURL,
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
        const token = localStorage.getItem("accessToken");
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
      (response: AxiosResponse) => {
        return response;
      },
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
          window.location.href = "/login";
        } else if (error.response?.status === 403) {
          toast.error(
            "Access denied. You do not have permission to perform this action.",
          );
        } else if (error.response?.status >= 500) {
          toast.error("Server error. Please try again later.");
        }
        return Promise.reject(error);
      },
    );
  }

  // Generic GET request
  async get<T>(endpoint: string, params?: any): Promise<ApiResponse<T>> {
    // Use mock data if enabled or if backend is not available
    if (this.useMockData || (await this.isBackendUnavailable())) {
      return this.getMockData<T>(endpoint, params);
    }

    try {
      const response = await this.client.get<ApiResponse<T>>(endpoint, {
        params,
      });
      return response.data;
    } catch (error) {
      // Fallback to mock data on network errors
      console.warn("API call failed, falling back to mock data:", error);
      return this.getMockData<T>(endpoint, params);
    }
  }

  // Generic POST request
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<ApiResponse<T>>(endpoint, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Generic PUT request
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<ApiResponse<T>>(endpoint, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Generic PATCH request
  async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch<ApiResponse<T>>(endpoint, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Generic DELETE request
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<ApiResponse<T>>(endpoint);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // File upload
  async uploadFile<T>(
    endpoint: string,
    file: File,
    additionalData?: any,
  ): Promise<ApiResponse<T>> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      if (additionalData) {
        Object.keys(additionalData).forEach((key) => {
          formData.append(key, additionalData[key]);
        });
      }

      const response = await this.client.post<ApiResponse<T>>(
        endpoint,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Download file
  async downloadFile(endpoint: string, filename?: string): Promise<void> {
    try {
      const response = await this.client.get(endpoint, {
        responseType: "blob",
      });

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // Try to get filename from response headers
      const disposition = response.headers["content-disposition"];
      let fileName = filename;

      if (disposition && disposition.includes("attachment")) {
        const filenameMatch = disposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          fileName = filenameMatch[1];
        }
      }

      link.setAttribute("download", fileName || "download");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): ApiError {
    if (error.response?.data) {
      return error.response.data as ApiError;
    }

    return {
      statusCode: error.response?.status || 500,
      error: "Network Error",
      message: error.message || "An unexpected error occurred",
      timestamp: new Date().toISOString(),
      path: error.config?.url || "unknown",
    };
  }

  // Get current base URL
  getBaseURL(): string {
    return this.baseURL;
  }

  // Update base URL
  updateBaseURL(newBaseURL: string) {
    this.baseURL = newBaseURL;
    this.client.defaults.baseURL = newBaseURL;
  }

  // Check if backend is unavailable
  private async isBackendUnavailable(): Promise<boolean> {
    try {
      await this.client.get("/health", { timeout: 2000 });
      return false;
    } catch (error) {
      return true;
    }
  }

  // Get mock data based on endpoint
  private async getMockData<T>(
    endpoint: string,
    params?: any,
  ): Promise<ApiResponse<T>> {
    console.log("Using mock data for endpoint:", endpoint);

    // Route endpoints to appropriate mock data
    if (endpoint.includes("/organizations")) {
      if (endpoint.includes("/balance/history")) {
        const orgId = endpoint.split("/")[2];
        const data = await mockService.getBalanceHistory(orgId, params);
        return { data: data as T, success: true, message: "Mock data loaded" };
      } else if (endpoint.match(/\/organizations\/[^/]+$/)) {
        const orgId = endpoint.split("/")[2];
        const data = await mockService.getOrganizationById(orgId);
        return { data: data as T, success: true, message: "Mock data loaded" };
      } else {
        const data = await mockService.getOrganizations(params);
        return { data: data as T, success: true, message: "Mock data loaded" };
      }
    } else if (endpoint.includes("/cards")) {
      if (endpoint.match(/\/cards\/[^/]+$/)) {
        const cardId = endpoint.split("/")[2];
        const data = await mockService.getCardById(cardId);
        return { data: data as T, success: true, message: "Mock data loaded" };
      } else {
        const data = await mockService.getCards(params);
        return { data: data as T, success: true, message: "Mock data loaded" };
      }
    } else if (endpoint.includes("/transactions")) {
      if (endpoint.match(/\/transactions\/[^/]+$/)) {
        const txnId = endpoint.split("/")[2];
        const data = await mockService.getTransactionById(txnId);
        return { data: data as T, success: true, message: "Mock data loaded" };
      } else {
        const data = await mockService.getTransactions(params);
        return { data: data as T, success: true, message: "Mock data loaded" };
      }
    } else if (endpoint.includes("/users")) {
      const data = await mockService.getUsers(params);
      return { data: data as T, success: true, message: "Mock data loaded" };
    } else if (endpoint.includes("/dashboard")) {
      const data = await mockService.getDashboardStats();
      return { data: data as T, success: true, message: "Mock data loaded" };
    }

    // Default empty response for unmatched endpoints
    return {
      data: {} as T,
      success: true,
      message: "Mock data not available for this endpoint",
    };
  }
}

// Create and export a singleton instance
export const apiClient = new ApiClient();
export default apiClient;
