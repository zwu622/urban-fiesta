/**
 * Stub Calendar Provider
 *
 * A deterministic stub implementation for development and testing.
 * Uses simple calculations to simulate lunar calendar and solar terms.
 *
 * IMPORTANT: This is NOT astronomically accurate!
 * Replace with a real implementation (e.g., lunar-javascript, chinese-calendar)
 * for production use.
 */

import type {
  LunarCalendarProvider,
  SolarTermProvider,
  CalendarProvider,
} from './types.js';
import type { LunarDate, SolarTerm, CalendarInfo } from '../../models/types.js';

// ============================================================
// Lunar Calendar Stub
// ============================================================

const LUNAR_MONTH_NAMES = [
  '正月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '冬月', '腊月',
];

const LUNAR_DAY_NAMES = [
  '', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

/**
 * Simple deterministic hash for date
 * Used to generate pseudo-lunar dates without real calculations
 */
function hashDate(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

class StubLunarCalendarProvider implements LunarCalendarProvider {
  toLunar(gregorianDate: string): LunarDate {
    // Parse date
    const [yearStr, monthStr, dayStr] = gregorianDate.split('-');
    const year = parseInt(yearStr ?? '2026', 10);
    const month = parseInt(monthStr ?? '1', 10);
    const day = parseInt(dayStr ?? '1', 10);

    // Simple approximation: lunar calendar is ~21-50 days behind
    // This is a STUB - not astronomically accurate
    const hash = hashDate(gregorianDate);
    const offset = 21 + (hash % 30); // Variable offset

    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() - offset);

    const lunarMonth = ((date.getMonth()) % 12) + 1;
    const lunarDay = ((day + hash) % 29) + 1;
    const lunarYear = date.getFullYear();

    // Determine leap month (simplified: ~every 3 years, month 4 or 5)
    const isLeapMonth = (lunarYear % 3 === 0) && (lunarMonth === 4 || lunarMonth === 5) && (hash % 10 < 3);

    return {
      year: lunarYear,
      month: lunarMonth,
      day: lunarDay,
      isLeapMonth,
      display: this.formatDisplay(lunarMonth, lunarDay, isLeapMonth),
    };
  }

  toGregorian(lunarYear: number, lunarMonth: number, lunarDay: number, isLeapMonth = false): string {
    // Simple reverse approximation
    const offset = 30;
    const date = new Date(lunarYear, lunarMonth - 1 + 1, lunarDay + offset);
    return date.toISOString().split('T')[0] ?? '';
  }

  getMonthName(month: number, isLeapMonth = false): string {
    const name = LUNAR_MONTH_NAMES[month - 1] ?? '未知月';
    return isLeapMonth ? `闰${name}` : name;
  }

  getDayName(day: number): string {
    return LUNAR_DAY_NAMES[day] ?? '未知日';
  }

  private formatDisplay(month: number, day: number, isLeapMonth: boolean): string {
    return `${this.getMonthName(month, isLeapMonth)}${this.getDayName(day)}`;
  }
}

// ============================================================
// Solar Term Stub
// ============================================================

/**
 * 24 Solar Terms with approximate start dates
 * These are fixed dates for simplicity - real dates vary slightly each year
 */
const SOLAR_TERMS: Array<{ name: string; nameCN: string; month: number; day: number }> = [
  { name: 'LiChun', nameCN: '立春', month: 2, day: 4 },
  { name: 'YuShui', nameCN: '雨水', month: 2, day: 19 },
  { name: 'JingZhe', nameCN: '惊蛰', month: 3, day: 6 },
  { name: 'ChunFen', nameCN: '春分', month: 3, day: 21 },
  { name: 'QingMing', nameCN: '清明', month: 4, day: 5 },
  { name: 'GuYu', nameCN: '谷雨', month: 4, day: 20 },
  { name: 'LiXia', nameCN: '立夏', month: 5, day: 6 },
  { name: 'XiaoMan', nameCN: '小满', month: 5, day: 21 },
  { name: 'MangZhong', nameCN: '芒种', month: 6, day: 6 },
  { name: 'XiaZhi', nameCN: '夏至', month: 6, day: 21 },
  { name: 'XiaoShu', nameCN: '小暑', month: 7, day: 7 },
  { name: 'DaShu', nameCN: '大暑', month: 7, day: 23 },
  { name: 'LiQiu', nameCN: '立秋', month: 8, day: 8 },
  { name: 'ChuShu', nameCN: '处暑', month: 8, day: 23 },
  { name: 'BaiLu', nameCN: '白露', month: 9, day: 8 },
  { name: 'QiuFen', nameCN: '秋分', month: 9, day: 23 },
  { name: 'HanLu', nameCN: '寒露', month: 10, day: 8 },
  { name: 'ShuangJiang', nameCN: '霜降', month: 10, day: 24 },
  { name: 'LiDong', nameCN: '立冬', month: 11, day: 8 },
  { name: 'XiaoXue', nameCN: '小雪', month: 11, day: 22 },
  { name: 'DaXue', nameCN: '大雪', month: 12, day: 7 },
  { name: 'DongZhi', nameCN: '冬至', month: 12, day: 22 },
  { name: 'XiaoHan', nameCN: '小寒', month: 1, day: 6 },
  { name: 'DaHan', nameCN: '大寒', month: 1, day: 20 },
];

class StubSolarTermProvider implements SolarTermProvider {
  getSolarTerm(gregorianDate: string): SolarTerm | undefined {
    const [yearStr, monthStr, dayStr] = gregorianDate.split('-');
    const year = parseInt(yearStr ?? '2026', 10);
    const month = parseInt(monthStr ?? '1', 10);
    const day = parseInt(dayStr ?? '1', 10);

    // Find current solar term (the most recent one that started)
    const terms = this.getSolarTermsForYear(year);

    // Find the term that this date falls within
    for (let i = terms.length - 1; i >= 0; i--) {
      const term = terms[i]!;
      if (gregorianDate >= term.startDate) {
        // Check if within ~15 days of this term
        const termStart = new Date(term.startDate);
        const currentDate = new Date(gregorianDate);
        const daysDiff = Math.floor((currentDate.getTime() - termStart.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff < 15) {
          return term;
        }
      }
    }

    // Check previous year's last term
    const prevYearTerms = this.getSolarTermsForYear(year - 1);
    const lastTerm = prevYearTerms[prevYearTerms.length - 1];
    if (lastTerm && gregorianDate >= lastTerm.startDate) {
      return lastTerm;
    }

    return undefined;
  }

  getSolarTermsForYear(year: number): SolarTerm[] {
    return SOLAR_TERMS.map(term => ({
      name: term.name,
      nameCN: term.nameCN,
      startDate: `${year}-${String(term.month).padStart(2, '0')}-${String(term.day).padStart(2, '0')}`,
    })).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }

  isSolarTermStart(gregorianDate: string): boolean {
    const [yearStr, monthStr, dayStr] = gregorianDate.split('-');
    const year = parseInt(yearStr ?? '2026', 10);
    const month = parseInt(monthStr ?? '1', 10);
    const day = parseInt(dayStr ?? '1', 10);

    return SOLAR_TERMS.some(term => term.month === month && term.day === day);
  }
}

// ============================================================
// Combined Provider
// ============================================================

class StubCalendarProvider implements CalendarProvider {
  readonly lunar: LunarCalendarProvider;
  readonly solarTerm: SolarTermProvider;

  constructor() {
    this.lunar = new StubLunarCalendarProvider();
    this.solarTerm = new StubSolarTermProvider();
  }

  getCalendarInfo(gregorianDate: string): CalendarInfo {
    return {
      gregorianDate,
      lunarDate: this.lunar.toLunar(gregorianDate),
      solarTerm: this.solarTerm.getSolarTerm(gregorianDate),
    };
  }
}

// ============================================================
// Factory & Singleton
// ============================================================

let providerInstance: CalendarProvider | null = null;

/**
 * Get the stub calendar provider (singleton)
 */
export function getStubCalendarProvider(): CalendarProvider {
  if (!providerInstance) {
    providerInstance = new StubCalendarProvider();
  }
  return providerInstance;
}

/**
 * Create a new stub calendar provider instance
 */
export function createStubCalendarProvider(): CalendarProvider {
  return new StubCalendarProvider();
}

// Export classes for testing
export { StubLunarCalendarProvider, StubSolarTermProvider, StubCalendarProvider };
