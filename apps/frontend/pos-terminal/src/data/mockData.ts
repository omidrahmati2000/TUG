// Mock Data for TUG MyFuel POS Terminal System

import {
  StationInfo,
  AuthSession,
  FuelType,
  Transaction,
  TransactionStatus,
  DailyReport,
  ShiftReport,
  SystemSettings,
  CardValidationResult,
  Receipt,
} from "../types";

// Mock Station Information
export const mockStationInfo: StationInfo = {
  id: "station_001",
  name: "Central Fuel Station",
  code: "CFS001",
  organizationId: "org_001",
  address: "123 Main Street, Downtown",
  phone: "+1-555-0123",
  email: "central@tugfuel.com",
  manager: "John Manager",
};

// Mock Auth Session
export const mockAuthSession: AuthSession = {
  apiKey: "mock_api_key_12345",
  stationInfo: mockStationInfo,
  operatorId: "op_001",
  operatorName: "Alice Operator",
  shiftStartTime: new Date(),
  isAuthenticated: true,
};

// Mock Fuel Types
export const mockFuelTypes: FuelType[] = [
  {
    id: "fuel_001",
    name: "Premium Gasoline",
    nameEn: "Premium Gasoline",
    code: "GASOLINE_95",
    unitPrice: 3.45,
    color: "#10B981",
    icon: "fuel",
    available: true,
  },
  {
    id: "fuel_002",
    name: "Regular Gasoline",
    nameEn: "Regular Gasoline",
    code: "GASOLINE_91",
    unitPrice: 3.25,
    color: "#F59E0B",
    icon: "fuel",
    available: true,
  },
  {
    id: "fuel_003",
    name: "Diesel",
    nameEn: "Diesel",
    code: "DIESEL",
    unitPrice: 3.15,
    color: "#EF4444",
    icon: "fuel",
    available: true,
  },
  {
    id: "fuel_004",
    name: "Natural Gas",
    nameEn: "Natural Gas",
    code: "CNG",
    unitPrice: 1.85,
    color: "#8B5CF6",
    icon: "gas",
    available: false,
  },
];

// Mock Transaction History
export const mockTransactions: Transaction[] = [
  {
    id: "txn_001",
    cardNumber: "**** **** **** 3456",
    cardId: "card_001",
    fuelType: "GASOLINE_95",
    amount: 65.5,
    quantity: 19.0,
    unitPrice: 3.45,
    totalAmount: 65.5,
    transactionRef: "TXN-001-2024-001",
    stationCode: "CFS001",
    operatorId: "op_001",
    status: "approved",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    organizationId: "org_001",
    receiptNumber: "RCP-001-001",
    balanceAfterCard: 1250.0,
    balanceAfterOrg: 15000.0,
    vatAmount: 6.55,
  },
  {
    id: "txn_002",
    cardNumber: "**** **** **** 4567",
    cardId: "card_002",
    fuelType: "DIESEL",
    amount: 85.5,
    quantity: 27.1,
    unitPrice: 3.15,
    totalAmount: 85.5,
    transactionRef: "TXN-002-2024-002",
    stationCode: "CFS001",
    operatorId: "op_001",
    status: "approved",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    organizationId: "org_002",
    receiptNumber: "RCP-002-001",
    balanceAfterCard: 800.0,
    balanceAfterOrg: 12500.0,
    vatAmount: 8.55,
  },
  {
    id: "txn_003",
    cardNumber: "**** **** **** 5678",
    cardId: "card_003",
    fuelType: "GASOLINE_91",
    amount: 0,
    quantity: 0,
    unitPrice: 3.25,
    totalAmount: 0,
    transactionRef: "TXN-003-2024-003",
    stationCode: "CFS001",
    operatorId: "op_001",
    status: "rejected",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    organizationId: "org_003",
    errorMessage: "Insufficient card balance",
  },
  {
    id: "txn_004",
    cardNumber: "**** **** **** 6789",
    cardId: "card_004",
    fuelType: "GASOLINE_95",
    amount: 120.75,
    quantity: 35.0,
    unitPrice: 3.45,
    totalAmount: 120.75,
    transactionRef: "TXN-004-2024-004",
    stationCode: "CFS001",
    operatorId: "op_001",
    status: "processing",
    timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    organizationId: "org_001",
    balanceAfterCard: 2000.0,
    balanceAfterOrg: 25000.0,
  },
];

// Mock Card Validation Results
export const mockCardValidations: {
  [cardNumber: string]: CardValidationResult;
} = {
  "1234567890123456": {
    isValid: true,
    cardId: "card_001",
    organizationId: "org_001",
    balance: 1250.0,
    cardType: "FUEL",
    holderName: "John Doe",
  },
  "2345678901234567": {
    isValid: true,
    cardId: "card_002",
    organizationId: "org_002",
    balance: 800.0,
    cardType: "FLEET",
    holderName: "Jane Smith",
  },
  "3456789012345678": {
    isValid: false,
    errorMessage: "Card is blocked or expired",
  },
  "4567890123456789": {
    isValid: true,
    cardId: "card_004",
    organizationId: "org_001",
    balance: 2000.0,
    cardType: "PREMIUM",
    holderName: "Mike Johnson",
  },
};

// Mock Daily Report
export const mockDailyReport: DailyReport = {
  date: new Date().toISOString().split("T")[0],
  stationCode: "CFS001",
  totalTransactions: 125,
  approvedTransactions: 118,
  rejectedTransactions: 7,
  totalAmount: 8450.75,
  totalFuelQuantity: 2580.5,
  fuelTypeBreakdown: [
    {
      fuelType: "GASOLINE_95",
      quantity: 1250.5,
      amount: 4314.25,
      transactions: 65,
    },
    {
      fuelType: "GASOLINE_91",
      quantity: 890.0,
      amount: 2892.5,
      transactions: 38,
    },
    {
      fuelType: "DIESEL",
      quantity: 440.0,
      amount: 1386.0,
      transactions: 15,
    },
  ],
  hourlyBreakdown: Array.from({ length: 24 }, (_, hour) => ({
    hour,
    transactions: Math.floor(Math.random() * 20),
    amount: Math.floor(Math.random() * 1000),
  })),
};

