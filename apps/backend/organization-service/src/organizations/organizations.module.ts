import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationsController } from './organizations.controller';
import { OrganizationsService } from './organizations.service';
import { OrganizationsRepository } from './organizations.repository';
import { Organization } from '../entities/organization.entity';
import { BalanceHistory } from '../entities/balance-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Organization, BalanceHistory]),
  ],
  controllers: [OrganizationsController],
  providers: [
    OrganizationsService,
    OrganizationsRepository,
  ],
  exports: [
    OrganizationsService,
    OrganizationsRepository,
  ],
})
export class OrganizationsModule {}