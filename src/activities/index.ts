/**
 * Activities Index
 *
 * All activity modules are registered here.
 * Future activities (Foraging, Fishing, etc.) should follow
 * the same pattern as Gardening.
 */

export * from './gardening/index.js';

import type { Activity } from '../models/types.js';
import { getGardeningActivity } from './gardening/index.js';

/**
 * Activity registry
 */
const activityRegistry = new Map<string, () => Activity>();

// Register activities
activityRegistry.set('gardening', getGardeningActivity);

/**
 * Get an activity by ID
 */
export function getActivity(id: string): Activity | undefined {
  const factory = activityRegistry.get(id);
  return factory?.();
}

/**
 * Get all registered activity IDs
 */
export function getActivityIds(): string[] {
  return Array.from(activityRegistry.keys());
}

/**
 * Register a new activity
 */
export function registerActivity(id: string, factory: () => Activity): void {
  activityRegistry.set(id, factory);
}
