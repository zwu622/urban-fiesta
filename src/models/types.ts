/**
 * Toody Domain Models
 *
 * All core types for the deterministic life-activity game.
 * NO RNG, NO STREAKS, NO PUNISHMENT, NO CURRENCY.
 */

// ============================================================
// ActionType - Fixed enum of all possible gardening actions
// ============================================================
export const ActionType = {
  SOW: 'SOW',
  SEEDLING: 'SEEDLING',
  TRANSPLANT: 'TRANSPLANT',
  WATER: 'WATER',
  FERTILIZE: 'FERTILIZE',
  LOOSEN_SOIL: 'LOOSEN_SOIL',
  WEED: 'WEED',
  PRUNE: 'PRUNE',
  TRAIN: 'TRAIN',
  MULCH: 'MULCH',
  PEST_CHECK: 'PEST_CHECK',
  HARVEST: 'HARVEST',
  ORGANIZE: 'ORGANIZE',
} as const;

export type ActionType = (typeof ActionType)[keyof typeof ActionType];

export const ALL_ACTION_TYPES: ActionType[] = Object.values(ActionType);

// ============================================================
// FortuneTier - Daily fortune classification
// ============================================================
export const FortuneTier = {
  GREAT: 'GREAT',
  GOOD: 'GOOD',
  NEUTRAL: 'NEUTRAL',
  AVOID: 'AVOID',
} as const;

export type FortuneTier = (typeof FortuneTier)[keyof typeof FortuneTier];

// ============================================================
// SpecialDayFlag - Flags for special calendar days
// ============================================================
export const SpecialDayFlag = {
  SOLAR_TERM: 'SOLAR_TERM',
  LUNAR_NEW_YEAR: 'LUNAR_NEW_YEAR',
  FESTIVAL: 'FESTIVAL',
  ECLIPSE: 'ECLIPSE',
} as const;

export type SpecialDayFlag = (typeof SpecialDayFlag)[keyof typeof SpecialDayFlag];

// ============================================================
// EarthworkLevel - User preference for earthwork intensity
// ============================================================
export const EarthworkLevel = {
  LIGHT: 'LIGHT',
  HEAVY: 'HEAVY',
} as const;

export type EarthworkLevel = (typeof EarthworkLevel)[keyof typeof EarthworkLevel];

// ============================================================
// DailyFortune - The core daily state object
// ============================================================
export interface DailyFortune {
  /** Local date in YYYY-MM-DD format */
  date: string;
  /** Lunar date representation */
  lunarDate: string;
  /** Current solar term if applicable */
  solarTerm?: string;
  /** Overall fortune tier for the day */
  fortuneTier: FortuneTier;
  /** Actions recommended for this day */
  recommendedActions: ActionType[];
  /** Actions to avoid on this day */
  tabooActions: ActionType[];
  /** Commentary text identifier */
  commentaryId: string;
  /** Special day flags */
  flags?: SpecialDayFlag[];
}

// ============================================================
// UserSettings - User preferences (single row in DB)
// ============================================================
export interface UserSettings {
  /** IANA timezone string, e.g., "America/Los_Angeles" */
  timezone: string;
  /** Measurement units */
  units: 'metric' | 'imperial';
  /** Earthwork preference affecting recommendations */
  earthworkLevel: EarthworkLevel;
  /** Locale for text content */
  locale: string;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  timezone: 'UTC',
  units: 'metric',
  earthworkLevel: EarthworkLevel.LIGHT,
  locale: 'zh-CN',
};

// ============================================================
// ChronicleEntry - Daily memory log
// ============================================================
export interface ChronicleEntry {
  /** Local date in YYYY-MM-DD format */
  date: string;
  /** Activity type (e.g., "gardening") */
  activityType: string;
  /** Actions taken by user this day */
  actionsTaken: ActionType[];
  /** Fortune tier for reference */
  fortuneTier: FortuneTier;
  /** Summary text identifier */
  summaryTextId: string;
}

// ============================================================
// ActionLog - Individual action log entry
// ============================================================
export interface ActionLog {
  id?: number;
  /** Local date in YYYY-MM-DD format */
  date: string;
  /** Timestamp of action */
  timestamp: string;
  /** Action performed */
  action: ActionType;
  /** Activity type */
  activityType: string;
  /** Optional target (e.g., plant ID) */
  targetId?: string;
  /** Optional notes */
  notes?: string;
}

// ============================================================
// Environment - Current environmental context
// ============================================================
export interface Environment {
  /** Current local date in YYYY-MM-DD */
  date: string;
  /** Current local time in HH:MM:SS */
  time: string;
  /** Timezone */
  timezone: string;
  /** Optional location */
  location?: {
    latitude: number;
    longitude: number;
  };
  /** Optional weather (placeholder for future) */
  weather?: {
    condition: string;
    temperature?: number;
  };
}

// ============================================================
// Activity - Interface for activity modules
// ============================================================
export interface Activity {
  /** Activity identifier */
  readonly id: string;
  /** Display name */
  readonly name: string;

  /** Get suggested actions for today based on fortune and environment */
  getTodaySuggestions(fortune: DailyFortune, env: Environment): ActionType[];

  /** Log an action performed by user */
  logAction(action: ActionType, targetId?: string, notes?: string): void;

  /** Update internal states (called at end of day or on demand) */
  updateStates(): void;
}

// ============================================================
// Calendar Types - For lunar/solar term providers
// ============================================================
export interface LunarDate {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  /** String representation, e.g., "腊月初一" */
  display: string;
}

export interface SolarTerm {
  name: string;
  /** Chinese name */
  nameCN: string;
  /** Start date of this term */
  startDate: string;
}

export interface CalendarInfo {
  gregorianDate: string;
  lunarDate: LunarDate;
  solarTerm?: SolarTerm;
}

// ============================================================
// Rule Engine Types
// ============================================================
export interface ActionWeight {
  action: ActionType;
  weight: number;
}

export interface HuangliRule {
  id: string;
  /** Conditions for this rule to apply */
  conditions: {
    /** Lunar month range (1-12) */
    lunarMonths?: number[];
    /** Solar terms this applies to */
    solarTerms?: string[];
    /** Day of lunar month range */
    lunarDays?: number[];
    /** Earthwork level requirement */
    earthworkLevel?: EarthworkLevel;
  };
  /** Base fortune tier modifier (-2 to +2) */
  fortuneModifier: number;
  /** Action weights to add */
  recommendedWeights: ActionWeight[];
  /** Action weights to subtract (become taboo) */
  tabooWeights: ActionWeight[];
}

export interface RuleTable {
  version: string;
  rules: HuangliRule[];
  /** Base weights for all actions */
  baseWeights: ActionWeight[];
  /** Commentary templates */
  commentaries: Record<string, string>;
}

// ============================================================
// Cache Key Generation
// ============================================================
export interface FortuneCacheKey {
  date: string;
  timezone: string;
  settingsHash: string;
}

export function generateSettingsHash(settings: UserSettings): string {
  // Simple deterministic hash for settings
  const str = `${settings.earthworkLevel}:${settings.locale}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}
