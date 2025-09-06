import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export default async (): Promise<void> => {
  console.log('🚀 Global test setup starting...');

  try {
    // Start test databases or services if needed
    console.log('📊 Setting up test databases...');
    
    // For SQLite in-memory databases, no setup needed
    // For other databases, you might start containers here
    
    // Set environment variables for testing
    process.env.NODE_ENV = 'test';
    process.env.LOG_LEVEL = 'error'; // Reduce log noise during testing
    process.env.DATABASE_URL = 'sqlite::memory:';
    process.env.REDIS_URL = 'redis://localhost:6379/15'; // Use test database
    
    // Initialize test data generators
    console.log('🔧 Initializing test utilities...');
    
    // Set up performance monitoring
    if (process.env.ENABLE_PERFORMANCE_MONITORING === 'true') {
      console.log('📈 Performance monitoring enabled');
    }
    
    console.log('✅ Global test setup completed successfully');
    
  } catch (error) {
    console.error('❌ Global test setup failed:', error);
    process.exit(1);
  }
};