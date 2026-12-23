import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { test } from 'node:test';

process.env.FS_ENV = 'test';
const { handleStorefront, renderSandboxPay } = await import('../index.js');
const { createPreviewServices, createFixtures } = await import('../preview/fixtures.js');
const { renderSlots } = await import('../lib/slots.js');
const { sectionSchemas } = await import('../../fs-custom/schema/sections.js');
const { defaults } = await import('../../fs-custom/schema/engine.js');

const registry = JSON.parse(await fs.readFile(new URL('../../fs-guards/class-registry.json', import.meta.url), 'utf8'));
const BLOCKS = new Set(Object.entries(registry.tiers).filter(([tier]) => tier !== 'admin').flatMap(([, t]) => Object.values(t.groups).flat()));

const STORE = { id: 's1', slug: 'demo', name: 'متجر تجريبي', description: { ar: 'وصف المتجر', en: 'Store description' }, locales: ['ar', 'en'], defaultLocale: 'ar', currencies: [{ code: 'SAR', rate: 1 }, { code: 'USD', rate: 0.27 }], baseCurrency: 'SAR', secretField: 'TOP-SECRET', contact: { phone: '+966500000000' }, social: { x: 'https://x.com/a' } };
const CUSTOMER = { id: 'c1', name: 'Tester', phone: '+966511111111', email: 't@example.com' };
const THEME = { publicationId: 'pub-1', themeId: 'aurora', version: '1.0.0', hash: 'a'.repeat(64), settings: { color_primary: '#123456', color_background: '#0B1F1C' }, sections: [] };

function world({ sections = [], store = {}, override = {}, preview = null } = {}) {
  const errors = [];
  const services = createPreviewServices({ getActive: async () => ({ ...THEME, sections }), getPreview: async (t) => (t === 'good' ? preview ?? { ...THEME, publicationId: 'preview-1-1', sections } : null) });
  services.log = { error: (_m, info) => errors.push(info) };
  for (const [k, v] of Object.entries(override)) services[k] = { ...services[k], ...v };
  const get = (url, { session = {}, ...req } = {}) => handleStorefront({ url, method: 'GET', headers: { host: 'demo.localhost' }, ...req }, { services, store: { ...STORE, ...store }, session });
  return { get, errors, services };
}
const signedIn = { customer: CUSTOMER, csrf: 'csrf-token' };
const PATHS = ['/', '/products', '/c/home', '/p/ceramic-mug', '/p/gift-card', '/p/home-setup', '/p/consultation', '/p/monthly-plan', '/plans', '/search', '/search?q=a', '/cart', '/checkout',
  '/order/FX-1005', '/order/FX-1004', '/order/FX-1003', '/order/FX-1002', '/order/FX-1001', '/orders', '/account', '/account/addresses', '/subscriptions', '/wishlist', '/wallet', '/register', '/pages/about', '/blog'];
const everySection = Object.entries(sectionSchemas).flatMap(([type, def]) => def.slots.map((slot) => ({ id: `${type}-${slot.replace(/\W/g, '-')}`, type, slot, settings: {} })));

function lint(body, where) {
  assert.equal((body.match(/<h1[\s>]/g) ?? []).length >= 1, true, `h1 ${where}`);
  assert.doesNotMatch(body, /<[^>]+\s(?:style|on[a-z]+)=/i, `inline style/handler ${where}`);
  assert.doesNotMatch(body, /<style/i, where);
  for (const [tag] of body.matchAll(/<script\b[^>]*>/g)) assert.match(tag, /src="\/assets\/|type="application\/(?:ld\+)?json"/, `inline script ${where}`);
  const visible = body.replace(/<script\b[\s\S]*?<\/script>/g, '');
  assert.deepEqual([...new Set(visible.match(/(?<![\w./-])(?:core|custom|page)\.[a-z_]+(?:\.[a-z_]+)*/g) ?? [])], [], `untranslated keys ${where}`);
  assert.doesNotMatch(visible, /\[object |undefined|NaN/, where);
  for (const [, list] of visible.matchAll(/\sclass="([^"]*)"/g)) for (const name of list.split(/\s+/).filter(Boolean)) {
    assert.ok(BLOCKS.has(name.split(/__|--/)[0]), `unregistered class ${name} ${where}`);
  }
  const ids = [...visible.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], `duplicate ids ${where}`);
}

