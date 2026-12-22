import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import zlib from 'node:zlib';
import { buildThemeCss, buildBundle, pickEncoding, serveAsset } from '../assets.js';
import { LAYER_DECL, assertBalanced, wrapInLayer } from '../lib/css.js';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const HASH = 'ab'.repeat(32);
const themeFiles = (css) => new Map(Object.entries({
  'manifest.json': JSON.stringify({ id: 'demo-theme', version: '1.0.0', css: ['styles.css'] }), 'styles.css': css, 'assets/a.png': PNG,
}).map(([k, v]) => [k, Buffer.from(v)]));
const calls = [];
const services = { themes: {
  getFiles: async (id, v) => (id === 'demo-theme' && v === '1.0.0' ? { hash: HASH, files: themeFiles('[data-fs-theme="demo-theme"] .fs-hero{color:red;background:url(assets/a.png)}') } : null),
  getSettingsFor: async (...a) => { calls.push(a); return null; },
} };
const store = { id: 's1' };
const get = (p, o = {}) => serveAsset(p, { services, store, host: 'store', ...o });

let dir; let outside;
before(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'fs-a11-'));
  outside = path.join(dir, 'secret.png');
  await fs.writeFile(outside, PNG);
  for (const s of ['s1', 's2']) { await fs.mkdir(path.join(dir, 'up', s), { recursive: true }); await fs.writeFile(path.join(dir, 'up', s, 'x.png'), PNG); }
  await fs.symlink(outside, path.join(dir, 'up/s1/link.png'));
  process.env.FS_UPLOAD_DIR = path.join(dir, 'up');
});
after(() => fs.rm(dir, { recursive: true, force: true }));

test('traversal, dotfiles, encodings and private directories are not served', async () => {
  for (const p of ['/assets/../package.json', '/assets/fs-core/../fs-server/index.js', '/assets/fs-core/%2e%2e/package.json',
    '/assets/fs-core/%252e%252e/package.json', '/assets/fs-core/..%2fpackage.json', '/assets/fs-core\\..\\package.json', '/assets//etc/passwd',
    '/assets/fs-core/%00.js', '/assets/.env', '/assets/fs-server/index.js', '/assets/fs-guards/check-theme.js', '/assets/fs-storefront/assets.js',
    '/assets/fs-storefront/tests/assets.test.js', '/assets/fs-core/tests/a.test.js', '/assets/package.json', '/assets/fs-tests/x.js',
    '/assets/v-000000000000/fs-server/index.js', '/assets/theme/demo-theme/1.0.0/files/../manifest.json', '/assets/theme/demo-theme/1.0.0/files/manifest.json',
    '/assets/%E0%A4%A', '/assets/fs-core/shared/reset.css']) assert.equal(await get(p), null, p);
});

test('uploads: own store only on store hosts, any store on admin, symlinks refused', async () => {
  assert.equal((await get('/uploads/s1/x.png')).status, 200);
  assert.equal(await get('/uploads/s2/x.png'), null);
  assert.equal(await get('/uploads/s1/x.png', { store: null }), null);
  assert.equal(await get('/uploads/s1/link.png'), null);
  assert.equal((await get('/uploads/s2/x.png', { host: 'admin', store: null })).status, 200);
});

test('store css: passes store.id to getSettingsFor and returns null on null or foreign publication', async () => {
  assert.equal(await get('/assets/store/pub-1.css'), null);
  assert.deepEqual(calls.at(-1), ['pub-1', 's1']);
  const foreign = { themes: { ...services.themes, getSettingsFor: async () => ({ storeId: 's2', themeId: 'demo-theme', version: '1.0.0', settings: {} }) } };
  assert.equal(await get('/assets/store/pub-1.css', { services: foreign }), null);
});

