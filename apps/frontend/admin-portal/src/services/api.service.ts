import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";
import { appConfig } from "@/config/app.config";
import { ApiResponse, ApiError } from "@/types/api.types";
import { toast } from "react-hot-toast";

class ApiService {
  private instance: AxiosInstance;
  private readonly baseURL: string;
  private readonly timeout: number;

  constructor() {
    this.baseURL = appConfig.api.baseUrl;
    this.timeout = appConfig.api.timeout;

    this.instance = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.instance.interceptors.request.use(
      (config) => {
        // Add authentication token
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add request timestamp
        config.headers["X-Request-Timestamp"] = new Date().toISOString();

        // Add request ID for tracing
        config.headers["X-Request-ID"] = this.generateRequestId();

        // Add user agent
        config.headers["User-Agent"] = `${appConfig.name}/${appConfig.version}`;

        // Log request in development
        if (appConfig.development.debugMode) {
          console.log("🚀 API Request:", {
            method: config.method?.toUpperCase(),
            url: config.url,
            data: config.data,
            params: config.params,
          });
        }

        return config;
      },
      (error) => {
        console.error("❌ Request Error:", error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        // Log response in development
        if (appConfig.development.debugMode) {
          console.log("✅ API Response:", {
            status: response.status,
            url: response.config.url,
            data: response.data,
          });
        }

        return response;
      },
      async (error: AxiosError<ApiError>) => {
        const originalRequest = error.config as AxiosRequestConfig & {
          _retry?: boolean;
        };

        // Log error in development
        if (appConfig.development.debugMode) {
          console.error("❌ API Error:", {
            status: error.response?.status,
            url: error.config?.url,
            message: error.response?.data?.message || error.message,
          });
        }

        // Handle token expiration
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            await this.refreshToken();

            // Retry original request with new token
            const token = this.getToken();
            if (token && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }

            return this.instance(originalRequest);
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.handleAuthFailure();
            return Promise.reject(refreshError);
          }
        }

        // Handle different error types
        this.handleApiError(error);

        return Promise.reject(error);
      },
    );
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getToken(): string | null {
    return localStorage.getItem(appConfig.auth.tokenKey);
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem(appConfig.auth.refreshTokenKey);
  }

  private setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(appConfig.auth.tokenKey, accessToken);
    localStorage.setItem(appConfig.auth.refreshTokenKey, refreshToken);
  }

  private clearTokens(): void {
    localStorage.removeItem(appConfig.auth.tokenKey);
    localStorage.removeItem(appConfig.auth.refreshTokenKey);
    localStorage.removeItem(appConfig.auth.userKey);
  }

  private async refreshToken(): Promise<void> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await axios.post(`${this.baseURL}/auth/refresh`, {
        refreshToken,
      });

      const { accessToken, refreshToken: newRefreshToken } = response.data.data;
      this.setTokens(accessToken, newRefreshToken);
    } catch (error) {
      this.clearTokens();
      throw error;
    }
  }

  private handleAuthFailure(): void {
    this.clearTokens();

    // Show notification
    toast.error("Your session has expired. Please log in again.");

    // Redirect to login page
    window.location.href = "/login";
  }

  private handleApiError(error: AxiosError<ApiError>): void {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;

    // Don't show notifications for certain status codes
    const silentErrors = [401, 422]; // Unauthorized, Validation errors

    if (!silentErrors.includes(status || 0)) {
      switch (status) {
        case 400:
          toast.error(`Bad Request: ${message}`);
          break;
        case 403:
          toast.error(
            "Access denied. You do not have permission to perform this action.",
          );
          break;
        case 404:
          toast.error("The requested resource was not found.");
          break;
        case 429:
          toast.error("Too many requests. Please try again later.");
          break;
        case 500:
          toast.error("Internal server error. Please try again later.");
          break;
        case 502:
        case 503:
        case 504:
          toast.error(
            "Service temporarily unavailable. Please try again later.",
          );
          break;
        default:
          if (status && status >= 500) {
            toast.error("A server error occurred. Please try again later.");
          } else if (status && status >= 400) {
            toast.error(
              message || "An error occurred while processing your request.",
            );
          }
          break;
      }
    }
  }

  // Generic HTTP methods
  public async get<T = any>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    const response = await this.instance.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  public async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    const response = await this.instance.post<ApiResponse<T>>(
      url,
      data,
      config,
    );
    return response.data;
  }

  public async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    const response = await this.instance.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async patch<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    const response = await this.instance.patch<ApiResponse<T>>(
      url,
      data,
      config,
    );
    return response.data;
  }

  public async delete<T = any>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    const response = await this.instance.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  // File upload method
  public async uploadFile<T = any>(
    url: string,
    file: File,
    progressCallback?: (progress: number) => void,
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await this.instance.post<ApiResponse<T>>(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (progressCallback && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          progressCallback(progress);
        }
      },
    });

    return response.data;
  }

  // Download file method
  public async downloadFile(url: string, filename?: string): Promise<void> {
    try {
      const response = await this.instance.get(url, {
        responseType: "blob",
      });

      // Create blob URL
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename || "download";

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success("File downloaded successfully");
    } catch (error) {
      toast.error("Failed to download file");
      throw error;
    }
  }

  // Utility methods
  public setAuthToken(token: string): void {
    this.instance.defaults.headers.Authorization = `Bearer ${token}`;
  }

  public clearAuthToken(): void {
    delete this.instance.defaults.headers.Authorization;
  }

  public getBaseURL(): string {
    return this.baseURL;
  }

  public setTimeout(timeout: number): void {
    this.instance.defaults.timeout = timeout;
  }

  // Health check method
  public async healthCheck(): Promise<boolean> {
    try {
      await this.get("/health");
      return true;
    } catch (error) {
      return false;
    }
  }

  // Retry mechanism for failed requests
  public async retryRequest<T = any>(
    requestFn: () => Promise<T>,
    maxRetries: number = appConfig.api.retryAttempts,
    delay: number = appConfig.api.retryDelay,
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error as Error;

        if (attempt === maxRetries) {
          break;
        }

        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, delay * attempt));
      }
    }

    throw lastError!;
  }
}

// Create singleton instance
export const apiService = new ApiService();
export default apiService;
