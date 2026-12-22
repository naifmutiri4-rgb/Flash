// webServer of the suite: empties and seeds its own database, then runs the real server until Playwright stops it.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { DATA_DIR, ROOT, serverEnv } from './lib/env.js';

fs.mkdirSync(DATA_DIR, { recursive: true });
const env = serverEnv();
const seeded = spawnSync(process.execPath, ['fs-server/scripts/seed.js', '--reset'], { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'inherit'] });
if (seeded.status !== 0) process.exit(seeded.status ?? 1);
const child = spawn(process.execPath, ['fs-server/index.js'], { cwd: ROOT, env, stdio: ['ignore', 'inherit', 'inherit'] });
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill('SIGTERM'));
child.on('exit', (code) => process.exit(code ?? 0));
