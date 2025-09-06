import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Organization, OrganizationStatus } from '../src/entities/organization.entity';
import { BalanceHistory, OperationType } from '../src/entities/balance-history.entity';

const dataSource = new DataSource({
  type: 'sqlite',
  database: process.env.DATABASE_NAME || 'organization-service.db',
  entities: [Organization, BalanceHistory],
  synchronize: true,
  logging: true,
});

async function seedDatabase() {
  console.log('🌱 Starting database seeding for Organization Service...');
  
  try {
    await dataSource.initialize();
    console.log('✅ Database connection established');

    const organizationRepo = dataSource.getRepository(Organization);
    const balanceHistoryRepo = dataSource.getRepository(BalanceHistory);

    // Clear existing data
    await balanceHistoryRepo.query('DELETE FROM balance_history');
    await organizationRepo.query('DELETE FROM organizations');
    console.log('🗑️  Cleared existing data');

    // Create organizations
    const organizations = [
      {
        name: 'TechCorp Fleet Solutions',
        email: 'billing@techcorp.com',
        phone: '+1-555-0123',
        address: '123 Business Ave, Tech City, TC 12345',
        balance: 75000.0,
        reservedBalance: 5000.0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true
      },
      {
        name: 'Global Logistics Inc',
        email: 'finance@globallogistics.com',
        phone: '+1-555-0456',
        address: '456 Logistics Blvd, Port City, PC 67890',
        balance: 45000.0,
        reservedBalance: 0.0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true
      },
      {
        name: 'Metro Transport Co',
        email: 'accounts@metrotransport.com',
        phone: '+1-555-0789',
        address: '789 Transport St, Metro City, MC 13579',
        balance: 30000.0,
        reservedBalance: 2000.0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true
      },
      {
        name: 'Regional Delivery Services',
        email: 'billing@regionaldelivery.com',
        phone: '+1-555-0321',
        address: '321 Delivery Ave, Regional Town, RT 24680',
        balance: 20000.0,
        reservedBalance: 1500.0,
        currency: 'USD',
        status: OrganizationStatus.ACTIVE,
        isActive: true
      },
      {
        name: 'Suspended Fleet Corp',
        email: 'contact@suspendedfleet.com',
        phone: '+1-555-0654',
        address: '654 Inactive Rd, Old City, OC 97531',
        balance: 10000.0,
        reservedBalance: 0.0,
        currency: 'USD',
        status: OrganizationStatus.SUSPENDED,
        isActive: false
      }
    ];

    const savedOrganizations: Organization[] = [];

    for (const orgData of organizations) {
      const organization = organizationRepo.create(orgData);
      const saved = await organizationRepo.save(organization);
      savedOrganizations.push(saved);
      console.log(`✅ Created organization: ${saved.name} (ID: ${saved.id})`);
    }

    // Create balance history for each organization
    for (const org of savedOrganizations) {
      // Initial balance credit
      const initialCredit = balanceHistoryRepo.create(
        BalanceHistory.createCreditEntry(
          org.id,
          org.balance,
          0,
          org.balance,
          'Initial balance setup',
          `initial_${org.id}`
        )
      );
      await balanceHistoryRepo.save(initialCredit);

      // Add some transaction history for active organizations
      if (org.status === OrganizationStatus.ACTIVE) {
        // Some debit transactions
        for (let i = 0; i < 3; i++) {
          const debitAmount = Math.random() * 1000 + 100;
          const previousBalance = org.balance + (i * 500);
          const newBalance = previousBalance - debitAmount;
          
          const debitEntry = balanceHistoryRepo.create(
            BalanceHistory.createDebitEntry(
              org.id,
              debitAmount,
              previousBalance,
              newBalance,
              `Fuel purchase transaction ${i + 1}`,
              `txn_${org.id}_${i}`
            )
          );
          await balanceHistoryRepo.save(debitEntry);
        }

        // Some reservation entries if organization has reserved balance
        if (org.reservedBalance > 0) {
          const reserveEntry = balanceHistoryRepo.create(
            BalanceHistory.createReserveEntry(
              org.id,
              org.reservedBalance,
              org.balance,
              org.balance,
              `pending_${org.id}`,
              'Pending transaction reservation'
            )
          );
          await balanceHistoryRepo.save(reserveEntry);
        }
      }

      console.log(`📈 Created balance history for organization: ${org.name}`);
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Created ${savedOrganizations.length} organizations with balance history`);
    
    // Display summary
    console.log('\n📋 Summary:');
    for (const org of savedOrganizations) {
      console.log(`- ${org.name}: Balance $${org.balance}, Reserved $${org.reservedBalance}, Status: ${org.status}`);
    }

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

// Run the seeder
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding process completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding process failed:', error);
      process.exit(1);
    });
}