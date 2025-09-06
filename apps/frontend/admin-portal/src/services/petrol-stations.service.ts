import { apiClient } from "./api.client";
import {
  PetrolStation,
  CreatePetrolStationRequest,
  UpdatePetrolStationRequest,
  PetrolStationQueryParams,
  PetrolStationStats,
  PaginatedResponse,
  QueryParams,
} from "@/types/api.types";

export class PetrolStationsService {
  private readonly endpoint = "/petrol-stations";

  async getStations(
    params?: PetrolStationQueryParams,
  ): Promise<PaginatedResponse<PetrolStation>> {
    const response = await apiClient.get<PaginatedResponse<PetrolStation>>(
      this.endpoint,
      params,
    );
    return response.data;
  }

  async getStation(id: string): Promise<PetrolStation> {
    const response = await apiClient.get<PetrolStation>(
      `${this.endpoint}/${id}`,
    );
    return response.data;
  }

  async getStationByCode(stationCode: string): Promise<PetrolStation> {
    const response = await apiClient.get<PetrolStation>(
      `${this.endpoint}/code/${stationCode}`,
    );
    return response.data;
  }

  async createStation(
    station: CreatePetrolStationRequest,
  ): Promise<PetrolStation> {
    const response = await apiClient.post<PetrolStation>(
      this.endpoint,
      station,
    );
    return response.data;
  }

  async updateStation(
    id: string,
    station: UpdatePetrolStationRequest,
  ): Promise<PetrolStation> {
    const response = await apiClient.put<PetrolStation>(
      `${this.endpoint}/${id}`,
      station,
    );
    return response.data;
  }

  async deleteStation(id: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/${id}`);
  }

  // Station status operations
  async activateStation(id: string): Promise<PetrolStation> {
    const response = await apiClient.post<PetrolStation>(
      `${this.endpoint}/${id}/activate`,
    );
    return response.data;
  }

  async deactivateStation(id: string, reason?: string): Promise<PetrolStation> {
    const response = await apiClient.post<PetrolStation>(
      `${this.endpoint}/${id}/deactivate`,
      { reason },
    );
    return response.data;
  }

  async setMaintenanceMode(
    id: string,
    reason?: string,
  ): Promise<PetrolStation> {
    const response = await apiClient.post<PetrolStation>(
      `${this.endpoint}/${id}/maintenance`,
      { reason },
    );
    return response.data;
  }

  // API key management
  // TODO: API keys should be encrypted for security reasons
  async regenerateApiKey(id: string): Promise<{ apiKey: string }> {
    const response = await apiClient.post<{ apiKey: string }>(
      `${this.endpoint}/${id}/regenerate-api-key`,
    );
    return response.data;
  }

  async validateApiKey(
    apiKey: string,
  ): Promise<{ valid: boolean; station?: PetrolStation }> {
    const response = await apiClient.post<{
      valid: boolean;
      station?: PetrolStation;
    }>(`${this.endpoint}/validate-api-key`, { apiKey });
    return response.data;
  }

  // Station statistics
  async getStationStats(): Promise<PetrolStationStats> {
    const response = await apiClient.get<PetrolStationStats>(
      `${this.endpoint}/stats`,
    );
    return response.data;
  }

  async getStationTransactions(
    id: string,
    params?: {
      startDate?: string;
      endDate?: string;
      limit?: number;
      offset?: number;
      status?: string;
    },
  ) {
    const response = await apiClient.get(
      `${this.endpoint}/${id}/transactions`,
      params,
    );
    return response.data;
  }

  // Search and filtering
  async searchStations(
    query: {
      q?: string;
      location?: {
        latitude: number;
        longitude: number;
        radius: number; // in kilometers
      };
      status?: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
      maxResults?: number;
    } & QueryParams,
  ): Promise<PetrolStation[]> {
    const response = await apiClient.get<PetrolStation[]>(
      `${this.endpoint}/search`,
      query,
    );
    return response.data;
  }

  // Bulk operations
  async bulkUpdateStations(
    stationIds: string[],
    updates: UpdatePetrolStationRequest,
  ): Promise<PetrolStation[]> {
    const response = await apiClient.post<PetrolStation[]>(
      `${this.endpoint}/bulk-update`,
      { stationIds, updates },
    );
    return response.data;
  }

  async bulkActivateStations(stationIds: string[]): Promise<PetrolStation[]> {
    const response = await apiClient.post<PetrolStation[]>(
      `${this.endpoint}/bulk-activate`,
      { stationIds },
    );
    return response.data;
  }

  async bulkDeactivateStations(
    stationIds: string[],
    reason?: string,
  ): Promise<PetrolStation[]> {
    const response = await apiClient.post<PetrolStation[]>(
      `${this.endpoint}/bulk-deactivate`,
      { stationIds, reason },
    );
    return response.data;
  }

  // Export
  async exportStations(params?: PetrolStationQueryParams): Promise<void> {
    await apiClient.downloadFile(
      `${this.endpoint}/export`,
      "petrol-stations.csv",
    );
  }

  // Map and location services
  async getStationsNearLocation(
    latitude: number,
    longitude: number,
    radius: number = 50,
  ): Promise<PetrolStation[]> {
    const response = await apiClient.get<PetrolStation[]>(
      `${this.endpoint}/nearby`,
      {
        latitude,
        longitude,
        radius,
      },
    );
    return response.data;
  }

  // Webhook management
  async testWebhook(
    id: string,
  ): Promise<{ success: boolean; response?: any; error?: string }> {
    const response = await apiClient.post<{
      success: boolean;
      response?: any;
      error?: string;
    }>(`${this.endpoint}/${id}/test-webhook`);
    return response.data;
  }

  async updateWebhook(id: string, webhookUrl: string): Promise<PetrolStation> {
    const response = await apiClient.put<PetrolStation>(
      `${this.endpoint}/${id}/webhook`,
      { webhookUrl },
    );
    return response.data;
  }

  // Station verification
  async verifyStation(
    id: string,
    verificationData: {
      coordinates?: { latitude: number; longitude: number };
      photos?: File[];
      notes?: string;
    },
  ): Promise<{ verified: boolean; notes?: string }> {
    if (verificationData.photos && verificationData.photos.length > 0) {
      // Handle file upload for verification photos
      const formData = new FormData();
      verificationData.photos.forEach((photo, index) => {
        formData.append(`photo_${index}`, photo);
      });

      if (verificationData.coordinates) {
        formData.append(
          "latitude",
          verificationData.coordinates.latitude.toString(),
        );
        formData.append(
          "longitude",
          verificationData.coordinates.longitude.toString(),
        );
      }

      if (verificationData.notes) {
        formData.append("notes", verificationData.notes);
      }

      const response = await apiClient.uploadFile<{
        verified: boolean;
        notes?: string;
      }>(`${this.endpoint}/${id}/verify`, formData);
      return response.data;
    } else {
      const response = await apiClient.post<{
        verified: boolean;
        notes?: string;
      }>(`${this.endpoint}/${id}/verify`, {
        coordinates: verificationData.coordinates,
        notes: verificationData.notes,
      });
      return response.data;
    }
  }
}

export const petrolStationsService = new PetrolStationsService();
