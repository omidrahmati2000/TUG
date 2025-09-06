import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardsController } from './cards.controller';
import { CardsHttpController } from './cards-http.controller';
import { CardsService } from './cards.service';
import { CardsRepository } from './cards.repository';
import { Card } from './card.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Card]),
  ],
  controllers: [CardsController, CardsHttpController],
  providers: [
    CardsService,
    CardsRepository,
  ],
  exports: [
    CardsService,
    CardsRepository,
  ],
})
export class CardsModule {}