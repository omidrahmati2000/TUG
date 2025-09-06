// Core types for the Customer Portal

export interface User {
  id: string;
  organizationId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  language: "en" | "fa";
  theme: "light" | "dark";
  notifications: NotificationSettings;
  dashboard: DashboardSettings;
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  transactionAlerts: boolean;
  lowBalanceAlerts: boolean;
  cardExpiryAlerts: boolean;
}

export interface DashboardSettings {
  showBalance: boolean;
  showRecentTransactions: boolean;
  transactionLimit: number;
  refreshInterval: number;
}

export interface Card {
  id: string;
  cardNumber: string;
  maskedCardNumber: string;
  cardType: "FUEL" | "MULTIPURPOSE";
  status: CardStatus;
  balance: number;
  currency: string;
  limits: CardLimits;
  holder: CardHolder;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CardStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "BLOCKED"
  | "EXPIRED"
  | "PENDING";

export interface CardLimits {
  daily: LimitInfo;
  monthly: LimitInfo;
  transaction: LimitInfo;
}

export interface LimitInfo {
  amount: number;
  used: number;
  remaining: number;
  currency: string;
}

export interface CardHolder {
  name: string;
  employeeId?: string;
  department?: string;
  position?: string;
}

export interface Transaction {
  id: string;
  cardId: string;
  card: Pick<Card, "id" | "maskedCardNumber" | "cardType">;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  currency: string;
  status: TransactionStatus;
  merchantName: string;
  merchantCategory: string;
  location: TransactionLocation;
  description: string;
  reference: string;
  fuelDetails?: FuelTransactionDetails;
  createdAt: string;
  processedAt?: string;
  receipt?: TransactionReceipt;
}

export type TransactionType =
  | "PURCHASE"
  | "REFUND"
  | "REVERSAL"
  | "FEE"
  | "CASHBACK";
export type TransactionCategory =
  | "FUEL"
  | "MAINTENANCE"
  | "PARKING"
  | "TOLL"
  | "OTHER";
export type TransactionStatus =
  | "COMPLETED"
  | "PENDING"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export interface TransactionLocation {
  stationId?: string;
  stationName: string;
  address: string;
  city: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface FuelTransactionDetails {
  fuelType: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  pumpNumber?: string;
  odometerReading?: number;
}

export interface TransactionReceipt {
  id: string;
  url: string;
  downloadUrl: string;
  generatedAt: string;
}

export interface Analytics {
  period: AnalyticsPeriod;
  totalSpend: number;
  transactionCount: number;
  averageTransaction: number;
  topCategories: CategorySpend[];
  spendingTrend: SpendingTrend[];
  fuelConsumption: FuelConsumption;
  costSavings: CostSavings;
}

export type AnalyticsPeriod = "WEEK" | "MONTH" | "QUARTER" | "YEAR";

export interface CategorySpend {
  category: TransactionCategory;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface SpendingTrend {
  date: string;
  amount: number;
  transactionCount: number;
}

export interface FuelConsumption {
  totalLiters: number;
  averagePrice: number;
  efficiency?: number;
  trend: FuelConsumptionTrend[];
}

export interface FuelConsumptionTrend {
  date: string;
  liters: number;
  amount: number;
  averagePrice: number;
}

export interface CostSavings {
  totalSavings: number;
  savingsPercentage: number;
  comparedToPreviousPeriod: number;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  isRead: boolean;
  actionUrl?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  readAt?: string;
}

export type NotificationType =
  | "TRANSACTION_ALERT"
  | "LOW_BALANCE"
  | "CARD_EXPIRY"
  | "SYSTEM_UPDATE"
  | "SECURITY_ALERT"
  | "PROMOTION"
  | "MAINTENANCE";

export type NotificationPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  metadata?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface FilterParams {
  startDate?: string;
  endDate?: string;
  cardId?: string;
  category?: TransactionCategory;
  status?: TransactionStatus;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  organizationId: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
}

export interface DashboardData {
  user: User;
  cards: Card[];
  recentTransactions: Transaction[];
  analytics: Analytics;
  notifications: Notification[];
  quickStats: QuickStats;
}

export interface QuickStats {
  totalBalance: number;
  monthlySpend: number;
  activeCards: number;
  pendingTransactions: number;
  lastTransactionDate?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  category: SupportCategory;
  priority: SupportPriority;
  status: SupportStatus;
  attachments?: string[];
  responses: SupportResponse[];
  createdAt: string;
  updatedAt: string;
}

export type SupportCategory =
  | "TECHNICAL"
  | "BILLING"
  | "CARD_ISSUE"
  | "ACCOUNT"
  | "OTHER";
export type SupportPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type SupportStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "PENDING_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";

export interface SupportResponse {
  id: string;
  ticketId: string;
  message: string;
  isCustomerResponse: boolean;
  attachments?: string[];
  createdAt: string;
  createdBy: {
    name: string;
    role: string;
  };
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  isPopular: boolean;
  order: number;
}

export interface HelpCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  articles: HelpArticle[];
}

export interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  isPopular: boolean;
  views: number;
  lastUpdated: string;
}