test('every route renders in ar and en, signed in, with registered classes only', async () => {
  const { get, errors } = world();
  for (const path of PATHS) for (const [prefix, lang, dir] of [['', 'ar', 'rtl'], ['/en', 'en', 'ltr']]) {
    const url = path === '/' && prefix ? prefix : prefix + path;
    const res = await get(url, { session: signedIn });
    assert.equal(res.status, 200, url);
    assert.ok(res.body.startsWith(`<!doctype html>\n<html lang="${lang}" dir="${dir}">`), url);
    assert.match(res.body, new RegExp(`<div class="fs-app" id="fs-app" data-fs-theme="aurora" lang="${lang}" dir="${dir}"`), url);
    lint(res.body, url);
  }
  assert.deepEqual(errors, []);
});

test('blog: cards and article are clean markup, the menu follows, and a failure of the blog never takes the page down', async () => {
  const at = new Date('2026-11-10T09:00:00Z');
  const post = (n, more) => ({ slug: `post-${n}`, title: `Post ${n} <b>`, summary: 'S', cover: null, author: null, minutes: n, publishedAt: at, updatedAt: at, ...more });
  const posts = [post(1, { cover: { url: '/uploads/s1/a.webp', width: 1200, height: 750 }, author: 'سارة العتيبي' }), post(2), post(3, { summary: '' })];
  const blog = { any: async () => true, list: async (_s, q) => ({ items: posts.filter((p) => p.slug !== q.except), page: 1, pageSize: 9, total: 3 }), get: async (_s, slug) => (slug === 'post-1' ? { ...posts[0], body: '<h2>H</h2><p>B</p>' } : null), addresses: async () => [{ slug: 'post-1', updatedAt: at }] };
  const { get, errors } = world({ override: { blog } });
  for (const url of ['/blog', '/en/blog', '/blog/post-1', '/en/blog/post-1']) { const r = await get(url); assert.equal(r.status, 200, url); lint(r.body, url); assert.match(r.body, /href="(?:\/en)?\/blog" aria-current="page"/, url); assert.equal(r.body.match(/<h1[\s>]/g).length, 1, url); assert.ok(!r.body.includes('<b>"')); }
  const ar = (await get('/blog')).body; assert.match(ar, /قراءة دقيقتين/); assert.match(ar, /قراءة 3 دقائق/); assert.match(ar, /aria-hidden="true">س ع</); assert.match(ar, /10 نوفمبر 2026/); assert.match(ar, /Post 1 &lt;b&gt;/);
  assert.equal((await get('/blog/none')).status, 404); assert.match((await get('/')).body, /href="\/blog"/); assert.match((await get('/sitemap.xml')).body, /\/blog\/post-1<\/loc><lastmod>2026-11-10/); assert.deepEqual(errors, []);
  const broken = world({ override: { blog: { any: async () => { throw new Error('down'); }, list: async () => { throw new Error('down'); } } } });
  const home = await broken.get('/'); assert.equal(home.status, 200); assert.doesNotMatch(home.body, /href="\/blog"/); assert.equal((await broken.get('/blog')).status, 500);
});

test('every section type renders in every slot it supports', async () => {
  const { get, errors } = world({ sections: everySection });
  for (const url of ['/', '/c/home', '/p/ceramic-mug', '/cart', '/checkout', '/order/FX-1003', '/account', '/en', '/en/p/ceramic-mug']) {
    const res = await get(url, { session: signedIn });
    assert.equal(res.status, 200, url);
    lint(res.body, `${url} (all sections)`);
  }
  assert.deepEqual(errors, []);
});