// Mock Shift Report
export const mockShiftReport: ShiftReport = {
  ...mockDailyReport,
  shiftId: "shift_001",
  operatorId: "op_001",
  operatorName: "Alice Operator",
  startTime: new Date(Date.now() - 8 * 60 * 60 * 1000),
  totalTransactions: 45,
  approvedTransactions: 42,
  rejectedTransactions: 3,
  totalAmount: 2850.25,
  totalFuelQuantity: 890.5,
};

// Mock System Settings
export const mockSystemSettings: SystemSettings = {
  language: "en",
  theme: "light",
  soundEnabled: true,
  autoLogoutMinutes: 30,
  printerEnabled: true,
  printerName: "Receipt Printer",
  receiptFooterText: "Thank you for using TUG MyFuel",
  emergencyContact: "+1-555-HELP",
  offlineMode: false,
  syncIntervalMinutes: 5,
  fuelTypes: mockFuelTypes,
};

// Mock Receipt Data
export const mockReceipt: Receipt = {
  transactionId: "txn_001",
  receiptNumber: "RCP-001-001",
  stationInfo: mockStationInfo,
  transaction: mockTransactions[0],
  cardInfo: {
    maskedNumber: "**** **** **** 3456",
    holderName: "John Doe",
    balance: 1250.0,
  },
  timestamp: new Date(),
  qrCode: "https://tugfuel.com/receipt/txn_001",
};

// Utility Functions
export const getFuelTypeByCode = (code: string): FuelType | undefined => {
  return mockFuelTypes.find((fuel) => fuel.code === code);
};

export const getFuelTypeText = (code: string): string => {
  const fuelType = getFuelTypeByCode(code);
  return fuelType?.name || "Unknown Fuel Type";
};

export const getTransactionStatusText = (status: TransactionStatus): string => {
  const statusMap: Record<TransactionStatus, string> = {
    pending: "Pending",
    processing: "Processing",
    approved: "Approved",
    rejected: "Rejected",
    cancelled: "Cancelled",
    timeout: "Timeout",
  };
  return statusMap[status] || "Unknown";
};

export const getTransactionStatusColor = (
  status: TransactionStatus,
): string => {
  const colorMap: Record<TransactionStatus, string> = {
    pending: "text-yellow-600 bg-yellow-100",
    processing: "text-blue-600 bg-blue-100",
    approved: "text-green-600 bg-green-100",
    rejected: "text-red-600 bg-red-100",
    cancelled: "text-gray-600 bg-gray-100",
    timeout: "text-orange-600 bg-orange-100",
  };
  return colorMap[status] || "text-gray-600 bg-gray-100";
};

export const validateMockCard = (cardNumber: string): CardValidationResult => {
  return (
    mockCardValidations[cardNumber] || {
      isValid: false,
      errorMessage: "Card not found in system",
    }
  );
};

export const generateMockTransaction = (
  cardNumber: string,
  fuelType: string,
  amount: number,
  quantity: number,
  stationCode: string,
): Transaction => {
  const fuelTypeData = getFuelTypeByCode(fuelType);
  const cardValidation = validateMockCard(cardNumber);

  return {
    id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    cardNumber: cardNumber.replace(
      /(\d{4})(\d{4})(\d{4})(\d{4})/,
      "**** **** **** $4",
    ),
    cardId: cardValidation.cardId || "unknown",
    fuelType,
    amount,
    quantity,
    unitPrice: fuelTypeData?.unitPrice || 0,
    totalAmount: amount,
    transactionRef: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    stationCode,
    operatorId: "op_001",
    status: "processing",
    timestamp: new Date(),
    organizationId: cardValidation.organizationId || "unknown",
    receiptNumber: `RCP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    balanceAfterCard: cardValidation.balance || 0,
    vatAmount: amount * 0.1,
  };
};

// Mock API Response Functions
export const mockProcessTransaction = async (
  transaction: Omit<Transaction, "id" | "status" | "timestamp">,
): Promise<Transaction> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const cardValidation = validateMockCard(transaction.cardNumber);

  if (!cardValidation.isValid) {
    return {
      ...transaction,
      id: `txn_${Date.now()}`,
      status: "rejected",
      timestamp: new Date(),
      errorMessage: cardValidation.errorMessage || "Card validation failed",
    };
  }

  // Simulate random approval/rejection for demonstration
  const isApproved = Math.random() > 0.1; // 90% approval rate

  return {
    ...transaction,
    id: `txn_${Date.now()}`,
    status: isApproved ? "approved" : "rejected",
    timestamp: new Date(),
    errorMessage: isApproved ? undefined : "Transaction declined by bank",
    balanceAfterCard: cardValidation.balance || 0,
    balanceAfterOrg: 15000.0,
    vatAmount: transaction.totalAmount * 0.1,
  };
};

export const mockGetTransactionHistory = async (
  stationCode: string,
): Promise<Transaction[]> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return mockTransactions
    .filter((t) => t.stationCode === stationCode)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export const mockGetDailyReport = async (
  stationCode: string,
  date: string,
): Promise<DailyReport> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    ...mockDailyReport,
    date,
    stationCode,
  };
};

export const mockGetShiftReport = async (
  operatorId: string,
): Promise<ShiftReport> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    ...mockShiftReport,
    operatorId,
  };
};
