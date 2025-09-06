import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { SeederModule } from './seeder.module';
import { PermissionSeeder } from './permission.seeder';
import { RoleSeeder } from './role.seeder';
import { UserSeeder } from './user.seeder';
import { PetrolStationSeeder } from './petrol-station.seeder';
import { SuperAdminSeeder } from './super-admin.seeder';
import { DatabaseModule } from '../database/database.module';

async function runSeeders() {
  const logger = new Logger('DatabaseSeeder');
  
  try {
    logger.log('Starting database seeding process...');

    const app = await NestFactory.create({
      module: class AppModule {},
      imports: [DatabaseModule, SeederModule],
    });

    // Get seeder services
    const permissionSeeder = app.get(PermissionSeeder);
    const roleSeeder = app.get(RoleSeeder);
    const userSeeder = app.get(UserSeeder);
    const petrolStationSeeder = app.get(PetrolStationSeeder);
    const superAdminSeeder = app.get(SuperAdminSeeder);

    // Run seeders in correct order 
    // 1. First seed super admin (includes permissions and roles)
    await superAdminSeeder.seedSuperAdmin();
    
    // 2. Then seed regular data
    await permissionSeeder.seed();
    await roleSeeder.seed();
    await Promise.all([
      userSeeder.seed(),
      petrolStationSeeder.seed(),
    ]);

    logger.log('Database seeding completed successfully!');
    
    logger.log('\n🔑 Sample Credentials:');
    logger.log('   👑 SUPER ADMIN: superadmin@tug-fuel.com / SuperAdmin@TUG2024!');
    logger.log('   System Admin: admin@tug-fuel.com / Admin@123');
    logger.log('   Org Admin: admin@parslogistics.ir / Pars@2024');
    logger.log('   Station Op: station001@fuel.com / Station@123');
    logger.log('\n🔐 API Keys:');
    logger.log('   Station 1: api_key_station_001_dev');
    logger.log('   Station 2: api_key_station_002_dev');
    logger.log('   Station 3: api_key_station_003_dev');
    logger.log('\n⚠️  SECURITY WARNING: Change Super Admin password after first login!');

    await app.close();
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  runSeeders();
}