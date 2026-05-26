// Uses Node.js 22+ built-in sqlite (no native compilation needed)
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const DB_PATH = path.join(__dirname, 'app.db');
const db = new DatabaseSync(DB_PATH);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    drive_file_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    mime_type TEXT,
    drive_folder_id TEXT,
    summary TEXT DEFAULT NULL,
    uploaded_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Migrate existing databases that don't have the summary column yet
try {
  db.exec(`ALTER TABLE files ADD COLUMN summary TEXT DEFAULT NULL`);
  console.log('[DB] summary column added');
} catch (e) {
  // Column already exists — safe to ignore
}

console.log('[DB] SQLite database initialized at', DB_PATH);

function saveSummary(driveFileId, summary) {
  db.prepare(`UPDATE files SET summary = ? WHERE drive_file_id = ?`).run(summary, driveFileId);
}

function getSummary(driveFileId) {
  const row = db.prepare(`SELECT summary FROM files WHERE drive_file_id = ?`).get(driveFileId);
  return row?.summary || null;
}

// Attach helpers to the db object so existing `const db = require(...)` imports keep working
db.saveSummary = saveSummary;
db.getSummary = getSummary;

module.exports = db;
