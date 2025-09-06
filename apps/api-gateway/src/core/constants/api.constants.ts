export const API_CONSTANTS = {
  VERSIONS: {
    V1: 'v1',
  },
  
  TIMEOUTS: {
    DEFAULT_REQUEST: 30000,
    HEALTH_CHECK: 5000,
  },

  HEADERS: {
    CONTENT_TYPE: 'Content-Type',
    APPLICATION_JSON: 'application/json',
    AUTHORIZATION: 'Authorization',
    X_SOURCE_SERVICE: 'X-Source-Service',
    X_CORRELATION_ID: 'X-Correlation-Id',
    X_API_KEY: 'X-API-Key',
    X_STATION_CODE: 'X-Station-Code',
    X_IDEMPOTENCY_KEY: 'X-Idempotency-Key',
  },

  DEFAULT_VALUES: {
    PAGE: 1,
    LIMIT: 20,
    MAX_LIMIT: 100,
    CURRENCY: 'USD',
  },

  FUEL_TYPES: [
    'GASOLINE',
    'DIESEL', 
    'PREMIUM',
    'E85',
    'CNG',
    'LPG'
  ] as const,

  TRANSACTION_STATUS: [
    'PENDING',
    'PROCESSING', 
    'APPROVED',
    'REJECTED',
    'FAILED',
    'CANCELLED',
    'EXPIRED',
    'REFUNDED'
  ] as const,

  WEBHOOK_STATUS: [
    'approved',
    'rejected', 
    'error'
  ] as const,
} as const;

export type FuelType = typeof API_CONSTANTS.FUEL_TYPES[number];
export type TransactionStatus = typeof API_CONSTANTS.TRANSACTION_STATUS[number];
export type WebhookStatus = typeof API_CONSTANTS.WEBHOOK_STATUS[number];