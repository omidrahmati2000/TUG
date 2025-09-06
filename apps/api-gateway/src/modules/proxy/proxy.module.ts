import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

import { CoreModule } from '../../core/core.module';
import { AuthModule } from '../auth/auth.module';
import { ProxyService } from './proxy.service';
import { AuthService } from './services/auth.service';
import { AuthGuard } from './guards/auth.guard';
import { ProxyController } from './controllers/proxy.controller';
import { AuthController } from './controllers/auth.controller';

@Global() // Make this module global so it's available everywhere
@Module({
  imports: [
    ConfigModule,
    CoreModule,
    AuthModule,
  ],
  providers: [
    ProxyService,
    AuthService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
  controllers: [
    ProxyController,
    AuthController,
  ],
  exports: [
    ProxyService,
    AuthService,
  ],
})
export class ProxyModule {}