import { apiClient } from "./api.client";
import {
  Organization,
  OrganizationBalanceUpdate,
  OrganizationBalanceHistory,
  PaginatedResponse,
  QueryParams,
} from "@/types/api.types";

export interface BalanceHistoryQueryParams extends QueryParams {
  organizationId?: string;
  type?: "CREDIT" | "DEBIT";
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  reference?: string;
  createdBy?: string;
}

export interface BulkBalanceUpdate {
  organizationIds: string[];
  amount: number;
  type: "CREDIT" | "DEBIT";
  description: string;
  reference?: string;
}

export interface BalanceStats {
  totalBalance: number;
  totalOrganizations: number;
  avgBalance: number;
  lowBalanceCount: number; // Organizations with balance < threshold
  topOrganizations: {
    id: string;
    name: string;
    balance: number;
  }[];
  recentTransactions: OrganizationBalanceHistory[];
}

export class OrganizationBalanceService {
  private readonly endpoint = "/organizations";

  // Individual organization balance operations
  async updateOrganizationBalance(
    organizationId: string,
    balanceUpdate: OrganizationBalanceUpdate,
  ): Promise<Organization> {
    const response = await apiClient.post<Organization>(
      `${this.endpoint}/${organizationId}/balance`,
      balanceUpdate,
    );
    return response.data;
  }

  async getOrganizationBalance(organizationId: string): Promise<{
    balance: number;
    availableBalance: number;
    reservedBalance: number;
    currency: string;
  }> {
    const response = await apiClient.get(
      `${this.endpoint}/${organizationId}/balance`,
    );
    return response.data;
  }

  async getBalanceHistory(
    organizationId: string,
    params?: BalanceHistoryQueryParams,
  ): Promise<PaginatedResponse<OrganizationBalanceHistory>> {
    const response = await apiClient.get<
      PaginatedResponse<OrganizationBalanceHistory>
    >(`${this.endpoint}/${organizationId}/balance/history`, params);
    return response.data;
  }

  // Global balance operations
  async getAllBalanceHistory(
    params?: BalanceHistoryQueryParams,
  ): Promise<PaginatedResponse<OrganizationBalanceHistory>> {
    const response = await apiClient.get<
      PaginatedResponse<OrganizationBalanceHistory>
    >("/balance-history", params);
    return response.data;
  }

  async getBalanceStats(params?: {
    startDate?: string;
    endDate?: string;
    organizationIds?: string[];
  }): Promise<BalanceStats> {
    const response = await apiClient.get<BalanceStats>(
      "/balance/stats",
      params,
    );
    return response.data;
  }

  // Bulk operations
  async bulkUpdateBalance(
    bulkUpdate: BulkBalanceUpdate,
  ): Promise<Organization[]> {
    const response = await apiClient.post<Organization[]>(
      "/organizations/bulk-balance-update",
      bulkUpdate,
    );
    return response.data;
  }

  // Credit operations (adding funds)
  async creditOrganization(
    organizationId: string,
    amount: number,
    description: string,
    reference?: string,
  ): Promise<Organization> {
    return this.updateOrganizationBalance(organizationId, {
      amount,
      type: "CREDIT",
      description,
      reference,
    });
  }

  async bulkCreditOrganizations(
    organizationIds: string[],
    amount: number,
    description: string,
    reference?: string,
  ): Promise<Organization[]> {
    return this.bulkUpdateBalance({
      organizationIds,
      amount,
      type: "CREDIT",
      description,
      reference,
    });
  }

  // Debit operations (deducting funds)
  async debitOrganization(
    organizationId: string,
    amount: number,
    description: string,
    reference?: string,
  ): Promise<Organization> {
    return this.updateOrganizationBalance(organizationId, {
      amount,
      type: "DEBIT",
      description,
      reference,
    });
  }

  async bulkDebitOrganizations(
    organizationIds: string[],
    amount: number,
    description: string,
    reference?: string,
  ): Promise<Organization[]> {
    return this.bulkUpdateBalance({
      organizationIds,
      amount,
      type: "DEBIT",
      description,
      reference,
    });
  }

