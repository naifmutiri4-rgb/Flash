import { loadConfig } from '../config.js';
import { migrate } from '../db/migrate.js';
import { syncBuiltinThemes } from '../db/builtin-themes.js';
const config = loadConfig();
await migrate(config, { log: console.log });
try { await syncBuiltinThemes(config, { log: console.log }); } catch (e) { if (config.production) throw e; console.warn(`themes not imported yet: ${e.message}`); }
console.log(`database "${config.dbName}" is ready`);
