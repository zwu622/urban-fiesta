/**
 * Settings Repository
 *
 * Handles persistence of user settings (single row).
 */

import { getDatabase } from '../db.js';
import type { UserSettings, EarthworkLevel } from '../../models/types.js';
import { DEFAULT_USER_SETTINGS } from '../../models/types.js';
import { validateUserSettings } from '../../models/validators.js';

export class SettingsRepository {
  /**
   * Get user settings
   */
  get(): UserSettings {
    const db = getDatabase();

    const row = db.prepare(`
      SELECT timezone, units, earthwork_level, locale
      FROM user_settings
      WHERE id = 1
    `).get() as {
      timezone: string;
      units: string;
      earthwork_level: string;
      locale: string;
    } | undefined;

    if (!row) {
      return DEFAULT_USER_SETTINGS;
    }

    try {
      return validateUserSettings({
        timezone: row.timezone,
        units: row.units,
        earthworkLevel: row.earthwork_level,
        locale: row.locale,
      });
    } catch {
      return DEFAULT_USER_SETTINGS;
    }
  }

  /**
   * Update user settings
   */
  update(settings: Partial<UserSettings>): UserSettings {
    const db = getDatabase();
    const current = this.get();

    const updated = {
      ...current,
      ...settings,
    };

    db.prepare(`
      UPDATE user_settings SET
        timezone = ?,
        units = ?,
        earthwork_level = ?,
        locale = ?,
        updated_at = ?
      WHERE id = 1
    `).run(
      updated.timezone,
      updated.units,
      updated.earthworkLevel,
      updated.locale,
      new Date().toISOString()
    );

    return updated;
  }

  /**
   * Update timezone
   */
  setTimezone(timezone: string): void {
    this.update({ timezone });
  }

  /**
   * Update earthwork level
   */
  setEarthworkLevel(level: EarthworkLevel): void {
    this.update({ earthworkLevel: level });
  }

  /**
   * Reset to defaults
   */
  reset(): UserSettings {
    const db = getDatabase();

    db.prepare(`
      UPDATE user_settings SET
        timezone = ?,
        units = ?,
        earthwork_level = ?,
        locale = ?,
        updated_at = ?
      WHERE id = 1
    `).run(
      DEFAULT_USER_SETTINGS.timezone,
      DEFAULT_USER_SETTINGS.units,
      DEFAULT_USER_SETTINGS.earthworkLevel,
      DEFAULT_USER_SETTINGS.locale,
      new Date().toISOString()
    );

    return DEFAULT_USER_SETTINGS;
  }
}

// Singleton instance
let instance: SettingsRepository | null = null;

export function getSettingsRepository(): SettingsRepository {
  if (!instance) {
    instance = new SettingsRepository();
  }
  return instance;
}
