import { PALETTES } from '../../fs-custom/schema/palettes.js';
import { sectionTypes } from '../../fs-custom/schema/sections.js';
import assert from 'node:assert/strict';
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

test('the page asks for no animation library: its motion is CSS and stops with reduced motion', async () => {
  for (const url of ['/', '/en']) assert.doesNotMatch((await get(url)).body, /gsap|ScrollTrigger|live\.js/i);
  const read = async (p) => (await get(`/assets/fs-storefront/platform/${p}`)).body.toString();
  assert.doesNotMatch(await read('client/page.js'), /gsap|ScrollTrigger|import\(/i);
  const css = await read('page.css');
  const running = [...css.matchAll(/^\s*(\[[^{]+)\{[^}]*animation: (?!none)/gm)].map((m) => m[1].trim());
  assert.ok(running.length >= 5);
  const reduced = [...css.matchAll(/^@media \(prefers-reduced-motion: reduce\) \{(.+)\}$/gm)].map((m) => m[1]).join('\n');
  for (const part of new Set(running.flatMap((x) => x.match(/data-part~="([a-z0-9-]+)"/g).slice(-1)))) assert.ok(reduced.includes(part), part);
});

test('the dashboard pictures follow the saved scheme, and exist in every language and scheme', async () => {
  const media = async (cookie) => [...(await get('/', cookie ? { cookie } : {})).body.matchAll(/<source srcset="([^"]+)" media="([^"]+)" data-dark/g)].map((m) => [m[1], m[2]]);
  for (const [cookie, want] of [['fs_admin_scheme=dark', 'all'], ['fs_admin_scheme=light', 'not all'], ['', '(prefers-color-scheme: dark)']]) assert.deepEqual((await media(cookie)).map((m) => m[1]), [want]);
  for (const n of ['home']) for (const l of ['ar', 'en']) for (const s of ['light', 'dark']) assert.equal((await get(`/assets/fs-storefront/platform/media/screens/${n}-${l}-${s}.webp`)).status, 200, `${n} ${l} ${s}`);
});

test('every call to action goes to the dashboard login, and nothing that offers an account', async () => {
  for (const url of ['/', '/en']) {
    const { body } = await get(url);
    const actions = [...body.matchAll(/<a data-part="(?:top-go|hero-buy|questions-chat|close-go)" href="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(actions, Array(4).fill('https://admin.fs.example/login'));
    assert.doesNotMatch(body, /<input type="(?:email|text|password)"/, 'nothing to fill in');
    assert.doesNotMatch(body, /sign ?up|register|free trial|أنشئ حساب|سجّل الآن/i);
  }
});

test('the page says how a store opens and what is not included, readable without a script', async () => {
  for (const [url, lang, facts] of [['/', 'ar', [/ما فيها تسجيل عام/, /للتجربة فقط/, /ما فيه ربط مباشر/, /حسابًا عند مزود رسائل/]], ['/en', 'en', [/no public sign-up/, /only for testing/, /no direct link/, /account with a messaging provider/]]]) {
    const { body } = await get(url);
    for (const f of facts) assert.match(body, f);
    const t = JSON.parse(await fs.readFile(new URL(`../platform/i18n/${lang}.json`, import.meta.url), 'utf8'));
    assert.equal(body.match(/<details data-part="questions-item"/g).length, t.questions.items.length);
    assert.equal(body.match(/<details [^>]*open>/g).length, 1);
    for (const [, id] of body.matchAll(/href="#([^"]+)"/g)) assert.ok(body.includes(`id="${id}"`), id);
  }
});

test('the numbers on the page are counted from the code', async () => {
  const counts = [(await installedThemes()).length, Object.keys(PALETTES).length, sectionTypes.length];
  for (const url of ['/', '/en']) {
    const { body } = await get(url);
    assert.deepEqual([...body.matchAll(/data-part="stats-num">([^<]+)</g)].map((m) => m[1]), [String(counts[0]), '2', String(counts[1]), String(counts[2])]);
    assert.match(body, new RegExp(`data-part="hero-price"><b>${counts[0]}</b>`));
    assert.equal(body.match(/<ul data-part="names-track"[^>]*>.*?<\/ul>/gs).map((x) => x.match(/<li>/g).length).reduce((a, b) => a + b), counts[0] * 2, 'each name once for the reader and once hidden, to close the loop');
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
      const place = [...body.matchAll(/name="trade" value="([^"]+)"/g)].findIndex((m) => m[1] === id);
      assert.equal([...body.matchAll(/<article data-trade="([^"]+)"/g)][place][1], id, 'choices and panels are in the same order');
      assert.ok(css.includes(`:has(label:nth-child(${place + 1}) :checked) [data-trade]:nth-of-type(${place + 1})`), id);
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
  const tokens = await fs.readFile(new URL('../../fs-admin/styles/tokens.css', import.meta.url), 'utf8');
  const bg = tokens.slice(tokens.indexOf('data-fs-scheme="dark"')).match(/--fs-admin-bg: (#[0-9a-f]{6})/)[1];
  assert.match(dark.body, new RegExp(`media="not all">\\s*<meta name="theme-color" content="${bg}" media="all">`));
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
    '/assets/fs-storefront/platform/tools/make-screens.mjs',
    '/assets/fs-admin/client/main.js', '/assets/fs-storefront/client/main.js', '/assets/fs-server/config.js', '/assets/bundle/storefront.000000000000.css']) {
    assert.equal(await serveAsset(p, { services, host: 'platform' }), null, p);
  }
});

test('choosing a theme shows its whole store page, and the page carries no script and nothing from a real store', async () => {
  const home = await get('/');
  assert.match(home.headers['content-security-policy'], /frame-src 'self'/);
  for (const { id } of await installedThemes()) {
    assert.ok(home.body.includes(`<iframe src="/themes/${id}"`), id);
    const shop = await get(`/themes/${id}`);
    assert.doesNotMatch(shop.body, /as="fetch"/, `${id}: the page runs no script, so it asks for no texts of its own`);
    assert.equal(shop.status, 200, id);
    assert.match(shop.headers['content-security-policy'], /default-src 'none'.*form-action 'none'; frame-ancestors 'self'/);
    assert.ok(shop.body.includes(`data-fs-theme="${id}"`) && shop.body.includes('fs-footer'), id);
    assert.doesNotMatch(shop.body, /<script|(?:href|src)="\/(?!themes\/)/, id);
    for (const [, url] of shop.body.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
      const css = await get(url);
      assert.equal(css.status, 200, url);
      assert.doesNotMatch(String(css.body), /url\(["']?\/(?!themes\/)/, url);
    }
  }
  assert.match((await get('/themes/pulse/en')).body, /<html lang="en" dir="ltr"/);
  assert.doesNotMatch((await get('/themes/pulse/p/ceramic-mug')).body, /ليان|Layan|فهد/);
  for (const [url, status] of [['/themes/nope', 404], ['/themes/pulse/cart', 302], ['/themes/pulse/assets/fs-storefront/index.js', 404], ['/themes/pulse/uploads/s1/x.png', 302]]) assert.equal((await get(url)).status, status, url);
});
