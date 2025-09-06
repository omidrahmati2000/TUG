import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Card } from '../cards/card.entity';
import { CardSeeder } from './card.seeder';

async function runSeeders() {
  const logger = new Logger('DatabaseSeeder');
  
  try {
    logger.log('Starting database seeding process...');

    const app = await NestFactory.create({
      module: class AppModule {},
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ['.env.local', '.env'],
        }),
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => ({
            type: 'sqlite',
            database: configService.get<string>('DATABASE_NAME', 'card-service.db'),
            entities: [Card],
            synchronize: configService.get<boolean>('DATABASE_SYNCHRONIZE', true),
            logging: configService.get<boolean>('DATABASE_LOGGING', false),
            autoLoadEntities: true,
          }),
          inject: [ConfigService],
        }),
        TypeOrmModule.forFeature([Card]),
      ],
      providers: [CardSeeder],
    });

    // Get seeder service
    const cardSeeder = app.get(CardSeeder);

    // Run seeder
    await cardSeeder.seed();

    logger.log('Database seeding completed successfully!');
    
    logger.log('\n💳 Sample Cards Created:');
    logger.log('   Card 1: 4532123456780001 - Ahmad Rezaei (ACTIVE)');
    logger.log('   Card 2: 4532123456780002 - Maryam Hosseini (ACTIVE)');
    logger.log('   Card 3: 4532123456780003 - Ali Mohammadi (INACTIVE)');
    logger.log('   Card 4: 4532123456780004 - Sara Karimi (ACTIVE)');

    await app.close();
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  runSeeders();
}