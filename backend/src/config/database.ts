import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.join(dbDir, 'lost_and_found.db');
export const db = new Database(dbPath);

// Enable WAL mode for high performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('lost', 'found')),
      item_name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      color TEXT,
      brand TEXT,
      location TEXT,
      event_date TEXT NOT NULL,
      time_period TEXT DEFAULT 'unknown' CHECK(time_period IN ('morning', 'afternoon', 'evening', 'night', 'unknown')),
      distinctive_details TEXT,
      contact_info TEXT,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'matched', 'resolved', 'closed')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reports_type_status ON reports(type, status);
    CREATE INDEX IF NOT EXISTS idx_reports_category ON reports(category);
    CREATE INDEX IF NOT EXISTS idx_reports_event_date ON reports(event_date);
  `;

  db.exec(createTableQuery);
}
