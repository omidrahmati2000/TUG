import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PetrolStation, PetrolStationStatus } from '../entities/petrol-station.entity';

@Injectable()
export class PetrolStationSeeder {
  private readonly logger = new Logger(PetrolStationSeeder.name);

  constructor(
    @InjectRepository(PetrolStation)
    private readonly petrolStationRepository: Repository<PetrolStation>,
  ) {}

  async seed() {
    this.logger.log('Starting petrol station seeding...');

    const stationsData = [
      {
        station_code: 'STATION_001',
        name: 'TUG Fuel Station Tehran Central',
        address: 'Tehran, Valiasr Ave, No. 123',
        latitude: 35.6892,
        longitude: 51.3890,
        phone: '+98-21-12345678',
        email: 'station001@tug-fuel.com',
        webhook_url: 'https://api.station001.fuel.com/webhook/transactions',
        manager_name: 'Ahmad Rezaei',
        api_key_plain: 'api_key_station_001_dev',
        metadata: {
          fuel_types: ['gasoline', 'diesel', 'lpg'],
          operating_hours: '24/7',
          capacity: 'high',
        },
        status: PetrolStationStatus.ACTIVE,
      },
      {
        station_code: 'STATION_002',
        name: 'TUG Fuel Station Tehran North',
        address: 'Tehran, Jordan Ave, No. 456',
        latitude: 35.7219,
        longitude: 51.4056,
        phone: '+98-21-12345679',
        email: 'station002@tug-fuel.com',
        webhook_url: 'https://api.station002.fuel.com/webhook/transactions',
        manager_name: 'Sara Mohammadi',
        api_key_plain: 'api_key_station_002_dev',
        metadata: {
          fuel_types: ['gasoline', 'diesel'],
          operating_hours: '06:00-24:00',
          capacity: 'medium',
        },
        status: PetrolStationStatus.ACTIVE,
      },
      {
        station_code: 'STATION_003',
        name: 'TUG Fuel Station Isfahan',
        address: 'Isfahan, Chahar Bagh Ave, No. 789',
        latitude: 32.6546,
        longitude: 51.6680,
        phone: '+98-31-12345678',
        email: 'station003@tug-fuel.com',
        webhook_url: 'https://api.station003.fuel.com/webhook/transactions',
        manager_name: 'Hassan Karimi',
        api_key_plain: 'api_key_station_003_dev',
        metadata: {
          fuel_types: ['gasoline', 'diesel', 'lpg', 'cng'],
          operating_hours: '24/7',
          capacity: 'high',
        },
        status: PetrolStationStatus.ACTIVE,
      },
    ];

    for (const stationData of stationsData) {
      const existingStation = await this.petrolStationRepository.findOne({
        where: { station_code: stationData.station_code }
      });

      if (existingStation) {
        this.logger.log(`Station ${stationData.station_code} already exists, skipping...`);
        continue;
      }

      const station = PetrolStation.create({
        station_code: stationData.station_code,
        name: stationData.name,
        address: stationData.address,
        latitude: stationData.latitude,
        longitude: stationData.longitude,
        webhook_url: stationData.webhook_url,
        phone: stationData.phone,
        email: stationData.email,
        manager_name: stationData.manager_name,
        metadata: stationData.metadata,
      });

      await station.setApiKey(stationData.api_key_plain);
      station.status = stationData.status;

      await this.petrolStationRepository.save(station);
      this.logger.log(`Created petrol station: ${stationData.station_code} - ${stationData.name}`);
    }

    // TODO: This petrol station entity should be separated to a dedicated microservice
    // When implementing this separation:
    // 1. Move PetrolStation entity to a new petrol-station-service
    // 2. Expose petrol station management via REST API
    // 3. Update auth-service to validate API keys via HTTP calls
    // 4. Consider caching station data for better performance
    this.logger.log('Petrol station seeding completed');
  }
}