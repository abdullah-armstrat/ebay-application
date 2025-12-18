const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");
const { SQLITE_PATH } = require("../config/env");
const { info } = require("../utils/logger");

let db;

function getDb() {
  if (!db) throw new Error("DB not initialized. Call initDb() first.");
  return db;
}

function initDb() {
  const abs = path.isAbsolute(SQLITE_PATH) ? SQLITE_PATH : path.join(process.cwd(), SQLITE_PATH);
  const dir = path.dirname(abs);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  db = new Database(abs);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  // Tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS buyer_accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      buyer_account TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'pending',  -- pending|parsed|failed|skipped
      status_log TEXT,
      claimed_by TEXT,
      claimed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      title TEXT,
      seller_name TEXT,
      est_delivery TEXT,
      returns TEXT,
      tracking_link TEXT,
      tracking_id TEXT,
      courier TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_orders_buyer_state ON orders(buyer_account, state);
    CREATE INDEX IF NOT EXISTS idx_orders_claimed ON orders(claimed_by, claimed_at);
    CREATE INDEX IF NOT EXISTS idx_listings_order ON listings(order_id);
  `);

  info("SQLite DB ready:", abs);
}

module.exports = { initDb, getDb };