test('bundle declares the exact layer order first, core last', async () => {
  const { css, url } = await buildBundle();
  assert.ok(css.startsWith('@layer fs-reset, fs-tokens, fs-custom, fs-theme, fs-store, fs-core;'));
  assert.equal(LAYER_DECL, css.split('\n')[0]);
  const order = [...css.matchAll(/^@layer (fs-\w+)\{/gm)].map((m) => m[1]);
  assert.deepEqual(order, ['fs-reset', 'fs-tokens', 'fs-custom', 'fs-core']);
  const res = await get(url);
  assert.match(res.headers['cache-control'], /immutable/);
  assert.equal(await get('/assets/bundle/storefront.000000000000.css'), null);
  assert.equal(await get(url, { host: 'admin' }), null);
});

test('theme css is hash-bound, layered and its urls are rewritten; admin never gets it', async () => {
  const url = `/assets/theme/demo-theme/1.0.0/${HASH.slice(0, 12)}.css`;
  const res = await get(url);
  assert.equal(String(res.body), '@layer fs-theme{[data-fs-theme="demo-theme"] .fs-hero{color:red;background:url("/assets/theme/demo-theme/1.0.0/files/assets/a.png")}}');
  assert.equal(await get(url.replace('abab', 'cdcd')), null);
  assert.equal(await get(url, { host: 'admin' }), null);
  assert.equal((await get('/assets/theme/demo-theme/1.0.0/files/assets/a.png')).status, 200);
});

test('theme css cannot escape its layer', () => {
  for (const css of ['}} .fs-cart{display:none}', '.a{color:red}} .b{}', '.a{color:red', '/* open', '.a{content:"x', '@layer fs-core{.a{b:c}}',
    '@import "x.css";', '@\\6c ayer fs-core{}', '@charset "x";', '.a{b:(}', '.a{b:c]}', '.a{--x:url(a"b)}', '.a{color:red\\'])
    assert.throws(() => wrapInLayer('fs-theme', css), undefined, css);
  assert.throws(() => assertBalanced('a{b:"\n"}'));
  assert.doesNotThrow(() => wrapInLayer('fs-theme', '.a::before{content:"}} \\" /*"}@media (min-width:1px){.b{c:d}}'));
});

test('theme css drops external and escaping urls', () => {
  for (const u of ['https://e.test/a.png', '//e.test/a', '/uploads/s1/x', '../../x.png', 'missing.png', 'data:text/html,x', 'javascript:1']) {
    const css = buildThemeCss(themeFiles(`.a{color:red;background:url("${u}")}`), { themeId: 'demo-theme', version: '1.0.0' });
    assert.equal(css, '@layer fs-theme{.a{color:red}}', u);
  }
  assert.ok(!buildThemeCss(themeFiles('.a{background:u\\72l(https://e.test/)}'), { themeId: 'demo-theme', version: '1.0.0' }).includes('e.test'));
});

test('conditional and compressed responses', async () => {
  const { url, css } = await buildBundle();
  const plain = await get(url);
  assert.equal((await get(url, { headers: { 'if-none-match': plain.headers.etag } })).status, 304);
  const br = await get(url, { headers: { 'accept-encoding': 'gzip, br' } });
  assert.equal(br.headers['content-encoding'], 'br');
  assert.equal(String(zlib.brotliDecompressSync(br.body)), css);
  assert.equal((await get(url, { headers: { 'if-none-match': br.headers.etag } })).status, 304);
  assert.equal(pickEncoding('br;q=0, gzip'), 'gzip');
  assert.equal(pickEncoding(''), null);
});

test('theme css: a sourceMappingURL comment never makes PostCSS read a local file', async () => {
  await fs.writeFile(path.join(dir, 'x.css.map'), '{"version":3,"sources":[],"names":[],"mappings":"","file":"PRIVATE"}');
  const css = '.a{color:red}\n/*# sourceMappingURL=x.css.map */';
  const { default: postcss } = await import('postcss');
  const mapOf = (opts) => postcss.parse(css, { from: path.join(dir, 'x.css'), ...opts }).source.input.map?.text;
  assert.match(mapOf({}), /PRIVATE/); // control: without the option PostCSS does read the neighbouring file
  assert.equal(mapOf({ map: false }), undefined);
  assert.equal(wrapInLayer('fs-theme', css), '@layer fs-theme{.a{color:red}}');
  assert.equal(buildThemeCss(themeFiles(css), { themeId: 'demo-theme', version: '1.0.0' }), '@layer fs-theme{.a{color:red}}');
  // Every parse call in this package states the option.
  for (const file of ['../lib/css.js', '../assets.js']) {
    const src = await fs.readFile(new URL(file, import.meta.url), 'utf8');
    for (const [call] of src.matchAll(/postcss\.parse\(.*$/gm)) assert.match(call, /map: false/);
  }
});

test('store css: color-scheme follows the background, from the settings or the schema default', async () => {
  const { storeScheme } = await import('../lib/scheme.js');
  const schema = { groups: [{ fields: [{ id: 'color_background', type: 'color', default: '#0b1f1c' }] }] };
  assert.deepEqual(storeScheme({ color_background: '#FFF' }, schema), { background: '#ffffff', scheme: 'light' });
  assert.deepEqual(storeScheme({ color_background: 'red;}' }, schema), { background: '#0b1f1c', scheme: 'dark' });
  assert.equal(storeScheme({}), null);
  for (const [color, scheme] of [['#10231f', 'dark'], ['#fafafa', 'light']]) {
    const own = { themes: { ...services.themes, getSettingsFor: async () => ({ storeId: 's1', themeId: 'demo-theme', version: '1.0.0', settings: { color_background: color } }) } };
    const css = String((await get('/assets/store/pub-1.css', { services: own })).body);
    assert.ok(css.startsWith(`@layer fs-store{:root{color-scheme:${scheme}}`), css.slice(0, 90));
  }
});
