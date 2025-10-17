// Test database connection
const { query } = require('../lib/db');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test a simple query
    const result = await query('SELECT COUNT(*) as count FROM admin_users');
    console.log('✅ Database connection successful!');
    console.log('Admin users count:', result.rows[0].count);
    
    // Test another query
    const tourTypes = await query('SELECT * FROM tour_types');
    console.log('✅ Tour types loaded:', tourTypes.rows.length, 'records');
    
    console.log('🎉 All database tests passed!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
  }
}

testConnection();