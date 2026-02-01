/**
 * Runtime Validators using Zod
 *
 * Provides runtime validation for all domain models.
 */

import { z } from 'zod';
import {
  ActionType,
  FortuneTier,
  SpecialDayFlag,
  EarthworkLevel,
  ALL_ACTION_TYPES,
} from './types.js';

// ============================================================
// Primitive Validators
// ============================================================

/** YYYY-MM-DD date format */
export const DateStringSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}$/,
  'Date must be in YYYY-MM-DD format'
);

/** ISO 8601 timestamp */
export const TimestampSchema = z.string().datetime();

/** IANA timezone string */
export const TimezoneSchema = z.string().min(1);

// ============================================================
// Enum Validators
// ============================================================

export const ActionTypeSchema = z.enum([
  ActionType.SOW,
  ActionType.SEEDLING,
  ActionType.TRANSPLANT,
  ActionType.WATER,
  ActionType.FERTILIZE,
  ActionType.LOOSEN_SOIL,
  ActionType.WEED,
  ActionType.PRUNE,
  ActionType.TRAIN,
  ActionType.MULCH,
  ActionType.PEST_CHECK,
  ActionType.HARVEST,
  ActionType.ORGANIZE,
]);

export const FortuneTierSchema = z.enum([
  FortuneTier.GREAT,
  FortuneTier.GOOD,
  FortuneTier.NEUTRAL,
  FortuneTier.AVOID,
]);

export const SpecialDayFlagSchema = z.enum([
  SpecialDayFlag.SOLAR_TERM,
  SpecialDayFlag.LUNAR_NEW_YEAR,
  SpecialDayFlag.FESTIVAL,
  SpecialDayFlag.ECLIPSE,
]);

export const EarthworkLevelSchema = z.enum([
  EarthworkLevel.LIGHT,
  EarthworkLevel.HEAVY,
]);

// ============================================================
// Domain Model Validators
// ============================================================

export const DailyFortuneSchema = z.object({
  date: DateStringSchema,
  lunarDate: z.string().min(1),
  solarTerm: z.string().optional(),
  fortuneTier: FortuneTierSchema,
  recommendedActions: z.array(ActionTypeSchema),
  tabooActions: z.array(ActionTypeSchema),
  commentaryId: z.string().min(1),
  flags: z.array(SpecialDayFlagSchema).optional(),
});

export const UserSettingsSchema = z.object({
  timezone: TimezoneSchema,
  units: z.enum(['metric', 'imperial']),
  earthworkLevel: EarthworkLevelSchema,
  locale: z.string().min(2),
});

export const ChronicleEntrySchema = z.object({
  date: DateStringSchema,
  activityType: z.string().min(1),
  actionsTaken: z.array(ActionTypeSchema),
  fortuneTier: FortuneTierSchema,
  summaryTextId: z.string().min(1),
});

export const ActionLogSchema = z.object({
  id: z.number().optional(),
  date: DateStringSchema,
  timestamp: z.string(),
  action: ActionTypeSchema,
  activityType: z.string().min(1),
  targetId: z.string().optional(),
  notes: z.string().optional(),
});

export const EnvironmentSchema = z.object({
  date: DateStringSchema,
  time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  timezone: TimezoneSchema,
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }).optional(),
  weather: z.object({
    condition: z.string(),
    temperature: z.number().optional(),
  }).optional(),
});

// ============================================================
// Rule Engine Validators
// ============================================================

export const ActionWeightSchema = z.object({
  action: ActionTypeSchema,
  weight: z.number(),
});

export const HuangliRuleSchema = z.object({
  id: z.string().min(1),
  conditions: z.object({
    lunarMonths: z.array(z.number().min(1).max(12)).optional(),
    solarTerms: z.array(z.string()).optional(),
    lunarDays: z.array(z.number().min(1).max(30)).optional(),
    earthworkLevel: EarthworkLevelSchema.optional(),
  }),
  fortuneModifier: z.number().min(-2).max(2),
  recommendedWeights: z.array(ActionWeightSchema),
  tabooWeights: z.array(ActionWeightSchema),
});

export const RuleTableSchema = z.object({
  version: z.string(),
  rules: z.array(HuangliRuleSchema),
  baseWeights: z.array(ActionWeightSchema),
  commentaries: z.record(z.string()),
});

// ============================================================
// Calendar Validators
// ============================================================

export const LunarDateSchema = z.object({
  year: z.number(),
  month: z.number().min(1).max(12),
  day: z.number().min(1).max(30),
  isLeapMonth: z.boolean(),
  display: z.string(),
});

export const SolarTermSchema = z.object({
  name: z.string(),
  nameCN: z.string(),
  startDate: DateStringSchema,
});

export const CalendarInfoSchema = z.object({
  gregorianDate: DateStringSchema,
  lunarDate: LunarDateSchema,
  solarTerm: SolarTermSchema.optional(),
});

// ============================================================
// Validation Helpers
// ============================================================

export function validateDailyFortune(data: unknown) {
  return DailyFortuneSchema.parse(data);
}

export function validateUserSettings(data: unknown) {
  return UserSettingsSchema.parse(data);
}

export function validateChronicleEntry(data: unknown) {
  return ChronicleEntrySchema.parse(data);
}

export function validateActionLog(data: unknown) {
  return ActionLogSchema.parse(data);
}

export function validateRuleTable(data: unknown) {
  return RuleTableSchema.parse(data);
}

export function isValidActionType(value: string): value is ActionType {
  return ALL_ACTION_TYPES.includes(value as ActionType);
}
