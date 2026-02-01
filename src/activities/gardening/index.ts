/**
 * Gardening Activity
 *
 * Primary activity module for v1.
 * Implements the Activity interface for garden-related actions.
 *
 * This is a skeleton implementation - business logic can be expanded
 * without changing the core architecture.
 */

import type {
  Activity,
  DailyFortune,
  Environment,
  ActionType,
} from '../../models/types.js';
import { ActionType as ActionTypeEnum } from '../../models/types.js';
import { getChronicleService } from '../../core/chronicle/index.js';

/**
 * Gardening-specific action suggestions based on fortune
 */
const GARDENING_ACTION_PRIORITIES: ActionType[] = [
  ActionTypeEnum.SOW,
  ActionTypeEnum.SEEDLING,
  ActionTypeEnum.TRANSPLANT,
  ActionTypeEnum.WATER,
  ActionTypeEnum.FERTILIZE,
  ActionTypeEnum.LOOSEN_SOIL,
  ActionTypeEnum.WEED,
  ActionTypeEnum.PRUNE,
  ActionTypeEnum.TRAIN,
  ActionTypeEnum.MULCH,
  ActionTypeEnum.PEST_CHECK,
  ActionTypeEnum.HARVEST,
  ActionTypeEnum.ORGANIZE,
];

export class GardeningActivity implements Activity {
  readonly id = 'gardening';
  readonly name = '园艺';

  private chronicleService = getChronicleService();

  /**
   * Get today's suggested actions based on fortune and environment
   *
   * Takes the recommended actions from fortune and filters/prioritizes
   * based on gardening-specific logic.
   */
  getTodaySuggestions(fortune: DailyFortune, env: Environment): ActionType[] {
    // Start with fortune's recommended actions
    const recommended = [...fortune.recommendedActions];

    // Filter to gardening-relevant actions (all are relevant for gardening)
    const gardeningActions = recommended.filter(action =>
      GARDENING_ACTION_PRIORITIES.includes(action)
    );

    // If we have suggestions from fortune, use those
    if (gardeningActions.length > 0) {
      return gardeningActions;
    }

    // Fallback: return safe default actions based on fortune tier
    switch (fortune.fortuneTier) {
      case 'GREAT':
        return [ActionTypeEnum.SOW, ActionTypeEnum.TRANSPLANT, ActionTypeEnum.WATER];
      case 'GOOD':
        return [ActionTypeEnum.WATER, ActionTypeEnum.FERTILIZE, ActionTypeEnum.WEED];
      case 'NEUTRAL':
        return [ActionTypeEnum.WATER, ActionTypeEnum.PEST_CHECK];
      case 'AVOID':
        return [ActionTypeEnum.ORGANIZE];
      default:
        return [ActionTypeEnum.WATER];
    }
  }

  /**
   * Log an action performed by the user
   */
  logAction(action: ActionType, targetId?: string, notes?: string): void {
    const today = new Date().toISOString().split('T')[0]!;

    // For now, we don't have fortune tier in context
    // In real usage, this would be called with proper context
    this.chronicleService.logAction(
      today,
      action,
      this.id,
      'NEUTRAL', // Default, should be passed in context
      targetId,
      notes
    );
  }

  /**
   * Update internal states
   *
   * For gardening, this could update plant growth states.
   * Currently a no-op skeleton.
   */
  updateStates(): void {
    // Skeleton: no internal state to update yet
    // Future: update PlantingInstance progress based on actions
  }

  /**
   * Get actions to avoid based on fortune
   */
  getTabooActions(fortune: DailyFortune): ActionType[] {
    return fortune.tabooActions.filter(action =>
      GARDENING_ACTION_PRIORITIES.includes(action)
    );
  }
}

// ============================================================
// Singleton & Factory
// ============================================================

let activityInstance: GardeningActivity | null = null;

export function getGardeningActivity(): GardeningActivity {
  if (!activityInstance) {
    activityInstance = new GardeningActivity();
  }
  return activityInstance;
}

export function resetGardeningActivity(): void {
  activityInstance = null;
}
