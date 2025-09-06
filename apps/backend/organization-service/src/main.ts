import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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

    const config = app.get(ConfigService);
    const port = config.get<number>('PORT', 3007);
    const nodeEnv = config.get<string>('NODE_ENV', 'development');
    const serviceName = config.get<string>('SERVICE_NAME', 'organization-service');

    // Start HTTP server
    await app.listen(port, '0.0.0.0');

    logger.log(`🚀 ${serviceName} HTTP server running on: http://localhost:${port}`);
    logger.log(`🏥 Health check available at: http://localhost:${port}/health`);
    logger.log(`🌍 Environment: ${nodeEnv}`);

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
    logger.error('❌ Failed to start Organization Service:', error);
    process.exit(1);
  }
}

// Handle Bootstrap errors
bootstrap().catch((error) => {
  Logger.error('❌ Application failed to start', error);
  process.exit(1);
});