import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers.js';
import { createLogger } from '../lib/log.js';
import { normalizeEmail } from '../services/newsletter.js';
import { NEWSLETTER_CONSENT_VERSION as VERSION } from '../../fs-core/fs-sdk.js';

let t, demo, atlas, m; const lines = [];
before(async () => { t = await boot({ log: createLogger('debug', (l) => lines.push(l)) }); demo = t.demo.id; atlas = t.atlas.id; m = await t.admin().signIn('merchant@demo.test'); });
after(() => t?.close());
const HTML = { accept: 'text/html' };
const L = (q = '', store = demo) => `/stores/${store}/newsletter${q}`;
const join = (c, email, extra = {}) => c.post('/newsletter', { email, consentVersion: VERSION, ...extra });
const rows = (email) => t.q('SELECT * FROM newsletter_subscribers WHERE email = $1 ORDER BY store_id', [email]);
const one = async (email) => (await m.get(L(`?q=${encodeURIComponent(email)}`))).body.items[0];
const form = (c, path, fields, headers = {}) => c.raw('POST', path, { body: new URLSearchParams(fields).toString(), headers: { origin: `http://${c.host}`, 'content-type': 'application/x-www-form-urlencoded', ...headers } });
const csrfIn = (html) => /name="csrf" value="([^"]+)"/.exec(html)[1];
const path = (u) => { const x = new URL(u); return x.pathname + x.search; };

