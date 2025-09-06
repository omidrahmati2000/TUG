import { apiService } from "./api.service";
import {
  Organization,
  OrganizationStatus,
  QueryParams,
  PaginatedResponse,
  BalanceHistory,
  BalanceOperationType,
} from "@/types/api.types";

export interface OrganizationQueryParams extends QueryParams {
  status?: OrganizationStatus;
  statuses?: OrganizationStatus[];
  industry?: string;
  country?: string;
  state?: string;
  city?: string;
  currency?: string;
  parentOrganizationId?: string;
  parentOnly?: boolean;
  subsidiariesOnly?: boolean;
  minBalance?: number;
  maxBalance?: number;
  lowBalanceAlert?: boolean;
  createdAfter?: string;
  createdBefore?: string;
  updatedAfter?: string;
  updatedBefore?: string;
  contractExpiringWithinDays?: number;
  includeArchived?: boolean;
  include?: string[];
  exclude?: string[];
}

export interface CreateOrganizationRequest {
  name: string;
  displayName?: string;
  email: string;
  phone: string;
  taxId?: string;
  registrationNumber?: string;
  website?: string;
  industry?: string;
  address: {
    street1: string;
    street2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  contact: {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    alternativePhone?: string;
    department?: string;
  };
  settings?: {
    currency?: string;
    timezone?: string;
    dateFormat?: string;
    timeFormat?: string;
    language?: string;
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    lowBalanceThreshold?: number;
    autoTopUp?: {
      enabled: boolean;
      threshold: number;
      amount: number;
      maxAmount: number;
    };
  };
  limits?: {
    dailySpendingLimit?: number;
    weeklySpendingLimit?: number;
    monthlySpendingLimit?: number;
    transactionLimit?: number;
    maxCards?: number;
    maxTransactionsPerDay?: number;
  };
  initialBalance?: number;
  status?: OrganizationStatus;
  notes?: string;
  contractStartDate?: string;
  contractEndDate?: string;
  parentOrganizationId?: string;
  metadata?: Record<string, any>;
}

export interface UpdateOrganizationRequest
  extends Partial<CreateOrganizationRequest> {
  updatedBy?: string;
}

export interface OrganizationStats {
  totalOrganizations: number;
  activeOrganizations: number;
  inactiveOrganizations: number;
  suspendedOrganizations: number;
  deletedOrganizations: number;
  totalBalance: number;
  averageBalance: number;
  newOrganizationsThisMonth: number;
  statusBreakdown?: Record<string, number>;
  industryBreakdown?: Record<string, number>;
  balanceStats?: {
    totalBalance: number;
    averageBalance: number;
    medianBalance: number;
    minBalance: number;
    maxBalance: number;
    organizationsWithLowBalance: number;
  };
}

export interface BalanceTopUpRequest {
  organizationId: string;
  amount: number;
  description?: string;
  referenceNumber?: string;
  metadata?: {
    paymentMethod?: string;
    paymentReference?: string;
    paymentProvider?: string;
    cardLast4?: string;
    currency?: string;
    transactionFee?: number;
    exchangeRate?: number;
    originalAmount?: number;
    originalCurrency?: string;
  };
  sourceSystem?: string;
  effectiveDate?: string;
}

export interface BalanceAdjustmentRequest {
  organizationId: string;
  amount: number;
  description: string;
  referenceNumber?: string;
  metadata?: {
    adjustmentReason?: string;
    approvedBy?: string;
    approvalReference?: string;
    originalTransactionId?: string;
    supportTicketId?: string;
    notes?: string;
  };
  sourceSystem?: string;
}

export interface BalanceTransferRequest {
  fromOrganizationId: string;
  toOrganizationId: string;
  amount: number;
  description?: string;
  referenceNumber?: string;
  metadata?: {
    transferType?: "manual" | "automatic";
    approvedBy?: string;
    reason?: string;
    relatedInvoice?: string;
    exchangeRate?: number;
    transferFee?: number;
  };
}

export interface BalanceHistoryQueryParams extends QueryParams {
  organizationId?: string;
  operationType?: BalanceOperationType;
  operationTypes?: BalanceOperationType[];
  transactionId?: string;
  referenceNumber?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  verifiedOnly?: boolean;
  effectiveOnly?: boolean;
  createdBy?: string;
  sourceSystem?: string;
}

class OrganizationService {
  private readonly basePath = "/organizations";
  private readonly balancePath = "/balance";

