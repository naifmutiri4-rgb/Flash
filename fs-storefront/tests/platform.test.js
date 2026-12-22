import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

process.env.FS_ENV = 'test';
const { handlePlatform, installedThemes } = await import('../platform/index.js');
const { serveAsset } = await import('../assets.js');

const env = { origin: 'https://fs.example', adminUrl: 'https://admin.fs.example' };
const get = (url, headers = {}, method = 'GET') => handlePlatform({ url, method, headers: { host: 'fs.example', ...headers } }, env);

test('the root page is Arabic first, English at /en, and has one address per language', async () => {
  for (const [url, lang, dir] of [['/', 'ar', 'rtl'], ['/en', 'en', 'ltr']]) {
    const r = await get(url, { host: 'evil.example' });
    assert.equal(r.status, 200);
    assert.match(r.body, new RegExp(`<html lang="${lang}" dir="${dir}">`));
    assert.ok(r.body.includes(`<link rel="canonical" href="https://fs.example${url}">`));
    assert.ok(!r.body.includes('evil.example'), 'the Host header never reaches the page');
    assert.equal((r.body.match(/<h1/g)).length, 1);
    assert.doesNotMatch(r.body, /undefined|\[object |\sstyle=|\son[a-z]+=|<style|class=/);
    assert.deepEqual([...r.body.matchAll(/<script[^>]*>/g)].map((m) => m[0]), ['<script type="module" src="/assets/fs-admin/client/scheme.js">', '<script type="module" src="/assets/fs-storefront/platform/client/page.js">']);
    assert.doesNotMatch(r.headers['content-security-policy'], /unsafe|\*|https?:/);
  }
});

test('the animation library is never in the page itself, only asked for later by its own scripts', async () => {
  for (const url of ['/', '/en']) assert.doesNotMatch((await get(url)).body, /gsap|ScrollTrigger|live\.js/i);
  const read = async (p) => (await get(`/assets/fs-storefront/platform/${p}`)).body.toString();
  const page = await read('client/page.js');
  for (const gate of [/prefers-reduced-motion: no-preference/, /saveData/, /hover: hover/, /min-width: 64rem/]) assert.match(page, gate);
  const files = ['client/live.js', 'vendor/gsap/gsap.min.js', 'vendor/gsap/ScrollTrigger.min.js'];
  for (const f of files) assert.equal((await get(`/assets/fs-storefront/platform/${f}`)).status, 200, f);
});

test('the vendored files are the recorded ones, with their licence beside them', async () => {
  const dir = new URL('../platform/vendor/gsap/', import.meta.url);
  const notice = await fs.readFile(new URL('NOTICE.txt', dir), 'utf8');
  for (const f of ['gsap.min.js', 'ScrollTrigger.min.js']) assert.ok(notice.includes(createHash('sha256').update(await fs.readFile(new URL(f, dir))).digest('hex')), f);
  assert.match(await fs.readFile(new URL('LICENSE.txt', dir), 'utf8'), /GSAP License/);
});

test('the dashboard pictures follow the saved scheme, and exist in every language and scheme', async () => {
  const media = async (cookie) => [...(await get('/', cookie ? { cookie } : {})).body.matchAll(/<source srcset="([^"]+)" media="([^"]+)" data-dark/g)].map((m) => [m[1], m[2]]);
  for (const [cookie, want] of [['fs_admin_scheme=dark', 'all'], ['fs_admin_scheme=light', 'not all'], ['', '(prefers-color-scheme: dark)']]) assert.deepEqual((await media(cookie)).map((m) => m[1]), [want]);
  for (const n of ['home']) for (const l of ['ar', 'en']) for (const s of ['light', 'dark']) assert.equal((await get(`/assets/fs-storefront/platform/media/screens/${n}-${l}-${s}.webp`)).status, 200, `${n} ${l} ${s}`);
});

test('every call to action goes to the dashboard login, and nothing that offers an account', async () => {
  for (const url of ['/', '/en']) {
    const { body } = await get(url);
    const actions = [...body.matchAll(/<a data-part="action" href="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(actions, ['https://admin.fs.example/login', 'https://admin.fs.example/login']);
    assert.doesNotMatch(body, /sign ?up|register|free trial|أنشئ حساب|سجّل الآن/i);
  }
});

test('both languages hold the same texts', async () => {
  const [ar, en] = await Promise.all(['ar', 'en'].map(async (l) => JSON.parse(await fs.readFile(new URL(`../platform/i18n/${l}.json`, import.meta.url), 'utf8'))));
  const shape = (x) => (typeof x === 'string' ? (assert.ok(x.trim()), 1) : Array.isArray(x) ? x.map(shape) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])));
  assert.deepEqual(shape(ar), shape(en));
});

test('every installed theme is shown with a picture that loads', async () => {
  const list = await installedThemes();
  const { body } = await get('/');
  assert.ok(list.length >= 3);
  for (const t of list) {
    assert.ok(body.includes(`src="${t.image}"`) && body.includes(t.name.ar), t.id);
    assert.equal((await get(t.image)).status, 200, t.id);
  }
  for (const [, url] of body.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)) assert.equal((await get(url)).status, 200, url);
  const css = (await get('/assets/fs-storefront/platform/page.css')).body.toString();
  for (const [, url] of css.matchAll(/url\("([^"]+)"\)/g)) assert.equal((await get(url)).status, 200, url);
});

