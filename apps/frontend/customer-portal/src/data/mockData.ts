export interface MockCard {
  id: string;
  cardNumber: string;
  maskedCardNumber: string;
  status: "active" | "blocked" | "expired" | "pending";
  balance: number;
  dailyLimit: number;
  monthlyLimit: number;
  type: "fuel" | "fleet" | "premium";
  expiryDate: string;
  assignedTo: string;
  vehicleNumber?: string;
  lastTransaction?: {
    date: string;
    amount: number;
    location: string;
  };
}

export interface MockTransaction {
  id: string;
  cardId: string;
  cardNumber: string;
  amount: number;
  quantity: number;
  unitPrice: number;
  fuelType: "GASOLINE_95" | "GASOLINE_91" | "DIESEL" | "CNG";
  stationName: string;
  stationAddress: string;
  status: "SUCCESS" | "FAILED" | "PENDING" | "CANCELLED";
  reference: string;
  date: string;
  time: string;
}

export interface MockDashboardStats {
  balance: number;
  activeCards: number;
  todayTransactions: number;
  monthlySaving: number;
  recentTransactions: MockTransaction[];
  alerts: Array<{
    type: "warning" | "error" | "info";
    title: string;
    message: string;
  }>;
}

// Mock Cards Data
export const mockCards: MockCard[] = [
  {
    id: "card_001",
    cardNumber: "1234567890123456",
    maskedCardNumber: "**** **** **** 3456",
    status: "active",
    balance: 1250000,
    dailyLimit: 500000,
    monthlyLimit: 10000000,
    type: "fuel",
    expiryDate: "12/25",
    assignedTo: "John Smith",
    vehicleNumber: "ABC123",
    lastTransaction: {
      date: "2024/09/15",
      amount: 45000,
      location: "Pars Station",
    },
  },
  {
    id: "card_002",
    cardNumber: "2345678901234567",
    maskedCardNumber: "**** **** **** 4567",
    status: "active",
    balance: 800000,
    dailyLimit: 300000,
    monthlyLimit: 5000000,
    type: "fleet",
    expiryDate: "03/26",
    assignedTo: "Mike Johnson",
    vehicleNumber: "XYZ789",
    lastTransaction: {
      date: "2024/09/14",
      amount: 38000,
      location: "Central Station",
    },
  },
  {
    id: "card_003",
    cardNumber: "3456789012345678",
    maskedCardNumber: "**** **** **** 5678",
    status: "blocked",
    balance: 150000,
    dailyLimit: 200000,
    monthlyLimit: 3000000,
    type: "fuel",
    expiryDate: "08/25",
    assignedTo: "David Wilson",
    vehicleNumber: "DEF456",
  },
  {
    id: "card_004",
    cardNumber: "4567890123456789",
    maskedCardNumber: "**** **** **** 6789",
    status: "pending",
    balance: 0,
    dailyLimit: 400000,
    monthlyLimit: 8000000,
    type: "premium",
    expiryDate: "01/26",
    assignedTo: "Robert Brown",
    vehicleNumber: "GHI789",
  },
];

