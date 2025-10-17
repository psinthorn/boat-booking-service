const Database = require('better-sqlite3');
const path = require('path');

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database', 'boat_booking_dev.db');
const db = new Database(dbPath);

console.log('Creating SQLite database at:', dbPath);

// Enable foreign keys and WAL mode
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Create admin_users table
db.exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'admin',
    is_active BOOLEAN DEFAULT true,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create b2b_users table
db.exec(`
  CREATE TABLE IF NOT EXISTS b2b_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    company_name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    tax_id TEXT,
    commission_rate DECIMAL(5,2) DEFAULT 10.00,
    credit_limit DECIMAL(10,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    verification_token TEXT,
    verification_expires DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create regular_users table
db.exec(`
  CREATE TABLE IF NOT EXISTS regular_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    date_of_birth DATE,
    nationality TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    dietary_restrictions TEXT,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    verification_token TEXT,
    verification_expires DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create boats table
db.exec(`
  CREATE TABLE IF NOT EXISTS boats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    description TEXT,
    amenities TEXT,
    hourly_rate DECIMAL(10,2),
    daily_rate DECIMAL(10,2),
    is_active BOOLEAN DEFAULT true,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Insert sample data
const insertBoat = db.prepare(`
  INSERT OR IGNORE INTO boats (name, type, capacity, description, hourly_rate, daily_rate)
  VALUES (?, ?, ?, ?, ?, ?)
`);

insertBoat.run('Speedboat Express', 'Speedboat', 12, 'Fast and comfortable speedboat for island hopping', 2500, 15000);
insertBoat.run('Luxury Yacht', 'Yacht', 20, 'Premium yacht with full amenities for exclusive tours', 5000, 35000);
insertBoat.run('Longtail Traditional', 'Longtail', 8, 'Traditional Thai longtail boat for authentic experience', 1500, 8000);

console.log('Database initialized successfully!');
console.log('Tables created: admin_users, b2b_users, regular_users, boats');

db.close();