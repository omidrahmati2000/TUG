import { NestFactory } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';

async function bootstrap() {
  // Create HTTP-only application
  const app = await NestFactory.create(AuthModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  // Enable CORS for API Gateway (internal communication only)
  app.enableCors({
    origin: ['http://myfuel-api-gateway:8080', 'http://localhost:8080'],
    credentials: true,
  });

  // Start HTTP service
  await app.listen(process.env.PORT || 3004, '0.0.0.0');

  console.log(`🔐 Auth Service (HTTP) is running on port ${process.env.PORT || 3004}`);
  console.log(`\n🔑 Sample Credentials:`);
  console.log(`   System Admin: admin@tug-fuel.com / Admin@123`);
  console.log(`   Org Admin: admin@parslogistics.ir / Pars@2024`);
  console.log(`   Station Op: station001@fuel.com / Station@123`);
  console.log(`\n🔐 API Keys:`);
  console.log(`   Station 1: api_key_station_001`);
  console.log(`   Station 2: api_key_station_002`);
  console.log(`   Station 3: api_key_station_003`);
}

bootstrap();