// Mock Transactions Data
export const mockTransactions: MockTransaction[] = [
  {
    id: "txn_001",
    cardId: "card_001",
    cardNumber: "**** **** **** 3456",
    amount: 65000,
    quantity: 25.5,
    unitPrice: 2549,
    fuelType: "GASOLINE_95",
    stationName: "Pars Fuel Station",
    stationAddress: "123 Main Street, Downtown District",
    status: "SUCCESS",
    reference: "TXN-001-1403-06-15-001",
    date: "2024/09/15",
    time: "14:30",
  },
  {
    id: "txn_002",
    cardId: "card_002",
    cardNumber: "**** **** **** 4567",
    amount: 85000,
    quantity: 40.2,
    unitPrice: 2115,
    fuelType: "DIESEL",
    stationName: "Central Fuel Station",
    stationAddress: "456 Central Avenue, City Center",
    status: "SUCCESS",
    reference: "TXN-002-1403-06-14-002",
    date: "2024/09/14",
    time: "16:45",
  },
  {
    id: "txn_003",
    cardId: "card_001",
    cardNumber: "**** **** **** 3456",
    amount: 0,
    quantity: 0,
    unitPrice: 2549,
    fuelType: "GASOLINE_95",
    stationName: "Liberty Fuel Station",
    stationAddress: "789 Liberty Square, North District",
    status: "FAILED",
    reference: "TXN-003-1403-06-13-003",
    date: "2024/09/13",
    time: "09:15",
  },
  {
    id: "txn_004",
    cardId: "card_003",
    cardNumber: "**** **** **** 5678",
    amount: 50000,
    quantity: 22.0,
    unitPrice: 2272,
    fuelType: "GASOLINE_91",
    stationName: "Beheshti Fuel Station",
    stationAddress: "321 Beheshti Boulevard, West Side",
    status: "PENDING",
    reference: "TXN-004-1403-06-12-004",
    date: "2024/09/12",
    time: "11:20",
  },
  {
    id: "txn_005",
    cardId: "card_002",
    cardNumber: "**** **** **** 4567",
    amount: 120000,
    quantity: 55.8,
    unitPrice: 2150,
    fuelType: "DIESEL",
    stationName: "Sharif Fuel Station",
    stationAddress: "654 Karim Khan Street, South District",
    status: "SUCCESS",
    reference: "TXN-005-1403-06-11-005",
    date: "2024/09/11",
    time: "08:30",
  },
  {
    id: "txn_006",
    cardId: "card_004",
    cardNumber: "**** **** **** 6789",
    amount: 0,
    quantity: 0,
    unitPrice: 900,
    fuelType: "CNG",
    stationName: "Mirdamad CNG Station",
    stationAddress: "987 Mirdamad Avenue, Natural Gas Station",
    status: "CANCELLED",
    reference: "TXN-006-1403-06-10-006",
    date: "2024/09/10",
    time: "17:45",
  },
];

// Mock Dashboard Stats
export const mockDashboardStats: MockDashboardStats = {
  balance: 2200000,
  activeCards: 3,
  todayTransactions: 2,
  monthlySaving: 450000,
  recentTransactions: mockTransactions.slice(0, 5),
  alerts: [
    {
      type: "warning",
      title: "Low Balance",
      message: "Card *3456 balance is below $200",
    },
    {
      type: "info",
      title: "New Card Ready",
      message: "Your new fuel card is ready for pickup",
    },
    {
      type: "error",
      title: "Failed Transaction",
      message: "Transaction TXN-003 failed to process",
    },
  ],
};

// Utility functions
export const getCardStatusText = (status: string): string => {
  switch (status) {
    case "active":
      return "Active";
    case "blocked":
      return "Blocked";
    case "expired":
      return "Expired";
    case "pending":
      return "Pending";
    default:
      return "Unknown";
  }
};

export const getCardTypeText = (type: string): string => {
  switch (type) {
    case "fuel":
      return "Fuel Card";
    case "fleet":
      return "Fleet Card";
    case "premium":
      return "Premium Card";
    default:
      return "Card";
  }
};

export const getFuelTypeText = (fuelType: string): string => {
  switch (fuelType) {
    case "GASOLINE_95":
      return "Premium Gasoline";
    case "GASOLINE_91":
      return "Regular Gasoline";
    case "DIESEL":
      return "Diesel";
    case "CNG":
      return "Natural Gas";
    default:
      return "Unknown";
  }
};

export const getTransactionStatusText = (status: string): string => {
  switch (status) {
    case "SUCCESS":
      return "Success";
    case "FAILED":
      return "Failed";
    case "PENDING":
      return "Pending";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Unknown";
  }
};

export const getTransactionStatusColor = (status: string): string => {
  switch (status) {
    case "SUCCESS":
      return "text-green-600 bg-green-100";
    case "FAILED":
      return "text-red-600 bg-red-100";
    case "PENDING":
      return "text-yellow-600 bg-yellow-100";
    case "CANCELLED":
      return "text-gray-600 bg-gray-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
};