test('addresses are normalised, and what is not one is refused', () => {
  for (const [a, b] of [['  Noura@Example.COM ', 'noura@example.com'], ['a.b+c@sub.example.co', 'a.b+c@sub.example.co'], ['x@مثال.السعودية', 'x@xn--mgbh0fb.xn--mgberp4a5d4ar']]) assert.equal(normalizeEmail(a), b);
  for (const bad of ['', 'x', '@x.com', 'x@', 'x@y', 'a b@x.com', 'a@b@x.com', '<a>@x.com', 'a@x.com\r\nbcc:z@x.com', 'a\u200b@x.com', `${'a'.repeat(65)}@x.com`, `a@${'b.'.repeat(130)}com`]) assert.equal(normalizeEmail(bad), null, JSON.stringify(bad));
});
test('API: stores the address once with its consent, and answers the same for new, known and returning people', async () => {
  const c = await t.shop().start();
  const a = await join(c, ' New@Example.com ', { extra: 1 }), first = await rows('new@example.com');
  assert.equal(first.length, 1); assert.deepEqual([first[0].store_id, first[0].locale, first[0].consent_version, first[0].unsubscribed_at], [demo, 'ar', VERSION, null]); assert.ok(Date.now() - first[0].subscribed_at < 60000);
  const b = await join(c, 'new@example.com'); assert.deepEqual(await rows('new@example.com'), first, 'the first consent is kept');
  await t.sv.newsletter.unsubscribe(demo, new URL((await one('new@example.com')).unsubscribeUrl).searchParams.get('token'));
  const back = await c.post('/newsletter?locale=en', { email: 'new@example.com', consentVersion: VERSION });
  for (const r of [a, b, back]) assert.deepEqual([r.status, r.text], [200, '{"ok":true}']);
  const [again] = await rows('new@example.com'); assert.deepEqual([again.id, again.locale, again.unsubscribed_at], [first[0].id, 'en', null]); assert.ok(again.subscribed_at > first[0].subscribed_at);
});
test('API: same rules as every other public form', async () => {
  const c = await t.shop().start(), body = JSON.stringify({ email: 'rules@example.com', consentVersion: VERSION });
  for (const bad of ['nope', '', 5, ['a@b.co']]) { const r = await join(c, bad); assert.equal(r.code, 'VALIDATION'); assert.ok(r.body.error.fields.email); }
  assert.ok((await join(c, 'rules@example.com', { consentVersion: 'made-up' })).body.error.fields.consentVersion);
  assert.ok((await c.post('/newsletter', { email: 'rules@example.com' })).body.error.fields.consentVersion);
  assert.equal((await c.post('/newsletter', {}, { raw: body })).code, 'JSON_REQUIRED');
  assert.equal((await c.post('/newsletter', { email: 'rules@example.com', consentVersion: VERSION }, { headers: { 'x-fs-csrf': 'x' } })).code, 'CSRF_INVALID');
  assert.equal((await c.post('/newsletter', { email: 'rules@example.com', consentVersion: VERSION }, { headers: { origin: 'http://evil.example' } })).code, 'ORIGIN_MISMATCH');
  assert.equal((await c.post('/newsletter?fs_preview=x', { email: 'rules@example.com', consentVersion: VERSION })).code, 'PREVIEW_READONLY');
  assert.equal((await c.get('/newsletter')).status, 405);
  assert.deepEqual(await rows('rules@example.com'), []);
});
test('plain form: works without JavaScript, in both languages', async () => {
  for (const [slug, prefix, locale, word] of [['demo', '', 'ar', 'اشترك'], ['demo', '/en', 'en', 'Subscribe']]) {
    const c = t.shop(slug), email = `form-${locale}@example.com`;
    const page = await c.raw('GET', `${prefix}/newsletter`, { headers: HTML });
    assert.equal(page.status, 200); assert.ok(page.text.includes(word)); assert.match(page.text, new RegExp(`<form class="fs-register" method="post" action="${prefix}/newsletter">`)); assert.match(page.headers['x-robots-tag'], /noindex/); assert.match(page.headers['content-security-policy'], /form-action 'self'/);
    const sent = await form(c, `${prefix}/newsletter`, { csrf: csrfIn(page.text), consentVersion: VERSION, email });
    assert.deepEqual([sent.status, sent.headers.location], [303, `${prefix}/newsletter?done=1`]);
    const thanks = await c.raw('GET', sent.headers.location, { headers: HTML }); assert.equal(thanks.status, 200); assert.ok(!thanks.text.includes(email)); assert.ok(!thanks.text.includes('method="post"'));
    const again = await form(c, `${prefix}/newsletter`, { csrf: csrfIn(page.text), consentVersion: VERSION, email }); assert.deepEqual([again.status, again.headers.location, again.text], [sent.status, sent.headers.location, sent.text]);
    assert.equal((await rows(email))[0].locale, locale);
  }
});
test('plain form: the token of an ordinary storefront page is accepted', async () => {
  const c = t.shop(), home = await c.raw('GET', '/', { headers: HTML });
  const csrf = JSON.parse(/id="fs-data"[^>]*>([^<]+)</.exec(home.text)[1]).config.csrf; assert.ok(csrf);
  assert.equal((await form(c, '/newsletter', { csrf, consentVersion: VERSION, email: 'home@example.com' })).status, 303); assert.equal((await rows('home@example.com')).length, 1);
});
test('plain form: mistakes come back as a page with the form, never as stored data', async () => {
  const c = t.shop(), csrf = csrfIn((await c.raw('GET', '/newsletter', { headers: HTML })).text), good = { csrf, consentVersion: VERSION, email: 'bad@example.com' };
  const typo = await form(c, '/newsletter', { ...good, email: 'nope' }); assert.equal(typo.status, 400); assert.match(typo.text, /aria-invalid="true"/); assert.equal(csrfIn(typo.text), csrf); assert.match(typo.text, /value="nope"/);
  assert.ok(!(await form(c, '/newsletter', { ...good, email: '"><img src=x>' })).text.includes('<img src=x'), 'what was typed is escaped');
  const noVersion = await form(c, '/newsletter', { csrf, email: good.email }); assert.equal(noVersion.status, 400);
  const stranger = t.shop(), expired = await form(stranger, '/newsletter', { ...good, csrf: 'old' }); assert.equal(expired.status, 403);
  assert.deepEqual(await rows('bad@example.com'), []);
  assert.equal((await form(stranger, '/newsletter', { ...good, email: 'retry@example.com', csrf: csrfIn(expired.text) })).status, 303, 'the page that came back can be sent');
  assert.equal((await form(c, '/newsletter', good, { origin: 'http://evil.example' })).status, 403); assert.equal((await form(c, '/newsletter', good, { origin: 'null' })).status, 403);
  assert.equal((await form(c, '/newsletter', good, { referer: `http://${c.host}/?fs_preview=x` })).status, 403); assert.equal((await form(c, '/newsletter?fs_preview=x', good)).status, 403);
  assert.equal((await form(c, '/newsletter', good, { 'content-type': 'text/plain' })).status, 415); assert.equal((await form(c, '/newsletter', { ...good, x: 'y'.repeat(70000) })).status, 413);
  assert.equal((await c.raw('PUT', '/newsletter')).status, 405); assert.equal((await c.raw('GET', '/fr/newsletter', { headers: HTML })).status, 404);
  assert.deepEqual(await rows('bad@example.com'), []);
});
test('unsubscribe: opening the link changes nothing, the button does, and a forged or foreign link does not', async () => {
  const c = await t.shop().start(); await join(c, 'leaver@example.com');
  const link = (await one('leaver@example.com')).unsubscribeUrl, token = new URL(link).searchParams.get('token'), mail = t.shop();
  assert.ok(link.startsWith('http://demo.localhost')); assert.ok(!Buffer.from(token.split('.')[0], 'base64url').toString().includes('leaver'));
  const page = await mail.raw('GET', path(link), { headers: HTML }); assert.equal(page.status, 200); assert.equal(page.headers['referrer-policy'], 'same-origin'); assert.ok(!page.text.includes('leaver@')); assert.equal((await one('leaver@example.com')).status, 'subscribed');
  for (const bad of ['', 'x', `${token.slice(0, -2)}zz`]) { assert.equal((await mail.raw('GET', `/newsletter/unsubscribe?token=${bad}`, { headers: HTML })).status, 400); assert.equal((await form(mail, '/newsletter/unsubscribe', { token: bad })).status, 400); }
  assert.equal((await form(t.shop('atlas'), '/newsletter/unsubscribe', { token })).status, 400, 'another store'); assert.equal((await one('leaver@example.com')).status, 'subscribed');
  assert.equal((await form(mail, '/newsletter/unsubscribe', { token }, { origin: 'http://evil.example' })).status, 403);
  const noCookies = t.shop();
  for (let i = 0; i < 2; i += 1) { const r = await form(noCookies, '/newsletter/unsubscribe', { token }); assert.deepEqual([r.status, r.headers.location], [303, '/newsletter/unsubscribe?done=1']); }
  const row = await one('leaver@example.com'); assert.equal(row.status, 'unsubscribed'); assert.ok(row.unsubscribedAt); assert.equal((await noCookies.raw('GET', '/newsletter/unsubscribe?done=1', { headers: HTML })).status, 200);
  assert.equal((await m.del(L(`/${row.id}`))).status, 204); assert.equal((await form(noCookies, '/newsletter/unsubscribe', { token })).status, 303, 'a deleted row looks the same');
});
test('admin: search, status, pages and delete; audited without the address', async () => {
  const c = await t.shop().start(); for (const n of ['a', 'b', 'c']) await join(c, `list_${n}@pages.example`);
  const p1 = (await m.get(L('?q=PAGES.example&pageSize=2'))).body, p2 = (await m.get(L('?q=pages.example&pageSize=2&page=2'))).body;
  assert.deepEqual([p1.total, p1.page, p1.pageSize, p1.items.length, p2.items.length], [3, 1, 2, 2, 1]); assert.equal(new Set([...p1.items, ...p2.items].map((x) => x.id)).size, 3);
  assert.deepEqual(Object.keys(p1.items[0]), ['id', 'email', 'status', 'locale', 'consentVersion', 'subscribedAt', 'unsubscribedAt', 'unsubscribeUrl']);
  assert.equal((await m.get(L('?q=list%25'))).body.total, 0, 'wildcards are text'); assert.equal((await m.get(L('?q=pages.example&status=unsubscribed'))).body.total, 0); assert.equal((await m.get(L('?q=pages.example&status=subscribed'))).body.total, 3);
  const { id } = p2.items[0]; assert.equal((await m.del(L(`/${id}`))).status, 204); assert.equal((await m.del(L(`/${id}`))).status, 404); assert.equal((await m.del(L('/x'))).status, 404);
  const log = (await m.get(`/stores/${demo}/audit-log?entity=newsletter&pageSize=100`)).body.items;
  assert.ok(log.some((e) => e.action === 'newsletter.delete' && e.entityId === id && e.actor.id)); assert.ok(log.some((e) => e.action === 'newsletter.unsubscribe' && !e.actor.id && !e.ip)); assert.ok(!JSON.stringify(log).includes('@'));
});
test('only the merchant of the store reads or deletes', async () => {
  const c = await t.shop().start(); await join(c, 'private@example.com'); const { id } = await one('private@example.com');
  for (const who of ['designer@demo.test', 'support@demo.test']) { const x = await t.admin().signIn(who); assert.equal((await x.get(L())).status, 403, who); assert.equal((await x.del(L(`/${id}`))).status, 403, who); }
  const am = await t.admin().signIn('merchant@atlas.test'); assert.equal((await am.get(L())).status, 404); assert.equal((await am.del(L(`/${id}`, atlas))).status, 404); assert.equal((await am.get(L('', atlas))).body.total, 0);
  assert.equal((await t.admin().get(L())).status, 401);
  const other = await t.shop('atlas').start(); await join(other, 'private@example.com'); assert.deepEqual((await rows('private@example.com')).map((r) => r.store_id).sort(), [demo, atlas].sort());
  assert.equal((await t.as(null, 'SELECT * FROM newsletter_subscribers')).rowCount, 0); assert.equal((await t.as(atlas, 'DELETE FROM newsletter_subscribers WHERE id = $1', [id])).rowCount, 0);
  await assert.rejects(t.as(atlas, "INSERT INTO newsletter_subscribers (store_id, email, locale, consent_version) VALUES ($1,'x@x.co','en','1')", [demo]), { code: '42501' });
});
test('no address and no link reaches the log', () => { assert.ok(lines.length > 20); assert.ok(!lines.some((l) => /@|token=|example\.com/.test(l)), lines.find((l) => /@|token=|example\.com/.test(l))); });
test('one network is limited, on both ways in together', async () => {
  const mult = t.config.rateMultiplier; t.config.rateMultiplier = 0.1; await t.q('DELETE FROM rate_limits');
  try {
    const c = t.shop(), csrf = csrfIn((await c.raw('GET', '/newsletter', { headers: HTML })).text); c.csrf = csrf;
    assert.equal((await join(c, 'limit1@example.com')).status, 200); assert.equal((await form(c, '/newsletter', { csrf, consentVersion: VERSION, email: 'limit2@example.com' })).status, 303);
    const r = await join(c, 'limit3@example.com'); assert.deepEqual([r.code, r.headers['retry-after']], ['RATE_LIMITED', '3600']);
    const f = await form(c, '/newsletter', { csrf, consentVersion: VERSION, email: 'limit3@example.com' }); assert.equal(f.status, 429); assert.equal(f.headers['retry-after'], '3600'); assert.match(f.headers['content-type'], /html/);
    assert.deepEqual(await rows('limit3@example.com'), []);
  } finally { t.config.rateMultiplier = mult; }
});
