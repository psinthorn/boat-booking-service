const Database = require('better-sqlite3');
const path = require('path');

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database', 'boat_booking_dev.db');
const db = new Database(dbPath);

console.log('Updating boats table schema...');

try {
  // Add missing columns to boats table
  console.log('Adding maintenance_status column...');
  db.exec(`
    ALTER TABLE boats 
    ADD COLUMN maintenance_status TEXT DEFAULT 'OPERATIONAL' 
    CHECK (maintenance_status IN ('OPERATIONAL', 'MAINTENANCE', 'OUT_OF_SERVICE'))
  `);

  console.log('✓ Added maintenance_status column');

  // Update existing boats to have OPERATIONAL status
  const updateStmt = db.prepare(`
    UPDATE boats 
    SET maintenance_status = 'OPERATIONAL' 
    WHERE maintenance_status IS NULL
  `);
  const result = updateStmt.run();
  console.log(`✓ Updated ${result.changes} existing boats to OPERATIONAL status`);

  // Create missing tables that the service expects
  console.log('Creating missing tables...');

  // Create tour_types table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tour_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      base_price DECIMAL(10,2) NOT NULL,
      duration_minutes INTEGER NOT NULL,
      max_capacity INTEGER NOT NULL,
      is_active BOOLEAN DEFAULT true,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✓ Created tour_types table');

  // Create tour_schedules table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tour_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tour_type_id INTEGER NOT NULL,
      boat_id INTEGER NOT NULL,
      departure_time DATETIME NOT NULL,
      return_time DATETIME NOT NULL,
      available_spots INTEGER NOT NULL,
      price_per_person DECIMAL(10,2) NOT NULL,
      status TEXT DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tour_type_id) REFERENCES tour_types(id),
      FOREIGN KEY (boat_id) REFERENCES boats(id)
    )
  `);
  console.log('✓ Created tour_schedules table');

  // Create customers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      line_user_id TEXT,
      email TEXT,
      name TEXT NOT NULL,
      phone TEXT,
      nationality TEXT,
      date_of_birth DATE,
      emergency_contact_name TEXT,
      emergency_contact_phone TEXT,
      dietary_restrictions TEXT,
      medical_conditions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✓ Created customers table');

  // Create bookings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tour_schedule_id INTEGER NOT NULL,
      customer_id INTEGER NOT NULL,
      number_of_guests INTEGER NOT NULL DEFAULT 1,
      total_amount DECIMAL(10,2) NOT NULL,
      payment_status TEXT DEFAULT 'PENDING' CHECK (payment_status IN ('PENDING', 'PAID', 'FAILED', 'REFUNDED')),
      booking_status TEXT DEFAULT 'CONFIRMED' CHECK (booking_status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
      special_requests TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tour_schedule_id) REFERENCES tour_schedules(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    )
  `);
  console.log('✓ Created bookings table');

  // Insert sample tour types
  const insertTourType = db.prepare(`
    INSERT OR IGNORE INTO tour_types (id, name, description, base_price, duration_minutes, max_capacity)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertTourType.run(1, 'Island Hopping', 'Explore multiple beautiful islands in one trip', 2500, 480, 12);
  insertTourType.run(2, 'Sunset Cruise', 'Romantic sunset viewing with dinner', 3500, 180, 8);
  insertTourType.run(3, 'Fishing Trip', 'Deep sea fishing adventure', 2000, 360, 6);
  insertTourType.run(4, 'Snorkeling Adventure', 'Underwater exploration at coral reefs', 1800, 240, 10);

  console.log('✓ Inserted sample tour types');

  console.log('\n🎉 Database schema updated successfully!');
  console.log('Tables: boats, tour_types, tour_schedules, customers, bookings');

} catch (error) {
  console.error('Error updating database schema:', error);
} finally {
  db.close();
}