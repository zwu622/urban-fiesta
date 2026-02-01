/**
 * Fortune Engine
 *
 * Deterministic rule engine for generating DailyFortune.
 * NO RNG - all outputs are derived from inputs via fixed rules.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import type {
  DailyFortune,
  UserSettings,
  CalendarInfo,
  RuleTable,
  HuangliRule,
  ActionWeight,
  ActionType,
  FortuneTier,
  FortuneCacheKey,
  SpecialDayFlag,
} from '../../models/types.js';
import {
  ALL_ACTION_TYPES,
  generateSettingsHash,
  FortuneTier as FortuneTierEnum,
  SpecialDayFlag as SpecialDayFlagEnum,
} from '../../models/types.js';
import { validateRuleTable } from '../../models/validators.js';
import { getCalendarProvider } from '../calendar/index.js';
import { getFortuneRepository } from '../../storage/repositories/fortune-repository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ============================================================
// Rule Table Loading
// ============================================================

let cachedRuleTable: RuleTable | null = null;

/**
 * Load rule table from JSON file
 */
export function loadRuleTable(path?: string): RuleTable {
  if (cachedRuleTable && !path) {
    return cachedRuleTable;
  }

  const rulePath = path || join(__dirname, '../../rules/huangli_rules_v1.json');
  const content = readFileSync(rulePath, 'utf-8');
  const data = JSON.parse(content);
  const ruleTable = validateRuleTable(data);

  if (!path) {
    cachedRuleTable = ruleTable;
  }

  return ruleTable;
}

/**
 * Clear cached rule table (for testing)
 */
export function clearRuleTableCache(): void {
  cachedRuleTable = null;
}

// ============================================================
// Fortune Generation
// ============================================================

export interface FortuneEngineInput {
  /** Gregorian date in YYYY-MM-DD format */
  gregorianDate: string;
  /** User's timezone */
  timezone: string;
  /** User settings */
  settings: UserSettings;
  /** Optional: pre-computed calendar info */
  calendarInfo?: CalendarInfo;
}

export interface FortuneEngineResult {
  fortune: DailyFortune;
  fromCache: boolean;
  cacheKey: FortuneCacheKey;
}

/**
 * Main fortune engine class
 */
export class FortuneEngine {
  private ruleTable: RuleTable;

  constructor(ruleTable?: RuleTable) {
    this.ruleTable = ruleTable || loadRuleTable();
  }

  /**
   * Generate or retrieve cached DailyFortune
   */
  getDailyFortune(input: FortuneEngineInput): FortuneEngineResult {
    const cacheKey: FortuneCacheKey = {
      date: input.gregorianDate,
      timezone: input.timezone,
      settingsHash: generateSettingsHash(input.settings),
    };

    // Check cache first
    const repo = getFortuneRepository();
    const cached = repo.getCached(cacheKey);

    if (cached) {
      return {
        fortune: cached,
        fromCache: true,
        cacheKey,
      };
    }

    // Generate new fortune
    const fortune = this.generateFortune(input);

    // Cache it
    repo.cache(cacheKey, fortune);

    return {
      fortune,
      fromCache: false,
      cacheKey,
    };
  }

  /**
   * Generate fortune (internal, always computes fresh)
   */
  private generateFortune(input: FortuneEngineInput): DailyFortune {
    // Get calendar info
    const calendarProvider = getCalendarProvider();
    const calendarInfo = input.calendarInfo || calendarProvider.getCalendarInfo(input.gregorianDate);

    // Find matching rules
    const matchingRules = this.findMatchingRules(calendarInfo, input.settings);

    // Calculate fortune tier
    const fortuneTier = this.calculateFortuneTier(matchingRules);

    // Calculate action weights
    const { recommended, taboo } = this.calculateActionWeights(matchingRules);

    // Get top recommended and taboo actions
    const recommendedActions = this.selectTopActions(recommended, 4);
    const tabooActions = this.selectTopActions(taboo, 3);

    // Generate commentary ID
    const commentaryId = this.selectCommentaryId(fortuneTier, calendarInfo);

    // Determine special flags
    const flags = this.determineFlags(calendarInfo);

    return {
      date: input.gregorianDate,
      lunarDate: calendarInfo.lunarDate.display,
      solarTerm: calendarInfo.solarTerm?.nameCN,
      fortuneTier,
      recommendedActions,
      tabooActions,
      commentaryId,
      flags: flags.length > 0 ? flags : undefined,
    };
  }

