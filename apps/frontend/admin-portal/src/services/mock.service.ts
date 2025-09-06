import {
  Organization,
  Card,
  Transaction,
  User,
  TransactionStatus,
  CardStatus,
  OrganizationStatus,
  PaginatedResponse,
  BalanceHistory,
  BalanceOperationType,
} from "@/types/api.types";

// Mock Organizations Data
const mockOrganizations: Organization[] = [
  {
    id: "org_1",
    name: "Pars Logistics Co.",
    displayName: "Pars Logistics",
    email: "admin@parslogistics.ir",
    phone: "+98-21-1234-5678",
    taxId: "TAX-12345678",
    registrationNumber: "REG-98765",
    website: "https://parslogistics.ir",
    industry: "Transportation",
    status: OrganizationStatus.ACTIVE,
    balance: 125000.5,
    currency: "USD",
    reservedBalance: 2500.0,
    totalSpent: 45000.0,
    address: {
      street1: "123 Main Street",
      city: "Tehran",
      state: "Tehran",
      postalCode: "12345",
      country: "Iran",
    },
    isActive: true,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
  },
  {
    id: "org_2",
    name: "TUG Fleet Services",
    displayName: "TUG Fleet",
    email: "admin@tugfleet.com",
    phone: "+1-555-0123",
    taxId: "TAX-87654321",
    registrationNumber: "REG-12345",
    website: "https://tugfleet.com",
    industry: "Fleet Management",
    status: OrganizationStatus.ACTIVE,
    balance: 75000.25,
    currency: "USD",
    reservedBalance: 1000.0,
    totalSpent: 28000.0,
    address: {
      street1: "456 Business Ave",
      city: "New York",
      state: "NY",
      postalCode: "10001",
      country: "USA",
    },
    isActive: true,
    createdAt: "2024-02-01T09:00:00Z",
    updatedAt: "2024-02-10T16:45:00Z",
  },
  {
    id: "org_3",
    name: "Metro Transport LLC",
    displayName: "Metro Transport",
    email: "contact@metrotransport.com",
    phone: "+1-555-0456",
    taxId: "TAX-11223344",
    registrationNumber: "REG-44332",
    website: "https://metrotransport.com",
    industry: "Public Transportation",
    status: OrganizationStatus.SUSPENDED,
    balance: 5000.0,
    currency: "USD",
    reservedBalance: 0,
    totalSpent: 15000.0,
    address: {
      street1: "789 Transit Blvd",
      city: "Chicago",
      state: "IL",
      postalCode: "60601",
      country: "USA",
    },
    isActive: false,
    createdAt: "2024-01-01T08:00:00Z",
    updatedAt: "2024-01-25T11:20:00Z",
  },
];

// Mock Cards Data
const mockCards: Card[] = [
  {
    id: "card_1",
    cardNumber: "****-****-****-1234",
    maskedCardNumber: "****-****-****-1234",
    organizationId: "org_1",
    organizationName: "Pars Logistics Co.",
    cardHolderName: "John Driver",
    status: CardStatus.ACTIVE,
    type: "FUEL" as any,
    dailyLimit: 500.0,
    weeklyLimit: 2500.0,
    monthlyLimit: 10000.0,
    dailyUsage: 125.5,
    weeklyUsage: 780.25,
    monthlyUsage: 3200.75,
    dailyRemaining: 374.5,
    monthlyRemaining: 6799.25,
    expiryDate: "2026-12-31",
    isActive: true,
    isExpired: false,
    isBlocked: false,
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-20T14:45:00Z",
  },
  {
    id: "card_2",
    cardNumber: "****-****-****-5678",
    maskedCardNumber: "****-****-****-5678",
    organizationId: "org_1",
    organizationName: "Pars Logistics Co.",
    cardHolderName: "Jane Driver",
    status: CardStatus.ACTIVE,
    type: "FUEL" as any,
    dailyLimit: 300.0,
    weeklyLimit: 1500.0,
    monthlyLimit: 6000.0,
    dailyUsage: 85.0,
    weeklyUsage: 420.5,
    monthlyUsage: 1850.25,
    dailyRemaining: 215.0,
    monthlyRemaining: 4149.75,
    expiryDate: "2026-06-30",
    isActive: true,
    isExpired: false,
    isBlocked: false,
    createdAt: "2024-01-16T11:00:00Z",
    updatedAt: "2024-01-21T09:15:00Z",
  },
  {
    id: "card_3",
    cardNumber: "****-****-****-9012",
    maskedCardNumber: "****-****-****-9012",
    organizationId: "org_2",
    organizationName: "TUG Fleet Services",
    cardHolderName: "Mike Fleet",
    status: CardStatus.BLOCKED,
    type: "FUEL" as any,
    dailyLimit: 400.0,
    weeklyLimit: 2000.0,
    monthlyLimit: 8000.0,
    dailyUsage: 0,
    weeklyUsage: 0,
    monthlyUsage: 1200.0,
    dailyRemaining: 0,
    monthlyRemaining: 0,
    expiryDate: "2025-12-31",
    isActive: false,
    isExpired: false,
    isBlocked: true,
    createdAt: "2024-02-01T12:00:00Z",
    updatedAt: "2024-02-15T16:30:00Z",
  },
];

