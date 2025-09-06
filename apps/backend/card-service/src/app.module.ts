import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { CardsModule } from './cards/cards.module';
import { Card } from './cards/card.entity';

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
        schema: configService.get<string>('DB_SCHEMA', 'card_service'),
        entities: [Card],
        synchronize: configService.get<boolean>('DATABASE_SYNCHRONIZE', false),
        migrations: ['dist/migrations/*.js'],
        migrationsRun: false,
        logging: configService.get<boolean>('DATABASE_LOGGING', false),
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),

    CardsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}