test('login-required pages redirect with a same-site redirect that keeps path and query', async () => {
  const { get } = world();
  for (const p of ['/orders', '/account', '/account/addresses', '/subscriptions', '/wishlist', '/wallet', '/order/FX-1']) {
    const res = await get(p);
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, `/login?redirect=${encodeURIComponent(p)}`);
  }
  assert.equal((await get('/en/orders?page=2')).headers.location, `/en/login?redirect=${encodeURIComponent('/en/orders?page=2')}`);
});

test('open redirect: a hostile redirect never leaves the site', async () => {
  const { get } = world();
  for (const next of ['https://evil.test', '//evil.test', '/\\evil.test', '/\t/evil.test', 'javascript:alert(1)', '/%09/evil.test\n', '\\\\evil.test', '/..//evil.test', '/login?redirect=/login', 'http:evil.test', '/api/v1/session']) {
    const to = (await get(`/login?redirect=${encodeURIComponent(next)}`, { session: signedIn })).headers.location;
    const url = new URL(to, 'http://demo.localhost');
    assert.equal(url.host, 'demo.localhost', next);
    assert.doesNotMatch(to, /^\/[/\\]|evil/, next);
    assert.doesNotMatch((await get(`/login?redirect=${encodeURIComponent(next)}`)).body, /data-fs-redirect="[^"]*evil/, next);
  }
  assert.equal((await get('/login?redirect=%2Fcheckout%3Fa%3D1', { session: signedIn })).headers.location, '/checkout?a=1');
  for (const url of ['//evil.test/', '//evil.test/products/', '/ar//evil.test', '/\\evil.test/']) {
    const { location } = (await get(url)).headers;
    if (location) assert.equal(new URL(location, 'http://demo.localhost').host, 'demo.localhost', `${url} -> ${location}`);
  }
});

test('one address per page: slash and default-locale prefix redirect permanently', async () => {
  const { get } = world();
  assert.deepEqual([(await get('/products/?type=digital')).status, (await get('/products/?type=digital')).headers.location], [301, '/products?type=digital']);
  assert.equal((await get('/ar/products')).headers.location, '/products');
});

