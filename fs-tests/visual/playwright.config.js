// Visual regression of the core components. They are rendered with a neutral theme that only exists here, so theme work never moves these pictures.
//   npm run test:visual                          compare
//   npm run test:visual -- --update-snapshots    write new baselines (after a design decision, never to silence a failure)
import path from 'node:path';
import { defineConfig } from '@playwright/test';

const HERE = import.meta.dirname;
const REPORT_DIR = path.resolve(process.env.FS_VISUAL_REPORT || path.join(HERE, '../../test-results/visual'));
const SNAPSHOTS = path.resolve(process.env.FS_VISUAL_SNAPSHOTS || path.join(HERE, 'baselines'));
const PORT = Number(process.env.FS_PORT || 4108);

export default defineConfig({
  testDir: HERE,
  outputDir: path.join(REPORT_DIR, 'artifacts'),
  snapshotPathTemplate: `${SNAPSHOTS}/{projectName}/{arg}{ext}`,
  updateSnapshots: 'none', // a missing baseline is a failure, not a new truth
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: Number(process.env.FS_VISUAL_WORKERS || (process.env.CI ? 2 : 3)),
  timeout: 30_000,
  expect: { timeout: 8_000, toHaveScreenshot: { maxDiffPixels: 0, threshold: 0.05, animations: 'disabled', caret: 'hide', scale: 'css' } },
  reporter: [['list'], ['json', { outputFile: path.join(REPORT_DIR, 'report.json') }]],
  use: {
    browserName: 'chromium', baseURL: `http://127.0.0.1:${PORT}`, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce', timezoneId: 'Asia/Riyadh', locale: 'en-GB',
    screenshot: 'off', video: 'off', trace: 'off',
    launchOptions: { args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb', '--hide-scrollbars'] },
  },
  projects: [390, 768, 1280].map((width) => ({ name: String(width), use: { viewport: { width, height: 900 } } })),
  webServer: { command: 'node fixture/server.js', cwd: HERE, env: { ...process.env, FS_PORT: String(PORT), TZ: 'Asia/Riyadh' }, url: `http://127.0.0.1:${PORT}/healthz`, timeout: 30_000, reuseExistingServer: false, stdout: 'ignore', stderr: 'pipe', gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 } },
});
