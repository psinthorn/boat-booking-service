#!/usr/bin/env node

// Database initialization script
// Initializes SQLite database for development or PostgreSQL for production

const fs = require('fs');
const path = require('path');

async function initDatabase() {
  const isDevelopment = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
  
  if (isDevelopment) {
    console.log('Initializing SQLite database for development...');
    
    // Import better-sqlite3
    const Database = require('better-sqlite3');
    
    // Create database directory if it doesn't exist
    const dbDir = path.join(__dirname, '../database');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    
    // Initialize SQLite database
    const dbPath = path.join(dbDir, 'boat_booking_dev.db');
    const db = new Database(dbPath);
    
    // Read and execute schema
    const schemaPath = path.join(dbDir, 'schema-sqlite.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute schema statements
    const statements = schema.split(';').filter(stmt => stmt.trim().length > 0);
    
    db.transaction(() => {
      for (const statement of statements) {
        if (statement.trim()) {
          try {
            db.exec(statement);
          } catch (error) {
            // Ignore table already exists errors
            if (!error.message.includes('already exists')) {
              console.error('Error executing statement:', statement);
              throw error;
            }
          }
        }
      }
    })();
    
    db.close();
    console.log('✅ SQLite database initialized successfully at:', dbPath);
    
  } else {
    console.log('Production mode: Please ensure your Neon PostgreSQL database is set up with the schema.');
    console.log('Use the schema.sql file to set up your production database.');
  }
}

if (require.main === module) {
  initDatabase().catch(console.error);
}

module.exports = { initDatabase };