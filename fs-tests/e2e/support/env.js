// Environment of the e2e suite. Everything can be overridden; the defaults never touch another suite's database or port.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** Product code under test. FS_E2E_ROOT may point at a snapshot of the repository. */
export const ROOT = path.resolve(process.env.FS_E2E_ROOT || path.join(HERE, '../../..'));
export const PORT = Number(process.env.FS_PORT || 4107);
export const DB_NAME = process.env.FS_DB_NAME || 'fs_e2e';
export const DATA_DIR = path.resolve(process.env.FS_DATA_DIR || path.join(os.tmpdir(), `fs-e2e-${PORT}`));
export const REPORT_DIR = path.resolve(process.env.FS_E2E_REPORT || path.join(HERE, '../../../test-results/e2e'));
export const ADMIN_URL = process.env.DATABASE_ADMIN_URL || 'postgres://fs_admin:fs_dev@127.0.0.1:5432/postgres';
export const PASSWORD = 'fs-dev-password';
export const origin = (host) => `http://${host}.localhost:${PORT}`;

export const serverEnv = () => ({
  ...process.env,
  DATABASE_ADMIN_URL: ADMIN_URL,
  FS_ENV: 'development',
  FS_DB_NAME: DB_NAME,
  FS_PORT: String(PORT), PORT: String(PORT), FS_PUBLIC_PORT: String(PORT),
  FS_DATA_DIR: DATA_DIR, FS_UPLOAD_DIR: path.join(DATA_DIR, 'uploads'),
  FS_JOB_INTERVAL_MS: '1000', // a scheduled publish is really waited for
  FS_WEBHOOK_ALLOW_LOOPBACK: '1', // the automation journey receives its webhooks on this machine; production refuses this setting
  FS_LOG_LEVEL: process.env.FS_LOG_LEVEL || 'warn',
});
