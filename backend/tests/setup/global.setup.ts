import { config } from 'dotenv';
import { resolve } from 'node:path';

export function setup() {
  // Ensure .env.test is loaded in the global setup process as well.
  config({ path: resolve(import.meta.dirname, '../../.env.test'), override: true });

  const dbUrl = process.env.DATABASE_URL ?? '';

  if (!dbUrl.includes('test')) {
    throw new Error(
      `[Safety Guard] DATABASE_URL does not identify a test database.\n` +
        `Current value points to: "${dbUrl.replace(/:[^:@]+@/, ':***@')}"\n` +
        `Tests must run against a database whose name contains "test".\n` +
        `Set DATABASE_URL in .env.test to a dedicated test database.`,
    );
  }
}
