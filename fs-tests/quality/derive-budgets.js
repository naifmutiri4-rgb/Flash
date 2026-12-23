// Writes budgets.json from measured pages: node fs-tests/quality/derive-budgets.js <commit> <provisional|final> <report folder>...
// How to measure: README.md, "Budgets". Limit = smallest of the repeated measurements + 10%, so a file that is only sometimes loaded is not built in.
import fs from 'node:fs';
import path from 'node:path';
import { THEMES } from './lib/themes.js';

const KINDS = ['html', 'css', 'js', 'font', 'image', 'other', 'requests'];
const [commit, status, ...reports] = process.argv.slice(2);
if (!/^[0-9a-f]{7,40}$/.test(commit ?? '') || !['provisional', 'final'].includes(status) || !reports.length) throw new Error('usage: derive-budgets.js <commit> <provisional|final> <report folder>...');
const file = new URL('./budgets.json', import.meta.url);
const old = JSON.parse(fs.readFileSync(file, 'utf8'));

const seen = {};
for (const dir of reports) for (const f of fs.readdirSync(path.join(dir, 'measured'))) {
  const r = JSON.parse(fs.readFileSync(path.join(dir, 'measured', f), 'utf8'));
  if (r.kind === 'bytes') (seen[r.name.replace(/ #\d+$/, '')] ??= []).push(r.value);
}
const usual = (name) => {
  if (!seen[name]) throw new Error(`not measured: ${name}`);
  const low = Object.fromEntries(KINDS.map((k) => [k, Math.min(...seen[name].map((v) => v[k]))]));
  for (const k of KINDS) { const top = Math.max(...seen[name].map((v) => v[k])); if (top > low[k] * 1.1 + 1) console.log(`unstable: ${name} ${k} ${low[k]} to ${top}`); }
  return low;
};
const limit = (...values) => Object.fromEntries(KINDS.map((k) => [k, Math.ceil(Math.max(...values.map((v) => v[k])) * 1.1 - 1e-6)]));

const next = { commit, status, themeCssRaw: old.themeCssRaw, ceilings: old.ceilings, storefront: {}, admin: {}, platform: {} };
// Pages that already have a limit must be measured again; new pages and themes come in with the measurement.
const pages = (group, before) => [...new Set([...Object.keys(before ?? {}), ...Object.keys(seen).filter((n) => n.startsWith(`${group} `)).map((n) => n.slice(group.length + 1))])];
for (const theme of THEMES) { const ids = pages(theme, old.storefront[theme]); if (!ids.length) throw new Error(`not measured: ${theme}`); next.storefront[theme] = Object.fromEntries(ids.map((id) => [id, limit(usual(`${theme} ${id}`))])); }
for (const id of pages('admin', old.admin)) next.admin[id] = limit(usual(`admin ${id}`));
for (const width of Object.keys(old.platform)) next.platform[width] = {
  beforePaint: limit(usual(`platform-${width} beforePaint light`), usual(`platform-${width} beforePaint dark`)),
  afterPaint: old.platform[width].afterPaint, // an allowance decided by people, not a measurement
};
fs.writeFileSync(file, `${JSON.stringify(next, null, 1).replace(/\{\s*("(?:html|text)":[^{}]*?)\s*\}/g, (_, x) => `{ ${x.replace(/\s*\n\s*/g, ' ')} }`)}\n`);
