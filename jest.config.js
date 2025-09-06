const { pathsToModuleNameMapper } = require('ts-jest');

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  
  // Roots for tests
  roots: [
    '<rootDir>/apps',
    '<rootDir>/test',
  ],

  // Test file patterns
  testMatch: [
    '**/__tests__/**/*.+(ts|tsx|js)',
    '**/*.(test|spec).+(ts|tsx|js)',
  ],

  // Transform configuration
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },

  // Module file extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],

  // Module name mapping for absolute imports
  moduleNameMapper: {
    '^@app/(.*)$': '<rootDir>/apps/$1',
    '^@test/(.*)$': '<rootDir>/test/$1',
  },

  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/test/setup.ts',
  ],

  // Coverage configuration
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov',
    'clover',
  ],

  // Coverage collection patterns
  collectCoverageFrom: [
    'apps/**/*.{ts,js}',
    '!apps/**/*.d.ts',
    '!apps/**/node_modules/**',
    '!apps/**/dist/**',
    '!apps/**/*.spec.ts',
    '!apps/**/*.test.ts',
    '!apps/**/main.ts',
    '!apps/**/proto/**',
  ],

  // Coverage thresholds for 100% coverage requirement
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    // Service-specific thresholds
    'apps/backend/card-service/src/cards/': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    'apps/backend/organization-service/src/organizations/': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    'apps/backend/transaction-service/src/transactions/': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    'apps/backend/transaction-service/src/modules/saga/': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    'apps/api-gateway/src/modules/transactions/controllers/': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },

  // Test timeout
  testTimeout: 30000,

  // Projects configuration for multi-service testing
  projects: [
    {
      displayName: 'Unit Tests',
      testMatch: [
        '<rootDir>/apps/**/*.spec.ts',
        '<rootDir>/apps/**/*.test.ts',
      ],
      testPathIgnorePatterns: [
        '/node_modules/',
        '/dist/',
        '.integration.spec.ts',
        '.e2e.spec.ts',
        '.perf.spec.ts',
      ],
    },
    {
      displayName: 'Integration Tests',
      testMatch: [
        '<rootDir>/test/integration/**/*.spec.ts',
      ],
      testTimeout: 60000,
    },
    {
      displayName: 'E2E Tests',
      testMatch: [
        '<rootDir>/test/e2e/**/*.spec.ts',
      ],
      testTimeout: 120000,
    },
    {
      displayName: 'Performance Tests',
      testMatch: [
        '<rootDir>/test/performance/**/*.spec.ts',
      ],
      testTimeout: 300000, // 5 minutes for performance tests
      // Disable coverage for performance tests
      collectCoverage: false,
    },
  ],

  // Global test setup
  globalSetup: '<rootDir>/test/global-setup.ts',
  globalTeardown: '<rootDir>/test/global-teardown.ts',

  // Memory management for large test suites
  maxWorkers: '50%',
  
  // Error reporting
  bail: false,
  verbose: true,
  
  // Mock configuration
  clearMocks: true,
  restoreMocks: true,
  
  // Watch mode configuration
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/',
  ],
};