// The test's side of gateway-double.js: `down` before the refund, `up` when the gateway works again, `calls` for what the server asked of it.
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './env.js';

const file = (ref) => path.join(DATA_DIR, 'gateway', ref);
const set = (ref, state) => { fs.mkdirSync(path.join(DATA_DIR, 'gateway'), { recursive: true }); fs.writeFileSync(file(ref), state); };
export const down = (ref) => set(ref, 'down');
export const up = (ref) => set(ref, 'up');
export const calls = (ref) => (fs.existsSync(`${file(ref)}.log`) ? fs.readFileSync(`${file(ref)}.log`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : []);
