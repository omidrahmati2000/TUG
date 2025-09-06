// API Client
export { default as apiClient } from "./api.client";

// Service exports
export { authService } from "./auth.service";
export { organizationService } from "./organization.service";
export { cardsService } from "./cards.service";
export { transactionsService } from "./transactions.service";
export { usersService } from "./users.service";

// Service classes for advanced usage
export { AuthService } from "./auth.service";
export { OrganizationService } from "./organization.service";
export { CardsService } from "./cards.service";
export { TransactionsService } from "./transactions.service";
export { UsersService } from "./users.service";

// Re-export types for convenience
export type {
  // Organization types
  OrganizationQueryParams,
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  OrganizationStats,
  BalanceTopUpRequest,
  BalanceAdjustmentRequest,
  BalanceTransferRequest,
  BalanceHistoryQueryParams,
} from "./organization.service";

export type {
  // Cards types
  CardQueryParams,
  CreateCardRequest,
  UpdateCardRequest,
  CardLimitUpdateRequest,
} from "./cards.service";

export type {
  // Transactions types
  TransactionQueryParams,
  TransactionStats,
} from "./transactions.service";

export type {
  // Users types
  UserQueryParams,
  CreateUserRequest,
  UpdateUserRequest,
  UserPermission,
  Role,
} from "./users.service";
