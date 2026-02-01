/**
 * Action Log Repository
 *
 * Handles persistence of individual action records.
 */

import { getDatabase } from '../db.js';
import type { ActionLog, ActionType } from '../../models/types.js';
import { validateActionLog } from '../../models/validators.js';

export class ActionLogRepository {
  /**
   * Log an action
   */
  log(action: Omit<ActionLog, 'id'>): number {
    const db = getDatabase();

    const result = db.prepare(`
      INSERT INTO action_logs
        (date, timestamp, action, activity_type, target_id, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      action.date,
      action.timestamp,
      action.action,
      action.activityType,
      action.targetId ?? null,
      action.notes ?? null,
      new Date().toISOString()
    );

    return result.lastInsertRowid as number;
  }

  /**
   * Get actions for a specific date
   */
  getByDate(date: string): ActionLog[] {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT id, date, timestamp, action, activity_type, target_id, notes
      FROM action_logs
      WHERE date = ?
      ORDER BY timestamp ASC
    `).all(date) as Array<{
      id: number;
      date: string;
      timestamp: string;
      action: string;
      activity_type: string;
      target_id: string | null;
      notes: string | null;
    }>;

    return rows.map(row => ({
      id: row.id,
      date: row.date,
      timestamp: row.timestamp,
      action: row.action as ActionType,
      activityType: row.activity_type,
      targetId: row.target_id ?? undefined,
      notes: row.notes ?? undefined,
    }));
  }

  /**
   * Get unique actions taken on a date
   */
  getUniqueActionsByDate(date: string): ActionType[] {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT DISTINCT action FROM action_logs
      WHERE date = ?
    `).all(date) as Array<{ action: string }>;

    return rows.map(row => row.action as ActionType);
  }

  /**
   * Get action count by type for a date
   */
  getActionCounts(date: string): Map<ActionType, number> {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT action, COUNT(*) as count FROM action_logs
      WHERE date = ?
      GROUP BY action
    `).all(date) as Array<{ action: string; count: number }>;

    const counts = new Map<ActionType, number>();
    for (const row of rows) {
      counts.set(row.action as ActionType, row.count);
    }
    return counts;
  }

  /**
   * Get actions for a date range
   */
  getRange(startDate: string, endDate: string): ActionLog[] {
    const db = getDatabase();

    const rows = db.prepare(`
      SELECT id, date, timestamp, action, activity_type, target_id, notes
      FROM action_logs
      WHERE date >= ? AND date <= ?
      ORDER BY date ASC, timestamp ASC
    `).all(startDate, endDate) as Array<{
      id: number;
      date: string;
      timestamp: string;
      action: string;
      activity_type: string;
      target_id: string | null;
      notes: string | null;
    }>;

    return rows.map(row => ({
      id: row.id,
      date: row.date,
      timestamp: row.timestamp,
      action: row.action as ActionType,
      activityType: row.activity_type,
      targetId: row.target_id ?? undefined,
      notes: row.notes ?? undefined,
    }));
  }

  /**
   * Delete an action log entry
   */
  delete(id: number): boolean {
    const db = getDatabase();

    const result = db.prepare(`
      DELETE FROM action_logs WHERE id = ?
    `).run(id);

    return result.changes > 0;
  }
}

// Singleton instance
let instance: ActionLogRepository | null = null;

export function getActionLogRepository(): ActionLogRepository {
  if (!instance) {
    instance = new ActionLogRepository();
  }
  return instance;
}
