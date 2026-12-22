import { pathToFileURL } from 'node:url';
import { loadConfig } from './config.js';
import { createPool } from './db/pool.js';
import { createLogger } from './lib/log.js';
import { createServices } from './services/index.js';
import { createJobs } from './jobs/index.js';
import { createApp } from './http/app.js';

/** The UI packages are owned by other teams. Outside production a missing one answers 503 instead of stopping the API. */
async function loadUi(config, log) {
  const optional = async (spec) => {
    try { return await import(spec); } catch (e) {
      if (config.production) throw e;
      log.warn('package unavailable', { spec, reason: e.message }); return {};
    }
  };
  const [store, assets, admin] = [await optional('../fs-storefront/index.js'), await optional('../fs-storefront/assets.js'), await optional('../fs-admin/index.js')];
  // The public root page is an extra: without it the root host answers 404 in production and a plain note elsewhere.
  const platform = await import('../fs-storefront/platform/index.js').catch((e) => { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; return {}; });
  return { handlePlatform: platform.handlePlatform, handleStorefront: store.handleStorefront, renderSandboxPay: store.renderSandboxPay, serveAsset: store.serveAsset || assets.serveAsset, handleAdminPage: admin.handleAdminPage };
}

export async function startServer({ config = loadConfig(), log = createLogger(config.logLevel), port = config.port, jobs: runJobs = config.jobs, ...deps } = {}) {
  process.env.FS_UPLOAD_DIR = config.uploadDir;   // fs-storefront/assets.js serves uploads from here
  const pool = createPool(config);
  const role = (await pool.query('SELECT current_user AS u, rolsuper OR rolbypassrls AS unsafe FROM pg_roles WHERE rolname = current_user')).rows[0];
  if (role.unsafe) { await pool.end(); throw new Error(`DATABASE_APP_URL connects as "${role.u}", which bypasses row level security`); }
  const { rows: [platform] } = await pool.query('SELECT mode FROM platform_settings').catch(() => ({ rows: [] }));
  if (platform?.mode !== config.platformMode) { await pool.end(); throw new Error(`the database is set up for platform mode "${platform?.mode ?? 'unknown'}", FS_PLATFORM_MODE is "${config.platformMode}"; run scripts/migrate.js`); }
  const services = createServices(pool, { config, log, ...deps });
  const ui = await loadUi(config, log);
  const server = createApp({ services, config, log, ui });
  await new Promise((ok, bad) => { server.once('error', bad); server.listen(port, config.bind, ok); });
  const jobs = createJobs({ db: services.db, services, log, intervalMs: config.jobIntervalMs });
  if (runJobs) jobs.start();
  let closing = null;
  return { server, services, jobs, pool, config, port: server.address().port,
    close: () => (closing ??= (async () => { await jobs.stop(); const done = new Promise((ok) => { server.close(ok); }); server.closeIdleConnections(); setTimeout(() => server.closeAllConnections(), 5000).unref(); await done; await pool.end(); })()) };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const config = loadConfig(); const log = createLogger(config.logLevel);
  if (!config.production) {
    // Development convenience: apply new migrations and pick up edits to fs-themes/* on restart.
    try { const { migrate } = await import('./db/migrate.js'); await migrate(config, { log: (m) => log.info(m) }); const { syncBuiltinThemes } = await import('./db/builtin-themes.js'); await syncBuiltinThemes(config, { log: (m) => log.info(m) }); } catch (e) { log.warn('automatic migration skipped', { reason: e.message }); }
  }
  const app = await startServer({ config, log });
  log.info('listening', { url: `${config.publicScheme}://admin.${config.rootDomain}:${app.port}`, env: config.env, db: config.dbName });
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => { app.close().then(() => process.exit(0), () => process.exit(1)); });
}
