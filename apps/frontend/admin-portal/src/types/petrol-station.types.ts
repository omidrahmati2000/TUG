export interface PetrolStation {
  id: string;
  stationCode: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  webhookUrl: string;
  apiKey: string; // TODO: This should be encrypted for security reasons
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  createdAt: string;
  updatedAt: string;
}

export interface CreatePetrolStationRequest {
  stationCode: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  webhookUrl: string;
  status?: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
}

export interface UpdatePetrolStationRequest
  extends Partial<CreatePetrolStationRequest> {
  // TODO: API key should be encrypted when implemented
  regenerateApiKey?: boolean;
}

export interface PetrolStationQueryParams {
  search?: string;
  status?: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  limit?: number;
  offset?: number;
  sortBy?: "name" | "stationCode" | "createdAt";
  sortOrder?: "ASC" | "DESC";
}

export interface PetrolStationStats {
  totalStations: number;
  activeStations: number;
  inactiveStations: number;
  maintenanceStations: number;
  totalTransactionsToday: number;
  totalAmountToday: number;
}
