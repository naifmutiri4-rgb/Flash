import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers.js';
import { createLogger } from '../lib/log.js';

let t, demo, atlas, m; const lines = [];
before(async () => { t = await boot({ log: createLogger('debug', (l) => lines.push(l)) }); demo = t.demo.id; atlas = t.atlas.id; m = await t.admin().signIn('merchant@demo.test'); });
after(() => t?.close());
const HTML = { accept: 'text/html' };
const L = (q = '', store = demo) => `/stores/${store}/messages${q}`;
const rows = (name) => t.q('SELECT * FROM store_messages WHERE name = $1', [name]);
const form = (c, path, fields, headers = {}) => c.raw('POST', path, { body: new URLSearchParams(fields).toString(), headers: { origin: `http://${c.host}`, 'content-type': 'application/x-www-form-urlencoded', ...headers } });
const csrfIn = (html) => /name="csrf" value="([^"]+)"/.exec(html)[1];

test('API: stores a clean message; email or phone is enough', async () => {
  const c = await t.shop().start();
  const a = await c.post('/messages', { name: '  Api\n One ', email: ' One@Example.com', message: ' line 1\r\nline 2\u0000\u0007 ', topic: 'Orders' }); assert.deepEqual([a.status, a.text], [200, '{"ok":true}']);
  const [r] = await rows('Api One'); assert.deepEqual([r.store_id, r.email, r.phone, r.topic, r.body, r.locale, r.read_at], [demo, 'one@example.com', null, 'Orders', 'line 1\nline 2', 'ar', null]);
  assert.equal((await c.post('/messages', { name: 'Api Two', phone: '٠٥٠٠٠٠٠٠٠٩', message: 'رسالة' })).status, 200); assert.equal((await rows('Api Two'))[0].phone, '+966500000009');
  const again = await c.post('/messages', { name: 'Api Two', phone: '0500000009', message: 'رسالة' }); assert.equal(again.text, a.text); assert.equal((await rows('Api Two')).length, 1, 'sent twice in a row is one message');
});
test('API: a filled hidden field gets the usual answer and is not stored', async () => {
  const c = await t.shop().start(); const r = await c.post('/messages', { name: 'Robot', email: 'r@example.com', message: 'buy', subject_ref: 'http://spam.example' });
  assert.deepEqual([r.status, r.text], [200, '{"ok":true}']); assert.deepEqual(await rows('Robot'), []);
});
test('API: same rules as every other public form', async () => {
  const c = await t.shop().start(), good = { name: 'Rules', email: 'a@example.com', message: 'x' };
  for (const [bad, field] of [[{ name: '' }, 'name'], [{ email: 'nope' }, 'email'], [{ email: '' }, 'email'], [{ phone: '12' }, 'phone'], [{ message: ' \n ' }, 'message'], [{ message: 'y'.repeat(4001) }, 'message'], [{ message: 5 }, 'message'], [{ topic: 'z'.repeat(121) }, 'topic']]) {
    const r = await c.post('/messages', { ...good, ...bad }); assert.equal(r.code, 'VALIDATION', JSON.stringify(bad).slice(0, 60)); assert.ok(r.body.error.fields[field], field);
  }
  assert.equal((await c.post('/messages', good, { headers: { 'x-fs-csrf': 'x' } })).code, 'CSRF_INVALID'); assert.equal((await c.post('/messages', good, { headers: { origin: 'http://evil.example' } })).code, 'ORIGIN_MISMATCH');
  assert.equal((await c.post('/messages?fs_preview=x', good)).code, 'PREVIEW_READONLY'); assert.equal((await c.get('/messages')).status, 405, 'nobody reads messages from the store host');
  assert.deepEqual(await rows('Rules'), []);
});
test('plain form: works without JavaScript, keeps what was typed after a mistake', async () => {
  for (const [prefix, locale] of [['', 'ar'], ['/en', 'en']]) {
    const c = t.shop(), page = await c.raw('GET', `${prefix}/contact`, { headers: HTML }), good = { csrf: csrfIn(page.text), name: `Form ${locale}`, email: 'f@example.com', phone: '', topic: 'Returns', message: 'ض'.repeat(4000), subject_ref: '' };
    assert.equal(page.status, 200); assert.match(page.text, new RegExp(`method="post" action="${prefix}/contact"`)); assert.match(page.text, /aria-hidden="true"[^>]*><label[^>]*>[^<]*<\/label><input[^>]*name="subject_ref" tabindex="-1" autocomplete="off"/);
    const bad = await form(c, `${prefix}/contact`, { ...good, email: '"><img src=x>', message: '</textarea><b>hi' }); assert.equal(bad.status, 400); assert.match(bad.text, /aria-invalid="true"/); assert.ok(!/<img src=x|<\/textarea><b>/.test(bad.text)); assert.match(bad.text, /name="topic" value="Returns"/); assert.ok(bad.text.includes('&lt;/textarea&gt;&lt;b&gt;hi'));
    const sent = await form(c, `${prefix}/contact`, good); assert.deepEqual([sent.status, sent.headers.location], [303, `${prefix}/contact?done=1`]);
    const thanks = await c.raw('GET', sent.headers.location, { headers: HTML }); assert.equal(thanks.status, 200); assert.ok(!thanks.text.includes('method="post"'));
    const robot = await form(c, `${prefix}/contact`, { ...good, name: 'Form robot', subject_ref: 'x' }); assert.deepEqual([robot.status, robot.headers.location, robot.text], [sent.status, sent.headers.location, sent.text]);
    const [r] = await rows(good.name); assert.deepEqual([r.locale, r.topic, r.body.length], [locale, 'Returns', 4000]);
    assert.equal((await form(c, `${prefix}/contact`, { ...good, name: 'Form no', csrf: 'x' })).status, 403); assert.equal((await form(c, `${prefix}/contact`, { ...good, name: 'Form no' }, { origin: 'http://evil.example' })).status, 403);
    assert.equal((await form(c, `${prefix}/contact`, { ...good, name: 'Form no' }, { referer: `http://${c.host}/?fs_preview=x` })).status, 403);
  }
  assert.deepEqual([await rows('Form robot'), await rows('Form no')], [[], []]);
});
test('admin: merchant and support list, search, mark and delete; audited without the content', async () => {
  const c = await t.shop().start(); for (const n of ['a', 'b', 'c']) await c.post('/messages', { name: `List ${n}`, email: `${n}@pages.example`, message: `text ${n}` });
  const support = await t.admin().signIn('support@demo.test'), p1 = (await support.get(L('?q=PAGES.example&pageSize=2'))).body;
  assert.deepEqual([p1.total, p1.items.length, p1.page, p1.pageSize], [3, 2, 1, 2]); assert.deepEqual(Object.keys(p1.items[0]), ['id', 'name', 'email', 'phone', 'topic', 'message', 'locale', 'read', 'readAt', 'createdAt']);
  assert.equal((await m.get(L('?q=text%25'))).body.total, 0, 'wildcards are text');
  const { id } = p1.items[0], read = await support.patch(L(`/${id}`), { read: true }); assert.equal(read.status, 200); assert.equal(read.body.read, true); assert.equal((await support.patch(L(`/${id}`), { read: true })).body.readAt, read.body.readAt);
  const after_ = (await m.get(L('?q=pages.example&status=unread'))).body; assert.equal(after_.total, 2); assert.equal(after_.unread, p1.unread - 1); assert.equal((await m.get(L('?q=pages.example&status=read'))).body.total, 1);
  assert.equal((await m.patch(L(`/${id}`), { read: false })).body.readAt, null); assert.equal((await m.patch(L(`/${id}`), { read: 'yes' })).code, 'VALIDATION');
  assert.equal((await support.del(L(`/${id}`))).status, 204); assert.equal((await m.del(L(`/${id}`))).status, 404); assert.equal((await m.patch(L(`/${id}`), { read: true })).status, 404);
  const log = (await m.get(`/stores/${demo}/audit-log?entity=store_message`)).body.items; assert.deepEqual(log.map((e) => [e.action, e.entityId]), [['message.delete', id]]); assert.ok(!/pages\.example|List|text/.test(JSON.stringify(log)));
});
test('isolation and roles', async () => {
  const c = await t.shop().start(); await c.post('/messages', { name: 'Private', email: 'p@example.com', message: 'secret text' }); const [{ id }] = await rows('Private');
  const d = await t.admin().signIn('designer@demo.test'); assert.equal((await d.get(L())).status, 403); assert.equal((await d.patch(L(`/${id}`), { read: true })).status, 403); assert.equal((await d.del(L(`/${id}`))).status, 403);
  const am = await t.admin().signIn('merchant@atlas.test'); assert.equal((await am.get(L())).status, 404); assert.deepEqual([(await am.get(L('', atlas))).body.total, (await am.get(L('', atlas))).body.unread], [0, 0]);
  assert.equal((await am.patch(L(`/${id}`, atlas), { read: true })).status, 404); assert.equal((await am.del(L(`/${id}`, atlas))).status, 404); assert.equal((await t.admin().get(L())).status, 401);
  assert.equal((await t.as(null, 'SELECT * FROM store_messages')).rowCount, 0); assert.equal((await t.as(atlas, 'DELETE FROM store_messages')).rowCount, 0);
  await assert.rejects(t.as(atlas, "INSERT INTO store_messages (store_id, name, email, body, locale) VALUES ($1,'x','x@x.co','x','en')", [demo]), { code: '42501' }); await assert.rejects(t.as(demo, "UPDATE store_messages SET body = 'changed'"), { code: '42501' });
});
test('nothing a person typed reaches the log', () => { assert.ok(lines.length > 20); const bad = lines.find((l) => /@|example\.com|secret text|Private|\+966/.test(l)); assert.equal(bad, undefined); });
test('one network is limited, robots included', async () => {
  const mult = t.config.rateMultiplier; t.config.rateMultiplier = 0.2; await t.q('DELETE FROM rate_limits');
  try {
    const c = await t.shop().start(); await c.post('/messages', { subject_ref: 'x' }); assert.equal((await c.post('/messages', { name: 'Limit', email: 'l@example.com', message: '1' })).status, 200);
    const r = await c.post('/messages', { name: 'Limit', email: 'l@example.com', message: '2' }); assert.deepEqual([r.code, r.headers['retry-after']], ['RATE_LIMITED', '3600']);
    const f = await form(c, '/contact', { csrf: c.csrf, name: 'Limit', email: 'l@example.com', message: 'kept text' }); assert.equal(f.status, 429); assert.match(f.text, /kept text/); assert.equal((await rows('Limit')).length, 1);
  } finally { t.config.rateMultiplier = mult; }
});
