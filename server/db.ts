import Database from 'better-sqlite3';
import { join } from 'path';

const db = new Database(join(process.cwd(), 'local.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('user', 'owner')) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    parent_store_id TEXT,
    name TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    contact_number TEXT,
    address TEXT,
    category TEXT,
    business_type TEXT,
    sale_type TEXT,
    description TEXT,
    is_branch INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users (id),
    FOREIGN KEY (parent_store_id) REFERENCES stores (id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    availability INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores (id)
  );
`);

// Add columns to existing stores table if they don't exist (for migration)
try {
  db.exec(`ALTER TABLE stores ADD COLUMN parent_store_id TEXT`);
} catch (e) {
  // Column already exists
}

try {
  db.exec(`ALTER TABLE stores ADD COLUMN is_branch INTEGER DEFAULT 0`);
} catch (e) {
  // Column already exists
}

export default db;
