import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
// import { ProxyService } from './core/proxy/proxy.service';
import * as fs from 'fs';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  try {
    // Create HTTPS server if SSL is enabled
    const configService = new ConfigService();
    const sslConfig = configService.get('gateway.ssl');
    
    let httpsOptions = undefined;
    if (sslConfig?.enabled && sslConfig.keyPath && sslConfig.certPath) {
      httpsOptions = {
        key: fs.readFileSync(sslConfig.keyPath),
        cert: fs.readFileSync(sslConfig.certPath),
      };
      logger.log('🔒 SSL/HTTPS enabled');
    }

    const app = await NestFactory.create(AppModule, {
      httpsOptions,
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });

    const config = app.get(ConfigService);
    const port = config.get<number>('gateway.port');
    const nodeEnv = config.get<string>('gateway.nodeEnv');
    const serviceName = config.get<string>('gateway.serviceName');

    // Global prefix for all routes
    app.setGlobalPrefix('api', {
      exclude: ['health', 'health/simple', 'health/detailed'],
    });

    // API versioning
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
        validateCustomDecorators: true,
        errorHttpStatusCode: 422,
      }),
    );

    // CORS is handled in AppModule middleware
    app.enableCors(config.get('gateway.cors'));

    // Swagger documentation (only in non-production environments)
    const swaggerConfig = config.get('gateway.swagger');
    if (swaggerConfig.enabled) {
      const documentConfig = new DocumentBuilder()
        .setTitle(swaggerConfig.title)
        .setDescription(swaggerConfig.description)
        .setVersion(swaggerConfig.version)
        .addBearerAuth(
          {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            name: 'Authorization',
            description: 'Enter JWT token',
            in: 'header',
          },
          'access-token',
        )
        .addApiKey(
          {
            type: 'apiKey',
            name: config.get('gateway.security.apiKeyHeader'),
            in: 'header',
            description: 'API Key for service-to-service communication',
          },
          'api-key',
        )
        .addTag('Gateway', 'API Gateway information and metadata endpoints')
        .addTag('Health', 'Health check and system status endpoints')
        .addTag('Transactions', 'Transaction validation, processing, and history management')
        .addTag('Cards', 'Fuel card information, usage statistics, and validation')
        .addTag('Organizations', 'Organization balance management and validation')
        .addTag('Webhooks', 'External webhook endpoints for fuel station integration')
        .addServer(`http://localhost:${port}`, 'Local Development Server')
        .addServer(
          config.get<string>('EXTERNAL_URL', `http://localhost:${port}`),
          'External Server',
        )
        .build();

      const document = SwaggerModule.createDocument(app, documentConfig);
      SwaggerModule.setup(swaggerConfig.path, app, document, {
        swaggerOptions: {
          persistAuthorization: true,
          tagsSorter: 'alpha',
          operationsSorter: 'alpha',
          docExpansion: 'none',
          filter: true,
          showRequestDuration: true,
        },
        customSiteTitle: 'TUG MyFuel API Gateway - Documentation',
        customCss: `
          .swagger-ui .topbar { display: none; }
          .swagger-ui .info { margin: 20px 0; }
          .swagger-ui .info .title { color: #2c3e50; }
        `,
        customJs: '/swagger-custom.js',
      });

      logger.log(`📖 Swagger documentation available at: http://localhost:${port}/${swaggerConfig.path}`);
    }

    // Graceful shutdown
    app.enableShutdownHooks();

    await app.listen(port, '0.0.0.0');

    logger.log(`🚀 ${serviceName} is running on: ${httpsOptions ? 'https' : 'http'}://localhost:${port}`);
    logger.log(`🌍 Environment: ${nodeEnv}`);
    logger.log(`🏥 Health check available at: http://localhost:${port}/health`);
    
    // HTTP-only microservices configuration
    logger.log('✅ HTTP services configured for internal communication');

    // Log service configuration
    logger.log('🔗 HTTP services:');
    logger.log('   • auth-service: http://myfuel-auth-service:3004');
    logger.log('   • transaction-service: http://myfuel-transaction-service:3005');
    logger.log('   • card-service: http://myfuel-card-service:3006');
    logger.log('   • organization-service: http://myfuel-organization-service:3007');

    if (nodeEnv === 'development') {
      logger.log('🔧 Development mode - Hot reload enabled');
    }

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
    logger.error('❌ Failed to start API Gateway:', error);
    process.exit(1);
  }
}

// Handle Bootstrap errors
bootstrap().catch((error) => {
  Logger.error('❌ Application failed to start', error);
  process.exit(1);
});