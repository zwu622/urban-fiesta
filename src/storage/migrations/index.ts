/**
 * Migrations Index
 *
 * Registers all migrations in order.
 */

import * as v1 from './v1.js';

export interface Migration {
  version: number;
  up: () => void;
  down: () => void;
}

export const migrations: Migration[] = [
  { version: v1.VERSION, up: v1.up, down: v1.down },
];

export function getLatestVersion(): number {
  return migrations[migrations.length - 1]?.version ?? 0;
}
