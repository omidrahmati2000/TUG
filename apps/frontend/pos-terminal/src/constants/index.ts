// Constants for TUG MyFuel POS Terminal System

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/v1";
export const USE_MOCK_DATA =
  import.meta.env.VITE_USE_MOCK_DATA === "true" || true;

export const FUEL_TYPES = [
  {
    id: "gasoline",
    name: "بنزین",
    nameEn: "Gasoline",
    code: "GAS",
    unitPrice: 15000,
    color: "#ef4444",
    icon: "⛽",
    available: true,
  },
  {
    id: "diesel",
    name: "گازوئیل",
    nameEn: "Diesel",
    code: "DIE",
    unitPrice: 12000,
    color: "#f59e0b",
    icon: "🚛",
    available: true,
  },
  {
    id: "cng",
    name: "CNG",
    nameEn: "Compressed Natural Gas",
    code: "CNG",
    unitPrice: 8000,
    color: "#10b981",
    icon: "🔥",
    available: true,
  },
];

export const TRANSACTION_STATUSES = {
  PENDING: "pending",
  PROCESSING: "processing",
  APPROVED: "approved",
  REJECTED: "rejected",
  CANCELLED: "cancelled",
  TIMEOUT: "timeout",
} as const;

export const KEYBOARD_SHORTCUTS = [
  {
    key: "F1",
    description: "New Transaction",
    descriptionFa: "تراکنش جدید",
    action: "new_transaction",
  },
  {
    key: "F2",
    description: "Card Scanner",
    descriptionFa: "اسکنر کارت",
    action: "open_scanner",
  },
  {
    key: "F3",
    description: "Reports",
    descriptionFa: "گزارشات",
    action: "open_reports",
  },
  {
    key: "F4",
    description: "Settings",
    descriptionFa: "تنظیمات",
    action: "open_settings",
  },
  {
    key: "F5",
    description: "Refresh",
    descriptionFa: "بروزرسانی",
    action: "refresh",
  },
  {
    key: "F9",
    description: "Emergency Stop",
    descriptionFa: "توقف اضطراری",
    action: "emergency_stop",
  },
  {
    key: "F10",
    description: "Lock Screen",
    descriptionFa: "قفل صفحه",
    action: "lock_screen",
  },
  {
    key: "F11",
    description: "Full Screen",
    descriptionFa: "تمام صفحه",
    action: "toggle_fullscreen",
  },
  {
    key: "F12",
    description: "System Info",
    descriptionFa: "اطلاعات سیستم",
    action: "system_info",
  },
  {
    key: "Escape",
    description: "Cancel",
    descriptionFa: "لغو",
    action: "cancel",
  },
  {
    key: "Enter",
    description: "Confirm",
    descriptionFa: "تایید",
    action: "confirm",
  },
  {
    key: "Alt+L",
    description: "Logout",
    descriptionFa: "خروج",
    action: "logout",
  },
];

export const SOUND_EFFECTS = {
  SUCCESS: "/sounds/success.wav",
  ERROR: "/sounds/error.wav",
  WARNING: "/sounds/warning.wav",
  CLICK: "/sounds/click.wav",
  SCAN: "/sounds/scan.wav",
  PRINT: "/sounds/print.wav",
};