// Mock Transactions Data
const mockTransactions: Transaction[] = [
  {
    id: "txn_1",
    transactionRef: "TXN-20240120-001",
    cardId: "card_1",
    cardNumber: "****-****-****-1234",
    organizationId: "org_1",
    organizationName: "Pars Logistics Co.",
    amount: 75.5,
    currency: "USD",
    status: TransactionStatus.APPROVED,
    fuelType: "Gasoline",
    fuelQuantity: 45.2,
    fuelUnitPrice: 1.67,
    stationName: "Shell Station - Downtown",
    stationReference: "SHELL-DT-001",
    timestamp: "2024-01-20T14:30:00Z",
    processedAt: "2024-01-20T14:30:15Z",
    createdAt: "2024-01-20T14:30:00Z",
    updatedAt: "2024-01-20T14:30:15Z",
  },
  {
    id: "txn_2",
    transactionRef: "TXN-20240119-045",
    cardId: "card_2",
    cardNumber: "****-****-****-5678",
    organizationId: "org_1",
    organizationName: "Pars Logistics Co.",
    amount: 42.25,
    currency: "USD",
    status: TransactionStatus.APPROVED,
    fuelType: "Diesel",
    fuelQuantity: 28.5,
    fuelUnitPrice: 1.48,
    stationName: "BP Station - Highway",
    stationReference: "BP-HWY-002",
    timestamp: "2024-01-19T09:15:00Z",
    processedAt: "2024-01-19T09:15:12Z",
    createdAt: "2024-01-19T09:15:00Z",
    updatedAt: "2024-01-19T09:15:12Z",
  },
  {
    id: "txn_3",
    transactionRef: "TXN-20240118-023",
    cardId: "card_3",
    cardNumber: "****-****-****-9012",
    organizationId: "org_2",
    organizationName: "TUG Fleet Services",
    amount: 125.0,
    currency: "USD",
    status: TransactionStatus.REJECTED,
    rejectionReason: "Card is blocked",
    fuelType: "Gasoline",
    fuelQuantity: 0,
    fuelUnitPrice: 1.65,
    stationName: "Exxon Station - Main St",
    stationReference: "EXXON-MS-003",
    timestamp: "2024-01-18T16:45:00Z",
    processedAt: "2024-01-18T16:45:05Z",
    createdAt: "2024-01-18T16:45:00Z",
    updatedAt: "2024-01-18T16:45:05Z",
  },
];

// Mock Users Data
const mockUsers: User[] = [
  {
    id: "user_1",
    email: "admin@tug-fuel.com",
    firstName: "System",
    lastName: "Administrator",
    fullName: "System Administrator",
    role: "SUPER_ADMIN" as any,
    permissions: ["all"],
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-20T10:00:00Z",
  },
  {
    id: "user_2",
    email: "admin@parslogistics.ir",
    firstName: "Organization",
    lastName: "Admin",
    fullName: "Organization Admin",
    role: "ORGANIZATION_ADMIN" as any,
    permissions: ["organization:manage", "cards:view", "transactions:view"],
    isActive: true,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
  },
];

// Mock Balance History
const mockBalanceHistory: BalanceHistory[] = [
  {
    id: "bal_1",
    organizationId: "org_1",
    operationType: BalanceOperationType.CREDIT,
    amount: 10000.0,
    balanceBefore: 115000.5,
    balanceAfter: 125000.5,
    description: "Account top-up",
    referenceId: "TOP-UP-001",
    createdAt: "2024-01-20T14:30:00Z",
    processedAt: "2024-01-20T14:30:05Z",
  },
  {
    id: "bal_2",
    organizationId: "org_1",
    operationType: BalanceOperationType.DEBIT,
    amount: 75.5,
    balanceBefore: 125076.0,
    balanceAfter: 125000.5,
    description: "Transaction: TXN-20240120-001",
    referenceId: "txn_1",
    createdAt: "2024-01-20T14:30:15Z",
    processedAt: "2024-01-20T14:30:15Z",
  },
];