test('every theme has its own photograph, and nothing but pictures is served from that folder', async () => {
  const dir = new URL('../platform/media/photos/', import.meta.url);
  for (const t of await installedThemes()) {
    const r = await get(t.image);
    assert.deepEqual([t.kind, r.status, r.headers['content-type']], ['photo', 200, 'image/webp'], t.id);
  }
  const others = ['zz-test.png', 'zz-test.svg', 'zz-test.json'];
  try {
    for (const f of others) await fs.writeFile(new URL(f, dir), 'x');
    for (const f of others) assert.equal((await get(`/assets/fs-storefront/platform/media/photos/${f}`)).status, 404, f);
  } finally { for (const f of others) await fs.rm(new URL(f, dir), { force: true }); }
});

test('every installed theme has its trade in both languages, and the choice works without a script', async () => {
  const css = await fs.readFile(new URL('../platform/page.css', import.meta.url), 'utf8');
  for (const url of ['/', '/en']) {
    const { body } = await get(url);
    for (const { id } of await installedThemes()) {
      assert.ok(body.includes(`name="trade" value="${id}"`) && body.includes(`data-trade="${id}"`), `${url} ${id}`);
      assert.ok(css.includes(`:has([value="${id}"]:checked) [data-trade="${id}"]`), id);
    }
    assert.equal(body.match(/name="trade"[^>]* checked/g).length, 1);
  }
});

test('a broken theme package is left out instead of breaking the page', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'fs-plat-'));
  const add = async (id, manifest, image) => {
    await fs.mkdir(path.join(root, 'fs-themes', id, 'assets'), { recursive: true });
    await fs.writeFile(path.join(root, 'fs-themes', id, 'manifest.json'), manifest);
    if (image) await fs.writeFile(path.join(root, 'fs-themes', id, 'assets/preview.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  };
  const manifest = (id, preview = 'assets/preview.svg') => JSON.stringify({ id, name: { ar: id, en: id }, preview });
  await add('good', manifest('good'), true); await add('half', '{"id":', true); await add('nopic', manifest('nopic'), false);
  await add('escape', manifest('escape', '../good/assets/preview.svg'), true);
  assert.deepEqual((await installedThemes(root)).map((t) => t.id), ['good']);
  await fs.rm(root, { recursive: true });
});

test('the saved colour scheme is rendered on <html>, and can be chosen without a script', async () => {
  const dark = await get('/', { cookie: 'a=b; fs_admin_scheme=dark' });
  assert.match(dark.body, /<html [^>]*data-fs-scheme="dark"/);
  assert.match(dark.body, /<option value="dark" selected>/);
  assert.match(dark.body, /media="not all">\s*<meta name="theme-color" content="#121113" media="all">/);
  assert.equal(dark.headers.vary, 'Cookie');
  assert.doesNotMatch((await get('/', { cookie: 'fs_admin_scheme="><script>' })).body, /data-fs-scheme="/);

  const set = await get('/scheme?back=%2Fen&to=dark');
  assert.deepEqual([set.status, set.headers.location], [303, '/en']);
  assert.match(set.headers['set-cookie'], /^fs_admin_scheme=dark; Path=\/; Max-Age=31536000; SameSite=Lax; Secure$/);
  assert.match((await get('/scheme?to=system')).headers['set-cookie'], /Max-Age=0/);
  const bad = await get('/scheme?to=x%0d%0aset-cookie:a&back=https://evil.example');
  assert.deepEqual([bad.headers['set-cookie'], bad.headers.location], [undefined, '/']);
});

test('www, robots, sitemap, unknown paths and methods', async () => {
  const www = await get('/en?x=1', { host: 'www.fs.example' });
  assert.deepEqual([www.status, www.headers.location], [301, 'https://fs.example/en']);
  assert.match((await get('/robots.txt')).body, /Sitemap: https:\/\/fs\.example\/sitemap\.xml/);
  assert.deepEqual([...(await get('/sitemap.xml')).body.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]), ['https://fs.example/', 'https://fs.example/en']);
  for (const url of ['/nope', '/en/nope', '/..%2f', '//evil.example', '/%']) {
    const r = await get(url);
    assert.equal(r.status, 404, url);
    assert.match(r.body, /noindex/);
  }
  assert.equal((await get('/', {}, 'POST')).status, 405);
  const head = await get('/', {}, 'HEAD');
  assert.deepEqual([head.status, head.body], [200, '']);
});

test('the root host serves no uploads, stored theme packages, sources or store bundle', async () => {
  const services = { themes: { getFiles: async () => assert.fail('theme packages are private') } };
  for (const p of ['/uploads/s1/x.png', '/assets/theme/private-theme/1.0.0/files/assets/a.png', '/assets/fs-themes/aurora/manifest.json', '/assets/fs-storefront/platform/index.js', '/assets/fs-storefront/platform/i18n/ar.json',
    '/assets/fs-storefront/platform/tools/make-screens.mjs', '/assets/fs-storefront/platform/vendor/gsap/NOTICE.txt',
    '/assets/fs-admin/client/main.js', '/assets/fs-storefront/client/main.js', '/assets/fs-server/config.js', '/assets/bundle/storefront.000000000000.css']) {
    assert.equal(await serveAsset(p, { services, host: 'platform' }), null, p);
  }
});