  // Organization CRUD operations
  async getOrganizations(
    params?: OrganizationQueryParams,
  ): Promise<PaginatedResponse<Organization>> {
    const response = await apiService.get<PaginatedResponse<Organization>>(
      this.basePath,
      {
        params: this.cleanParams(params),
      },
    );
    return response.data;
  }

  async getOrganization(id: string, include?: string[]): Promise<Organization> {
    const response = await apiService.get<Organization>(
      `${this.basePath}/${id}`,
      {
        params: include ? { include: include.join(",") } : undefined,
      },
    );
    return response.data;
  }

  async createOrganization(
    data: CreateOrganizationRequest,
  ): Promise<Organization> {
    const response = await apiService.post<Organization>(this.basePath, data);
    return response.data;
  }

  async updateOrganization(
    id: string,
    data: UpdateOrganizationRequest,
  ): Promise<Organization> {
    const response = await apiService.put<Organization>(
      `${this.basePath}/${id}`,
      data,
    );
    return response.data;
  }

  async deleteOrganization(id: string): Promise<void> {
    await apiService.delete(`${this.basePath}/${id}`);
  }

  // Organization validation and status operations
  async validateForTransaction(
    organizationId: string,
    amount: number,
  ): Promise<{
    isValid: boolean;
    reason?: string;
    organization?: Organization;
  }> {
    const response = await apiService.post<{
      isValid: boolean;
      reason?: string;
      organization?: Organization;
    }>(`${this.basePath}/${organizationId}/validate-transaction`, { amount });
    return response.data;
  }

  async changeOrganizationStatus(
    id: string,
    status: OrganizationStatus,
    reason?: string,
  ): Promise<Organization> {
    const response = await apiService.patch<Organization>(
      `${this.basePath}/${id}/status`,
      {
        status,
        reason,
      },
    );
    return response.data;
  }

  // Organization statistics and analytics
  async getOrganizationStats(params?: {
    startDate?: string;
    endDate?: string;
    groupBy?: string;
    includeStatusBreakdown?: boolean;
    includeIndustryBreakdown?: boolean;
    includeBalanceStats?: boolean;
  }): Promise<OrganizationStats> {
    const response = await apiService.get<OrganizationStats>(
      `${this.basePath}/stats`,
      {
        params: this.cleanParams(params),
      },
    );
    return response.data;
  }

  async searchOrganizations(query: {
    q?: string;
    fields?: string[];
    fuzzy?: number;
    highlight?: boolean;
    maxResults?: number;
  }): Promise<Organization[]> {
    const response = await apiService.get<Organization[]>(
      `${this.basePath}/search`,
      {
        params: this.cleanParams(query),
      },
    );
    return response.data;
  }

  // Balance operations
  async topUpBalance(data: BalanceTopUpRequest): Promise<BalanceHistory> {
    const response = await apiService.post<BalanceHistory>(
      `${this.balancePath}/topup`,
      data,
    );
    return response.data;
  }

  async adjustBalance(data: BalanceAdjustmentRequest): Promise<BalanceHistory> {
    const response = await apiService.post<BalanceHistory>(
      `${this.balancePath}/adjustment`,
      data,
    );
    return response.data;
  }

  async transferBalance(data: BalanceTransferRequest): Promise<{
    outgoing: BalanceHistory;
    incoming: BalanceHistory;
  }> {
    const response = await apiService.post<{
      outgoing: BalanceHistory;
      incoming: BalanceHistory;
    }>(`${this.balancePath}/transfer`, data);
    return response.data;
  }

  // Balance history operations
  async getBalanceHistory(
    organizationId: string,
    params?: BalanceHistoryQueryParams,
  ): Promise<{
    records: BalanceHistory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
    summary: {
      totalCredit: number;
      totalDebit: number;
      netChange: number;
      operationCounts: Record<string, number>;
    };
  }> {
    const response = await apiService.get(
      `${this.balancePath}/history/${organizationId}`,
      {
        params: this.cleanParams(params),
      },
    );
    return response.data;
  }

  async getBalanceSummary(
    organizationId: string,
    days: number = 30,
  ): Promise<{
    totalBalance: number;
    availableBalance: number;
    reservedBalance: number;
    totalCredits: number;
    totalDebits: number;
    lastTransactionDate: string | null;
    operationCounts: Record<string, number>;
    recentOperations: BalanceHistory[];
  }> {
    const response = await apiService.get(
      `${this.balancePath}/summary/${organizationId}`,
      {
        params: { days },
      },
    );
    return response.data;
  }

