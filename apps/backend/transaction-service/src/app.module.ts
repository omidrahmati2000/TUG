import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { TransactionGrpcService } from './grpc/transaction-grpc-simple.service';
import { TransactionsModule } from './transactions/transactions.module';
import { Transaction } from './modules/transaction/entities/transaction.entity';
import { TransactionSeeder } from './seeders/transaction.seeder';
import { MainSeeder } from './seeders/main.seeder';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN', '24h'),
        },
      }),
      inject: [ConfigService],
      global: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'myfuel_user'),
        password: configService.get<string>('DB_PASSWORD', 'myfuel_password123'),
        database: configService.get<string>('DB_DATABASE', 'myfuel_db'),
        schema: configService.get<string>('DB_SCHEMA', 'transaction_service'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: configService.get<boolean>('DATABASE_SYNCHRONIZE', false),
        migrations: ['dist/migrations/*.js'],
        migrationsRun: false,
        logging: configService.get<boolean>('DATABASE_LOGGING', true),
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),

    TransactionsModule,
  ],
  controllers: [],
  providers: [
    TransactionGrpcService,
    TransactionSeeder,
    MainSeeder,
  ],
})
export class AppModule {}