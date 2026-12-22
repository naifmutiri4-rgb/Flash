// Joins the numbers written by the tests into one file.
import fs from 'node:fs';
import path from 'node:path';
import { REPORT_DIR } from './lib/env.js';

export default async function teardown() {
  const dir = path.join(REPORT_DIR, 'measured');
  if (!fs.existsSync(dir)) return;
  const out = {};
  for (const file of fs.readdirSync(dir).sort()) {
    const { kind, name, value } = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    (out[kind] ??= {})[name] = value;
  }
  fs.writeFileSync(path.join(REPORT_DIR, 'measured.json'), JSON.stringify(out, null, 1));
}
