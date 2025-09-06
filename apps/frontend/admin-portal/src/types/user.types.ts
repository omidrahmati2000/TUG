export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  organizationId?: string;
  organizationName?: string;
  permissions: Permission[];
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
}

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "ORGANIZATION_ADMIN"
  | "ORGANIZATION_USER";

export interface Permission {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: PermissionCategory;
  resource: string;
  action: PermissionAction;
}

export type PermissionCategory =
  | "ORGANIZATIONS"
  | "USERS"
  | "CARDS"
  | "TRANSACTIONS"
  | "PETROL_STATIONS"
  | "REPORTS"
  | "SETTINGS";

export type PermissionAction =
  | "CREATE"
  | "READ"
  | "UPDATE"
  | "DELETE"
  | "MANAGE";

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string;
  permissions: string[];
  isSystemRole: boolean;
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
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
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  password?: string;
}

export interface UserInvitation {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId?: string;
  permissions: string[];
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "CANCELLED";
  expiresAt: string;
  createdAt: string;
  invitedBy: string;
  invitedByName: string;
}

export interface UserSession {
  id: string;
  userId: string;
  deviceInfo: string;
  ipAddress: string;
  location?: string;
  lastActivity: string;
  isActive: boolean;
  createdAt: string;
}

export interface UserActivity {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}
