import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GatewayController } from './controllers/gateway.controller';
import { HealthController } from './controllers/health.controller';

@Module({
  imports: [
    ConfigModule,
  ],
  controllers: [
    GatewayController,
    HealthController,
  ],
  providers: [],
  exports: [],
})
export class GatewayModule {}