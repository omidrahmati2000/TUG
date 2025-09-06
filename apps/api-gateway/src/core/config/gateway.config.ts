import { registerAs } from '@nestjs/config';

export default registerAs('gateway', () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  serviceName: process.env.SERVICE_NAME || 'api-gateway',
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
    optionsSuccessStatus: 200,
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Rate Limiting
  rateLimit: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL, 10) || 60,
    limit: parseInt(process.env.RATE_LIMIT_LIMIT, 10) || 100,
    skipSuccessfulRequests: process.env.RATE_LIMIT_SKIP_SUCCESS_REQUESTS === 'true',
  },

  // Redis Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || '',
    db: parseInt(process.env.REDIS_DB, 10) || 0,
    ttl: parseInt(process.env.REDIS_TTL, 10) || 3600,
  },

  // Microservices URLs
  services: {
    transaction: {
      url: process.env.TRANSACTION_SERVICE_URL || 'http://localhost:3001',
      timeout: parseInt(process.env.TRANSACTION_SERVICE_TIMEOUT, 10) || 30000,
      retries: parseInt(process.env.TRANSACTION_SERVICE_RETRIES, 10) || 3,
    },
    card: {
      url: process.env.CARD_SERVICE_URL || 'http://localhost:3002',
      timeout: parseInt(process.env.CARD_SERVICE_TIMEOUT, 10) || 30000,
      retries: parseInt(process.env.CARD_SERVICE_RETRIES, 10) || 3,
    },
    organization: {
      url: process.env.ORGANIZATION_SERVICE_URL || 'http://localhost:3003',
      timeout: parseInt(process.env.ORGANIZATION_SERVICE_TIMEOUT, 10) || 30000,
      retries: parseInt(process.env.ORGANIZATION_SERVICE_RETRIES, 10) || 3,
    },
  },

  // Security
  security: {
    apiKeyHeader: process.env.API_KEY_HEADER || 'x-api-key',
    internalApiKey: process.env.INTERNAL_API_KEY || 'your-internal-api-key',
    enableApiKeyAuth: process.env.ENABLE_API_KEY_AUTH === 'true',
    allowedHosts: process.env.ALLOWED_HOSTS?.split(',') || ['localhost', '127.0.0.1'],
  },

  // Request/Response Configuration
  request: {
    maxSize: process.env.MAX_REQUEST_SIZE || '10mb',
    timeout: parseInt(process.env.REQUEST_TIMEOUT, 10) || 30000,
    enableCompression: process.env.ENABLE_COMPRESSION !== 'false',
  },

  // Circuit Breaker Configuration
  circuitBreaker: {
    timeout: parseInt(process.env.CIRCUIT_BREAKER_TIMEOUT, 10) || 30000,
    errorThresholdPercentage: parseInt(process.env.CIRCUIT_BREAKER_ERROR_THRESHOLD_PERCENTAGE, 10) || 50,
    resetTimeout: parseInt(process.env.CIRCUIT_BREAKER_RESET_TIMEOUT, 10) || 30000,
    rollingCountTimeout: parseInt(process.env.CIRCUIT_BREAKER_ROLLING_COUNT_TIMEOUT, 10) || 10000,
    rollingCountBuckets: parseInt(process.env.CIRCUIT_BREAKER_ROLLING_COUNT_BUCKETS, 10) || 10,
    capacity: parseInt(process.env.CIRCUIT_BREAKER_CAPACITY, 10) || 10,
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    filePath: process.env.LOG_FILE_PATH || './logs/api-gateway.log',
    enableRequestLogging: process.env.ENABLE_REQUEST_LOGGING !== 'false',
    enableErrorTracking: process.env.ENABLE_ERROR_TRACKING !== 'false',
  },

  // Health Check Configuration
  health: {
    timeout: parseInt(process.env.HEALTH_CHECK_TIMEOUT, 10) || 5000,
    interval: parseInt(process.env.HEALTH_CHECK_INTERVAL, 10) || 30000,
  },

  // Swagger Configuration
  swagger: {
    enabled: process.env.SWAGGER_ENABLED !== 'false',
    path: process.env.SWAGGER_PATH || 'api/docs',
    title: process.env.SWAGGER_TITLE || 'TUG MyFuel API Gateway',
    description: process.env.SWAGGER_DESCRIPTION || 'Centralized API Gateway for TUG MyFuel System',
    version: '1.0.0',
  },

  // Monitoring Configuration
  monitoring: {
    enableMetrics: process.env.ENABLE_METRICS === 'true',
    metricsPath: process.env.METRICS_PATH || '/metrics',
    prometheusPort: parseInt(process.env.PROMETHEUS_PORT, 10) || 9090,
  },

  // File Upload Configuration
  fileUpload: {
    maxSize: process.env.MAX_FILE_SIZE || '5mb',
    allowedTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
    destination: process.env.UPLOAD_DESTINATION || './uploads',
  },

  // WebSocket Configuration
  websocket: {
    enabled: process.env.WEBSOCKET_ENABLED === 'true',
    port: parseInt(process.env.WEBSOCKET_PORT, 10) || 3001,
    corsOrigin: process.env.WEBSOCKET_CORS_ORIGIN || '*',
  },

  // SSL Configuration
  ssl: {
    enabled: process.env.SSL_ENABLED === 'true',
    keyPath: process.env.SSL_KEY_PATH || '',
    certPath: process.env.SSL_CERT_PATH || '',
  },

  // Service Discovery
  serviceDiscovery: {
    enabled: process.env.ENABLE_SERVICE_DISCOVERY === 'true',
    registryUrl: process.env.SERVICE_REGISTRY_URL || 'http://localhost:8500',
  },

  // Admin Panel
  admin: {
    enabled: process.env.ADMIN_PANEL_ENABLED === 'true',
    path: process.env.ADMIN_PANEL_PATH || '/admin',
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  },
}));