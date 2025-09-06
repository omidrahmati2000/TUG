import { Module } from '@nestjs/common';
import { CardsController } from './controllers/cards.controller';
import { CardService } from './services/card.service';
import { CoreModule } from '../../core/core.module';

@Module({
  imports: [CoreModule],
  controllers: [CardsController],
  providers: [CardService],
  exports: [CardService],
})
export class CardsModule {}