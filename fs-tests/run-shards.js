// A whole suite on one machine, split into independent shards: node fs-tests/run-shards.js <e2e|visual|quality> [shards] [playwright arguments]
// Each shard has its own server, port, database, data folder and report (<report>/shard-<n>). Default: one shard for two processors, one worker for each processor.
// More shards than fit at once wait in line: FS_SHARDS_AT_ONCE (default: half the processors) run side by side. FS_SHARDS=3,7 runs only these again; the sum below then still counts every shard's latest report.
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
const atOnce = Math.min(shards, Number(process.env.FS_SHARDS_AT_ONCE) || Math.max(1, Math.floor(cpus / 2)));
const wanted = process.env.FS_SHARDS ? process.env.FS_SHARDS.split(',').map(Number) : Array.from({ length: shards }, (_, i) => i + 1);
const workers = process.env[`FS_${NAME}_WORKERS`] || String(Math.max(1, Math.floor(cpus / atOnce)));
const started = Date.now(); const running = new Set();
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { for (const c of running) c.kill(signal); });

fs.mkdirSync(REPORT_DIR, { recursive: true });
const run = (n) => new Promise((resolve) => {
  const log = fs.openSync(path.join(REPORT_DIR, `shard-${n}.log`), 'w');
  const child = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '-c', `fs-tests/${suite}/playwright.config.js`, '--trace', 'off', `--shard=${n}/${shards}`, ...args], { cwd: ROOT, env: { ...process.env, [`FS_${NAME}_WORKERS`]: workers }, stdio: ['ignore', log, log] });
  running.add(child);
  child.on('exit', (code) => { running.delete(child); fs.closeSync(log); resolve(code ?? 1); });
});
const codes = new Map(); const line = [...wanted];
await Promise.all(Array.from({ length: Math.min(atOnce, line.length) }, async () => { while (line.length) { const n = line.shift(); codes.set(n, await run(n)); console.log(`shard ${n}/${shards}: exit ${codes.get(n)}`); } }));
const total = { expected: 0, unexpected: 0, skipped: 0, flaky: 0 }; const missing = [];
for (let n = 1; n <= shards; n += 1) {
  const file = path.join(REPORT_DIR, `shard-${n}`, 'report.json');
  // A shard that ran now must have written its report now.
  if (!fs.existsSync(file) || (codes.has(n) && fs.statSync(file).mtimeMs < started)) { missing.push(n); continue; }
  const { stats } = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of Object.keys(total)) total[k] += stats[k];
}
if (missing.length) console.log(`no report from shard ${missing.join(', ')}: see its log`);
console.log(`passed ${total.expected}, failed ${total.unexpected}, skipped ${total.skipped}, flaky ${total.flaky} in ${((Date.now() - started) / 60000).toFixed(1)} min; ${REPORT_DIR}`);
process.exit(missing.length || total.unexpected || [...codes.values()].some(Boolean) ? 1 : 0);
