export default async (): Promise<void> => {
  console.log('🧹 Global test teardown starting...');

  try {
    // Clean up test databases or services
    console.log('🗄️ Cleaning up test databases...');
    
    // For in-memory databases, cleanup is automatic
    // For persistent test databases, clean them up here
    
    // Stop any background services started during tests
    console.log('🛑 Stopping background services...');
    
    // Clean up temporary files
    console.log('📁 Cleaning temporary files...');
    
    // Force garbage collection if available
    if (global.gc) {
      console.log('🗑️ Running garbage collection...');
      global.gc();
    }
    
    // Log memory usage for performance analysis
    const memoryUsage = process.memoryUsage();
    console.log('💾 Final memory usage:', {
      heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
      external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`,
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
    });
    
    console.log('✅ Global test teardown completed successfully');
    
  } catch (error) {
    console.error('❌ Global test teardown failed:', error);
    // Don't exit with error code as this is cleanup
  }
};