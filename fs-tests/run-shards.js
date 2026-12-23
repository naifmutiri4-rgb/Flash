// A whole suite on one machine, split into independent shards: node fs-tests/run-shards.js <e2e|visual|quality> [shards] [playwright arguments]
// Each shard has its own server, port, database, data folder and report (<report>/shard-<n>). Default: one shard for two processors, one worker for each processor.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const [suite, ...args] = process.argv.slice(2);
if (!['e2e', 'visual', 'quality'].includes(suite)) throw new Error('usage: run-shards.js <e2e|visual|quality> [shards] [playwright arguments]');
const NAME = suite.toUpperCase();
const REPORT_DIR = path.resolve(process.env[`FS_${NAME}_REPORT`] || path.join(ROOT, 'test-results', suite));
const cpus = os.availableParallelism();
const shards = /^\d+$/.test(args[0] ?? '') ? Number(args.shift()) : Math.max(1, Math.floor(cpus / 2));
const workers = process.env[`FS_${NAME}_WORKERS`] || String(Math.max(1, Math.floor(cpus / shards)));
const started = Date.now(); const running = new Set();
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { for (const c of running) c.kill(signal); });

fs.mkdirSync(REPORT_DIR, { recursive: true });
const run = (n) => new Promise((resolve) => {
  const log = fs.openSync(path.join(REPORT_DIR, `shard-${n}.log`), 'w');
  const child = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '-c', `fs-tests/${suite}/playwright.config.js`, '--trace', 'off', `--shard=${n}/${shards}`, ...args], { cwd: ROOT, env: { ...process.env, [`FS_${NAME}_WORKERS`]: workers }, stdio: ['ignore', log, log] });
  running.add(child);
  child.on('exit', (code) => { running.delete(child); fs.closeSync(log); resolve(code ?? 1); });
});
const codes = await Promise.all(Array.from({ length: shards }, (_, i) => run(i + 1)));
const total = { expected: 0, unexpected: 0, skipped: 0, flaky: 0 };
codes.forEach((code, i) => {
  const file = path.join(REPORT_DIR, `shard-${i + 1}`, 'report.json');
  const stats = fs.existsSync(file) && fs.statSync(file).mtimeMs >= started ? JSON.parse(fs.readFileSync(file, 'utf8')).stats : null;
  if (stats) for (const k of Object.keys(total)) total[k] += stats[k];
  console.log(`shard ${i + 1}/${shards}: exit ${code}${stats ? '' : ', no report: see its log'}`);
});
console.log(`passed ${total.expected}, failed ${total.unexpected}, skipped ${total.skipped}, flaky ${total.flaky} in ${Math.round((Date.now() - started) / 60000)} min; ${REPORT_DIR}`);
process.exit(codes.some(Boolean) ? 1 : 0);
