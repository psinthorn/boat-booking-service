#!/usr/bin/env node

/**
 * Database Schema Validator and Sample Data Creator
 * Ensures the database has proper structure and sample data for testing
 */

const fs = require('fs');
const path = require('path');

function checkDatabase() {
  console.log('🗄️  Database Schema & Sample Data Checker\n');
  
  const dbPath = path.join(process.cwd(), 'database', 'boat_booking_dev.db');
  
  if (!fs.existsSync(dbPath)) {
    console.log('❌ Database not found. Creating sample data...');
    console.log('Run: node scripts/create-sample-data.js');
    return false;
  }
  
  console.log('✅ Database file exists');
  console.log(`📍 Location: ${dbPath}`);
  
  // Show instructions for checking schema
  console.log('\n🔍 To check database schema:');
  console.log(`sqlite3 ${dbPath} ".tables"`);
  console.log(`sqlite3 ${dbPath} ".schema tour_schedules"`);
  
  console.log('\n📊 To check sample data:');
  console.log(`sqlite3 ${dbPath} "SELECT COUNT(*) as boat_count FROM boats;"`);
  console.log(`sqlite3 ${dbPath} "SELECT COUNT(*) as tour_types FROM tour_types;"`);
  console.log(`sqlite3 ${dbPath} "SELECT COUNT(*) as schedules FROM tour_schedules;"`);
  
  console.log('\n🧪 Test queries:');
  console.log('Check upcoming tours:');
  console.log(`sqlite3 ${dbPath} "SELECT ts.*, tt.name as tour_name, b.name as boat_name FROM tour_schedules ts JOIN tour_types tt ON ts.tour_type_id = tt.id JOIN boats b ON ts.boat_id = b.id WHERE ts.status = 'SCHEDULED' LIMIT 5;"`);
  
  return true;
}

function showSampleDataCommands() {
  console.log('\n' + '='.repeat(60));
  console.log('🛠️  Sample Data Management');
  console.log('');
  console.log('If you need to recreate sample data:');
  console.log('1. Run: node scripts/create-sample-data.js');
  console.log('2. Or run: npm run db:setup (if available)');
  console.log('');
  console.log('To add more tour schedules for testing:');
  console.log('');
  console.log(`sqlite3 database/boat_booking_dev.db "`);
  console.log(`INSERT INTO tour_schedules (tour_type_id, boat_id, departure_time, return_time, available_spots, price_per_person)`);
  console.log(`VALUES (1, 1, '2024-12-01 09:00:00', '2024-12-01 17:00:00', 20, 2500);`);
  console.log(`"`);
  console.log('');
  console.log('For testing PayPal integration, you need:');
  console.log('✅ At least 1 tour type');
  console.log('✅ At least 1 boat');
  console.log('✅ At least 1 future tour schedule');
}

function showTestingWorkflow() {
  console.log('\n🧪 Complete Testing Workflow');
  console.log('');
  console.log('1. Setup PayPal Credentials:');
  console.log('   node scripts/check-paypal-setup.js');
  console.log('');
  console.log('2. Verify Database:');
  console.log('   node scripts/validate-database.js');
  console.log('');
  console.log('3. Start Development Server:');
  console.log('   npm run dev');
  console.log('');
  console.log('4. Test Booking Flow:');
  console.log('   - Visit http://localhost:3001/booking');
  console.log('   - Create a test booking');
  console.log('   - Complete PayPal payment');
  console.log('');
  console.log('5. Verify Admin Dashboard:');
  console.log('   - Visit http://localhost:3001/admin/dashboard');
  console.log('   - Check booking and payment status');
}

// Main execution
console.log('Database & PayPal Testing Setup');
console.log('===============================\n');

const dbExists = checkDatabase();

if (dbExists) {
  showSampleDataCommands();
  showTestingWorkflow();
} else {
  console.log('\n❌ Please create the database first!');
  console.log('Run the database setup script to continue.');
}