  /**
   * Find all rules that match current conditions
   */
  private findMatchingRules(calendar: CalendarInfo, settings: UserSettings): HuangliRule[] {
    return this.ruleTable.rules.filter(rule => {
      const conditions = rule.conditions;

      // Check solar term condition
      if (conditions.solarTerms && conditions.solarTerms.length > 0) {
        if (!calendar.solarTerm || !conditions.solarTerms.includes(calendar.solarTerm.name)) {
          return false;
        }
      }

      // Check lunar month condition
      if (conditions.lunarMonths && conditions.lunarMonths.length > 0) {
        if (!conditions.lunarMonths.includes(calendar.lunarDate.month)) {
          return false;
        }
      }

      // Check lunar day condition
      if (conditions.lunarDays && conditions.lunarDays.length > 0) {
        if (!conditions.lunarDays.includes(calendar.lunarDate.day)) {
          return false;
        }
      }

      // Check earthwork level condition
      if (conditions.earthworkLevel) {
        if (conditions.earthworkLevel !== settings.earthworkLevel) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Calculate fortune tier from rule modifiers
   * Deterministic: sum of modifiers mapped to tier
   */
  private calculateFortuneTier(rules: HuangliRule[]): FortuneTier {
    const totalModifier = rules.reduce((sum, rule) => sum + rule.fortuneModifier, 0);

    // Map modifier sum to tier (deterministic thresholds)
    if (totalModifier >= 2) {
      return FortuneTierEnum.GREAT;
    } else if (totalModifier >= 1) {
      return FortuneTierEnum.GOOD;
    } else if (totalModifier >= -1) {
      return FortuneTierEnum.NEUTRAL;
    } else {
      return FortuneTierEnum.AVOID;
    }
  }

  /**
   * Calculate action weights from rules
   */
  private calculateActionWeights(rules: HuangliRule[]): {
    recommended: Map<ActionType, number>;
    taboo: Map<ActionType, number>;
  } {
    // Start with base weights
    const recommended = new Map<ActionType, number>();
    const taboo = new Map<ActionType, number>();

    // Initialize with base weights
    for (const base of this.ruleTable.baseWeights) {
      recommended.set(base.action, base.weight);
    }

    // Apply rule weights
    for (const rule of rules) {
      // Add recommended weights
      for (const weight of rule.recommendedWeights) {
        const current = recommended.get(weight.action) || 0;
        recommended.set(weight.action, current + weight.weight);
      }

      // Add taboo weights
      for (const weight of rule.tabooWeights) {
        const current = taboo.get(weight.action) || 0;
        taboo.set(weight.action, current + weight.weight);
      }
    }

    // Remove taboo items from recommended
    for (const action of taboo.keys()) {
      recommended.delete(action);
    }

    return { recommended, taboo };
  }

  /**
   * Select top N actions from weight map
   * Deterministic: sort by weight DESC, then by action name ASC for stable tiebreak
   */
  private selectTopActions(weights: Map<ActionType, number>, count: number): ActionType[] {
    const entries = Array.from(weights.entries());

    // Sort by weight DESC, then by action name ASC (stable tiebreak)
    entries.sort((a, b) => {
      const weightDiff = b[1] - a[1];
      if (weightDiff !== 0) {
        return weightDiff;
      }
      // Stable tiebreak: alphabetical by action name
      return a[0].localeCompare(b[0]);
    });

    return entries.slice(0, count).map(([action]) => action);
  }

  /**
   * Select commentary ID based on tier and season
   */
  private selectCommentaryId(tier: FortuneTier, calendar: CalendarInfo): string {
    const commentaries = this.ruleTable.commentaries;
    const solarTerm = calendar.solarTerm?.name || '';

    // Determine season from solar term
    let season = 'default';
    if (['LiChun', 'YuShui', 'JingZhe', 'ChunFen', 'QingMing', 'GuYu'].includes(solarTerm)) {
      season = 'spring';
    } else if (['LiXia', 'XiaoMan', 'MangZhong', 'XiaZhi', 'XiaoShu', 'DaShu'].includes(solarTerm)) {
      season = 'summer';
    } else if (['LiQiu', 'ChuShu', 'BaiLu', 'QiuFen', 'HanLu', 'ShuangJiang'].includes(solarTerm)) {
      season = 'autumn';
    } else if (['LiDong', 'XiaoXue', 'DaXue', 'DongZhi', 'XiaoHan', 'DaHan'].includes(solarTerm)) {
      season = 'winter';
    }

    // Try tier + season specific
    const key = `${tier}_${season}`;
    if (commentaries[key]) {
      return key;
    }

    // Fall back to tier + default
    const defaultKey = `${tier}_default`;
    if (commentaries[defaultKey]) {
      return defaultKey;
    }

    // Final fallback
    return 'NEUTRAL_default';
  }

  /**
   * Determine special day flags
   */
  private determineFlags(calendar: CalendarInfo): SpecialDayFlag[] {
    const flags: SpecialDayFlag[] = [];

    // Check if on solar term start
    if (calendar.solarTerm) {
      const calendarProvider = getCalendarProvider();
      if (calendarProvider.solarTerm.isSolarTermStart(calendar.gregorianDate)) {
        flags.push(SpecialDayFlagEnum.SOLAR_TERM);
      }
    }

    // Check lunar new year (month 1, day 1)
    if (calendar.lunarDate.month === 1 && calendar.lunarDate.day === 1) {
      flags.push(SpecialDayFlagEnum.LUNAR_NEW_YEAR);
    }

    return flags;
  }

  /**
   * Get commentary text for an ID
   */
  getCommentaryText(commentaryId: string): string {
    return this.ruleTable.commentaries[commentaryId] || '今日运势一般。';
  }
}

// ============================================================
// Singleton Instance
// ============================================================

let engineInstance: FortuneEngine | null = null;

/**
 * Get fortune engine singleton
 */
export function getFortuneEngine(): FortuneEngine {
  if (!engineInstance) {
    engineInstance = new FortuneEngine();
  }
  return engineInstance;
}

/**
 * Reset fortune engine (for testing)
 */
export function resetFortuneEngine(): void {
  engineInstance = null;
  clearRuleTableCache();
}
