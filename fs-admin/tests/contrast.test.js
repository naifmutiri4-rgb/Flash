// Colour rules: tokens.css is the only file with colour values, and every pair the stylesheets can produce is readable in both schemes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ratio } from '../../fs-custom/schema/contrast.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const plain = (f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const vars = (block) => Object.fromEntries([...block.matchAll(/--fs-admin-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const TOKENS = path.join(ROOT, 'styles/tokens.css');
const blocks = [...plain(TOKENS).matchAll(/(:root[^{]*)\{([^}]*)\}/g)].map((m) => ({ on: m[1].trim(), scheme: /color-scheme:\s*(\w+)/.exec(m[2])?.[1], v: vars(m[2]) }));
const [light, auto, dark] = blocks;
const sheets = walk(path.join(ROOT, 'styles')).filter((f) => f.endsWith('.css') && f !== TOKENS).map(plain).join('\n');

const SURFACES = ['bg', 'sunken', 'surface', 'raised', 'overlay', 'hover'];
const SOFT = ['accent-soft', 'good-soft', 'warn-soft', 'bad-soft', 'info-soft'];
/** Text token -> backgrounds it may sit on. `brass` colours text on the public page only; the sign-in page fills one star with it, on accent-soft. */
const TEXT = {
  ink: [...SURFACES, ...SOFT, 'brass-soft'], muted: [...SURFACES, ...SOFT], accent: [...SURFACES, 'accent-soft'], 'accent-strong': [...SURFACES, 'accent-soft'],
  good: [...SURFACES, 'good-soft'], warn: [...SURFACES, 'warn-soft'], bad: [...SURFACES, 'bad-soft'], info: [...SURFACES, 'info-soft'], brass: [...SURFACES, 'brass-soft'],
  'good-deep': SURFACES, 'warn-deep': SURFACES, 'on-tip': ['tip'], bg: ['ink'], // bg on ink: the bar for picked rows, the value above a slider, the sign-in button
  'on-accent': ['accent', 'accent-strong'], 'on-inverse': ['inverse'], 'on-bad': ['bad']
};
/** Borders of controls, the focus ring, chart lines, the switch and the mark inside a ticked box -> what is behind them. `line` is decoration and exempt. */
const PARTS = { control: [...SURFACES, 'accent-soft'], accent: [...SURFACES, 'accent-soft'], bad: SURFACES, good: SURFACES, knob: ['control', 'accent'], 'on-accent': ['accent'] };

