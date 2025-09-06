import { apiClient } from "./api.client";
import {
  Card,
  CardStatus,
  CardType,
  PaginatedResponse,
  QueryParams,
} from "@/types/api.types";

export interface CardQueryParams extends QueryParams {
  status?: CardStatus;
  type?: CardType;
  organizationId?: string;
  driverId?: string;
  vehicleId?: string;
  isLocked?: boolean;
  expiringWithinDays?: number;
  lastUsedAfter?: string;
  lastUsedBefore?: string;
}

export interface CreateCardRequest {
  organizationId: string;
  driverId?: string;
  vehicleId?: string;
  type: CardType;
  limits?: {
    dailyLimit?: number;
    weeklyLimit?: number;
    monthlyLimit?: number;
    transactionLimit?: number;
    allowedFuelTypes?: string[];
    restrictedStations?: string[];
    allowedStations?: string[];
  };
  expiryDate?: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateCardRequest extends Partial<CreateCardRequest> {
  status?: CardStatus;
  isLocked?: boolean;
  lockReason?: string;
}

export interface CardLimitUpdateRequest {
  dailyLimit?: number;
  weeklyLimit?: number;
  monthlyLimit?: number;
  transactionLimit?: number;
  allowedFuelTypes?: string[];
  restrictedStations?: string[];
  allowedStations?: string[];
  timeRestrictions?: {
    startTime: string;
    endTime: string;
    days: number[];
  };
  locationRestrictions?: {
    allowedCountries?: string[];
    allowedStates?: string[];
    allowedCities?: string[];
    radius?: number;
    centerLatitude?: number;
    centerLongitude?: number;
  };
}

export class CardsService {
  private readonly endpoint = "/cards";

  async getCards(params?: CardQueryParams): Promise<PaginatedResponse<Card>> {
    const response = await apiClient.get<PaginatedResponse<Card>>(
      this.endpoint,
      params,
    );
    return response.data;
  }

  async getCard(id: string): Promise<Card> {
    const response = await apiClient.get<Card>(`${this.endpoint}/${id}`);
    return response.data;
  }

  async createCard(card: CreateCardRequest): Promise<Card> {
    const response = await apiClient.post<Card>(this.endpoint, card);
    return response.data;
  }

  async updateCard(id: string, card: UpdateCardRequest): Promise<Card> {
    const response = await apiClient.put<Card>(`${this.endpoint}/${id}`, card);
    return response.data;
  }

  async deleteCard(id: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/${id}`);
  }

  // Card status operations
  async activateCard(id: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/activate`,
    );
    return response.data;
  }

  async blockCard(id: string, reason?: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/block`,
      { reason },
    );
    return response.data;
  }

  async unblockCard(id: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/unblock`,
    );
    return response.data;
  }

  async lockCard(id: string, reason?: string): Promise<Card> {
    const response = await apiClient.post<Card>(`${this.endpoint}/${id}/lock`, {
      reason,
    });
    return response.data;
  }

  async unlockCard(id: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/unlock`,
    );
    return response.data;
  }

  async cancelCard(id: string, reason?: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/cancel`,
      { reason },
    );
    return response.data;
  }

  // Card limits
  async updateCardLimits(
    id: string,
    limits: CardLimitUpdateRequest,
  ): Promise<Card> {
    const response = await apiClient.put<Card>(
      `${this.endpoint}/${id}/limits`,
      limits,
    );
    return response.data;
  }

  async resetCardLimits(id: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/limits/reset`,
    );
    return response.data;
  }

  // Card PIN operations
  async resetPin(id: string): Promise<{ temporaryPin: string }> {
    const response = await apiClient.post<{ temporaryPin: string }>(
      `${this.endpoint}/${id}/pin/reset`,
    );
    return response.data;
  }

  async unlockPin(id: string): Promise<Card> {
    const response = await apiClient.post<Card>(
      `${this.endpoint}/${id}/pin/unlock`,
    );
    return response.data;
  }

  // Card replacement
  async replaceCard(
    id: string,
    reason: string,
  ): Promise<{ oldCard: Card; newCard: Card }> {
    const response = await apiClient.post<{ oldCard: Card; newCard: Card }>(
      `${this.endpoint}/${id}/replace`,
      { reason },
    );
    return response.data;
  }

  // Card usage and statistics
  async getCardUsage(id: string, days: number = 30): Promise<any> {
    const response = await apiClient.get(`${this.endpoint}/${id}/usage`, {
      days,
    });
    return response.data;
  }

  async getCardTransactions(id: string, params?: QueryParams): Promise<any> {
    const response = await apiClient.get(
      `${this.endpoint}/${id}/transactions`,
      params,
    );
    return response.data;
  }

  // Bulk operations
  async bulkUpdateCards(
    ids: string[],
    updates: UpdateCardRequest,
  ): Promise<Card[]> {
    const response = await apiClient.post<Card[]>(
      `${this.endpoint}/bulk-update`,
      { ids, updates },
    );
    return response.data;
  }

  async bulkBlockCards(ids: string[], reason?: string): Promise<Card[]> {
    const response = await apiClient.post<Card[]>(
      `${this.endpoint}/bulk-block`,
      { ids, reason },
    );
    return response.data;
  }

  async bulkUnblockCards(ids: string[]): Promise<Card[]> {
    const response = await apiClient.post<Card[]>(
      `${this.endpoint}/bulk-unblock`,
      { ids },
    );
    return response.data;
  }

  // Export
  async exportCards(params?: CardQueryParams): Promise<void> {
    await apiClient.downloadFile(`${this.endpoint}/export`, "cards.csv");
  }

  // Search
  async searchCards(query: string, filters?: any): Promise<Card[]> {
    const response = await apiClient.get<Card[]>(`${this.endpoint}/search`, {
      q: query,
      ...filters,
    });
    return response.data;
  }

  // Statistics
  async getCardsStats(): Promise<any> {
    const response = await apiClient.get(`${this.endpoint}/stats`);
    return response.data;
  }
}

export const cardsService = new CardsService();
