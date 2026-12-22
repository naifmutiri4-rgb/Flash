// webServer: empties and seeds the suite's own database, then runs the real server (with a payment gateway that can be told to fail) until Playwright stops it.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DATA_DIR, ROOT, serverEnv } from './env.js';

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.rmSync(new URL(`${pathToFileURL(DATA_DIR)}/gateway`), { recursive: true, force: true });
const env = serverEnv();
const seeded = spawnSync(process.execPath, ['fs-server/scripts/seed.js', '--reset'], { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'inherit'] });
if (seeded.status !== 0) process.exit(seeded.status ?? 1);
const child = spawn(process.execPath, ['--import', new URL('./gateway-double.js', import.meta.url).href, 'fs-server/index.js'], { cwd: ROOT, env, stdio: ['ignore', 'inherit', 'inherit'] });
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill('SIGTERM'));
child.on('exit', (code) => process.exit(code ?? 0));