test('tokens.css: light is the default, both dark blocks are the same, and it holds nothing but variables', () => {
  assert.deepEqual(blocks.map((b) => [b.on, b.scheme]), [[':root', 'light'], [':root:not([data-fs-scheme="light"])', 'dark'], [':root[data-fs-scheme="dark"]', 'dark']]);
  assert.deepEqual(auto.v, dark.v);
  const { focus, ...own } = light.v; // built from other tokens, so one definition serves both
  assert.ok(!/#|rgb/.test(focus));
  assert.deepEqual(Object.keys(dark.v), Object.keys(own));
  assert.doesNotMatch(plain(TOKENS), /@font-face|@import|\.fs-/);
});

for (const [name, v] of [['light', light.v], ['dark', dark.v]]) {
  for (const [kind, table, min] of [['text', TEXT, 4.5], ['controls and focus', PARTS, 3]]) {
    test(`${name}: ${kind} reach ${min}:1 on every background`, () => {
      const low = Object.entries(table).flatMap(([fg, on]) => on.map((bg) => [fg, bg, ratio(v[fg], v[bg])])).filter(([, , r]) => !(r >= min));
      assert.deepEqual(low, []);
    });
  }
}

// Badges, alerts, marks and chips write one colour (`tone`) on a light tint of itself over glass or a plain surface.
const TONES = ['muted', 'info', 'bad', 'good-deep', 'warn-deep', 'accent'];
const ON_GLASS = ['ink', 'muted', 'accent', 'good-deep', 'warn-deep', 'bad', 'info'];
const over = (top, share, under) => `#${[1, 3, 5].map((i) => Math.round(parseInt(top.slice(i, i + 2), 16) * share + parseInt(under.slice(i, i + 2), 16) * (1 - share)).toString(16).padStart(2, '0')).join('')}`;
for (const [name, v] of [['light', light.v], ['dark', dark.v]]) {
  test(`${name}: text on its own tint, and text on glass over the light of the page, reach 4.5:1`, () => {
    const low = TONES.flatMap((k) => ['surface', 'overlay'].map((bg) => [k, bg, ratio(v[k], over(k === 'muted' ? v.ink : v[k], k === 'muted' ? 0.04 : 0.12, v[bg]))])).filter(([, , x]) => !(x >= 4.5));
    assert.deepEqual(low, []);
    // The strongest light of the backdrop is 20% of `second` and 14% of `accent`; glass lets 36% of it through.
    const lit = [['second', 0.2], ['accent', 0.14]].map(([k, share]) => over(v.surface, 0.64, over(v[k], share, v.bg)));
    assert.deepEqual(ON_GLASS.flatMap((k) => lit.map((bg) => [k, bg, ratio(v[k], bg)])).filter(([, , x]) => !(x >= 4.5)), []);
  });
}

test('every colour token the stylesheets use is covered by the tables above', () => {
  const used = (re) => new Set([...sheets.matchAll(re)].map((m) => m[1]));
  const text = used(/(?<![\w-])color:\s*var\(--fs-admin-([\w-]+)\)/g);
  const back = used(/background(?:-color)?:\s*var\(--fs-admin-([\w-]+)\)/g);
  const parts = used(/(?:border(?:-(?!radius|start-|end-)[\w-]+)?|stroke|fill):[^;]*var\(--fs-admin-(?!radius)([\w-]+)\)/g);
  assert.ok(text.size > 5 && back.size > 8 && parts.size > 3);
  const tones = used(/--fs-admin-tone:\s*var\(--fs-admin-([\w-]+)\)/g); assert.deepEqual([...tones].filter((x) => !TONES.includes(x)), []);
  assert.deepEqual([...text].filter((x) => !TEXT[x] && x !== 'tone'), []);
  // glass and backdrop are mixes of the tokens above (tested as such), tip is the hint's own ink, tone is one of TONES, muted is the handle of a switch that is off (it passes 4.5:1 as text).
  // scrim is a veil, swatch is the merchant's own colour, line fills the gaps between the figures; none carries text.
  const known = new Set([...Object.values(TEXT).flat(), ...Object.keys(PARTS), 'scrim', 'swatch', 'line', 'glass', 'backdrop', 'tip', 'tone', 'muted']);
  assert.deepEqual([...back].filter((x) => !known.has(x)), []);
  assert.deepEqual([...parts].filter((x) => !PARTS[x] && !TEXT[x] && !['line', 'surface', 'edge', 'second', 'tone'].includes(x)), []); // surface: the halo that lifts the chart dot off its line
  // A rule that sets both must be one of the listed pairs.
  for (const [, body] of sheets.matchAll(/\{([^{}]*)\}/g)) {
    const fg = /(?<![\w-])color:\s*var\(--fs-admin-([\w-]+)\)/.exec(body)?.[1]; const bg = /background(?:-color)?:\s*var\(--fs-admin-([\w-]+)\)/.exec(body)?.[1];
    if (fg && bg) assert.ok(TEXT[fg]?.includes(bg) || (bg === 'glass' && ON_GLASS.includes(fg)), `${fg} on ${bg}`);
  }
});

test('no colour value outside tokens.css', () => {
  const RAW = /(?<!&)#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(|:\s*(?:white|black|red|gr[ae]y)\b/i;
  // The colour a merchant's empty colour field starts from: data, not a dashboard colour.
  const DATA = { 'client/components/color-picker.js': /normalizeHex\(value\) \|\| '#000000'/ };
  for (const f of [...walk(path.join(ROOT, 'styles')), ...walk(path.join(ROOT, 'client')), path.join(ROOT, 'index.js')]) {
    const name = path.relative(ROOT, f); if (f === TOKENS || f.endsWith('.svg')) continue;
    const s = plain(f).replace(/(^|\s)\/\/.*$/gm, '').replace(DATA[name] ?? /$^/, '');
    assert.equal(s.split('\n').find((l) => RAW.test(l)), undefined, name);
  }
  // A favicon is its own document and cannot read variables, so its colours must at least be token values.
  const own = new Set([...Object.values(light.v), ...Object.values(dark.v)]);
  for (const [hex] of readFileSync(path.join(ROOT, 'styles/icon.svg'), 'utf8').matchAll(/#[0-9a-f]{3,8}\b/gi)) assert.ok(own.has(hex.toLowerCase().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3')), hex);
});
