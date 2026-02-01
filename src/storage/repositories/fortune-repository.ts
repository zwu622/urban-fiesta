/**
 * Fortune Repository
 *
 * Handles persistence of DailyFortune results.
 * Implements caching: same (date, timezone, settingsHash) always returns same result.
 */

import { getDatabase } from '../db.js';
import type { DailyFortune, FortuneCacheKey } from '../../models/types.js';
import { validateDailyFortune } from '../../models/validators.js';

export class FortuneRepository {
  /**
   * Get cached fortune for a specific date/timezone/settings combination
   */
  getCached(key: FortuneCacheKey): DailyFortune | null {
    const db = getDatabase();

    const row = db.prepare(`
      SELECT payload FROM daily_fortunes
      WHERE date = ? AND timezone = ? AND settings_hash = ?
    `).get(key.date, key.timezone, key.settingsHash) as { payload: string } | undefined;

    if (!row) {
      return null;
    }

    try {
      const data = JSON.parse(row.payload);
      return validateDailyFortune(data);
    } catch {
      // Invalid cached data, treat as cache miss
      return null;
    }
  }

  /**
   * Cache a fortune result
   */
  cache(key: FortuneCacheKey, fortune: DailyFortune): void {
    const db = getDatabase();

    db.prepare(`
      INSERT OR REPLACE INTO daily_fortunes
        (date, timezone, settings_hash, payload, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      key.date,
      key.timezone,
      key.settingsHash,
      JSON.stringify(fortune),
      new Date().toISOString()
    );
  }

  /**
   * Check if fortune exists for date
   */
  exists(key: FortuneCacheKey): boolean {
    const db = getDatabase();

    const row = db.prepare(`
      SELECT 1 FROM daily_fortunes
      WHERE date = ? AND timezone = ? AND settings_hash = ?
    `).get(key.date, key.timezone, key.settingsHash);

    return row !== undefined;
  }

  /**
   * Get all cached fortunes for a date range
   */
  getRange(startDate: string, endDate: string, timezone: string, settingsHash: string): DailyFortune[] {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT payload FROM daily_fortunes
      WHERE date >= ? AND date <= ?
        AND timezone = ?
        AND settings_hash = ?
      ORDER BY date ASC
    `).all(startDate, endDate, timezone, settingsHash) as { payload: string }[];

    return rows
      .map(row => {
        try {
          return validateDailyFortune(JSON.parse(row.payload));
        } catch {
          return null;
        }
      })
      .filter((f): f is DailyFortune => f !== null);
  }

  /**
   * Clear old cached fortunes (cleanup)
   */
  clearOlderThan(date: string): number {
    const db = getDatabase();

    const result = db.prepare(`
      DELETE FROM daily_fortunes WHERE date < ?
    `).run(date);

    return result.changes;
  }
}

// Singleton instance
let instance: FortuneRepository | null = null;

export function getFortuneRepository(): FortuneRepository {
  if (!instance) {
    instance = new FortuneRepository();
  }
  return instance;
}
