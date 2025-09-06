import 'reflect-metadata';

// Jest setup for all tests
global.beforeAll = global.beforeAll || (() => {});
global.afterAll = global.afterAll || (() => {});
global.beforeEach = global.beforeEach || (() => {});
global.afterEach = global.afterEach || (() => {});

// Increase timeout for all tests
jest.setTimeout(30000);

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;
const originalConsoleLog = console.log;

beforeEach(() => {
  // Restore original console methods before each test
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
  console.log = originalConsoleLog;
});

// Mock timers setup
global.mockTimers = () => {
  jest.useFakeTimers();
};

global.restoreTimers = () => {
  jest.useRealTimers();
};

// Database connection setup for tests
global.setupTestDatabase = async () => {
  // This would set up test database connections
  // Implementation depends on your database setup
};

global.teardownTestDatabase = async () => {
  // This would clean up test database connections
  // Implementation depends on your database setup
};

// Utility functions for tests
global.waitFor = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

global.createMockFunction = <T extends (...args: any[]) => any>(
  implementation?: T
): jest.MockedFunction<T> => {
  return jest.fn(implementation) as jest.MockedFunction<T>;
};

// Error handling for async tests
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Memory leak detection
const originalSetTimeout = global.setTimeout;
const originalSetInterval = global.setInterval;
const originalSetImmediate = global.setImmediate;

let activeTimeouts = new Set();
let activeIntervals = new Set();
let activeImmediates = new Set();

global.setTimeout = (callback: any, ms?: number, ...args: any[]) => {
  const timeoutId = originalSetTimeout(callback, ms, ...args);
  activeTimeouts.add(timeoutId);
  return timeoutId;
};

global.setInterval = (callback: any, ms?: number, ...args: any[]) => {
  const intervalId = originalSetInterval(callback, ms, ...args);
  activeIntervals.add(intervalId);
  return intervalId;
};

global.setImmediate = (callback: any, ...args: any[]) => {
  const immediateId = originalSetImmediate(callback, ...args);
  activeImmediates.add(immediateId);
  return immediateId;
};

// Clean up after each test
afterEach(() => {
  // Clear all active timers
  activeTimeouts.forEach(clearTimeout);
  activeIntervals.forEach(clearInterval);
  activeImmediates.forEach(clearImmediate);
  
  activeTimeouts.clear();
  activeIntervals.clear();
  activeImmediates.clear();
  
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
});

// Performance monitoring
global.measurePerformance = async <T>(
  name: string,
  fn: () => Promise<T>
): Promise<T & { executionTime: number }> => {
  const startTime = Date.now();
  const result = await fn();
  const endTime = Date.now();
  const executionTime = endTime - startTime;
  
  console.log(`Performance: ${name} took ${executionTime}ms`);
  
  return { ...result, executionTime } as T & { executionTime: number };
};

export {};