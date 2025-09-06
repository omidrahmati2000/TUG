import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { CircuitBreakerService } from './services/circuit-breaker.service';
import { HttpClientService } from './services/http-client.service';

@Global()
@Module({
  imports: [
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 3,
    }),
    ConfigModule,
  ],
  providers: [
    CircuitBreakerService,
    HttpClientService,
  ],
  exports: [
    CircuitBreakerService,
    HttpClientService,
  ],
})
export class CoreModule {}