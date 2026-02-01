/**
 * Calendar Provider Types
 *
 * Interfaces for lunar calendar and solar term providers.
 * These are designed to be swappable - stub implementations can be
 * replaced with real calculations later.
 */

import type { LunarDate, SolarTerm, CalendarInfo } from '../../models/types.js';

/**
 * Provider interface for lunar calendar calculations
 */
export interface LunarCalendarProvider {
  /**
   * Convert Gregorian date to Lunar date
   * @param gregorianDate Date in YYYY-MM-DD format
   */
  toLunar(gregorianDate: string): LunarDate;

  /**
   * Convert Lunar date to Gregorian date
   */
  toGregorian(lunarYear: number, lunarMonth: number, lunarDay: number, isLeapMonth?: boolean): string;

  /**
   * Get lunar month name in Chinese
   */
  getMonthName(month: number, isLeapMonth?: boolean): string;

  /**
   * Get lunar day name in Chinese
   */
  getDayName(day: number): string;
}

/**
 * Provider interface for solar term (节气) calculations
 */
export interface SolarTermProvider {
  /**
   * Get current solar term for a given date
   * Returns undefined if date is not within any solar term
   */
  getSolarTerm(gregorianDate: string): SolarTerm | undefined;

  /**
   * Get all solar terms for a year
   */
  getSolarTermsForYear(year: number): SolarTerm[];

  /**
   * Check if date falls on the start of a solar term
   */
  isSolarTermStart(gregorianDate: string): boolean;
}

/**
 * Combined calendar provider interface
 */
export interface CalendarProvider {
  readonly lunar: LunarCalendarProvider;
  readonly solarTerm: SolarTermProvider;

  /**
   * Get full calendar info for a date
   */
  getCalendarInfo(gregorianDate: string): CalendarInfo;
}

/**
 * Factory function type for creating providers
 */
export type CalendarProviderFactory = () => CalendarProvider;
