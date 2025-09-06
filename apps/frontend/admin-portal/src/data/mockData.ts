import {
  User,
  Organization,
  PetrolStation,
  Card,
  Transaction,
  UserRole,
  DashboardStats,
  PetrolStationStats,
  OrganizationBalanceHistory,
} from "@/types/api.types";

// Mock Users Data
export const mockUsers: User[] = [
  {
    id: "1",
    email: "admin@tugmyfuel.com",
    firstName: "John",
    lastName: "Smith",
    fullName: "John Smith",
    role: "SUPER_ADMIN" as UserRole,
    organizationId: undefined,
    organizationName: undefined,
    permissions: [],
    isActive: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    createdAt: new Date(2024, 0, 15).toISOString(),
    updatedAt: new Date().toISOString(),
    avatar: undefined,
  },
  {
    id: "2",
    email: "manager@petromax.com",
    firstName: "Sarah",
    lastName: "Johnson",
    fullName: "Sarah Johnson",
    role: "ORGANIZATION_ADMIN" as UserRole,
    organizationId: "org-1",
    organizationName: "PetroMax Solutions",
    permissions: [],
    isActive: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    createdAt: new Date(2024, 1, 20).toISOString(),
    updatedAt: new Date().toISOString(),
    avatar: undefined,
  },
  {
    id: "3",
    email: "driver1@fuelfleet.com",
    firstName: "Mike",
    lastName: "Wilson",
    fullName: "Mike Wilson",
    role: "ORGANIZATION_USER" as UserRole,
    organizationId: "org-2",
    organizationName: "Fleet Fuel Co.",
    permissions: [],
    isActive: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    createdAt: new Date(2024, 2, 10).toISOString(),
    updatedAt: new Date().toISOString(),
    avatar: undefined,
  },
  {
    id: "4",
    email: "inactive@example.com",
    firstName: "Jane",
    lastName: "Doe",
    fullName: "Jane Doe",
    role: "ORGANIZATION_USER" as UserRole,
    organizationId: "org-1",
    organizationName: "PetroMax Solutions",
    permissions: [],
    isActive: false,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), // 30 days ago
    createdAt: new Date(2024, 1, 5).toISOString(),
    updatedAt: new Date().toISOString(),
    avatar: undefined,
  },
];

// Mock Organizations Data
export const mockOrganizations: Organization[] = [
  {
    id: "org-1",
    name: "PetroMax Solutions",
    contactEmail: "contact@petromax.com",
    contactPhone: "+1234567890",
    address: "123 Business Ave, City Center, State 12345",
    balance: 125000,
    isActive: true,
    createdAt: new Date(2024, 0, 1).toISOString(),
    updatedAt: new Date().toISOString(),
    settings: {
      dailyTransactionLimit: 50000,
      monthlyTransactionLimit: 1000000,
      allowedFuelTypes: ["GASOLINE_95", "GASOLINE_91", "DIESEL"],
      restrictedStations: [],
      allowedStations: [],
    },
  },
  {
    id: "org-2",
    name: "Fleet Fuel Co.",
    contactEmail: "admin@fuelfleet.com",
    contactPhone: "+1234567891",
    address: "456 Transport Blvd, Industrial Zone, State 12346",
    balance: 87500,
    isActive: true,
    createdAt: new Date(2024, 0, 15).toISOString(),
    updatedAt: new Date().toISOString(),
    settings: {
      dailyTransactionLimit: 30000,
      monthlyTransactionLimit: 750000,
      allowedFuelTypes: ["DIESEL", "CNG"],
      restrictedStations: ["station-3"],
      allowedStations: [],
    },
  },
  {
    id: "org-3",
    name: "City Logistics Ltd",
    contactEmail: "logistics@citytrans.com",
    contactPhone: "+1234567892",
    address: "789 Logistics Park, Metro City, State 12347",
    balance: 5200, // Low balance for testing
    isActive: true,
    createdAt: new Date(2024, 1, 1).toISOString(),
    updatedAt: new Date().toISOString(),
    settings: {
      dailyTransactionLimit: 15000,
      monthlyTransactionLimit: 400000,
      allowedFuelTypes: ["GASOLINE_91", "DIESEL"],
      restrictedStations: [],
      allowedStations: ["station-1", "station-2"],
    },
  },
];