  async getBalanceHistoryRecord(id: string): Promise<BalanceHistory> {
    const response = await apiService.get<BalanceHistory>(
      `${this.balancePath}/record/${id}`,
    );
    return response.data;
  }

  async verifyBalanceHistory(
    id: string,
    notes?: string,
  ): Promise<BalanceHistory> {
    const response = await apiService.put<BalanceHistory>(
      `${this.balancePath}/verify`,
      {
        balanceHistoryId: id,
        notes,
      },
    );
    return response.data;
  }

  async getOperationStats(
    organizationId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<
    Record<
      string,
      { count: number; totalAmount: number; averageAmount: number }
    >
  > {
    const response = await apiService.get(
      `${this.balancePath}/stats/${organizationId}`,
      {
        params: this.cleanParams({ startDate, endDate }),
      },
    );
    return response.data;
  }

  // Bulk operations
  async bulkUpdateOrganizations(
    organizationIds: string[],
    updates: Partial<UpdateOrganizationRequest>,
  ): Promise<Organization[]> {
    const response = await apiService.put<Organization[]>(
      `${this.basePath}/bulk`,
      {
        organizationIds,
        updates,
      },
    );
    return response.data;
  }

  async bulkChangeStatus(
    organizationIds: string[],
    status: OrganizationStatus,
    reason?: string,
  ): Promise<Organization[]> {
    const response = await apiService.put<Organization[]>(
      `${this.basePath}/bulk/status`,
      {
        organizationIds,
        status,
        reason,
      },
    );
    return response.data;
  }

  async bulkVerifyBalanceHistory(
    recordIds: string[],
    notes?: string,
  ): Promise<BalanceHistory[]> {
    const response = await apiService.put<BalanceHistory[]>(
      `${this.balancePath}/bulk-verify`,
      {
        recordIds,
        notes,
      },
    );
    return response.data;
  }

  // Export operations
  async exportOrganizations(
    params?: OrganizationQueryParams,
    format: "csv" | "excel" = "csv",
  ): Promise<void> {
    const queryParams = { ...this.cleanParams(params), format };
    await apiService.downloadFile(
      `${this.basePath}/export?${new URLSearchParams(queryParams).toString()}`,
      `organizations_${new Date().toISOString().split("T")[0]}.${format === "excel" ? "xlsx" : "csv"}`,
    );
  }

  async exportBalanceHistory(
    organizationId: string,
    params?: BalanceHistoryQueryParams,
    format: "csv" | "excel" = "csv",
  ): Promise<void> {
    const queryParams = { ...this.cleanParams(params), format };
    await apiService.downloadFile(
      `${this.balancePath}/history/${organizationId}/export?${new URLSearchParams(queryParams).toString()}`,
      `balance_history_${organizationId}_${new Date().toISOString().split("T")[0]}.${format === "excel" ? "xlsx" : "csv"}`,
    );
  }

  // Helper methods
  private cleanParams(params?: Record<string, any>): Record<string, string> {
    if (!params) return {};

    const cleaned: Record<string, string> = {};

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          cleaned[key] = value.join(",");
        } else {
          cleaned[key] = String(value);
        }
      }
    });

    return cleaned;
  }

  // Organization hierarchy operations
  async getOrganizationHierarchy(rootId?: string): Promise<Organization[]> {
    const response = await apiService.get<Organization[]>(
      `${this.basePath}/hierarchy`,
      {
        params: rootId ? { rootId } : undefined,
      },
    );
    return response.data;
  }

  async getSubsidiaries(parentId: string): Promise<Organization[]> {
    const response = await apiService.get<Organization[]>(
      `${this.basePath}/${parentId}/subsidiaries`,
    );
    return response.data;
  }

  // Dashboard specific methods
  async getDashboardData(organizationId?: string): Promise<{
    organization: Organization;
    balanceSummary: any;
    recentTransactions: any[];
    monthlyStats: any;
    alerts: any[];
  }> {
    const endpoint = organizationId
      ? `${this.basePath}/${organizationId}/dashboard`
      : `${this.basePath}/dashboard`;

    const response = await apiService.get(endpoint);
    return response.data;
  }
}

export const organizationService = new OrganizationService();
export default organizationService;