test('seo: title, description, canonical, hreflang, open graph, JSON-LD', async () => {
  const { get } = world();
  const { body } = await get('/en/p/ceramic-mug');
  assert.match(body, /<title>Handmade ceramic mug \| متجر تجريبي<\/title>/);
  assert.match(body, /<meta name="description" content="A handmade ceramic mug/);
  assert.match(body, /<link rel="canonical" href="http:\/\/demo\.localhost\/en\/p\/ceramic-mug">/);
  assert.match(body, /hreflang="ar" href="http:\/\/demo\.localhost\/p\/ceramic-mug"/);
  assert.match(body, /hreflang="x-default" href="http:\/\/demo\.localhost\/p\/ceramic-mug"/);
  for (const p of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:locale', 'og:site_name']) assert.match(body, new RegExp(`property="${p}"`), p);
  assert.match(body, /name="twitter:card" content="summary_large_image"/);
  assert.match(body, /name="theme-color" content="#0b1f1c"/);
  assert.match(body, /name="color-scheme" content="dark"/);
  const ld = [...body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const product = ld.find((d) => d['@type'] === 'Product');
  assert.equal(product.offers['@type'], 'AggregateOffer');
  assert.equal(product.offers.lowPrice, '69.00');
  assert.equal(product.offers.priceCurrency, 'SAR');
  assert.equal(product.aggregateRating.reviewCount, 32);
  assert.equal(ld.find((d) => d['@type'] === 'BreadcrumbList').itemListElement.length, 3);
  assert.ok((await get('/')).body.includes('"@type":"Organization"'));
  assert.ok(!(await get('/p/sold-out-bag')).body.includes('aggregateRating'));
});

test('private, search and missing pages are noindex and carry no canonical', async () => {
  const { get } = world();
  for (const url of ['/cart', '/checkout', '/orders', '/account', '/search?q=mug', '/nope', '/p/missing']) {
    const res = await get(url, { session: signedIn });
    assert.match(res.body, /<meta name="robots" content="noindex/, url);
    assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow', url);
    assert.doesNotMatch(res.body, /rel="canonical"/, url);
  }
  assert.match((await get('/cart', { session: signedIn })).headers['cache-control'], /no-store/);
});

test('sitemap and robots', async () => {
  const { get } = world();
  const map = await get('/sitemap.xml');
  assert.match(map.headers['content-type'], /xml/);
  assert.match(map.body, /<loc>http:\/\/demo\.localhost\/en\/p\/ceramic-mug<\/loc>/);
  assert.match(map.body, /hreflang="x-default" href="http:\/\/demo\.localhost\/plans"/);
  assert.match((await get('/robots.txt')).body, /Disallow: \/en\/cart\n[\s\S]*Sitemap: http:\/\/demo\.localhost\/sitemap\.xml/);
  assert.equal((await world({ store: { seo: { noindex: true } } }).get('/robots.txt')).body, 'User-agent: *\nDisallow: /\n');
});

test('hostile text cannot break out of #fs-data, JSON-LD, title or attributes', async () => {
  const evil = '</script><script>alert(1)</script><!--"\u2028';
  const p = { ...createFixtures({}).products[1], title: evil, slug: 'evil' };
  const { get } = world({ store: { name: evil, description: evil }, override: { catalog: { getProduct: async () => p } } });
  const { body } = await get('/p/evil', { session: { ...signedIn, customer: { ...CUSTOMER, name: evil } } });
  assert.doesNotMatch(body, /<script>alert/);
  assert.doesNotMatch(body, /<!--/);
  const data = JSON.parse(/id="fs-data">([\s\S]*?)<\/script>/.exec(body)[1]);
  assert.equal(data.customer.name, evil);
  const ld = [...body.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.equal(ld.find((d) => d['@type'] === 'Product').name, evil);
});

test('only the public part of the store record reaches the browser', async () => {
  const { body } = await world().get('/');
  assert.doesNotMatch(body, /TOP-SECRET|secretField/);
});

test('slots: a broken section is skipped, hidden and disabled ones never render, the page survives', async () => {
  const S = (id, type, extra = {}) => ({ id, type, slot: 'home.main', settings: {}, ...extra });
  const { get, errors } = world({
    sections: [S('ok', 'hero'), S('hid', 'faq', { hidden: true }), S('off', 'features', { disabled: true }), S('unknown', 'nope'), S('proto', '__proto__'), S('wrongslot', 'hero', { slot: 'header.start' }),
      S('bad', 'features', { settings: { items: 42 } }), S('data', 'testimonials'), S('last', 'trust-bar')],
    override: { catalog: { listReviews: async () => { throw new Error('db down'); } } },
  });
  const res = await get('/');
  assert.equal(res.status, 200);
  assert.match(res.body, /fs-hero/);
  assert.match(res.body, /id="s-last"/);
  for (const id of ['hid', 'off', 'unknown', 'proto', 'bad']) assert.ok(!res.body.includes(`id="s-${id}"`), id);
  assert.deepEqual(errors.map((e) => e.section).sort(), ['bad', 'data']);
});

test('slot rendering refuses anything that is not SafeHtml', async () => {
  const seen = [];
  const deps = { sections: { x: { slots: ['home.main'], schema: {} } }, sectionQuery: () => null, defaults: () => ({}), renderSection: () => '<img src=x>' };
  const slots = await renderSlots(['home.main'], [{ id: '1', type: 'x', slot: 'home.main' }], { ctx: {}, onError: (e) => seen.push(e) }, deps);
  assert.deepEqual(slots, {});
  assert.equal(seen.length, 1);
});

test('404 and 500 pages; internals stay out of the response', async () => {
  assert.equal((await world().get('/nope')).status, 404);
  assert.equal((await world().get('/p/%E0%A4%A')).status, 404);
  const boom = async () => { throw new Error('SELECT secret FROM x'); };
  const page = await world({ override: { catalog: { getProduct: boom } } }).get('/p/a');
  assert.equal(page.status, 500);
  assert.doesNotMatch(page.body, /SELECT/);
  lint(page.body, '500');
  const early = world(); early.services.themes.getActive = boom;
  const res = await early.get('/');
  assert.equal(res.status, 500);
  assert.doesNotMatch(res.body, /SELECT/);
});

test('page data still renders when the header data fails', async () => {
  const boom = async () => { throw new Error('x'); };
  assert.equal((await world({ override: { catalog: { listCategories: boom }, cart: { get: boom } } }).get('/p/ceramic-mug')).status, 200);
});

test('preview: fixtures only, noindex, badge, token on links and forms', async () => {
  const touched = [];
  const spy = (name) => new Proxy({}, { get: (_t, k) => async () => { touched.push(`${name}.${String(k)}`); return []; } });
  const { services } = world();
  const live = { ...services, catalog: spy('catalog'), cart: spy('cart'), orders: spy('orders'), engagement: spy('engagement'), subscriptions: spy('subscriptions') };
  const real = { id: 'real', name: 'REAL-CUSTOMER', phone: '+966599999999' };
  for (const path of ['/', '/cart', '/checkout', '/orders', '/order/FX-1003', '/account', '/wishlist', '/wallet', '/p/consultation', '/login', '/en/products']) {
    const res = await handleStorefront({ url: `${path}?fs_preview=good`, method: 'GET', headers: { host: 'demo.localhost' } }, { services: live, store: STORE, session: { customer: real, csrf: 'LIVE-CSRF' }, previewToken: 'good' });
    assert.equal(res.status, 200, path);
    assert.match(res.body, /fs-app__preview/, path);
    assert.match(res.body, /noindex/, path);
    assert.doesNotMatch(res.body, /REAL-CUSTOMER|599999999|LIVE-CSRF/, path);
    for (const [, href] of res.body.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/g)) assert.match(href, /fs_preview=good/, `${path}: ${href}`);
    for (const [tag, after] of res.body.matchAll(/<form\b[^>]*method="get"[^>]*>(.{0,60})/g)) assert.match(tag + after, /name="fs_preview"/, path);
    lint(res.body, `preview ${path}`);
  }
  assert.deepEqual(touched, []);
});

test('preview: expired tokens and tokens of another store show nothing', async () => {
  const { get } = world({ preview: { ...THEME, storeId: 's2' } });
  for (const t of ['bad', 'good']) assert.equal((await get(`/?fs_preview=${t}`)).status, 404);
});

test('filters: values are validated and prices converted exactly', async () => {
  const { readFilters } = await import('../lib/pages.js');
  const r = readFilters(new URLSearchParams('type=nope&sort=price_asc&minPrice=12.5&maxPrice=abc&page=-3&category=../x&q=%00 hi '), 'SAR');
  assert.deepEqual(r.values, { q: 'hi', sort: 'price_asc', minPrice: '12.50' });
  assert.deepEqual([r.service.minPrice, r.service.page, r.service.category], [1250, 1, undefined]);
  assert.equal(readFilters(new URLSearchParams('minPrice=1.234'), 'KWD').service.minPrice, 1234);
});

test('methods: HEAD has no body, scriptless POST returns to the page, others are refused', async () => {
  const { get } = world();
  assert.equal((await get('/', { method: 'HEAD' })).body, '');
  assert.deepEqual([(await get('/cart', { method: 'POST' })).status, (await get('/cart', { method: 'DELETE' })).status], [303, 405]);
  assert.match((await get('/cart')).body, /<noscript>/);
});

test('sandbox payment page shows the server amount and posts back with csrf', async () => {
  const res = await renderSandboxPay({ id: 'pay-1', orderNumber: '1001', amount: { amount: 12900, currency: 'SAR' }, status: 'pending' }, { store: STORE, locale: 'en', csrf: 'tok' });
  assert.match(res.body, /129\.00/);
  assert.match(res.body, /action="\/sandbox-pay\/pay-1\?locale=en"/);
  assert.match(res.body, /name="csrf" value="tok"/);
  lint(res.body, 'sandbox');
  assert.doesNotMatch((await renderSandboxPay({ id: 'p', orderNumber: '1', amount: { amount: 1, currency: 'SAR' }, status: 'paid' }, { store: STORE })).body, /<button[^>]*name="result"/);
});

test('database dates reach components as ISO strings, like the API', async () => {
  const listReviews = async () => ({ items: [{ id: 'r', name: 'A', rating: 5, body: 'ok', createdAt: new Date('2030-01-02T03:04:05Z') }], total: 1 });
  assert.match((await world({ override: { catalog: { listReviews } } }).get('/en/p/ceramic-mug')).body, /datetime="2030-01-02T03:04:05\.000Z"/);
});

test('policies from the settings are pages with footer links', async () => {
  const { get } = world({ store: { policies: { privacy: { ar: '<p>نص الخصوصية</p>', en: '<p>Privacy text</p>' }, internal: 'x' } }, override: { catalog: { getPage: async () => null } } });
  const res = await get('/en/pages/privacy');
  assert.equal(res.status, 200);
  assert.match(res.body, /Privacy text/);
  assert.match(res.body, /href="\/en\/pages\/privacy"/);
  assert.equal((await get('/en/pages/internal')).status, 404);
});

test('an empty listing says why and offers the way out; only a store without products has no action', async () => {
  const none = { override: { catalog: { listProducts: async () => ({ items: [], page: 1, pageSize: 24, total: 0 }) } } };
  const { get } = world(none);
  const box = async (url) => /<main[\s\S]*<\/main>/.exec((await get(url)).body)[0];
  const seen = {
    '/en/products?q=zz%3Cb%3E': [/No results for “zz&lt;b&gt;”/, /href="\/en\/products"/],
    '/en/search?q=zz': [/No results for “zz”</, /href="\/en\/products"/],
    '/en/search?q=zz&type=digital&sort=price_asc': [/No results for “zz” with these filters/, /href="\/en\/search\?q=zz"/],
    '/en/products?type=digital&maxPrice=5': [/No products match/, /href="\/en\/products"[^>]*>(?:<[^>]+>)*Clear/],
    '/en/c/home?type=digital': [/No products match/, /href="\/en\/c\/home"/],
    '/en/c/home': [/Nothing in this category right now/, /href="\/en\/products"/],
    [`/products?q=${encodeURIComponent('قهوة')}`]: [/لا توجد نتائج لـ«قهوة»</, /href="\/products"/],
    [`/search?q=${encodeURIComponent('قهوة')}&type=digital`]: [/لا توجد نتائج لـ«قهوة» مع هذه التصفية/, /مسح التصفية/],
  };
  for (const [url, patterns] of Object.entries(seen)) {
    const main = await box(url);
    for (const p of patterns) assert.match(main, p, url);
    assert.doesNotMatch(main, /No products yet|لا توجد منتجات بعد/, url);
  }
  const empty = await box('/en/products');
  assert.match(empty, /No products yet/);
  assert.doesNotMatch(empty, /Clear|No results/);
});

test('checkout asks for payment methods priced for this cart, address and currency', async () => {
  const asked = [];
  const { get } = world({ override: { cart: { paymentMethods: async (...a) => { asked.push(a); return [{ id: 'bank_transfer', kind: 'manual', available: true }, { id: 'cod', kind: 'manual', available: false, reason: 'physical_only' }]; } } } });
  const { body } = await get('/checkout', { session: { ...signedIn, currency: 'USD' } });
  assert.deepEqual({ ...asked[0][2] }, { locale: 'ar', currency: 'USD', country: 'SA', city: 'الرياض' });
  assert.match(body, /value="bank_transfer"/);
  assert.doesNotMatch(body, /value="cod"/);
});

test('fixtures show the 1.1.0 states: bank transfer, waiting for stock, credentials', async () => {
  const { get } = world();
  const page = async (p) => (await get(p, { session: signedIn })).body;
  const transfer = await page('/en/order/FX-1005');
  assert.match(transfer, /Sample Bank/);
  assert.match(transfer, /data-fs-form="transfer\.submit"/);
  assert.match(await page('/en/order/FX-1004'), /Part of your order is delivered[\s\S]*Within one working day/);
  assert.match(await page('/en/subscriptions'), /secret\.toggle[\s\S]*being prepared/);
});

test('fixture prices use the platform currency exponents', () => {
  const mug = (currency) => createFixtures({ locale: 'en', currency }).products.find((p) => p.slug === 'ceramic-mug').price;
  assert.deepEqual(['SAR', 'KWD', 'JPY'].map((c) => mug(c).amount), [6900, 5700, 2760]);
});

test('address book: ready, empty and error states, each inside the account area', async () => {
  const page = async (addresses, url = '/en/account/addresses') => { const w = world({ override: { engagement: { addresses } } }); return { ...(await w.get(url, { session: signedIn })), errors: w.errors }; };
  const ready = await page(async () => ({ items: [{ id: 'a1', label: 'Home "1"', city: 'Riyadh', street: 'King Rd', country: 'SA', isDefault: true }] }));
  assert.match(ready.body, /data-fs-view="addresses"/);
  for (const a of ['new', 'edit', 'remove']) assert.match(ready.body, new RegExp(`data-fs-action="address\\.${a}"`));
  assert.match(ready.headers['cache-control'], /no-store/);
  const none = await page(async () => []);
  assert.match(none.body, /data-fs-action="address\.new"/);
  assert.doesNotMatch(none.body, /address\.edit/);
  const failed = await page(async () => { throw new Error('db'); });
  assert.equal(failed.status, 200);
  assert.match(failed.body, /data-fs-view="addresses"[\s\S]*data-fs-action="ui\.retry"/);
  assert.equal(failed.errors.length, 1);
  for (const r of [ready, none, failed]) lint(r.body, 'addresses');
});

test('a store with a verified domain has one address, whichever host was asked', async () => {
  const primary = world({ store: { primaryDomain: 'shop.example.com' } });
  const plain = world();
  for (const url of ['/', '/en', '/products', '/en/p/ceramic-mug', '/pages/about']) {
    const { body } = await primary.get(url);
    assert.ok(body.includes(`<link rel="canonical" href="http://shop.example.com${url}">`), url);
    assert.match(body, new RegExp(`property="og:url" content="http://shop\\.example\\.com`), url);
    assert.ok(!body.includes('demo.localhost'), `no second address on ${url}`);
    assert.ok((await plain.get(url)).body.includes(`<link rel="canonical" href="http://demo.localhost${url}">`), url);
  }
  const map = (await primary.get('/sitemap.xml')).body;
  assert.ok(map.includes('<loc>http://shop.example.com/products</loc>') && !map.includes('demo.localhost'));
  assert.match((await primary.get('/robots.txt')).body, /Sitemap: http:\/\/shop\.example\.com\/sitemap\.xml/);
});

test('the header logo reserves its space, so the menu does not move when it loads', async () => {
  const { brand } = await import('../../fs-core/navigation/header.js');
  const ctx = (store) => ({ url: (x) => x, locale: 'ar', store: { name: 'م', logo: '/uploads/a/b.svg', ...store } });
  assert.match(String(brand(ctx({ logoSize: { width: 300, height: 100 } }))), /width="300" height="100"/);
  assert.match(String(brand(ctx({}))), /height="40"/);
});
