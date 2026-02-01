/**
 * Migration Runner
 *
 * Applies pending database migrations.
 */

import { getDatabase, getSchemaVersion, setSchemaVersion, transaction } from './db.js';
import { migrations, getLatestVersion } from './migrations/index.js';

export function runMigrations(): { applied: number[]; currentVersion: number } {
  const db = getDatabase();
  const currentVersion = getSchemaVersion();
  const latestVersion = getLatestVersion();

  const applied: number[] = [];

  if (currentVersion >= latestVersion) {
    console.log(`Database is up to date (version ${currentVersion})`);
    return { applied, currentVersion };
  }

  console.log(`Migrating from version ${currentVersion} to ${latestVersion}...`);

  for (const migration of migrations) {
    if (migration.version > currentVersion) {
      console.log(`Applying migration v${migration.version}...`);

      transaction(() => {
        migration.up();
        setSchemaVersion(migration.version);
      });

      applied.push(migration.version);
      console.log(`Migration v${migration.version} applied successfully`);
    }
  }

  const newVersion = getSchemaVersion();
  console.log(`Migration complete. Current version: ${newVersion}`);

  return { applied, currentVersion: newVersion };
}

export function rollbackMigration(): { rolledBack: number | null; currentVersion: number } {
  const currentVersion = getSchemaVersion();

  if (currentVersion === 0) {
    console.log('No migrations to rollback');
    return { rolledBack: null, currentVersion: 0 };
  }

  const migration = migrations.find(m => m.version === currentVersion);

  if (!migration) {
    throw new Error(`Migration v${currentVersion} not found`);
  }

  console.log(`Rolling back migration v${currentVersion}...`);

  transaction(() => {
    migration.down();
    // Remove version record
    const db = getDatabase();
    db.prepare('DELETE FROM schema_version WHERE version = ?').run(currentVersion);
  });

  const newVersion = getSchemaVersion();
  console.log(`Rollback complete. Current version: ${newVersion}`);

  return { rolledBack: currentVersion, currentVersion: newVersion };
}

// CLI entry point
if (process.argv[1]?.endsWith('migrate.ts') || process.argv[1]?.endsWith('migrate.js')) {
  const command = process.argv[2];

  if (command === 'down') {
    rollbackMigration();
  } else {
    runMigrations();
  }
}
