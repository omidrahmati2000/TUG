import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  try {
    // Create HTTP-only application
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log'],
    });

    // Enable CORS for API Gateway (internal communication only)
    app.enableCors({
      origin: ['http://myfuel-api-gateway:8080', 'http://localhost:8080'],
      credentials: true,
    });

    // Start HTTP service
    await app.listen(process.env.PORT || 3005, '0.0.0.0');

    const httpPort = process.env.PORT || 3005;
    logger.log(`💸 Transaction Service (HTTP) is running on port ${httpPort}`);
    logger.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);

    // Error handling for uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('❌ Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

    // Graceful shutdown handlers
    process.on('SIGTERM', async () => {
      logger.log('🛑 SIGTERM received, shutting down gracefully...');
      await app.close();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.log('🛑 SIGINT received, shutting down gracefully...');
      await app.close();
      process.exit(0);
    });

  } catch (error) {
    logger.error('❌ Failed to start Transaction Service:', error);
    process.exit(1);
  }
}

// Handle Bootstrap errors
bootstrap().catch((error) => {
  Logger.error('❌ Application failed to start', error);
  process.exit(1);
});