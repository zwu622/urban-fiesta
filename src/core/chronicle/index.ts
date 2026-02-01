/**
 * Chronicle System
 *
 * Memory system that records what users did each day.
 * NOT a reward system - just a log of activities.
 *
 * Rules:
 * - Entry auto-created daily
 * - Empty entries allowed
 * - Never auto-filled retroactively
 */

import type { ChronicleEntry, ActionType, FortuneTier } from '../../models/types.js';
import { getChronicleRepository } from '../../storage/repositories/chronicle-repository.js';
import { getActionLogRepository } from '../../storage/repositories/action-log-repository.js';

export class ChronicleService {
  private chronicleRepo = getChronicleRepository();
  private actionLogRepo = getActionLogRepository();

  /**
   * Get or create chronicle entry for a date
   * Creates empty entry if none exists
   */
  getOrCreateEntry(date: string, activityType: string, fortuneTier: FortuneTier): ChronicleEntry {
    const existing = this.chronicleRepo.getByDate(date);

    if (existing) {
      return existing;
    }

    // Create new empty entry
    const entry: ChronicleEntry = {
      date,
      activityType,
      actionsTaken: [],
      fortuneTier,
      summaryTextId: 'default',
    };

    this.chronicleRepo.save(entry);
    return entry;
  }

  /**
   * Log an action and update chronicle
   */
  logAction(
    date: string,
    action: ActionType,
    activityType: string,
    fortuneTier: FortuneTier,
    targetId?: string,
    notes?: string
  ): void {
    const timestamp = new Date().toISOString();

    // Log individual action
    this.actionLogRepo.log({
      date,
      timestamp,
      action,
      activityType,
      targetId,
      notes,
    });

    // Update chronicle entry
    this.chronicleRepo.addActions(date, [action], activityType, fortuneTier);
  }

  /**
   * Log multiple actions at once
   */
  logActions(
    date: string,
    actions: ActionType[],
    activityType: string,
    fortuneTier: FortuneTier
  ): void {
    if (actions.length === 0) {
      // Still create entry even with no actions
      this.getOrCreateEntry(date, activityType, fortuneTier);
      return;
    }

    const timestamp = new Date().toISOString();

    // Log each action
    for (const action of actions) {
      this.actionLogRepo.log({
        date,
        timestamp,
        action,
        activityType,
      });
    }

    // Update chronicle entry
    this.chronicleRepo.addActions(date, actions, activityType, fortuneTier);
  }

  /**
   * Get chronicle entry for a date
   */
  getEntry(date: string): ChronicleEntry | null {
    return this.chronicleRepo.getByDate(date);
  }

  /**
   * Get recent chronicle entries
   */
  getRecentEntries(limit: number = 7): ChronicleEntry[] {
    return this.chronicleRepo.getRecent(limit);
  }

  /**
   * Get entries for a date range
   */
  getEntriesForRange(startDate: string, endDate: string): ChronicleEntry[] {
    return this.chronicleRepo.getRange(startDate, endDate);
  }

  /**
   * Get all actions for a date
   */
  getActionsForDate(date: string): ActionType[] {
    return this.actionLogRepo.getUniqueActionsByDate(date);
  }

  /**
   * Generate summary for a date
   */
  generateSummary(entry: ChronicleEntry): string {
    if (entry.actionsTaken.length === 0) {
      return '今日休息。';
    }

    const actionNames = entry.actionsTaken.map(a => ACTION_NAMES[a] || a);
    return `今日进行了：${actionNames.join('、')}。`;
  }
}

// Action name translations
const ACTION_NAMES: Record<ActionType, string> = {
  SOW: '播种',
  SEEDLING: '育苗',
  TRANSPLANT: '移栽',
  WATER: '浇水',
  FERTILIZE: '施肥',
  LOOSEN_SOIL: '松土',
  WEED: '除草',
  PRUNE: '修剪',
  TRAIN: '引蔓',
  MULCH: '覆盖',
  PEST_CHECK: '检查虫害',
  HARVEST: '收获',
  ORGANIZE: '整理',
};

// Singleton
let serviceInstance: ChronicleService | null = null;

export function getChronicleService(): ChronicleService {
  if (!serviceInstance) {
    serviceInstance = new ChronicleService();
  }
  return serviceInstance;
}

export function resetChronicleService(): void {
  serviceInstance = null;
}

export { ACTION_NAMES };