// Mock Petrol Stations Data
export const mockPetrolStations: PetrolStation[] = [
  {
    id: "station-1",
    stationCode: "TUG001",
    name: "Downtown Fuel Station",
    address: "100 Main Street, Downtown, State 12345",
    latitude: 40.7128,
    longitude: -74.006,
    webhookUrl: "https://api.downtown-fuel.com/webhook",
    apiKey: "tug_live_sk_1234567890abcdef",
    status: "ACTIVE",
    createdAt: new Date(2024, 0, 1).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "station-2",
    stationCode: "TUG002",
    name: "Highway Express",
    address: "2500 Highway 101, Outskirts, State 12346",
    latitude: 40.7589,
    longitude: -73.9851,
    webhookUrl: "https://api.highway-express.com/webhook",
    apiKey: "tug_live_sk_abcdef1234567890",
    status: "ACTIVE",
    createdAt: new Date(2024, 0, 10).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "station-3",
    stationCode: "TUG003",
    name: "Industrial Park Station",
    address: "750 Industrial Drive, Factory District, State 12347",
    latitude: 40.6892,
    longitude: -74.0445,
    webhookUrl: "https://api.industrial-fuel.com/webhook",
    apiKey: "tug_live_sk_fedcba0987654321",
    status: "MAINTENANCE",
    createdAt: new Date(2024, 0, 20).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "station-4",
    stationCode: "TUG004",
    name: "Suburban Quick Fill",
    address: "45 Suburban Plaza, Residential Area, State 12348",
    latitude: 40.7282,
    longitude: -73.7949,
    webhookUrl: "https://api.suburban-fill.com/webhook",
    apiKey: "tug_live_sk_1122334455667788",
    status: "INACTIVE",
    createdAt: new Date(2024, 1, 1).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Mock Cards Data
export const mockCards: Card[] = [
  {
    id: "card-1",
    cardNumber: "1234567890123456",
    maskedCardNumber: "**** **** **** 3456",
    organizationId: "org-1",
    organizationName: "PetroMax Solutions",
    status: "ACTIVE",
    type: "FUEL",
    expiryDate: "2025-12-31",
    assignedTo: "Driver John",
    vehicleNumber: "ABC-123",
    limits: {
      dailyLimit: 5000,
      weeklyLimit: 30000,
      monthlyLimit: 120000,
      transactionLimit: 2000,
      allowedFuelTypes: ["GASOLINE_95", "GASOLINE_91"],
      restrictedStations: [],
      allowedStations: [],
    },
    usage: {
      dailyUsed: 1250,
      weeklyUsed: 8500,
      monthlyUsed: 45000,
      lastResetDate: new Date().toISOString(),
    },
    isLocked: false,
    createdAt: new Date(2024, 1, 15).toISOString(),
    updatedAt: new Date().toISOString(),
    lastUsedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "card-2",
    cardNumber: "2345678901234567",
    maskedCardNumber: "**** **** **** 4567",
    organizationId: "org-2",
    organizationName: "Fleet Fuel Co.",
    status: "BLOCKED",
    type: "FLEET",
    expiryDate: "2026-06-30",
    assignedTo: "Fleet Vehicle 001",
    vehicleNumber: "FL-001",
    limits: {
      dailyLimit: 3000,
      weeklyLimit: 20000,
      monthlyLimit: 80000,
      transactionLimit: 1500,
      allowedFuelTypes: ["DIESEL"],
      restrictedStations: ["station-3"],
      allowedStations: [],
    },
    usage: {
      dailyUsed: 0,
      weeklyUsed: 2500,
      monthlyUsed: 15000,
      lastResetDate: new Date().toISOString(),
    },
    isLocked: true,
    lockReason: "Suspicious activity detected",
    createdAt: new Date(2024, 2, 1).toISOString(),
    updatedAt: new Date().toISOString(),
    lastUsedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
];

// Mock Transactions Data
export const mockTransactions: Transaction[] = [
  {
    id: "txn-1",
    reference: "TXN-001-" + Date.now(),
    cardId: "card-1",
    cardNumber: "**** **** **** 3456",
    organizationId: "org-1",
    organizationName: "PetroMax Solutions",
    stationId: "station-1",
    stationName: "Downtown Fuel Station",
    stationCode: "TUG001",
    amount: 1250,
    quantity: 25.5,
    unitPrice: 49.02,
    fuelType: "GASOLINE_95",
    status: "SUCCESS",
    type: "FUEL_PURCHASE",
    location: {
      latitude: 40.7128,
      longitude: -74.006,
    },
    processedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "txn-2",
    reference: "TXN-002-" + Date.now(),
    cardId: "card-2",
    cardNumber: "**** **** **** 4567",
    organizationId: "org-2",
    organizationName: "Fleet Fuel Co.",
    stationId: "station-2",
    stationName: "Highway Express",
    stationCode: "TUG002",
    amount: 0,
    quantity: 0,
    unitPrice: 52.15,
    fuelType: "DIESEL",
    status: "FAILED",
    type: "FUEL_PURCHASE",
    errorCode: "CARD_BLOCKED",
    errorMessage: "Card is currently blocked",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "txn-3",
    reference: "TXN-003-" + Date.now(),
    cardId: "card-1",
    cardNumber: "**** **** **** 3456",
    organizationId: "org-1",
    organizationName: "PetroMax Solutions",
    stationId: "station-1",
    stationName: "Downtown Fuel Station",
    stationCode: "TUG001",
    amount: 2000,
    quantity: 40.0,
    unitPrice: 50.0,
    fuelType: "GASOLINE_91",
    status: "PENDING",
    type: "FUEL_PURCHASE",
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
];

// Mock Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  organizations: {
    total: 3,
    active: 3,
    inactive: 0,
    suspended: 0,
    newThisMonth: 1,
  },
  cards: {
    total: 2,
    active: 1,
    blocked: 1,
    expired: 0,
    newThisMonth: 2,
  },
  transactions: {
    total: 3,
    pending: 1,
    settled: 1,
    failed: 1,
    todayCount: 2,
    todayAmount: 3250,
    monthlyAmount: 125750,
  },
  balance: {
    totalBalance: 217700,
    averageBalance: 72566,
    lowBalanceAlerts: 1,
  },
  revenue: {
    daily: 3250,
    weekly: 15750,
    monthly: 125750,
    yearly: 1350000,
  },
};

// Mock Petrol Station Stats
export const mockPetrolStationStats: PetrolStationStats = {
  totalStations: 4,
  activeStations: 2,
  inactiveStations: 1,
  maintenanceStations: 1,
  totalTransactionsToday: 2,
  totalAmountToday: 3250,
};

// Mock Balance History
export const mockBalanceHistory: OrganizationBalanceHistory[] = [
  {
    id: "bal-1",
    organizationId: "org-1",
    amount: 50000,
    type: "CREDIT",
    balanceAfter: 125000,
    description: "Monthly top-up",
    reference: "TOP-UP-001",
    createdBy: "1",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: "bal-2",
    organizationId: "org-1",
    amount: 1250,
    type: "DEBIT",
    balanceAfter: 73750,
    description: "Fuel purchase transaction",
    reference: "TXN-001",
    createdBy: "system",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
];

// Helper function to get paginated data
export function getPaginatedData<T>(
  data: T[],
  page: number = 1,
  limit: number = 10,
) {
  const offset = (page - 1) * limit;
  const items = data.slice(offset, offset + limit);
  const total = data.length;
  const totalPages = Math.ceil(total / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

// Helper function to filter data
export function filterData<T extends Record<string, any>>(
  data: T[],
  filters: Record<string, any>,
): T[] {
  return data.filter((item) => {
    return Object.entries(filters).every(([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        value === "ALL"
      ) {
        return true;
      }

      if (key === "search" && typeof value === "string") {
        const searchLower = value.toLowerCase();
        return Object.values(item).some(
          (val) => val && val.toString().toLowerCase().includes(searchLower),
        );
      }

      return item[key] === value;
    });
  });
}
