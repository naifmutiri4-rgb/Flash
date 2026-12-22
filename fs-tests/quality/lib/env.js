// Environment of the quality suite. Every value can be overridden; the defaults never touch another suite's database or port.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const PORT = Number(process.env.FS_PORT || 4109);
export const DATA_DIR = path.resolve(process.env.FS_DATA_DIR || path.join(os.tmpdir(), `fs-quality-${PORT}`));
export const STATE_FILE = path.join(DATA_DIR, 'quality-state.json');
export const REPORT_DIR = path.resolve(process.env.FS_QUALITY_REPORT || path.join(ROOT, 'test-results', 'quality'));

export const serverEnv = () => ({
  ...process.env,
  FS_ENV: 'development',
  FS_DB_NAME: process.env.FS_DB_NAME || 'fs_quality',
  FS_PORT: String(PORT), PORT: String(PORT), FS_PUBLIC_PORT: String(PORT),
  FS_DATA_DIR: DATA_DIR, FS_UPLOAD_DIR: path.join(DATA_DIR, 'uploads'),
  FS_LOG_LEVEL: process.env.FS_LOG_LEVEL || 'warn',
  FS_RATE_MULTIPLIER: '1000',
  FS_ORDER_TTL_MIN: '600',
});
export const origin = (host) => `http://${host}.localhost:${PORT}`;