export const RECEIPT_TEMPLATES = {
  HEADER: {
    FA: `
╔════════════════════════════════════╗
║            سیستم سوخت تاگ          ║
║         TUG MyFuel System         ║
╚════════════════════════════════════╝
`,
    EN: `
╔════════════════════════════════════╗
║         TUG MyFuel System         ║
║            Fuel Receipt           ║
╚════════════════════════════════════╝
`,
  },
  FOOTER: {
    FA: `
────────────────────────────────────────
        با تشکر از انتخاب شما
       Thank you for choosing us
────────────────────────────────────────
`,
    EN: `
────────────────────────────────────────
       Thank you for choosing us
        با تشکر از انتخاب شما
────────────────────────────────────────
`,
  },
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: {
    en: "Network connection failed",
    fa: "خطا در اتصال به شبکه",
  },
  INVALID_CARD: {
    en: "Invalid card number",
    fa: "شماره کارت نامعتبر",
  },
  INSUFFICIENT_BALANCE: {
    en: "Insufficient balance",
    fa: "موجودی ناکافی",
  },
  CARD_BLOCKED: {
    en: "Card is blocked",
    fa: "کارت مسدود شده است",
  },
  TRANSACTION_FAILED: {
    en: "Transaction failed",
    fa: "تراکنش ناموفق",
  },
  SERVER_ERROR: {
    en: "Server error occurred",
    fa: "خطای سرور رخ داده است",
  },
  TIMEOUT_ERROR: {
    en: "Request timeout",
    fa: "زمان درخواست تمام شد",
  },
  VALIDATION_ERROR: {
    en: "Data validation failed",
    fa: "اعتبارسنجی داده ناموفق",
  },
};

export const SUCCESS_MESSAGES = {
  TRANSACTION_APPROVED: {
    en: "Transaction approved successfully",
    fa: "تراکنش با موفقیت انجام شد",
  },
  LOGIN_SUCCESS: {
    en: "Login successful",
    fa: "ورود موفقیت‌آمیز",
  },
  CARD_VALIDATED: {
    en: "Card validated successfully",
    fa: "کارت با موفقیت اعتبارسنجی شد",
  },
  RECEIPT_PRINTED: {
    en: "Receipt printed successfully",
    fa: "رسید با موفقیت چاپ شد",
  },
  DATA_SYNCED: {
    en: "Data synchronized successfully",
    fa: "داده‌ها با موفقیت همگام‌سازی شدند",
  },
};

export const DEFAULT_SETTINGS = {
  language: "fa" as const,
  theme: "light" as const,
  soundEnabled: true,
  autoLogoutMinutes: 30,
  printerEnabled: false,
  receiptFooterText: "با تشکر از انتخاب شما - Thank you for choosing us",
  emergencyContact: "911",
  offlineMode: false,
  syncIntervalMinutes: 5,
  fuelTypes: FUEL_TYPES,
};

export const VALIDATION_RULES = {
  CARD_NUMBER: {
    minLength: 16,
    maxLength: 19,
    pattern: /^\d{16,19}$/,
  },
  API_KEY: {
    minLength: 32,
    maxLength: 64,
    pattern: /^[a-zA-Z0-9]+$/,
  },
  AMOUNT: {
    min: 10000, // 10,000 Rials minimum
    max: 5000000, // 5,000,000 Rials maximum
    step: 1000,
  },
  QUANTITY: {
    min: 1,
    max: 200, // 200 liters maximum
    step: 0.1,
  },
};

export const DISPLAY_FORMATS = {
  CURRENCY: {
    fa: (amount: number) =>
      new Intl.NumberFormat("fa-IR", {
        style: "currency",
        currency: "IRR",
        minimumFractionDigits: 0,
      }).format(amount),
    en: (amount: number) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "IRR",
        minimumFractionDigits: 0,
      }).format(amount),
  },
  NUMBER: {
    fa: (num: number) => new Intl.NumberFormat("fa-IR").format(num),
    en: (num: number) => new Intl.NumberFormat("en-US").format(num),
  },
  DATE: {
    fa: (date: Date) =>
      new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date),
    en: (date: Date) =>
      new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date),
  },
};

export const TIMEOUTS = {
  API_REQUEST: 30000, // 30 seconds
  CARD_SCAN: 60000, // 1 minute
  TRANSACTION_PROCESS: 45000, // 45 seconds
  AUTO_LOGOUT: 1800000, // 30 minutes
  OFFLINE_SYNC: 300000, // 5 minutes
};

export const STORAGE_KEYS = {
  AUTH_SESSION: "tug_pos_auth_session",
  SETTINGS: "tug_pos_settings",
  OFFLINE_TRANSACTIONS: "tug_pos_offline_transactions",
  TRANSACTION_HISTORY: "tug_pos_transaction_history",
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;
