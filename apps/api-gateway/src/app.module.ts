import { Module, MiddlewareConsumer, NestModule, Controller, Get } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { HttpModule } from '@nestjs/axios';
import { ThrottlerModule } from '@nestjs/throttler';
import { GatewayModule } from './modules/gateway/gateway.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { CardsModule } from './modules/cards/cards.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { ProxyModule } from './modules/proxy/proxy.module';
import { AuthModule } from './modules/auth/auth.module';
import { CoreModule } from './core/core.module';
import gatewayConfig from './core/config/gateway.config';
import compression from 'compression';
import helmet from 'helmet';
import { Request, Response, NextFunction } from 'express';

@Controller('health')
export class SimpleHealthController {
  @Get()
  check() {
    return {
      status: 'OK',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [gatewayConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('gateway.jwt.secret'),
        signOptions: {
          expiresIn: configService.get<string>('gateway.jwt.expiresIn'),
        },
      }),
      inject: [ConfigService],
      global: true,
    }),

    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        throttlers: [{
          ttl: configService.get<number>('gateway.rateLimit.ttl', 60000),
          limit: configService.get<number>('gateway.rateLimit.limit', 100),
        }],
        skipIf: (context) => {
          const request = context.switchToHttp().getRequest();
          return request.path.startsWith('/health');
        },
      }),
      inject: [ConfigService],
    }),

    HttpModule.register({
      timeout: 30000,
      maxRedirects: 3,
    }),

    CoreModule,
    AuthModule,
    ProxyModule,
    GatewayModule,
    TransactionsModule,
    CardsModule,
    OrganizationsModule,
  ],
  controllers: [SimpleHealthController],
})
export class AppModule implements NestModule {
  constructor(private configService: ConfigService) {}

  configure(consumer: MiddlewareConsumer) {
    // Security middleware
    consumer
      .apply(helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
          },
        },
        hsts: {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true,
        },
      }))
      .forRoutes('*');

    // Compression middleware
    if (this.configService.get('gateway.request.enableCompression')) {
      consumer
        .apply(compression({
          filter: (req, res) => {
            if (req.headers['x-no-compression']) {
              return false;
            }
            return compression.filter(req, res);
          },
          level: 6,
          threshold: 1024,
        }))
        .forRoutes('*');
    }

    // CORS middleware (custom implementation for more control)
    consumer
      .apply((req: Request, res: Response, next: NextFunction) => {
        const allowedOrigins = this.configService.get('gateway.cors.origin');
        const origin = req.headers.origin;

        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          res.header('Access-Control-Allow-Origin', origin || '*');
        }

        res.header('Access-Control-Allow-Credentials', 'true');
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
        res.header('Access-Control-Allow-Headers', [
          'Origin',
          'X-Requested-With',
          'Content-Type',
          'Accept',
          'Authorization',
          'x-api-key',
          'x-request-id',
          'x-client-version',
        ].join(', '));

        res.header('Access-Control-Expose-Headers', [
          'x-request-id',
          'x-rate-limit-remaining',
          'x-rate-limit-reset',
          'x-routed-to',
        ].join(', '));

        if (req.method === 'OPTIONS') {
          res.sendStatus(200);
          return;
        }

        next();
      })
      .forRoutes('*');

    // Request size limiting middleware
    consumer
      .apply((req: Request, res: Response, next: NextFunction) => {
        const maxSize = this.configService.get('gateway.request.maxSize');
        const contentLength = parseInt(req.headers['content-length'] || '0', 10);
        const maxSizeBytes = this.parseSize(maxSize);

        if (contentLength > maxSizeBytes) {
          return res.status(413).json({
            statusCode: 413,
            error: 'Payload Too Large',
            message: `Request body size exceeds limit of ${maxSize}`,
          });
        }

        next();
      })
      .forRoutes('*');

    // Request timeout middleware
    consumer
      .apply((req: Request, res: Response, next: NextFunction) => {
        const timeout = this.configService.get('gateway.request.timeout');
        
        const timer = setTimeout(() => {
          if (!res.headersSent) {
            res.status(408).json({
              statusCode: 408,
              error: 'Request Timeout',
              message: `Request exceeded timeout of ${timeout}ms`,
            });
          }
        }, timeout);

        res.on('finish', () => clearTimeout(timer));
        res.on('close', () => clearTimeout(timer));

        next();
      })
      .forRoutes('*');
  }

  private parseSize(size: string): number {
    const match = size.match(/^(\d+(?:\.\d+)?)(b|kb|mb|gb)$/i);
    if (!match) {
      return parseInt(size, 10) || 1048576; // Default 1MB
    }

    const value = parseFloat(match[1]);
    const unit = match[2].toLowerCase();

    switch (unit) {
      case 'b': return value;
      case 'kb': return value * 1024;
      case 'mb': return value * 1024 * 1024;
      case 'gb': return value * 1024 * 1024 * 1024;
      default: return value;
    }
  }
}