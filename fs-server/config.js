// Environment driven configuration. Production refuses to start on missing or weak values.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const withDb = (url, db) => { const u = new URL(url); u.pathname = `/${db}`; return u.toString(); };
/** Passwords printed in .env.example and the README. Anyone can read them, so production refuses them. */
const SAMPLE_PASSWORDS = ['fs_app_dev', 'fs_dev'];
const passwordOf = (url) => { try { return decodeURIComponent(new URL(url).password); } catch { return ''; } };
const flag = (v, d) => (v === undefined || v === '' ? d : /^(1|true|yes|on)$/i.test(v));
const int = (v, d) => { const n = Number(v); return v !== undefined && v !== '' && Number.isInteger(n) ? n : d; };

export function loadConfig(env = process.env, overrides = {}) {
  const mode = env.FS_ENV || 'development';
  if (!['development', 'test', 'production'].includes(mode)) throw new Error(`FS_ENV must be development|test|production, got "${mode}"`);
  const production = mode === 'production';
  const problems = [];
  const platformMode = env.FS_PLATFORM_MODE || 'private';
  if (!['private', 'open'].includes(platformMode)) throw new Error(`FS_PLATFORM_MODE must be private|open, got "${platformMode}"`);
  const need = (name, dev) => {
    if (env[name]) return env[name];
    if (production) { problems.push(`${name} is required in production`); return ''; }
    return dev;
  };
  const dbName = env.FS_DB_NAME || (mode === 'test' ? 'fs_test' : 'fs_dev');
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(dbName)) throw new Error('FS_DB_NAME must match [a-z_][a-z0-9_]*');
  const adminUrl = env.DATABASE_ADMIN_URL || (production ? '' : 'postgres://fs_admin:fs_dev@127.0.0.1:5432/postgres');
  const appUrl = need('DATABASE_APP_URL', 'postgres://fs_app:fs_app_dev@127.0.0.1:5432/postgres');
  const secret = need('FS_SECRET', 'fs-development-secret-do-not-use-in-production');
  if (production && secret && (secret.length < 32 || secret.startsWith('fs-development-secret'))) problems.push('FS_SECRET must be a random value of at least 32 characters');
  if (production) for (const [name, url] of [['DATABASE_APP_URL', appUrl], ['DATABASE_ADMIN_URL', adminUrl]]) if (SAMPLE_PASSWORDS.includes(passwordOf(url))) problems.push(`${name} still has the sample password from .env.example. Choose a new random one`);
  const rootDomain = (env.FS_ROOT_DOMAIN || 'localhost').toLowerCase();
  if (production && rootDomain === 'localhost') problems.push('FS_ROOT_DOMAIN is required in production');
  // Lets tests and local development receive webhooks on this machine. In production it would open the server's own network to merchants.
  const webhookAllowLoopback = flag(env.FS_WEBHOOK_ALLOW_LOOPBACK, false);
  if (production && webhookAllowLoopback) problems.push('FS_WEBHOOK_ALLOW_LOOPBACK must not be set in production');
  if (!production) {
    // Outside production the secret is public knowledge and sign-in codes are returned in the answer, so nothing but this machine may reach it.
    const why = [];
    if (!/^(localhost|[a-z0-9.-]+\.localhost|127(\.\d{1,3}){3})$/.test(rootDomain)) why.push(`FS_ROOT_DOMAIN is "${rootDomain}"`);
    if (env.FS_BIND && !/^(localhost|127(\.\d{1,3}){3}|::1)$/.test(env.FS_BIND)) why.push(`FS_BIND is "${env.FS_BIND}"`);
    if (flag(env.FS_TRUST_PROXY, false)) why.push('FS_TRUST_PROXY is set');
    if (why.length) problems.push(`FS_ENV is "${mode}", which is only for this machine, but ${why.join(' and ')}. Set FS_ENV=production`);
  }
  if (problems.length) throw new Error(`Invalid configuration:\n - ${problems.join('\n - ')}`);

  const port = int((env.FS_PORT || env.PORT), 4100);
  const trustProxy = flag(env.FS_TRUST_PROXY, false);
  const publicScheme = env.FS_PUBLIC_SCHEME || (production ? 'https' : 'http');
  const publicPort = env.FS_PUBLIC_PORT !== undefined ? env.FS_PUBLIC_PORT : (production ? '' : String(port));
  const dataDir = path.resolve(env.FS_DATA_DIR || path.join(ROOT, '.fs-data'));
  return {
    env: mode, production, port, platformMode,
    bind: env.FS_BIND || '127.0.0.1',
    rootDomain, publicScheme, publicPort, trustProxy, secret, dbName,
    adminUrl: adminUrl && withDb(adminUrl, 'postgres') && adminUrl,
    adminDbUrl: adminUrl && withDb(adminUrl, dbName),
    appDbUrl: appUrl && (env.FS_DB_NAME || !production ? withDb(appUrl, dbName) : appUrl),
    appPassword: appUrl ? decodeURIComponent(new URL(appUrl).password) : '',
    poolSize: int(env.FS_DB_POOL, 10),
    dataDir,
    uploadDir: path.resolve(env.FS_UPLOAD_DIR || path.join(dataDir, 'uploads')),
    jobs: flag(env.FS_JOBS, true), jobIntervalMs: int(env.FS_JOB_INTERVAL_MS, 15000),
    // Development only: limits are multiplied so UI work and E2E runs do not lock themselves out.
    rateMultiplier: production ? 1 : int(env.FS_RATE_MULTIPLIER, mode === 'test' ? 1 : 50),
    smsProvider: env.FS_SMS_PROVIDER || (production ? 'none' : 'console'),
    smsHttpUrl: env.FS_SMS_HTTP_URL || '', smsHttpToken: env.FS_SMS_HTTP_TOKEN || '', smsSender: env.FS_SMS_SENDER || '',
    orderTtlMin: int(env.FS_ORDER_TTL_MIN, 30), bookingTtlMin: int(env.FS_BOOKING_TTL_MIN, 15),
    maxOpenOrders: Math.max(1, int(env.FS_MAX_OPEN_ORDERS, 5)),   // unpaid orders one customer may have open in one store
    webhookAllowLoopback,
    logLevel: env.FS_LOG_LEVEL || (mode === 'test' ? 'silent' : 'info'),
    ...overrides,
  };
}

/** Public origin of a storefront host (slug host or custom domain) or of the admin host. */
export const originFor = (config, host) => `${config.publicScheme}://${host}${config.publicPort ? `:${config.publicPort}` : ''}`;
export const storeHost = (config, slug) => `${slug}.${config.rootDomain}`;
export const adminHost = (config) => `admin.${config.rootDomain}`;
