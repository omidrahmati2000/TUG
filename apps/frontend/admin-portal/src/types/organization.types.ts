export interface Organization {
  id: string;
  name: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  balance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  settings?: OrganizationSettings;
}

export interface OrganizationSettings {
  dailyTransactionLimit: number;
  monthlyTransactionLimit: number;
  allowedFuelTypes: FuelType[];
  restrictedStations: string[];
  allowedStations: string[];
}

export interface CreateOrganizationRequest {
  name: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  initialBalance: number;
  settings?: Partial<OrganizationSettings>;
}

export interface UpdateOrganizationRequest
  extends Partial<CreateOrganizationRequest> {
  isActive?: boolean;
}

export interface OrganizationBalanceUpdate {
  amount: number;
  type: "CREDIT" | "DEBIT";
  description: string;
  reference?: string;
}

export interface OrganizationBalanceHistory {
  id: string;
  organizationId: string;
  amount: number;
  type: "CREDIT" | "DEBIT";
  balanceAfter: number;
  description: string;
  reference?: string;
  createdBy: string;
  createdAt: string;
}

export interface OrganizationStats {
  totalBalance: number;
  totalTransactions: number;
  totalCards: number;
  activeCards: number;
  blockedCards: number;
  monthlySpending: number;
  dailySpending: number;
}

export type FuelType = "GASOLINE_95" | "GASOLINE_91" | "DIESEL" | "CNG";

export type OrganizationStatus =
  | "active"
  | "inactive"
  | "suspended"
  | "pending";
