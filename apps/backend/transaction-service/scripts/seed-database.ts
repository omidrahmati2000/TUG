import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Transaction } from '../src/modules/transaction/entities/transaction.entity';
import { TransactionStatus } from '../src/modules/transaction/enums/transaction-status.enum';

const dataSource = new DataSource({
  type: 'sqlite',
  database: process.env.DATABASE_NAME || 'transaction-service.db',
  entities: [Transaction],
  synchronize: true,
  logging: true,
});

async function seedDatabase() {
  console.log('🌱 Starting database seeding for Transaction Service...');
  
  try {
    await dataSource.initialize();
    console.log('✅ Database connection established');

    const transactionRepo = dataSource.getRepository(Transaction);

    // Clear existing data
    await transactionRepo.query('DELETE FROM transactions');
    console.log('🗑️  Cleared existing data');

    // Create test transactions
    const transactions = [];
    
    // Sample card and organization IDs (these should match IDs from other services)
    const cardIds = [
      '16052879-6602-4012-b438-df758ec9cbb5', // From card service
      '91c0e3fd-6d6a-432c-9187-57ed5575b759',
      '5f43f688-55dd-4efb-aaa8-c9d34e7ad48a'
    ];
    
    const organizationIds = [
      '16052879-6602-4012-b438-df758ec9cbb5', // From organization service  
      '91c0e3fd-6d6a-432c-9187-57ed5575b759',
      '5f43f688-55dd-4efb-aaa8-c9d34e7ad48a'
    ];
    
    const stationIds = [
      'station-001',
      'station-002', 
      'station-003'
    ];

    // Generate transactions for the last 30 days
    const now = new Date();
    for (let i = 0; i < 50; i++) {
      const daysAgo = Math.floor(Math.random() * 30);
      const transactionDate = new Date(now);
      transactionDate.setDate(now.getDate() - daysAgo);
      transactionDate.setHours(Math.floor(Math.random() * 24));
      transactionDate.setMinutes(Math.floor(Math.random() * 60));

      const amount = Math.round((Math.random() * 200 + 20) * 100) / 100; // $20-$220
      const fuelQuantity = Math.round((amount / (Math.random() * 2 + 3)) * 100) / 100; // Rough fuel quantity
      const fuelUnitPrice = Math.round((amount / fuelQuantity) * 100) / 100;

      const transaction = transactionRepo.create({
        cardId: cardIds[Math.floor(Math.random() * cardIds.length)],
        organizationId: organizationIds[Math.floor(Math.random() * organizationIds.length)],
        stationId: stationIds[Math.floor(Math.random() * stationIds.length)],
        transactionRef: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${i}`,
        idempotencyKey: `idempotency-${i}`,
        amount,
        currency: 'USD',
        fuelType: Math.random() > 0.5 ? 'GASOLINE' : 'DIESEL',
        fuelQuantity,
        fuelUnitPrice,
        status: i % 10 === 0 ? TransactionStatus.REJECTED : 
                i % 20 === 0 ? TransactionStatus.PENDING : TransactionStatus.APPROVED,
        rejectionReason: i % 10 === 0 ? 'Insufficient balance' : null,
        balanceBefore: Math.round((Math.random() * 10000 + 5000) * 100) / 100,
        balanceAfter: 0, // Will be calculated
        transactionDate,
        processedAt: i % 20 === 0 ? null : transactionDate, // Pending transactions not processed yet
        webhookPayloadRaw: JSON.stringify({
          source: 'test-seeder',
          station_name: `Test Station ${Math.floor(Math.random() * 3) + 1}`,
          pump_number: Math.floor(Math.random() * 8) + 1
        })
      });

      // Calculate balance after
      if (transaction.status === TransactionStatus.APPROVED) {
        transaction.balanceAfter = transaction.balanceBefore - transaction.amount;
      } else {
        transaction.balanceAfter = transaction.balanceBefore;
      }

      transactions.push(transaction);
    }

    // Save all transactions
    const savedTransactions = await transactionRepo.save(transactions);
    console.log(`✅ Created ${savedTransactions.length} test transactions`);

    // Display summary by status
    const statusCounts = savedTransactions.reduce((acc, txn) => {
      acc[txn.status] = (acc[txn.status] || 0) + 1;
      return acc;
    }, {});

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Transaction Summary:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`- ${status}: ${count} transactions`);
    });

    const totalAmount = savedTransactions
      .filter(txn => txn.status === TransactionStatus.APPROVED)
      .reduce((sum, txn) => sum + txn.amount, 0);
    console.log(`💰 Total approved transaction amount: $${totalAmount.toFixed(2)}`);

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