export class MockService {
  // Organizations
  static async getOrganizations(
    params?: any,
  ): Promise<PaginatedResponse<Organization>> {
    await this.simulateDelay();
    const { page = 1, limit = 10, search = "" } = params || {};

    let filteredOrgs = mockOrganizations;

    if (search) {
      filteredOrgs = mockOrganizations.filter(
        (org) =>
          org.name.toLowerCase().includes(search.toLowerCase()) ||
          org.email.toLowerCase().includes(search.toLowerCase()),
      );
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = filteredOrgs.slice(startIndex, endIndex);

    return {
      items,
      total: filteredOrgs.length,
      page,
      limit,
      totalPages: Math.ceil(filteredOrgs.length / limit),
    };
  }

  static async getOrganizationById(id: string): Promise<Organization | null> {
    await this.simulateDelay();
    return mockOrganizations.find((org) => org.id === id) || null;
  }

  // Cards
  static async getCards(params?: any): Promise<PaginatedResponse<Card>> {
    await this.simulateDelay();
    const {
      page = 1,
      limit = 10,
      search = "",
      organizationId = "",
    } = params || {};

    let filteredCards = mockCards;

    if (organizationId) {
      filteredCards = mockCards.filter(
        (card) => card.organizationId === organizationId,
      );
    }

    if (search) {
      filteredCards = filteredCards.filter(
        (card) =>
          card.cardHolderName.toLowerCase().includes(search.toLowerCase()) ||
          card.organizationName.toLowerCase().includes(search.toLowerCase()),
      );
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = filteredCards.slice(startIndex, endIndex);

    return {
      items,
      total: filteredCards.length,
      page,
      limit,
      totalPages: Math.ceil(filteredCards.length / limit),
    };
  }

  static async getCardById(id: string): Promise<Card | null> {
    await this.simulateDelay();
    return mockCards.find((card) => card.id === id) || null;
  }

  // Transactions
  static async getTransactions(
    params?: any,
  ): Promise<PaginatedResponse<Transaction>> {
    await this.simulateDelay();
    const {
      page = 1,
      limit = 10,
      search = "",
      organizationId = "",
    } = params || {};

    let filteredTxns = mockTransactions;

    if (organizationId) {
      filteredTxns = mockTransactions.filter(
        (txn) => txn.organizationId === organizationId,
      );
    }

    if (search) {
      filteredTxns = filteredTxns.filter(
        (txn) =>
          txn.transactionRef.toLowerCase().includes(search.toLowerCase()) ||
          txn.stationName.toLowerCase().includes(search.toLowerCase()),
      );
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = filteredTxns.slice(startIndex, endIndex);

    return {
      items,
      total: filteredTxns.length,
      page,
      limit,
      totalPages: Math.ceil(filteredTxns.length / limit),
    };
  }

  static async getTransactionById(id: string): Promise<Transaction | null> {
    await this.simulateDelay();
    return mockTransactions.find((txn) => txn.id === id) || null;
  }

  // Users
  static async getUsers(params?: any): Promise<PaginatedResponse<User>> {
    await this.simulateDelay();
    const { page = 1, limit = 10 } = params || {};

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = mockUsers.slice(startIndex, endIndex);

    return {
      items,
      total: mockUsers.length,
      page,
      limit,
      totalPages: Math.ceil(mockUsers.length / limit),
    };
  }

  // Balance History
  static async getBalanceHistory(
    organizationId: string,
    params?: any,
  ): Promise<PaginatedResponse<BalanceHistory>> {
    await this.simulateDelay();
    const { page = 1, limit = 10 } = params || {};

    const filteredHistory = mockBalanceHistory.filter(
      (hist) => hist.organizationId === organizationId,
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = filteredHistory.slice(startIndex, endIndex);

    return {
      items,
      total: filteredHistory.length,
      page,
      limit,
      totalPages: Math.ceil(filteredHistory.length / limit),
    };
  }

  // Dashboard Stats
  static async getDashboardStats() {
    await this.simulateDelay();
    return {
      organizations: {
        total: mockOrganizations.length,
        active: mockOrganizations.filter(
          (org) => org.status === OrganizationStatus.ACTIVE,
        ).length,
        suspended: mockOrganizations.filter(
          (org) => org.status === OrganizationStatus.SUSPENDED,
        ).length,
      },
      cards: {
        total: mockCards.length,
        active: mockCards.filter((card) => card.status === CardStatus.ACTIVE)
          .length,
        blocked: mockCards.filter((card) => card.status === CardStatus.BLOCKED)
          .length,
      },
      transactions: {
        total: mockTransactions.length,
        approved: mockTransactions.filter(
          (txn) => txn.status === TransactionStatus.APPROVED,
        ).length,
        rejected: mockTransactions.filter(
          (txn) => txn.status === TransactionStatus.REJECTED,
        ).length,
        totalAmount: mockTransactions
          .filter((txn) => txn.status === TransactionStatus.APPROVED)
          .reduce((sum, txn) => sum + txn.amount, 0),
      },
      totalBalance: mockOrganizations.reduce(
        (sum, org) => sum + org.balance,
        0,
      ),
    };
  }

  // Utility method to simulate API delay
  private static async simulateDelay(min = 200, max = 800): Promise<void> {
    const delay = Math.random() * (max - min) + min;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }
}

export const mockService = MockService;
