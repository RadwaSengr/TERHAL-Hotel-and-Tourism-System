/**
 * Database Module (db.js)
 * Manages SQLite connection via better-sqlite3 with foreign keys, schema execution,
 * and automatic schema migrations.
 */
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || process.env.DATABASE_PATH || path.join(__dirname, 'hotel_tourism.db');
const SCHEMA_PATH = fs.existsSync(path.join(__dirname, 'database', 'schema.sql'))
  ? path.join(__dirname, 'database', 'schema.sql')
  : path.join(__dirname, 'schema.sql');

// Initialize database instance
const db = new Database(DB_PATH);

// Enable foreign keys for referential integrity
db.pragma('foreign_keys = ON');

// Initialize database schema and migrate columns if needed
function initializeDatabase() {
  if (fs.existsSync(SCHEMA_PATH)) {
    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
    db.exec(schemaSql);

    // Schema migration for existing databases
    try {
      const bookingCols = db.prepare('PRAGMA table_info(bookings)').all().map(c => c.name);
      if (!bookingCols.includes('subtotal')) {
        db.prepare('ALTER TABLE bookings ADD COLUMN subtotal REAL DEFAULT 0').run();
      }
      if (!bookingCols.includes('discount_amount')) {
        db.prepare('ALTER TABLE bookings ADD COLUMN discount_amount REAL DEFAULT 0').run();
      }
      if (!bookingCols.includes('promo_code')) {
        db.prepare('ALTER TABLE bookings ADD COLUMN promo_code TEXT').run();
      }
    } catch (e) {
      console.warn('Migration check note:', e.message);
    }
  }
}

initializeDatabase();

db.initializeDatabase = initializeDatabase;

module.exports = db;
