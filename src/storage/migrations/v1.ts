/**
 * Migration V1 - Initial Schema
 *
 * Creates the core tables for Toody:
 * - daily_fortunes: Cached daily fortune results
 * - chronicle_entries: Daily memory log
 * - action_logs: Individual action records
 * - user_settings: User preferences (single row)
 */

import { getDatabase } from '../db.js';

export const VERSION = 1;

export function up(): void {
  const db = getDatabase();

  db.exec(`
    -- ============================================================
    -- Daily Fortunes Cache
    -- Primary key: date + timezone + settingsHash
    -- Stores the deterministic fortune result for each unique combination
    -- ============================================================
    CREATE TABLE IF NOT EXISTS daily_fortunes (
      date TEXT NOT NULL,
      timezone TEXT NOT NULL,
      settings_hash TEXT NOT NULL,
      payload TEXT NOT NULL,  -- JSON serialized DailyFortune
      created_at TEXT NOT NULL,
      PRIMARY KEY (date, timezone, settings_hash)
    );

    CREATE INDEX IF NOT EXISTS idx_daily_fortunes_date
      ON daily_fortunes(date);

    -- ============================================================
    -- Chronicle Entries
    -- One entry per date, records what the user did that day
    -- ============================================================
    CREATE TABLE IF NOT EXISTS chronicle_entries (
      date TEXT PRIMARY KEY,
      activity_type TEXT NOT NULL,
      actions_taken TEXT NOT NULL,  -- JSON array of ActionType
      fortune_tier TEXT NOT NULL,
      summary_text_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- ============================================================
    -- Action Logs
    -- Individual action records with timestamps
    -- ============================================================
    CREATE TABLE IF NOT EXISTS action_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      action TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      target_id TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_action_logs_date
      ON action_logs(date);

    CREATE INDEX IF NOT EXISTS idx_action_logs_activity
      ON action_logs(activity_type);

    -- ============================================================
    -- User Settings
    -- Single row table for user preferences
    -- ============================================================
    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),  -- Ensure single row
      timezone TEXT NOT NULL DEFAULT 'UTC',
      units TEXT NOT NULL DEFAULT 'metric',
      earthwork_level TEXT NOT NULL DEFAULT 'LIGHT',
      locale TEXT NOT NULL DEFAULT 'zh-CN',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Insert default settings if not exists
    INSERT OR IGNORE INTO user_settings (id, timezone, units, earthwork_level, locale, created_at, updated_at)
    VALUES (1, 'UTC', 'metric', 'LIGHT', 'zh-CN', datetime('now'), datetime('now'));
  `);
}

export function down(): void {
  const db = getDatabase();

  db.exec(`
    DROP TABLE IF EXISTS daily_fortunes;
    DROP TABLE IF EXISTS chronicle_entries;
    DROP TABLE IF EXISTS action_logs;
    DROP TABLE IF EXISTS user_settings;
  `);
}
