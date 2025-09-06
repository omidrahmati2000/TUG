import { FuelType } from "./organization.types";

export interface Transaction {
  id: string;
  reference: string;
  cardId: string;
  cardNumber: string;
  organizationId: string;
  organizationName: string;
  stationId: string;
  stationName: string;
  stationCode: string;
  amount: number;
  quantity: number;
  unitPrice: number;
  fuelType: FuelType;
  status: TransactionStatus;
  type: TransactionType;
  location?: TransactionLocation;
  errorCode?: string;
  errorMessage?: string;
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionStatus =
  | "PENDING"
  | "AUTHORIZED"
  | "CAPTURED"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED"
  | "VOIDED";

export type TransactionType =
  | "FUEL_PURCHASE"
  | "REFUND"
  | "VOID"
  | "ADJUSTMENT";

export interface TransactionLocation {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface CreateTransactionRequest {
  cardId: string;
  stationCode: string;
  amount: number;
  quantity: number;
  unitPrice: number;
  fuelType: FuelType;
  location?: TransactionLocation;
  reference?: string;
}

export interface TransactionValidationRequest {
  cardId: string;
  stationCode: string;
  amount: number;
  fuelType: FuelType;
}

export interface TransactionValidationResponse {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  cardInfo?: {
    id: string;
    organizationId: string;
    availableBalance: number;
    dailyRemaining: number;
    monthlyRemaining: number;
  };
}

export interface TransactionStats {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  totalAmount: number;
  averageAmount: number;
  topStations: {
    stationId: string;
    stationName: string;
    count: number;
    amount: number;
  }[];
  fuelTypeBreakdown: Record<
    FuelType,
    {
      count: number;
      amount: number;
      averagePrice: number;
    }
  >;
}

export interface TransactionQueryParams {
  organizationId?: string;
  cardId?: string;
  stationId?: string;
  stationCode?: string;
  status?: TransactionStatus;
  type?: TransactionType;
  fuelType?: FuelType;
  minAmount?: number;
  maxAmount?: number;
  startDate?: string;
  endDate?: string;
  reference?: string;
  limit?: number;
  offset?: number;
  sortBy?: "createdAt" | "amount" | "status";
  sortOrder?: "ASC" | "DESC";
}
