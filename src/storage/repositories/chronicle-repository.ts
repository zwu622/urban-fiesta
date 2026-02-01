/**
 * Chronicle Repository
 *
 * Handles persistence of ChronicleEntry records.
 * One entry per date, records what the user did that day.
 */

import { getDatabase } from '../db.js';
import type { ChronicleEntry, ActionType } from '../../models/types.js';
import { validateChronicleEntry } from '../../models/validators.js';

export class ChronicleRepository {
  /**
   * Get chronicle entry for a specific date
   */
  getByDate(date: string): ChronicleEntry | null {
    const db = getDatabase();

    const row = db.prepare(`
      SELECT date, activity_type, actions_taken, fortune_tier, summary_text_id
      FROM chronicle_entries
      WHERE date = ?
    `).get(date) as {
      date: string;
      activity_type: string;
      actions_taken: string;
      fortune_tier: string;
      summary_text_id: string;
    } | undefined;

    if (!row) {
      return null;
    }

    try {
      return validateChronicleEntry({
        date: row.date,
        activityType: row.activity_type,
        actionsTaken: JSON.parse(row.actions_taken),
        fortuneTier: row.fortune_tier,
        summaryTextId: row.summary_text_id,
      });
    } catch {
      return null;
    }
  }

  /**
   * Save or update chronicle entry
   */
  save(entry: ChronicleEntry): void {
    const db = getDatabase();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO chronicle_entries
        (date, activity_type, actions_taken, fortune_tier, summary_text_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        activity_type = excluded.activity_type,
        actions_taken = excluded.actions_taken,
        fortune_tier = excluded.fortune_tier,
        summary_text_id = excluded.summary_text_id,
        updated_at = excluded.updated_at
    `).run(
      entry.date,
      entry.activityType,
      JSON.stringify(entry.actionsTaken),
      entry.fortuneTier,
      entry.summaryTextId,
      now,
      now
    );
  }

  /**
   * Add actions to an existing entry (or create new)
   */
  addActions(date: string, actions: ActionType[], activityType: string, fortuneTier: string): void {
    const existing = this.getByDate(date);

    if (existing) {
      // Merge actions (avoid duplicates)
      const mergedActions = [...new Set([...existing.actionsTaken, ...actions])];
      this.save({
        ...existing,
        actionsTaken: mergedActions as ActionType[],
      });
    } else {
      // Create new entry
      this.save({
        date,
        activityType,
        actionsTaken: actions,
        fortuneTier: fortuneTier as ChronicleEntry['fortuneTier'],
        summaryTextId: 'default',
      });
    }
  }

  /**
   * Get entries for a date range
   */
  getRange(startDate: string, endDate: string): ChronicleEntry[] {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT date, activity_type, actions_taken, fortune_tier, summary_text_id
      FROM chronicle_entries
      WHERE date >= ? AND date <= ?
      ORDER BY date ASC
    `).all(startDate, endDate) as Array<{
      date: string;
      activity_type: string;
      actions_taken: string;
      fortune_tier: string;
      summary_text_id: string;
    }>;

    return rows
      .map(row => {
        try {
          return validateChronicleEntry({
            date: row.date,
            activityType: row.activity_type,
            actionsTaken: JSON.parse(row.actions_taken),
            fortuneTier: row.fortune_tier,
            summaryTextId: row.summary_text_id,
          });
        } catch {
          return null;
        }
      })
      .filter((e): e is ChronicleEntry => e !== null);
  }

  /**
   * Get recent entries
   */
  getRecent(limit: number = 7): ChronicleEntry[] {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT date, activity_type, actions_taken, fortune_tier, summary_text_id
      FROM chronicle_entries
      ORDER BY date DESC
      LIMIT ?
    `).all(limit) as Array<{
      date: string;
      activity_type: string;
      actions_taken: string;
      fortune_tier: string;
      summary_text_id: string;
    }>;

    return rows
      .map(row => {
        try {
          return validateChronicleEntry({
            date: row.date,
            activityType: row.activity_type,
            actionsTaken: JSON.parse(row.actions_taken),
            fortuneTier: row.fortune_tier,
            summaryTextId: row.summary_text_id,
          });
        } catch {
          return null;
        }
      })
      .filter((e): e is ChronicleEntry => e !== null);
  }
}

// Singleton instance
let instance: ChronicleRepository | null = null;

export function getChronicleRepository(): ChronicleRepository {
  if (!instance) {
    instance = new ChronicleRepository();
  }
  return instance;
}
