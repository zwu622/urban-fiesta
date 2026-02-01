/**
 * SQLite Database Helper
 *
 * Provides database connection and basic operations.
 * Uses better-sqlite3 for synchronous, fast SQLite access.
 */

import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Default database path
const DEFAULT_DB_PATH = join(__dirname, '../../data/toody.db');

let dbInstance: Database.Database | null = null;

export interface DatabaseConfig {
  path?: string;
  inMemory?: boolean;
  verbose?: boolean;
}

/**
 * Get or create database instance (singleton)
 */
export function getDatabase(config: DatabaseConfig = {}): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = config.inMemory ? ':memory:' : (config.path || DEFAULT_DB_PATH);

  // Ensure data directory exists
  if (!config.inMemory && dbPath !== ':memory:') {
    const dir = dirname(dbPath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }

  dbInstance = new Database(dbPath, {
    verbose: config.verbose ? console.log : undefined,
  });

  // Enable WAL mode for better concurrency
  dbInstance.pragma('journal_mode = WAL');

  return dbInstance;
}

/**
 * Close database connection
 */
export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

/**
 * Reset database instance (for testing)
 */
export function resetDatabase(): void {
  closeDatabase();
}

/**
 * Execute a transaction
 */
export function transaction<T>(fn: () => T): T {
  const db = getDatabase();
  return db.transaction(fn)();
}

/**
 * Check if a table exists
 */
export function tableExists(tableName: string): boolean {
  const db = getDatabase();
  const result = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name=?"
  ).get(tableName);
  return result !== undefined;
}

/**
 * Get current schema version
 */
export function getSchemaVersion(): number {
  const db = getDatabase();

  // Create version table if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);

  const result = db.prepare(
    'SELECT MAX(version) as version FROM schema_version'
  ).get() as { version: number | null } | undefined;

  return result?.version ?? 0;
}

/**
 * Set schema version
 */
export function setSchemaVersion(version: number): void {
  const db = getDatabase();
  db.prepare(
    'INSERT INTO schema_version (version, applied_at) VALUES (?, ?)'
  ).run(version, new Date().toISOString());
}
