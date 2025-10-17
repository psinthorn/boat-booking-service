// Database Connection - SQLite for development, PostgreSQL for production
import { Pool } from 'pg';
import Database from 'better-sqlite3';
import path from 'path';

// Database configuration based on environment
const isDevelopment = process.env.NODE_ENV === 'development';

// SQLite configuration for development
let sqliteDb: Database.Database | null = null;

if (isDevelopment) {
  const dbPath = path.join(process.cwd(), 'database', 'boat_booking_dev.db');
  sqliteDb = new Database(dbPath);
  
  // Enable foreign keys and WAL mode for better performance
  sqliteDb.pragma('foreign_keys = ON');
  sqliteDb.pragma('journal_mode = WAL');
  
  console.log('Using SQLite database for development:', dbPath);
}

// PostgreSQL configuration for production (Neon)
let pgPool: Pool | null = null;

if (!isDevelopment) {
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  
  console.log('Using PostgreSQL (Neon) database for production');
}

// Universal query function that works with both SQLite and PostgreSQL
export async function query(text: string, params?: any[]): Promise<any> {
  if (isDevelopment && sqliteDb) {
    // SQLite implementation
    try {
      // Convert PostgreSQL-style parameterized queries ($1, $2) to SQLite style (?, ?)
      const sqliteQuery = text.replace(/\$(\d+)/g, '?');
      
      if (!sqliteDb) {
        throw new Error('SQLite database not initialized');
      }
      
      if (sqliteQuery.toLowerCase().trim().startsWith('select')) {
        // For SELECT queries, return rows in PostgreSQL-compatible format
        const stmt = sqliteDb.prepare(sqliteQuery);
        const rows = params ? stmt.all(...params) : stmt.all();
        return { rows, rowCount: rows.length };
      } else {
        // For INSERT/UPDATE/DELETE queries
        const stmt = sqliteDb.prepare(sqliteQuery);
        const result = params ? stmt.run(...params) : stmt.run();
        return { 
          rows: [], 
          rowCount: result.changes,
          insertId: result.lastInsertRowid 
        };
      }
    } catch (error) {
      console.error('SQLite query error:', error);
      throw error;
    }
  } else if (pgPool) {
    // PostgreSQL implementation
    const client = await pgPool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  } else {
    throw new Error('No database connection available');
  }
}

// Export the appropriate pool/database instance
export default isDevelopment ? sqliteDb : pgPool;