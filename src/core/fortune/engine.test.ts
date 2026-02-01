/**
 * Fortune Engine Tests
 *
 * Verifies deterministic behavior of the fortune engine.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { FortuneEngine, resetFortuneEngine } from './engine.js';
import { resetDatabase, getDatabase } from '../../storage/db.js';
import { runMigrations } from '../../storage/migrate.js';
import type { UserSettings } from '../../models/types.js';
import { EarthworkLevel } from '../../models/types.js';

const TEST_SETTINGS: UserSettings = {
  timezone: 'UTC',
  units: 'metric',
  earthworkLevel: EarthworkLevel.LIGHT,
  locale: 'zh-CN',
};

describe('FortuneEngine', () => {
  beforeEach(() => {
    // Reset for each test
    resetDatabase();
    resetFortuneEngine();

    // Initialize in-memory database
    getDatabase({ inMemory: true });
    runMigrations();
  });

  it('should generate deterministic fortune for same input', () => {
    const engine = new FortuneEngine();

    const result1 = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: TEST_SETTINGS,
    });

    const result2 = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: TEST_SETTINGS,
    });

    // Second call should be from cache
    expect(result2.fromCache).toBe(true);

    // Fortunes should be identical
    expect(result1.fortune.date).toBe(result2.fortune.date);
    expect(result1.fortune.fortuneTier).toBe(result2.fortune.fortuneTier);
    expect(result1.fortune.recommendedActions).toEqual(result2.fortune.recommendedActions);
    expect(result1.fortune.tabooActions).toEqual(result2.fortune.tabooActions);
  });

  it('should generate different fortune for different dates', () => {
    const engine = new FortuneEngine();

    const result1 = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: TEST_SETTINGS,
    });

    const result2 = engine.getDailyFortune({
      gregorianDate: '2026-06-15',
      timezone: 'UTC',
      settings: TEST_SETTINGS,
    });

    // Different dates should produce different results
    expect(result1.fortune.date).not.toBe(result2.fortune.date);

    // Both should have valid structure
    expect(result1.fortune.recommendedActions.length).toBeGreaterThan(0);
    expect(result2.fortune.recommendedActions.length).toBeGreaterThan(0);
  });

  it('should include lunar date in fortune', () => {
    const engine = new FortuneEngine();

    const result = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: TEST_SETTINGS,
    });

    expect(result.fortune.lunarDate).toBeDefined();
    expect(result.fortune.lunarDate.length).toBeGreaterThan(0);
  });

  it('should respect earthwork level setting', () => {
    const engine = new FortuneEngine();

    const lightSettings: UserSettings = {
      ...TEST_SETTINGS,
      earthworkLevel: EarthworkLevel.LIGHT,
    };

    const heavySettings: UserSettings = {
      ...TEST_SETTINGS,
      earthworkLevel: EarthworkLevel.HEAVY,
    };

    const resultLight = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: lightSettings,
    });

    const resultHeavy = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: heavySettings,
    });

    // Both should generate valid fortunes
    expect(resultLight.fortune.fortuneTier).toBeDefined();
    expect(resultHeavy.fortune.fortuneTier).toBeDefined();

    // They should be cached separately (different settings hash)
    expect(resultLight.cacheKey.settingsHash).not.toBe(resultHeavy.cacheKey.settingsHash);
  });

  it('should produce valid fortune tier', () => {
    const engine = new FortuneEngine();

    const result = engine.getDailyFortune({
      gregorianDate: '2026-01-31',
      timezone: 'UTC',
      settings: TEST_SETTINGS,
    });

    const validTiers = ['GREAT', 'GOOD', 'NEUTRAL', 'AVOID'];
    expect(validTiers).toContain(result.fortune.fortuneTier);
  });

  it('should not include RNG in fortune generation', () => {
    // Run multiple times to verify no randomness
    const engine = new FortuneEngine();
    const results: string[] = [];

    for (let i = 0; i < 5; i++) {
      resetDatabase();
      getDatabase({ inMemory: true });
      runMigrations();

      const result = engine.getDailyFortune({
        gregorianDate: '2026-03-15',
        timezone: 'America/New_York',
        settings: TEST_SETTINGS,
      });

      results.push(JSON.stringify(result.fortune));
    }

    // All results should be identical
    const first = results[0];
    expect(results.every(r => r === first)).toBe(true);
  });
});
