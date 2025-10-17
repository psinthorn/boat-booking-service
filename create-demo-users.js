const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database', 'boat_booking_dev.db');
const db = new Database(dbPath);

console.log('Creating demo users for testing...');

async function createDemoUsers() {
  try {
    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const insertAdmin = db.prepare(`
      INSERT OR REPLACE INTO admin_users (id, email, password_hash, name, role, is_active)
      VALUES (1, ?, ?, ?, ?, ?)
    `);
    insertAdmin.run('admin@boatbooking.com', adminPassword, 'System Administrator', 'admin', 1);
    console.log('✓ Created admin user: admin@boatbooking.com / admin123');

    // Create B2B user
    const b2bPassword = await bcrypt.hash('b2b123', 12);
    const insertB2B = db.prepare(`
      INSERT OR REPLACE INTO b2b_users (id, email, password_hash, company_name, contact_name, is_active, email_verified)
      VALUES (1, ?, ?, ?, ?, ?, ?)
    `);
    insertB2B.run('travel@seasideagency.com', b2bPassword, 'Seaside Travel Agency', 'Travel Manager', 1, 1);
    console.log('✓ Created B2B user: travel@seasideagency.com / b2b123');

    // Create regular user
    const userPassword = await bcrypt.hash('user123', 12);
    const insertUser = db.prepare(`
      INSERT OR REPLACE INTO regular_users (id, email, password_hash, name, is_active, email_verified)
      VALUES (1, ?, ?, ?, ?, ?)
    `);
    insertUser.run('john.doe@email.com', userPassword, 'John Doe', 1, 1);
    console.log('✓ Created regular user: john.doe@email.com / user123');

    console.log('\n🎉 Demo users created successfully!');
    console.log('You can now test the signin functionality with these credentials.');
    
  } catch (error) {
    console.error('Error creating demo users:', error);
  } finally {
    db.close();
  }
}

createDemoUsers();