  // Balance transfer operations
  async transferBalance(
    fromOrganizationId: string,
    toOrganizationId: string,
    amount: number,
    description: string,
    reference?: string,
  ): Promise<{
    fromOrganization: Organization;
    toOrganization: Organization;
    transferId: string;
  }> {
    const response = await apiClient.post(`/organizations/transfer-balance`, {
      fromOrganizationId,
      toOrganizationId,
      amount,
      description,
      reference,
    });
    return response.data;
  }

  // Low balance monitoring
  async getOrganizationsWithLowBalance(threshold?: number): Promise<{
    organizations: Array<{
      id: string;
      name: string;
      balance: number;
      threshold: number;
      lastTransaction?: string;
    }>;
    count: number;
  }> {
    const response = await apiClient.get("/organizations/low-balance", {
      threshold,
    });
    return response.data;
  }

  async setLowBalanceThreshold(
    organizationId: string,
    threshold: number,
  ): Promise<Organization> {
    const response = await apiClient.put<Organization>(
      `${this.endpoint}/${organizationId}/balance-threshold`,
      {
        threshold,
      },
    );
    return response.data;
  }

  // Auto top-up configuration
  async configureAutoTopUp(
    organizationId: string,
    config: {
      enabled: boolean;
      threshold: number;
      topUpAmount: number;
      maxAmount: number;
      paymentMethodId?: string;
    },
  ): Promise<Organization> {
    const response = await apiClient.put<Organization>(
      `${this.endpoint}/${organizationId}/auto-topup`,
      config,
    );
    return response.data;
  }

  // Balance verification and reconciliation
  async verifyBalance(organizationId: string): Promise<{
    currentBalance: number;
    calculatedBalance: number;
    isMatching: boolean;
    discrepancy?: number;
    lastReconciliation: string;
  }> {
    const response = await apiClient.post(
      `${this.endpoint}/${organizationId}/verify-balance`,
    );
    return response.data;
  }

  async reconcileBalance(
    organizationId: string,
    adjustmentAmount?: number,
    reason?: string,
  ): Promise<Organization> {
    const response = await apiClient.post<Organization>(
      `${this.endpoint}/${organizationId}/reconcile-balance`,
      {
        adjustmentAmount,
        reason,
      },
    );
    return response.data;
  }

  // Export and reporting
  async exportBalanceHistory(
    params?: BalanceHistoryQueryParams & {
      format?: "csv" | "excel" | "pdf";
      includeDetails?: boolean;
    },
  ): Promise<void> {
    const format = params?.format || "csv";
    const filename = `balance_history_${new Date().toISOString().split("T")[0]}.${format === "excel" ? "xlsx" : format}`;
    await apiClient.downloadFile("/balance-history/export", filename);
  }

  async generateBalanceReport(
    reportType: "summary" | "detailed" | "reconciliation",
    params: {
      organizationIds?: string[];
      startDate?: string;
      endDate?: string;
      format?: "pdf" | "excel";
      includeCharts?: boolean;
    },
  ): Promise<void> {
    const format = params.format || "pdf";
    const filename = `balance_${reportType}_report_${params.startDate || "all"}_to_${params.endDate || "now"}.${format === "excel" ? "xlsx" : "pdf"}`;
    await apiClient.downloadFile(`/balance/reports/${reportType}`, filename);
  }

  // Alerts and notifications
  async getBalanceAlerts(params?: {
    organizationId?: string;
    alertType?: "LOW_BALANCE" | "NEGATIVE_BALANCE" | "HIGH_USAGE";
    isResolved?: boolean;
  }): Promise<
    Array<{
      id: string;
      organizationId: string;
      organizationName: string;
      alertType: string;
      message: string;
      severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      isResolved: boolean;
      createdAt: string;
      resolvedAt?: string;
    }>
  > {
    const response = await apiClient.get("/balance/alerts", params);
    return response.data;
  }

  async resolveBalanceAlert(alertId: string): Promise<void> {
    await apiClient.post(`/balance/alerts/${alertId}/resolve`);
  }
}

export const organizationBalanceService = new OrganizationBalanceService();
