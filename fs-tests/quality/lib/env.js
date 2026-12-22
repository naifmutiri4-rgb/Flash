// Environment of the quality suite. Every value can be overridden; the defaults never touch another suite's database or port.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
/**
 * Every shard owns a database, a port, a data folder and a report, so shards can run beside each other on one machine or on several.
 * The value goes into the environment because the workers and the server are separate processes that do not see --shard.
 */
const flag = process.argv.join(' ').match(/--shard[= ](\d+\/\d+)/)?.[1];
if (flag) process.env.FS_QUALITY_SHARD = flag;
export const SHARD = Number((process.env.FS_QUALITY_SHARD || '').split('/')[0]) || 0;
const own = SHARD ? `shard-${SHARD}` : '';

export const PORT = Number(process.env.FS_PORT || 4109) + (SHARD ? SHARD - 1 : 0);
export const DATA_DIR = path.resolve(process.env.FS_DATA_DIR || path.join(os.tmpdir(), 'fs-quality'), own);
export const STATE_FILE = path.join(DATA_DIR, 'quality-state.json');
export const REPORT_DIR = path.resolve(process.env.FS_QUALITY_REPORT || path.join(ROOT, 'test-results', 'quality'), own);

export const serverEnv = () => ({
  ...process.env,
  FS_ENV: 'development',
  FS_DB_NAME: (process.env.FS_DB_NAME || 'fs_quality') + (SHARD ? `_s${SHARD}` : ''),
  FS_PORT: String(PORT), PORT: String(PORT), FS_PUBLIC_PORT: String(PORT),
  FS_DATA_DIR: DATA_DIR, FS_UPLOAD_DIR: path.join(DATA_DIR, 'uploads'),
  FS_LOG_LEVEL: process.env.FS_LOG_LEVEL || 'warn',
  FS_RATE_MULTIPLIER: '1000',
  FS_ORDER_TTL_MIN: '600',
});
/** '' is the platform's own host. */
export const origin = (host) => `http://${host && `${host}.`}localhost:${PORT}`;
