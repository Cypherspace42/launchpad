import sqlite3 from "sqlite3";
import path from "path";
import fs from "fs";

const DB_PATH = path.join(process.cwd(), "waitlist.db");

let _db: sqlite3.Database | null = null;

function getDb(): sqlite3.Database {
  // Re-open if the file was deleted (e.g. between test runs)
  if (_db && !fs.existsSync(DB_PATH)) {
    _db.close();
    _db = null;
  }
  if (!_db) {
    _db = new sqlite3.Database(DB_PATH);
  }
  return _db;
}

function run(sql: string, params: unknown[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    getDb().run(sql, params, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function get<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    getDb().get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T);
    });
  });
}

export async function initDb(): Promise<void> {
  await run(`
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

export async function insertEmail(email: string): Promise<void> {
  await run("INSERT INTO waitlist (email) VALUES (?)", [email]);
}

export async function emailExists(email: string): Promise<boolean> {
  const row = await get<{ count: number }>(
    "SELECT COUNT(*) as count FROM waitlist WHERE email = ?",
    [email]
  );
  return (row?.count ?? 0) > 0;
}
