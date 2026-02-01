/**
 * Calendar Module Index
 *
 * Provides lunar calendar and solar term functionality.
 *
 * ## Extending with Real Implementations
 *
 * To replace the stub provider with real calculations:
 *
 * 1. Install a lunar calendar library:
 *    ```
 *    npm install lunar-javascript
 *    # or
 *    npm install chinese-calendar
 *    ```
 *
 * 2. Create a new provider file (e.g., `real-provider.ts`) that implements
 *    the CalendarProvider interface.
 *
 * 3. Update this index to export your real provider instead of the stub.
 *
 * Example with lunar-javascript:
 * ```typescript
 * import { Solar, Lunar } from 'lunar-javascript';
 *
 * class RealLunarCalendarProvider implements LunarCalendarProvider {
 *   toLunar(gregorianDate: string): LunarDate {
 *     const solar = Solar.fromYmd(year, month, day);
 *     const lunar = solar.getLunar();
 *     return {
 *       year: lunar.getYear(),
 *       month: lunar.getMonth(),
 *       day: lunar.getDay(),
 *       isLeapMonth: lunar.isLeap(),
 *       display: lunar.toString(),
 *     };
 *   }
 *   // ... implement other methods
 * }
 * ```
 */

export * from './types.js';
export * from './stub-provider.js';

// Re-export the default provider factory
import { getStubCalendarProvider } from './stub-provider.js';
import type { CalendarProvider } from './types.js';

/**
 * Get the default calendar provider
 *
 * Currently returns the stub provider.
 * Replace this with a real implementation for production.
 */
export function getCalendarProvider(): CalendarProvider {
  return getStubCalendarProvider();
}
