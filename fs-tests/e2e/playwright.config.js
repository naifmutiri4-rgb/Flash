import path from 'node:path';
import { defineConfig } from '@playwright/test';
import { PORT, REPORT_DIR } from './support/env.js';

const DESKTOP_ONLY = ['admin/**/*.spec.js', 'security/**/*.spec.js', 'upgrade/**/*.spec.js'];

export default defineConfig({
  testDir: '.',
  outputDir: path.join(REPORT_DIR, 'artifacts'),
  fullyParallel: false, // tests of one file may share a store state; files run side by side
  forbidOnly: Boolean(process.env.CI),
  retries: 0, // a test that needs a second try has found something
  workers: Number(process.env.FS_E2E_WORKERS || (process.env.CI ? 2 : 3)),
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: [['list'], ['json', { outputFile: path.join(REPORT_DIR, 'report.json') }]],
  use: { browserName: 'chromium', actionTimeout: 10_000, navigationTimeout: 20_000, screenshot: 'only-on-failure', video: 'off', trace: 'off', timezoneId: 'Asia/Riyadh' },
  projects: [
    { name: 'mobile-390', testIgnore: DESKTOP_ONLY, use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'desktop-1280', use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: 'node support/serve.js', cwd: import.meta.dirname, url: `http://127.0.0.1:${PORT}/healthz`, timeout: 120_000,
    reuseExistingServer: false, stdout: 'ignore', stderr: 'pipe', gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
  },
});
