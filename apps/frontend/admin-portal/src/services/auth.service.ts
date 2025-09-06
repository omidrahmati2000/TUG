import { apiClient } from "./api.client";
import {
  LoginRequest,
  LoginResponse,
  User,
  AuthTokens,
} from "@/types/api.types";

// Mock users for demo
const MOCK_USERS = [
  {
    id: "user_1",
    email: "admin@parslogistics.ir",
    password: "Pars@2024",
    fullName: "Admin User",
    role: "super_admin",
    organizationId: "org_1",
    isActive: true,
    permissions: [
      "manage_users",
      "manage_organizations",
      "manage_cards",
      "manage_transactions",
      "view_reports",
    ],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "user_2",
    email: "operator@parslogistics.ir",
    password: "Operator@123",
    fullName: "Operator User",
    role: "organization_admin",
    organizationId: "org_1",
    isActive: true,
    permissions: ["view_organizations", "manage_cards", "view_transactions"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export class AuthService {
  private readonly endpoint = "/auth";

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    // Check for mock users first
    const mockUser = MOCK_USERS.find(
      (user) =>
        user.email === credentials.email &&
        user.password === credentials.password,
    );

    if (mockUser) {
      // Return mock login response
      const { password, ...userWithoutPassword } = mockUser;
      return {
        user: userWithoutPassword as User,
        tokens: {
          accessToken: "mock-access-token-" + Date.now(),
          refreshToken: "mock-refresh-token-" + Date.now(),
          expiresIn: 3600,
          tokenType: "Bearer",
        },
      };
    }

    // Fall back to API call
    try {
      const response = await apiClient.post<LoginResponse>(
        `${this.endpoint}/login`,
        credentials,
      );
      return response.data;
    } catch (error) {
      // If API fails, throw error with better message
      throw new Error("نام کاربری یا رمز عبور اشتباه است");
    }
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post(`${this.endpoint}/logout`);
    } catch (error) {
      // Continue with logout even if API call fails
      console.error("Logout API call failed:", error);
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const response = await apiClient.post<AuthTokens>(
      `${this.endpoint}/refresh`,
      {
        refreshToken,
      },
    );
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>(`${this.endpoint}/me`);
    return response.data;
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>(
      `${this.endpoint}/profile`,
      userData,
    );
    return response.data;
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    await apiClient.post(`${this.endpoint}/change-password`, {
      currentPassword,
      newPassword,
    });
  }

  async requestPasswordReset(email: string): Promise<void> {
    await apiClient.post(`${this.endpoint}/forgot-password`, { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post(`${this.endpoint}/reset-password`, {
      token,
      password: newPassword,
    });
  }

  async verifyEmail(token: string): Promise<void> {
    await apiClient.post(`${this.endpoint}/verify-email`, { token });
  }

  async resendVerificationEmail(): Promise<void> {
    await apiClient.post(`${this.endpoint}/resend-verification`);
  }
}

export const authService = new AuthService();
