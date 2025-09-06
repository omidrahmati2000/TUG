// Core Types for TUG MyFuel POS Terminal System

export interface StationInfo {
  id: string;
  name: string;
  code: string;
  organizationId: string;
  address: string;
  phone: string;
  email?: string;
  manager?: string;
}

export interface AuthSession {
  apiKey: string;
  stationInfo: StationInfo;
  operatorId?: string;
  operatorName?: string;
  shiftStartTime: Date;
  isAuthenticated: boolean;
}

export interface FuelType {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  unitPrice: number;
  color: string;
  icon: string;
  available: boolean;
}

export interface TransactionRequest {
  cardNumber: string;
  fuelType: string;
  amount: number;
  quantity: number;
  unitPrice: number;
  transactionRef: string;
  stationCode: string;
  operatorId?: string;
}

export interface Transaction extends TransactionRequest {
  id: string;
  status: TransactionStatus;
  timestamp: Date;
  errorMessage?: string;
  balanceAfterOrg?: number;
  balanceAfterCard?: number;
  cardId?: string;
  organizationId?: string;
  receiptNumber?: string;
  totalAmount: number;
  vatAmount?: number;
  discountAmount?: number;
}

export type TransactionStatus =
  | "pending"
  | "processing"
  | "approved"
  | "rejected"
  | "cancelled"
  | "timeout";

export interface CardValidationResult {
  isValid: boolean;
  cardId?: string;
  organizationId?: string;
  balance?: number;
  cardType?: string;
  holderName?: string;
  errorMessage?: string;
}

export interface Receipt {
  transactionId: string;
  receiptNumber: string;
  stationInfo: StationInfo;
  transaction: Transaction;
  cardInfo?: {
    maskedNumber: string;
    holderName?: string;
    balance?: number;
  };
  timestamp: Date;
  qrCode?: string;
}

export interface DailyReport {
  date: string;
  stationCode: string;
  totalTransactions: number;
  approvedTransactions: number;
  rejectedTransactions: number;
  totalAmount: number;
  totalFuelQuantity: number;
  fuelTypeBreakdown: {
    fuelType: string;
    quantity: number;
    amount: number;
    transactions: number;
  }[];
  hourlyBreakdown: {
    hour: number;
    transactions: number;
    amount: number;
  }[];
}

export interface ShiftReport extends DailyReport {
  shiftId: string;
  operatorId: string;
  operatorName: string;
  startTime: Date;
  endTime?: Date;
}

export interface SystemSettings {
  language: "fa" | "en";
  theme: "light" | "dark" | "high-contrast";
  soundEnabled: boolean;
  autoLogoutMinutes: number;
  printerEnabled: boolean;
  printerName?: string;
  receiptFooterText?: string;
  emergencyContact: string;
  offlineMode: boolean;
  syncIntervalMinutes: number;
  fuelTypes: FuelType[];
}

export interface OfflineTransaction extends Transaction {
  syncStatus: "pending" | "syncing" | "synced" | "failed";
  attempts: number;
  lastAttempt?: Date;
}

export interface KeyboardShortcut {
  key: string;
  description: string;
  descriptionFa: string;
  action: string;
}

export interface ScannerResult {
  data: string;
  format: "qr" | "barcode" | "manual";
  timestamp: Date;
}

export interface EmergencyAction {
  type: "stop_all" | "cancel_transaction" | "lockdown" | "call_support";
  reason: string;
  timestamp: Date;
  operatorId: string;
}

export interface ApiError {
  code: string;
  message: string;
  messageFa: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Component Props Types
export interface TouchButtonProps {
  variant?: "primary" | "secondary" | "danger" | "success" | "warning";
  size?: "sm" | "md" | "lg" | "xl";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export interface InputFieldProps {
  label: string;
  labelFa: string;
  type?: "text" | "number" | "password";
  value: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  placeholderFa?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  titleFa: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  closeOnOverlayClick?: boolean;
}
