import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers.js';
import { readingMinutes } from '../services/blog.js';

let t, demo, atlas, m, am;
before(async () => { t = await boot(); demo = t.demo.id; atlas = t.atlas.id; m = await t.admin().signIn('merchant@demo.test'); am = await t.admin().signIn('merchant@atlas.test'); });
after(() => t?.close());
const HTML = { headers: { accept: 'text/html' } };
const A = (q = '', store = demo) => `/stores/${store}/articles${q}`;
const T = (ar, en) => ({ ar, en });
const page = (path, slug = 'demo') => t.shop(slug).raw('GET', path, HTML);
const make = async (body, who = m, store = demo) => { const r = await who.post(A('', store), body); assert.equal(r.status, 201, r.text); return r.body; };

test('reading time counts words, not tags, and is never zero', () => {
  assert.deepEqual([readingMinutes(''), readingMinutes('<p>x</p>'), readingMinutes(`<p class="a b c">${'كلمة '.repeat(201)}</p>`)], [1, 1, 2]);
});
test('admin: create, read, edit and delete, with a free slug and an audit entry for each', async () => {
  const a = await make({ title: T('أول مقال', 'First post') }), b = await make({ title: T('أول مقال', 'First post') });
  assert.deepEqual([a.slug, b.slug, a.status, a.publishedAt, a.cover, a.author], ['first-post', 'first-post-2', 'draft', null, null, '']);
  assert.equal((await m.patch(A(`/${b.id}`), { slug: 'first-post' })).code, 'DUPLICATE');
  const saved = await m.patch(A(`/${a.id}`), { summary: T('ملخص', 'Summary'), author: ' Noura ' }); assert.equal(saved.status, 200); assert.equal(saved.body.author, 'Noura'); assert.deepEqual(saved.body.title, a.title);
  assert.deepEqual((await m.get(A(`/${a.id}`))).body, saved.body);
  assert.equal((await m.del(A(`/${b.id}`))).status, 204); assert.equal((await m.get(A(`/${b.id}`))).status, 404); assert.equal((await m.get(A('/x'))).status, 404);
  const log = (await m.get(`/stores/${demo}/audit-log?entity=article&pageSize=100`)).body.items;
  for (const [action, id] of [['article.create', a.id], ['article.update', a.id], ['article.delete', b.id]]) assert.ok(log.some((e) => e.action === action && e.entityId === id && e.actor.id), action);
  assert.equal((await m.post(A(), { title: {} })).code, 'VALIDATION'); assert.equal((await m.post(A(), { title: 'x', status: 'live' })).code, 'VALIDATION'); assert.equal((await m.post(A(), { title: 'x', slug: 'a/b' })).code, 'VALIDATION');
});
test('admin list: search, status and pages, without the bodies', async () => {
  for (const n of [1, 2, 3]) await make({ title: T(`بحث ${n}`, `Findable ${n}`), body: 'secret-body', ...(n === 1 ? { status: 'published' } : {}) });
  const p1 = (await m.get(A('?q=findable&pageSize=2'))).body, p2 = (await m.get(A('?q=findable&pageSize=2&page=2'))).body;
  assert.deepEqual([p1.total, p1.items.length, p2.items.length], [3, 2, 1]); assert.ok(!JSON.stringify(p1).includes('secret-body'));
  assert.equal((await m.get(A('?q=findable&status=published'))).body.total, 1); assert.equal((await m.get(A('?q=findable&status=draft'))).body.total, 2); assert.equal((await m.get(A('?q=findable%25'))).body.total, 0, 'wildcards are text');
});
test('the body is cleaned when it is saved', async () => {
  const bad = '<h2 onclick="x()">T</h2><script>alert(1)</script><p style="color:red">ok <a href="javascript:alert(1)">l</a><img src="https://evil.example/x.png"><iframe src="/"></iframe></p>';
  const a = await make({ title: 'Clean', slug: 'clean', status: 'published', body: { en: bad, ar: bad } });
  for (const x of Object.values(a.body)) { assert.doesNotMatch(x, /script|onclick|style|evil|iframe|javascript/); assert.match(x, /<h2>T<\/h2>/); }
  const later = (await m.patch(A(`/${a.id}`), { body: { en: bad } })).body; assert.doesNotMatch(later.body.en, /script|onclick/);
  const xss = await make({ title: '<img src=x onerror=alert(1)>', summary: '</script><script>alert(2)</script>', author: '<b>x</b>', slug: 'xss', status: 'published' });
  for (const p of ['/blog', `/blog/${xss.slug}`]) assert.doesNotMatch((await page(p)).text, /<img src=x|<script>alert|<b>x<\/b>/, p);
});
test('the cover is an upload of this store', async () => {
  const [mine] = await t.q("SELECT '/uploads/' || store_id || '/' || file AS url, width FROM uploads WHERE store_id = $1 AND width IS NOT NULL LIMIT 1", [demo]), [theirs] = await t.q("SELECT '/uploads/' || store_id || '/' || file AS url FROM uploads WHERE store_id = $1 LIMIT 1", [atlas]);
  for (const cover of ['https://evil.example/x.png', '/uploads/x.png', '/admin', theirs.url]) assert.ok((await m.post(A(), { title: 'x', cover })).body.error.fields.cover, cover);
  const a = await make({ title: 'Covered', slug: 'covered', cover: mine.url, status: 'published' });
  const pub = (await t.shop().get('/articles/covered')).body; assert.deepEqual([pub.cover.url, pub.cover.width], [mine.url, mine.width]);
  assert.equal((await m.patch(A(`/${a.id}`), { cover: null })).body.cover, null);
});
test('a draft is public nowhere; hiding an article takes it back and keeps its first date', async () => {
  const a = await make({ title: T('سر المسودة', 'Hidden draft words'), slug: 'hidden-draft', body: 'hidden body', summary: 'hidden summary' });
  const seen = async () => [(await t.shop().get('/articles/hidden-draft')).status, (await page('/blog/hidden-draft')).status, (await page('/en/blog/hidden-draft')).status,
    ...(await Promise.all(['/api/v1/articles?pageSize=50', '/api/v1/articles?status=draft&pageSize=50', '/en/blog', '/sitemap.xml', '/blog/store-coffee-beans'].map(async (p) => /Hidden draft words|hidden-draft|سر المسودة/.test((await page(p)).text))))];
  const none = [404, 404, 404, false, false, false, false, false]; assert.deepEqual(await seen(), none);
  const on = (await m.patch(A(`/${a.id}`), { status: 'published', publishedAt: '2001-01-01T00:00:00Z' })).body; assert.ok(Date.now() - new Date(on.publishedAt) < 60000, 'the server sets the date');
  assert.deepEqual((await seen()).slice(0, 5), [200, 200, 200, true, true]); assert.equal((await seen())[6], true);
  await m.patch(A(`/${a.id}`), { status: 'draft' }); assert.deepEqual(await seen(), none);
  assert.equal((await m.patch(A(`/${a.id}`), { status: 'published' })).body.publishedAt, on.publishedAt);
});
test('pages: both languages, search engine data, pages of nine, related articles', async () => {
  const { text } = await page('/en/blog/store-coffee-beans');
  assert.match(text, /<title>How to keep coffee beans fresh \| /); assert.match(text, /<link rel="canonical" href="http:\/\/demo\.localhost:\d+\/en\/blog\/store-coffee-beans">/); assert.match(text, /hreflang="ar" href="[^"]*\/blog\/store-coffee-beans"/); assert.match(text, /property="og:type" content="article"/);
  const ld = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((x) => JSON.parse(x[1])), post = ld.find((d) => d['@type'] === 'BlogPosting');
  assert.ok(post.datePublished && post.image.startsWith('http://demo.')); assert.equal(post.author.name, 'سارة العتيبي'); assert.equal(ld.find((d) => d['@type'] === 'BreadcrumbList').itemListElement.length, 3);
  const cards = (s) => (s.match(/class="fs-card fs-card--post/g) ?? []).length; assert.equal(cards(text), 3, 'related'); assert.equal((text.match(/<h1/g)).length, 1);
  assert.match((await page('/blog/store-coffee-beans')).text, /كيف تحفظ حبوب القهوة طازجة/);
  for (let i = 0; i < 8; i += 1) await make({ title: `Many ${i}`, status: 'published' });
  const first = (await page('/blog')).text; assert.equal(cards(first), 9); assert.match(first, /rel="next" href="\/blog\?page=2"/); assert.match(first, /<h1/);
  const second = await page('/blog?page=2'); assert.ok(cards(second.text) > 0); assert.match(second.text, /rel="canonical" href="[^"]*\/blog\?page=2"/);
  for (const bad of ['/blog?page=99', '/blog/nothing', '/blog/%00', '/blog/%E0%A4%A']) assert.equal((await page(bad)).status, 404, bad);
});
test('a store without articles has no link, no sitemap entry and an honest empty page', async () => {
  const home = (await page('/', 'atlas')).text; assert.doesNotMatch(home, /href="[^"]*\/blog"/); assert.match((await page('/')).text, /href="\/blog"/);
  assert.doesNotMatch((await page('/sitemap.xml', 'atlas')).text, /\/blog/); assert.match((await page('/sitemap.xml')).text, /\/blog\/store-coffee-beans</);
  const empty = await page('/blog', 'atlas'); assert.equal(empty.status, 200); assert.match(empty.text, /No articles yet/); assert.match(empty.headers['x-robots-tag'], /noindex/);
  assert.equal((await page('/blog/store-coffee-beans', 'atlas')).status, 404);
});
test('stores are apart: over HTTP and in the database', async () => {
  const mine = (await m.get(A('?q=store-coffee'))).body.items[0];
  for (const s of [demo, atlas]) { const p = A(`/${mine.id}`, s); assert.equal((await am.get(p)).status, 404); assert.equal((await am.patch(p, { title: 'x' })).status, 404); assert.equal((await am.del(p)).status, 404); }
  assert.equal((await am.get(A())).status, 404); assert.equal((await am.post(A(), { title: 'x' })).status, 404);
  await make({ title: 'Same slug', slug: 'store-coffee-beans' }, am, atlas);
  assert.equal((await t.as(null, 'SELECT * FROM articles')).rowCount, 0);
  assert.equal((await t.as(atlas, 'SELECT * FROM articles WHERE id = $1', [mine.id])).rowCount, 0);
  assert.equal((await t.as(atlas, "UPDATE articles SET author = 'x' WHERE id = $1", [mine.id])).rowCount, 0); assert.equal((await t.as(atlas, 'DELETE FROM articles WHERE id = $1', [mine.id])).rowCount, 0);
  await assert.rejects(t.as(atlas, "INSERT INTO articles (store_id, slug, title) VALUES ($1, 'x', '{}')", [demo]), { code: '42501' });
  await assert.rejects(t.as(atlas, 'UPDATE articles SET store_id = $1', [demo]), { code: '42501' });
});
test('merchants and designers write, support and visitors do not', async () => {
  const d = await t.admin().signIn('designer@demo.test'); const a = await d.post(A(), { title: 'By the designer' }); assert.equal(a.status, 201); assert.equal((await d.del(A(`/${a.body.id}`))).status, 204);
  const s = await t.admin().signIn('support@demo.test'); assert.equal((await s.get(A())).status, 403); assert.equal((await s.post(A(), { title: 'x' })).status, 403);
  assert.equal((await t.admin().get(A())).status, 401); assert.equal((await t.shop().start().then((c) => c.post('/articles', { title: 'x' }))).status, 405);
  const noCsrf = await t.admin().signIn('merchant@demo.test'); noCsrf.csrf = 'x'; assert.equal((await noCsrf.post(A(), { title: 'x' })).code, 'CSRF_INVALID');
});
