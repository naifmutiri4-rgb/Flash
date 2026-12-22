import path from 'node:path';
import { defineConfig } from '@playwright/test';
import { PORT, REPORT_DIR } from './lib/env.js';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.js',
  outputDir: path.join(REPORT_DIR, 'artifacts'),
  globalSetup: './global-setup.js',
  globalTeardown: './global-teardown.js',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0, // a flaky audit is a defect of the audit; retrying would hide it
  workers: Number(process.env.FS_QUALITY_WORKERS || (process.env.CI ? 2 : 3)),
  timeout: 60_000,
  expect: { timeout: 7_000 },
  reporter: [['line'], ['json', { outputFile: path.join(REPORT_DIR, 'report.json') }]],
  use: { browserName: 'chromium', locale: 'ar-SA', reducedMotion: 'no-preference', actionTimeout: 10_000, navigationTimeout: 20_000, screenshot: 'off', video: 'off', trace: 'off' },
  webServer: {
    command: 'node server.js', cwd: import.meta.dirname, port: PORT, timeout: 90_000,
    reuseExistingServer: false, gracefulShutdown: { signal: 'SIGTERM', timeout: 8_000 },
  },
});
