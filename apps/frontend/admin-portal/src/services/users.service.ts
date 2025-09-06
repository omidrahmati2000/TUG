import { apiClient } from "./api.client";
import {
  User,
  UserRole,
  PaginatedResponse,
  QueryParams,
} from "@/types/api.types";

export interface UserQueryParams extends QueryParams {
  role?: UserRole;
  organizationId?: string;
  isActive?: boolean;
  email?: string;
  lastLoginAfter?: string;
  lastLoginBefore?: string;
  createdAfter?: string;
  createdBefore?: string;
}

export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId?: string;
  permissions?: string[];
  isActive?: boolean;
  temporaryPassword?: string;
  sendInvitationEmail?: boolean;
  avatar?: string;
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  password?: string;
}

export interface UserPermission {
  id: string;
  name: string;
  description: string;
  category: string;
  resource: string;
  action: string;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string;
  permissions: string[];
  isSystemRole: boolean;
  organizationId?: string;
}

export class UsersService {
  private readonly endpoint = "/users";

  async getUsers(params?: UserQueryParams): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<PaginatedResponse<User>>(
      this.endpoint,
      params,
    );
    return response.data;
  }

  async getUser(id: string): Promise<User> {
    const response = await apiClient.get<User>(`${this.endpoint}/${id}`);
    return response.data;
  }

  async createUser(user: CreateUserRequest): Promise<User> {
    const response = await apiClient.post<User>(this.endpoint, user);
    return response.data;
  }

  async updateUser(id: string, user: UpdateUserRequest): Promise<User> {
    const response = await apiClient.put<User>(`${this.endpoint}/${id}`, user);
    return response.data;
  }

  async deleteUser(id: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/${id}`);
  }

  // User activation and deactivation
  async activateUser(id: string): Promise<User> {
    const response = await apiClient.post<User>(
      `${this.endpoint}/${id}/activate`,
    );
    return response.data;
  }

  async deactivateUser(id: string, reason?: string): Promise<User> {
    const response = await apiClient.post<User>(
      `${this.endpoint}/${id}/deactivate`,
      { reason },
    );
    return response.data;
  }

  // Password management
  async resetUserPassword(id: string): Promise<{ temporaryPassword: string }> {
    const response = await apiClient.post<{ temporaryPassword: string }>(
      `${this.endpoint}/${id}/reset-password`,
    );
    return response.data;
  }

  async forcePasswordChange(id: string): Promise<User> {
    const response = await apiClient.post<User>(
      `${this.endpoint}/${id}/force-password-change`,
    );
    return response.data;
  }

  async unlockUser(id: string): Promise<User> {
    const response = await apiClient.post<User>(
      `${this.endpoint}/${id}/unlock`,
    );
    return response.data;
  }

  // Role and permissions management
  async getUserPermissions(id: string): Promise<UserPermission[]> {
    const response = await apiClient.get<UserPermission[]>(
      `${this.endpoint}/${id}/permissions`,
    );
    return response.data;
  }

  async updateUserPermissions(
    id: string,
    permissions: string[],
  ): Promise<User> {
    const response = await apiClient.put<User>(
      `${this.endpoint}/${id}/permissions`,
      { permissions },
    );
    return response.data;
  }

  async changeUserRole(
    id: string,
    role: UserRole,
    organizationId?: string,
  ): Promise<User> {
    const response = await apiClient.put<User>(`${this.endpoint}/${id}/role`, {
      role,
      organizationId,
    });
    return response.data;
  }

  // User invitations
  async inviteUser(invitationData: {
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    organizationId?: string;
    permissions?: string[];
    expiresInDays?: number;
  }): Promise<{ invitationId: string; invitationUrl: string }> {
    const response = await apiClient.post<{
      invitationId: string;
      invitationUrl: string;
    }>(`${this.endpoint}/invite`, invitationData);
    return response.data;
  }

  async resendInvitation(invitationId: string): Promise<void> {
    await apiClient.post(`${this.endpoint}/invitations/${invitationId}/resend`);
  }

  async cancelInvitation(invitationId: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/invitations/${invitationId}`);
  }

  async getInvitations(params?: {
    status?: "pending" | "accepted" | "expired" | "cancelled";
    organizationId?: string;
  }): Promise<
    PaginatedResponse<{
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: UserRole;
      organizationId?: string;
      status: string;
      expiresAt: string;
      createdAt: string;
      invitedBy: string;
    }>
  > {
    const response = await apiClient.get(
      `${this.endpoint}/invitations`,
      params,
    );
    return response.data;
  }

  // User activity and audit
  async getUserActivity(
    id: string,
    params?: {
      startDate?: string;
      endDate?: string;
      actionType?: string;
      limit?: number;
    },
  ): Promise<
    Array<{
      id: string;
      userId: string;
      action: string;
      resource: string;
      resourceId?: string;
      details: any;
      ipAddress: string;
      userAgent: string;
      timestamp: string;
    }>
  > {
    const response = await apiClient.get(
      `${this.endpoint}/${id}/activity`,
      params,
    );
    return response.data;
  }

  async getUserSessions(id: string): Promise<
    Array<{
      id: string;
      userId: string;
      deviceInfo: string;
      ipAddress: string;
      location?: string;
      lastActivity: string;
      isActive: boolean;
      createdAt: string;
    }>
  > {
    const response = await apiClient.get(`${this.endpoint}/${id}/sessions`);
    return response.data;
  }

  async terminateUserSession(userId: string, sessionId: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/${userId}/sessions/${sessionId}`);
  }

  async terminateAllUserSessions(userId: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/${userId}/sessions`);
  }

  // Role management
  async getRoles(organizationId?: string): Promise<Role[]> {
    const params = organizationId ? { organizationId } : undefined;
    const response = await apiClient.get<Role[]>("/roles", params);
    return response.data;
  }

  async getRole(id: string): Promise<Role> {
    const response = await apiClient.get<Role>(`/roles/${id}`);
    return response.data;
  }

  async createRole(role: {
    name: string;
    displayName: string;
    description?: string;
    permissions: string[];
    organizationId?: string;
  }): Promise<Role> {
    const response = await apiClient.post<Role>("/roles", role);
    return response.data;
  }

  async updateRole(id: string, role: Partial<Role>): Promise<Role> {
    const response = await apiClient.put<Role>(`/roles/${id}`, role);
    return response.data;
  }

  async deleteRole(id: string): Promise<void> {
    await apiClient.delete(`/roles/${id}`);
  }

  // Permissions management
  async getAllPermissions(): Promise<UserPermission[]> {
    const response = await apiClient.get<UserPermission[]>("/permissions");
    return response.data;
  }

  async getPermissionsByCategory(): Promise<Record<string, UserPermission[]>> {
    const response = await apiClient.get<Record<string, UserPermission[]>>(
      "/permissions/by-category",
    );
    return response.data;
  }

  // Bulk operations
  async bulkUpdateUsers(
    userIds: string[],
    updates: UpdateUserRequest,
  ): Promise<User[]> {
    const response = await apiClient.post<User[]>(
      `${this.endpoint}/bulk-update`,
      { userIds, updates },
    );
    return response.data;
  }

  async bulkDeactivateUsers(
    userIds: string[],
    reason?: string,
  ): Promise<User[]> {
    const response = await apiClient.post<User[]>(
      `${this.endpoint}/bulk-deactivate`,
      { userIds, reason },
    );
    return response.data;
  }

  async bulkChangeRole(
    userIds: string[],
    role: UserRole,
    organizationId?: string,
  ): Promise<User[]> {
    const response = await apiClient.post<User[]>(
      `${this.endpoint}/bulk-change-role`,
      { userIds, role, organizationId },
    );
    return response.data;
  }

  // Search and filtering
  async searchUsers(
    query: {
      q?: string;
      fields?: string[];
      fuzzy?: boolean;
      maxResults?: number;
    } & UserQueryParams,
  ): Promise<User[]> {
    const response = await apiClient.get<User[]>(
      `${this.endpoint}/search`,
      query,
    );
    return response.data;
  }

  async getUsersByOrganization(
    organizationId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<PaginatedResponse<User>>(
      `${this.endpoint}/organization/${organizationId}`,
      params,
    );
    return response.data;
  }

  async getUsersByRole(
    role: UserRole,
    params?: QueryParams,
  ): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<PaginatedResponse<User>>(
      `${this.endpoint}/role/${role}`,
      params,
    );
    return response.data;
  }

  // Statistics
  async getUserStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    roleBreakdown: Record<string, number>;
    recentActivity: {
      newUsersThisWeek: number;
      newUsersThisMonth: number;
      activeUsersToday: number;
      lastLoginStats: any;
    };
    organizationBreakdown: Array<{
      organizationId: string;
      organizationName: string;
      userCount: number;
    }>;
  }> {
    const response = await apiClient.get(`${this.endpoint}/stats`);
    return response.data;
  }

  // Export
  async exportUsers(
    params?: UserQueryParams & {
      format?: "csv" | "excel";
      includePermissions?: boolean;
      includeActivity?: boolean;
    },
  ): Promise<void> {
    const format = params?.format || "csv";
    const filename = `users_${new Date().toISOString().split("T")[0]}.${format === "excel" ? "xlsx" : "csv"}`;
    await apiClient.downloadFile(`${this.endpoint}/export`, filename);
  }

  // Profile management (for current user)
  async getCurrentUserProfile(): Promise<User> {
    const response = await apiClient.get<User>("/profile");
    return response.data;
  }

  async updateCurrentUserProfile(profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
  }): Promise<User> {
    const response = await apiClient.put<User>("/profile", profile);
    return response.data;
  }

  async changeCurrentUserPassword(passwordData: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await apiClient.post("/profile/change-password", passwordData);
  }

  async uploadAvatar(file: File): Promise<{ avatarUrl: string }> {
    const response = await apiClient.uploadFile<{ avatarUrl: string }>(
      "/profile/avatar",
      file,
    );
    return response.data;
  }
}

export const usersService = new UsersService();
