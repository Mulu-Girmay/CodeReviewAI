import { defineConfig } from 'vitest/config';
import { config } from 'dotenv';
import { resolve } from 'node:path';

// Load .env.test before Vitest resolves any test modules.
// This ensures environment.ts sees the test values when it runs at import time.
config({ path: resolve(import.meta.dirname, '.env.test'), override: true });

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    include: ['tests/**/*.test.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
    clearMocks: true,
    restoreMocks: true,
    setupFiles: ['./tests/setup/integration.setup.ts'],
    globalSetup: ['./tests/setup/global.setup.ts'],
  },
});
