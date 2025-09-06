import { FuelType } from "./organization.types";

export interface Card {
  id: string;
  cardNumber: string;
  maskedCardNumber: string;
  organizationId: string;
  organizationName: string;
  status: CardStatus;
  type: CardType;
  expiryDate: string;
  assignedTo?: string;
  vehicleNumber?: string;
  limits: CardLimits;
  usage: CardUsage;
  isLocked: boolean;
  lockReason?: string;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
}

export type CardStatus =
  | "ACTIVE"
  | "BLOCKED"
  | "EXPIRED"
  | "PENDING"
  | "CANCELLED";
export type CardType = "FUEL" | "FLEET" | "PREMIUM";

export interface CardLimits {
  dailyLimit: number;
  weeklyLimit: number;
  monthlyLimit: number;
  transactionLimit: number;
  allowedFuelTypes: FuelType[];
  restrictedStations: string[];
  allowedStations: string[];
  timeRestrictions?: TimeRestriction;
  locationRestrictions?: LocationRestriction;
}

export interface TimeRestriction {
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  days: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface LocationRestriction {
  allowedCountries?: string[];
  allowedStates?: string[];
  allowedCities?: string[];
  radius?: number;
  centerLatitude?: number;
  centerLongitude?: number;
}

export interface CardUsage {
  dailyUsed: number;
  weeklyUsed: number;
  monthlyUsed: number;
  lastResetDate: string;
}

export interface CreateCardRequest {
  organizationId: string;
  type: CardType;
  assignedTo?: string;
  vehicleNumber?: string;
  limits: Partial<CardLimits>;
  expiryDate?: string;
  notes?: string;
}

export interface UpdateCardRequest extends Partial<CreateCardRequest> {
  status?: CardStatus;
  isLocked?: boolean;
  lockReason?: string;
}

export interface CardTransaction {
  id: string;
  cardId: string;
  stationId: string;
  stationName: string;
  amount: number;
  quantity: number;
  unitPrice: number;
  fuelType: FuelType;
  status: "SUCCESS" | "FAILED" | "PENDING" | "CANCELLED";
  reference: string;
  createdAt: string;
}
