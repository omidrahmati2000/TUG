export const appConfig = {
  name: "TUG MyFuel Admin Portal",
  shortName: "TUG Admin",
  description: "Administration portal for TUG MyFuel system",
  version: "1.0.0",

  api: {
    baseUrl:
      import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1",
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || "30000"),
    retryAttempts: parseInt(import.meta.env.VITE_API_RETRY_ATTEMPTS || "3"),
    retryDelay: parseInt(import.meta.env.VITE_API_RETRY_DELAY || "1000"),
  },

  auth: {
    tokenKey: "tug_auth_token",
    refreshTokenKey: "tug_refresh_token",
    userKey: "tug_user",
    sessionTimeout: parseInt(
      import.meta.env.VITE_SESSION_TIMEOUT || "86400000",
    ), // 24 hours
    rememberMeTimeout: parseInt(
      import.meta.env.VITE_REMEMBER_ME_TIMEOUT || "604800000",
    ), // 7 days
  },

  features: {
    // Feature flags for different functionalities
    multiTenancy: import.meta.env.VITE_FEATURE_MULTI_TENANCY === "true",
    realTimeUpdates: import.meta.env.VITE_FEATURE_REAL_TIME_UPDATES !== "false",
    advancedReports: import.meta.env.VITE_FEATURE_ADVANCED_REPORTS === "true",
    auditLogs: import.meta.env.VITE_FEATURE_AUDIT_LOGS !== "false",
    bulkOperations: import.meta.env.VITE_FEATURE_BULK_OPERATIONS !== "false",
    dataExport: import.meta.env.VITE_FEATURE_DATA_EXPORT !== "false",
    notifications: import.meta.env.VITE_FEATURE_NOTIFICATIONS !== "false",
    darkMode: import.meta.env.VITE_FEATURE_DARK_MODE !== "false",
  },

  ui: {
    theme: {
      defaultMode: (import.meta.env.VITE_DEFAULT_THEME || "light") as
        | "light"
        | "dark"
        | "system",
      primaryColor: import.meta.env.VITE_PRIMARY_COLOR || "#3b82f6",
      borderRadius: parseFloat(import.meta.env.VITE_BORDER_RADIUS || "0.5"),
    },

    pagination: {
      defaultPageSize: parseInt(import.meta.env.VITE_DEFAULT_PAGE_SIZE || "10"),
      pageSizeOptions: [5, 10, 20, 50, 100],
      maxPages: parseInt(import.meta.env.VITE_MAX_PAGES || "1000"),
    },

    notifications: {
      position: (import.meta.env.VITE_NOTIFICATION_POSITION || "top-right") as
        | "top-left"
        | "top-center"
        | "top-right"
        | "bottom-left"
        | "bottom-center"
        | "bottom-right",
      duration: parseInt(import.meta.env.VITE_NOTIFICATION_DURATION || "5000"),
      maxNotifications: parseInt(import.meta.env.VITE_MAX_NOTIFICATIONS || "5"),
    },

    charts: {
      defaultColors: [
        "#3b82f6", // blue
        "#10b981", // emerald
        "#f59e0b", // amber
        "#ef4444", // red
        "#8b5cf6", // violet
        "#06b6d4", // cyan
        "#84cc16", // lime
        "#f97316", // orange
      ],
      animationDuration: parseInt(
        import.meta.env.VITE_CHART_ANIMATION_DURATION || "750",
      ),
    },
  },

  data: {
    refreshIntervals: {
      dashboard: parseInt(
        import.meta.env.VITE_DASHBOARD_REFRESH_INTERVAL || "30000",
      ), // 30 seconds
      transactions: parseInt(
        import.meta.env.VITE_TRANSACTIONS_REFRESH_INTERVAL || "10000",
      ), // 10 seconds
      cards: parseInt(import.meta.env.VITE_CARDS_REFRESH_INTERVAL || "60000"), // 1 minute
      organizations: parseInt(
        import.meta.env.VITE_ORGANIZATIONS_REFRESH_INTERVAL || "300000",
      ), // 5 minutes
    },

    cache: {
      defaultTtl: parseInt(import.meta.env.VITE_CACHE_DEFAULT_TTL || "300000"), // 5 minutes
      maxSize: parseInt(import.meta.env.VITE_CACHE_MAX_SIZE || "100"),
    },

    validation: {
      minPasswordLength: parseInt(
        import.meta.env.VITE_MIN_PASSWORD_LENGTH || "8",
      ),
      maxFileSize: parseInt(import.meta.env.VITE_MAX_FILE_SIZE || "10485760"), // 10MB
      allowedFileTypes: (
        import.meta.env.VITE_ALLOWED_FILE_TYPES ||
        "jpg,jpeg,png,pdf,doc,docx,xls,xlsx,csv"
      ).split(","),
    },
  },

  logging: {
    level: (import.meta.env.VITE_LOG_LEVEL || "info") as
      | "debug"
      | "info"
      | "warn"
      | "error",
    enableConsole: import.meta.env.VITE_ENABLE_CONSOLE_LOGGING !== "false",
    enableRemote: import.meta.env.VITE_ENABLE_REMOTE_LOGGING === "true",
    remoteEndpoint: import.meta.env.VITE_REMOTE_LOGGING_ENDPOINT || "",
  },

  external: {
    // External service configurations
    maps: {
      provider: (import.meta.env.VITE_MAPS_PROVIDER || "google") as
        | "google"
        | "mapbox"
        | "openstreet",
      apiKey: import.meta.env.VITE_MAPS_API_KEY || "",
    },

    analytics: {
      enabled: import.meta.env.VITE_ANALYTICS_ENABLED === "true",
      trackingId: import.meta.env.VITE_ANALYTICS_TRACKING_ID || "",
    },

    sentry: {
      enabled: import.meta.env.VITE_SENTRY_ENABLED === "true",
      dsn: import.meta.env.VITE_SENTRY_DSN || "",
      environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || "development",
    },
  },

  development: {
    mockApi: import.meta.env.VITE_MOCK_API === "true",
    debugMode: import.meta.env.VITE_DEBUG_MODE === "true",
    showDevTools: import.meta.env.VITE_SHOW_DEV_TOOLS === "true",
  },
};

export type AppConfig = typeof appConfig;

// Environment-specific overrides
if (import.meta.env.PROD) {
  // Production overrides
  appConfig.logging.level = "warn";
  appConfig.logging.enableConsole = false;
  appConfig.development.mockApi = false;
  appConfig.development.debugMode = false;
  appConfig.development.showDevTools = false;
}

export default appConfig;
