import test from 'node:test';
import { parseProblems } from '../client/theme/code.js';
import assert from 'node:assert/strict';
import { parseMajor, toMajor, parsePercent, toPercent, exponent } from '../client/core/money.js';
import { createApi, normalizeFields } from '../client/core/api.js';
import { can as canIn, homeFor, isPrivate, mayOpen } from '../client/core/permissions.js';
import { permissionsOf } from '../../fs-server/services/rbac.js';

const holder = (...roles) => ({ permissions: permissionsOf(...roles) });
const can = (role, area) => canIn(holder(role), area);
import { compile, match } from '../client/core/router.js';
import { change } from '../client/screens/dashboard.js';
import { safeNext } from '../client/screens/login.js';
import { combinations, syncVariants, countVariants, generateSlots, toForm, toBody } from '../client/screens/product-model.js';
import { parseCodes } from '../client/screens/product-model.js';
import { couponBody, couponState } from '../client/screens/coupons.js';
import { paymentBody } from '../client/screens/payments.js';
import { parseCountries } from '../client/screens/shipping.js';
import { validRate } from '../client/screens/settings.js';
import { changes, dnsRecords } from '../client/screens/store-admin.js';
import { NEXT_STATUS } from '../client/screens/orders.js';
import { parseFindings } from '../client/components/guard.js';
import { niceScale } from '../client/components/chart.js';
import { moveItem, toLocalInput } from '../client/components/fields.js';
import * as ops from '../client/theme/sections.js';
import { createHistory } from '../client/theme/history.js';
import { createAutosave } from '../client/theme/autosave.js';

test('money: exact minor units for every exponent, no float drift', () => {
  assert.equal(parseMajor('129.50', 'SAR'), 12950);
  assert.equal(parseMajor('0.29', 'SAR'), 29);
  assert.equal(parseMajor('1.005', 'KWD'), 1005);
  assert.equal(parseMajor('1500', 'JPY'), 1500);
  assert.equal(parseMajor('1.5', 'JPY'), null);
  assert.equal(parseMajor('1.999', 'SAR'), null, 'too precise is refused, not rounded');
  assert.equal(parseMajor('1.500', 'SAR'), 150);
  assert.equal(parseMajor('1,234.50', 'SAR'), 123450);
  assert.equal(parseMajor('1,2', 'SAR'), null);
  assert.equal(parseMajor('١٢٩٫٥', 'SAR'), 12950);
  assert.equal(parseMajor('.5', 'SAR'), 50);
  for (const bad of ['', ' ', '-1', '1e3', 'abc', '1.2.3', '99999999999999999999', '.']) assert.equal(parseMajor(bad, 'SAR'), null, bad);
  for (const [c, n] of [['SAR', 7], ['KWD', 1005], ['JPY', 90], ['USD', 9007199254740991]]) assert.equal(parseMajor(toMajor(n, c), c), n, `${c} ${n}`);
  for (let n = 0; n < 5000; n += 7) assert.equal(parseMajor(toMajor(n, 'SAR'), 'SAR'), n);
  assert.equal(exponent('KWD'), 3);
});

test('percent <-> basis points', () => {
  assert.equal(parsePercent('15'), 1500); assert.equal(parsePercent('7.25%'), 725); assert.equal(parsePercent('7.255'), null);
  assert.equal(toPercent(1500), '15'); assert.equal(toPercent(725), '7.25'); assert.equal(toPercent(1000), '10'); assert.equal(toPercent(0), '0');
});

test('options and variants keep data of surviving combinations', () => {
  const o = [{ id: 'o1', values: [{ id: 'a' }, { id: 'b' }] }, { id: 'o2', values: [{ id: 'x' }, { id: 'y' }] }];
  assert.deepEqual(combinations(o), [['a', 'x'], ['a', 'y'], ['b', 'x'], ['b', 'y']]);
  assert.equal(countVariants(o), 4); assert.deepEqual(combinations([{ values: [] }]), []); assert.equal(countVariants([]), 0);
  const kept = syncVariants(o, [{ id: 'v9', optionValueIds: ['y', 'a'], price: 500, stock: 3, sku: 'S', active: false }]);
  assert.deepEqual(kept[1], { id: 'v9', sku: 'S', price: 500, stock: 3, active: false, optionValueIds: ['a', 'y'] });
  assert.equal(kept.length, 4);
});

test('product body: type-specific parts, stable field ids, switched-off variants stay off', () => {
  const base = { id: 'p', type: 'digital', title: { ar: 'س' }, price: 100, digital: { kind: 'link', url: 'https://a.test' }, fields: [{ id: 'field1', label: {}, type: 'text' }, { label: {}, type: 'email' }], plan: { interval: 'month', intervalCount: 1, features: [] } };
  const b = toBody(toForm(base), { isNew: false });
  assert.deepEqual(b.digital, { kind: 'link', url: 'https://a.test' }); assert.equal(b.plan, null); assert.equal('type' in b, false);
  assert.deepEqual(b.fields.map((f) => f.id), ['field1', 'field2']);
  assert.equal(toBody(toForm({ type: 'digital', price: 1 }), { isNew: true }).digital, null);
  const plan = toBody(toForm({ type: 'subscription', price: 1, plan: { interval: 'year', intervalCount: 2, features: [{ ar: 'أ', en: '' }, { ar: '', en: '' }] } }), { isNew: true });
  assert.deepEqual(plan.plan, { interval: 'year', intervalCount: 2, features: [{ ar: 'أ', en: '' }] });
  const f = toForm({ id: 'p', type: 'physical', options: [{ id: 'o', values: [{ id: 'a' }, { id: 'b' }] }], variants: [{ id: 'v', optionValueIds: ['a'], price: null, stock: 1, active: true }] });
  assert.deepEqual(f.variants.map((v) => v.active), [true, false]);
});

test('weekly slots: chosen days, inside hours, capped', () => {
  const s = generateSlots({ from: '2030-01-06', to: '2030-01-12', days: ['0', '3'], start: '09:00', end: '11:30', minutes: 60, capacity: 2 });
  assert.equal(s.length, 4);
  assert.deepEqual([...new Set(s.map((x) => new Date(x.startsAt).getDay()))], [0, 3]);
  assert.equal(new Date(s[0].endsAt) - new Date(s[0].startsAt), 36e5);
  assert.equal(generateSlots({ from: '2030-01-01', to: '2031-01-01', days: ['0', '1', '2', '3', '4', '5', '6'], start: '00:00', end: '23:00', minutes: 5, capacity: 1 }).length, 500);
  assert.deepEqual(generateSlots({ from: '2030-01-01', to: '2030-01-02', days: ['2'], start: '09:00', end: '10:00', minutes: 0 }), []);
});

test('section operations: order inside a slot, hide, duplicate, delete, limit', () => {
  const s = (id, slot = 'home.main') => ({ id, type: 'hero', slot, hidden: false, settings: { a: { ar: id } } });
  const list = [s('a'), s('f', 'footer.before'), s('b'), s('c')];
  const ids = (l, slot = 'home.main') => ops.inSlot(l, slot).map((x) => x.id).join('');
  assert.equal(ids(ops.moveBy(list, 'c', -1)), 'acb');
  assert.equal(ids(ops.moveTo(list, 'c', 0)), 'cab');
  assert.equal(ids(ops.moveTo(list, 'a', 2)), 'bca');
  assert.equal(ids(ops.moveTo(list, 'c', 0), 'footer.before'), 'f');
  assert.equal(ops.moveBy(list, 'a', -1), list, 'no change keeps the same reference');
  assert.equal(ops.toggleHidden(list, 'a')[0].hidden, true); assert.equal(list[0].hidden, false, 'input is not mutated');
  const d = ops.duplicate(list, 'a');
  assert.equal(ops.inSlot(d.sections, 'home.main')[1].id, d.id); assert.notEqual(d.id, 'a');
  d.sections.find((x) => x.id === d.id).settings.a.ar = 'z'; assert.equal(list[0].settings.a.ar, 'a', 'copy is deep');
  assert.equal(ids(ops.remove(list, 'b')), 'ac');
  const full = Array.from({ length: ops.MAX_SECTIONS }, (_, i) => s(`s${i}`));
  assert.ok(!ops.add(full, 'hero', 'home.main').id);
  assert.deepEqual([ops.dropIndex(5, [10, 20]), ops.dropIndex(15, [10, 20]), ops.dropIndex(99, [10, 20])], [0, 1, 2]);
  assert.deepEqual(moveItem([1, 2, 3], 0, 2), [2, 3, 1]);
});

test('undo/redo: typing in one field is one step, a new change drops the redo branch', () => {
  const h = createHistory({ n: 0 });
  h.push({ n: 1 }, 'k'); h.push({ n: 2 }, 'k'); h.push({ n: 3 });
  h.undo(); assert.deepEqual(h.value, { n: 2 }); h.undo(); assert.deepEqual(h.value, { n: 0 }); assert.equal(h.canUndo, false);
  h.redo(); assert.deepEqual(h.value, { n: 2 });
  h.push({ n: 9 }); assert.equal(h.canRedo, false);
});

const clock = () => { const q = []; return { q, setTimeout: (f) => { q.push(f); return q.length; }, clearTimeout: (i) => { if (i) q[i - 1] = null; }, async tick() { for (const f of q.splice(0)) f?.(); await new Promise((r) => { setImmediate(r); }); } }; };
test('autosave: debounced, single flight, revisions chained', async () => {
  const c = clock(); const sent = []; let release;
  const s = createAutosave({ value: 'v0', revision: 1, timers: c, save: (v, r) => { sent.push([v, r]); return new Promise((ok) => { release = () => ok(r + 1); }); } });
  s.change('v1'); s.change('v2'); await c.tick();
  assert.deepEqual(sent, [['v2', 1]]);
  s.change('v3'); await c.tick(); assert.equal(sent.length, 1, 'never two saves at once');
  release(); await new Promise((r) => { setImmediate(r); }); await c.tick();
  assert.deepEqual(sent[1], ['v3', 2]);
  release(); await new Promise((r) => { setImmediate(r); });
  assert.equal(s.state, 'saved'); assert.equal(s.pending, false);
});
test('autosave: conflict stops saving until resolved; RETRY and network errors retry; invalid is not sent', async () => {
  const c = clock(); let mode = 'stale'; const sent = [];
  const fail = { stale: { status: 409, code: 'STALE_REVISION' }, retry: { status: 409, code: 'RETRY' }, net: { status: 0 }, bad: { status: 400 } };
  const s = createAutosave({ value: 0, revision: 1, timers: c, validate: (v) => v !== 'bad', save: async (v, r) => { sent.push([v, r]); if (fail[mode]) throw fail[mode]; return r + 1; } });
  s.change(1); await c.tick(); assert.equal(s.state, 'conflict');
  s.change(2); await c.tick(); assert.equal(sent.length, 1);
  mode = ''; assert.equal(await s.overwrite(7), true); assert.deepEqual(sent[1], [2, 7]);
  for (const m of ['retry', 'net']) { mode = m; s.change(m); await c.tick(); assert.equal(s.state, 'error'); mode = ''; await c.tick(); assert.equal(s.state, 'saved', m); }
  const n = sent.length; s.change('bad'); await c.tick(); assert.equal(s.state, 'invalid'); assert.equal(sent.length, n);
  mode = 'bad'; s.change('x'); await c.tick(); assert.equal(s.state, 'error'); await c.tick(); assert.equal(sent.length, n + 1, 'a rejected value is not resent');
});

test('api: CSRF header, one silent refresh, idempotency key, field errors, network failure', async () => {
  const calls = []; let bad = true;
  const reply = (status, body) => ({ ok: status < 400, status, text: async () => JSON.stringify(body) });
  const api = createApi({ fetchImpl: async (url, init) => {
    calls.push([url, init]);
    if (url.endsWith('/session')) return reply(200, { csrf: 'new' });
    if (init.method === 'POST' && bad && init.headers['x-fs-csrf'] !== 'new') return reply(403, { error: { code: 'CSRF_INVALID' } });
    if (url.endsWith('/fields')) return reply(400, { error: { code: 'VALIDATION', message: 'x', fields: { tax: { rateBps: 'bad' } } } });
    if (url.endsWith('/down')) throw new TypeError('offline');
    return reply(200, { ok: 1 });
  } });
  api.setCsrf('old');
  assert.deepEqual(await api.post('orders/1/refund', {}, { key: 'K1' }), { ok: 1 });
  assert.equal(calls.length, 3); assert.equal(calls[2][1].headers['idempotency-key'], 'K1'); assert.equal(calls[0][1].headers['idempotency-key'], 'K1');
  await assert.rejects(api.patch('fields', {}), (e) => e.fields['tax.rateBps'] === 'bad' && e.status === 400);
  await assert.rejects(api.get('down'), (e) => e.code === 'NETWORK' && e.status === 0);
  await api.get('x', { q: '', page: 2 }); assert.match(calls.at(-1)[0], /x\?page=2$/);
  assert.deepEqual(normalizeFields(['a']), { a: '' }); assert.deepEqual(normalizeFields(null), {});
});

test('roles follow the contract', () => {
  assert.ok(can('merchant', 'payments') && can('merchant', 'settings.write') && can('designer', 'themes.write'));
  assert.ok(can('platform_owner', 'settings') && can('platform_owner', 'audit') && !can('platform_owner', 'payments') && !can('platform_owner', 'settings.write') && !can('platform_owner', 'themes.write'));
  assert.ok(can('designer', 'themes') && can('designer', 'pages') && !can('designer', 'orders') && !can('designer', 'payments'));
  assert.ok(can('support', 'orders') && can('support', 'customers') && !can('support', 'orders.refund') && !can('support', 'products') && !can(undefined, 'orders'));
  assert.deepEqual(['merchant', 'designer', 'support', 'platform_owner'].map((r) => homeFor(holder(r))), ['', 'themes', 'orders', 'settings']);
  const solo = holder('merchant', 'platform_owner'); assert.ok(canIn(solo, 'payments') && canIn(solo, 'themes.write') && homeFor(solo) === '');
  assert.ok(!canIn({}, 'orders') && !canIn(undefined, 'orders') && !isPrivate({}) && !isPrivate(null) && isPrivate({ platformMode: 'private' }));
});

test('router patterns and safe return address', () => {
  assert.deepEqual(compile('/a/:b').keys, ['b']);
  const r = [{ path: '/s/:sid/orders/:number' }, { path: '/s/:sid/orders' }];
  assert.deepEqual(match(r, '/s/a%20b/orders/10').params, { sid: 'a b', number: '10' });
  assert.equal(match(r, '/nope'), null);
  for (const bad of ['//evil.test', '/\\evil.test', 'https://evil.test', '/login', undefined, '/a b']) assert.equal(safeNext(bad), '/', String(bad));
  assert.equal(safeNext('/s/1/orders?q=2'), '/s/1/orders?q=2');
});

test('screen helpers', () => {
  assert.equal(couponBody({ code: ' ab ', type: 'percent', percent: 1000, minSubtotal: null }).value, 1000);
  assert.equal(couponBody({ code: 'x', type: 'free_shipping' }).value, 0);
  assert.equal(couponState({ active: true, endsAt: '2000-01-01T00:00:00Z' }), 'expired');
  assert.deepEqual(paymentBody('gw', { enabled: true, publicConfig: {}, secret_apiKey: ' ' }, [{ id: 'apiKey' }]), { id: 'gw', enabled: true, publicConfig: {} }, 'an empty secret is never sent');
  assert.deepEqual(parseCountries('sa, AE'), { codes: ['SA', 'AE'], bad: [] });
  assert.ok(validRate('0.2666') && !validRate('0') && !validRate('-1') && !validRate('abc'));
  assert.deepEqual(changes({ a: 1, b: 2 }, { a: 1, b: 3 }).map((c) => c.key), ['b']);
  assert.deepEqual(dnsRecords({ domain: 'a.test', record: { type: 'TXT', name: 'n', value: 'v' } }, 's.root').map((r) => r.type), ['TXT', 'CNAME']);
  assert.deepEqual(parseFindings({ 'styles.css:12#1': 'PROTECTED_CLASS: no', 'package#0': 'BAD_ZIP: x' }), [{ file: 'styles.css', line: '12', code: 'PROTECTED_CLASS', message: 'no' }, { file: null, line: undefined, code: 'BAD_ZIP', message: 'x' }]);
  assert.deepEqual(niceScale(43, 4, true), { step: 20, max: 60 }); assert.equal(niceScale(0).max, 4);
  assert.equal(toLocalInput('nope'), ''); assert.match(toLocalInput('2030-01-01T10:00:00Z'), /^2030-01-01T\d\d:00$/);
  assert.ok(!Object.values(NEXT_STATUS).flat().some((s) => s === 'paid' || s === 'refunded'), 'only the server sets money states');
});

test('pasted codes: one value, several values, and lines that do not fit are reported', () => {
  const defs = [{ id: 'user' }, { id: 'pass' }];
  assert.deepEqual(parseCodes('A-1\n\n B,2 \r\n'), { codes: ['A-1', 'B,2'], lines: [1, 3], bad: [] });
  assert.deepEqual(parseCodes('u1\tp,1;x\nu2\tp|2', defs).codes, [{ user: 'u1', pass: 'p,1;x' }, { user: 'u2', pass: 'p|2' }]);
  assert.deepEqual(parseCodes('u1 | p1\n\nu2 | p2', defs), { codes: [{ user: 'u1', pass: 'p1' }, { user: 'u2', pass: 'p2' }], lines: [1, 3], bad: [] });
  assert.deepEqual(parseCodes('u1,p1\nu2,p,2\n\nu3,', defs), { codes: [], lines: [1, 2, 4], bad: [2, 4] });
  assert.deepEqual(parseCodes('a|b', [{ id: 'user' }]).codes, [{ user: 'a|b' }]);
});

test('digital delivery survives an edit and is dropped only when the type or kind has none', () => {
  const digital = { kind: 'code', fields: [{ id: 'username', label: { ar: 'س', en: 'U' }, secret: false }, { id: 'password', label: { ar: 'م', en: 'P' }, secret: true }], renewal: 'new' };
  const p = { id: 'x', type: 'subscription', plan: { interval: 'month', intervalCount: 1, features: [] }, digital, stockPolicy: 'manual', deliveryEstimate: { ar: 'غدًا' } };
  const b = toBody(toForm(p), { isNew: false });
  assert.deepEqual([b.digital, b.stockPolicy, b.deliveryEstimate], [digital, 'manual', { ar: 'غدًا' }]);
  const added = toForm(p); added.digital = { ...added.digital, fields: [...added.digital.fields, { label: { ar: 'خ' }, secret: false }] };
  assert.deepEqual(toBody(added, {}).digital.fields.map((f) => f.id), ['username', 'password', 'value1']);
  const code = toBody(toForm({ ...p, type: 'digital' }), {}); assert.ok(!('renewal' in code.digital));
  assert.equal(toBody(toForm({ ...p, digital: null }), {}).digital, null);
  const link = toBody(toForm({ type: 'digital', digital: { kind: 'link', url: 'https://a.test' }, stockPolicy: 'manual' }), {});
  assert.deepEqual([link.digital, link.stockPolicy], [{ kind: 'link', url: 'https://a.test' }, 'deny']);
  assert.equal(toBody(toForm({ type: 'subscription', plan: p.plan, digital: { kind: 'link', url: 'x' } }), {}).digital, null);
  assert.equal(toBody(toForm({ ...p, type: 'physical' }), {}).digital, null);
});

test('a route opens only by a rule it names; without one it is refused for everybody', () => {
  const owner = { user: { platformRole: 'platform_owner' } }; const everything = holder('merchant', 'platform_owner');
  assert.equal(mayOpen({ path: '/forgotten' }, owner, everything), false);
  assert.equal(mayOpen({ area: 'typo' }, owner, everything), false);
  assert.equal(mayOpen({ signedIn: true }, null, null), false);
  assert.equal(mayOpen({ platform: true }, { user: {} }, everything), false);
  assert.equal(mayOpen({ platform: true }, owner, null), true);
});

test('home: the change compares with the days just before, and says nothing without a base', () => {
  const days = (...a) => a.map((sales) => ({ sales }));
  assert.equal(change(days(100, 100, 150, 150), 2, 'sales'), 50); assert.equal(change(days(9, 200, 0, 50, 50), 2, 'sales'), -50); assert.equal(change([{ sales: { amount: 5 } }, { sales: { amount: 5 } }], 1, 'sales'), 0);
  for (const s of [undefined, days(1, 2, 3), days(0, 0, 5, 5)]) assert.equal(change(s, 2, 'sales'), null);
});

test('ready pages keep to the types the theme allows, get their own ids, touch one slot only, and stop at the limit', () => {
  const [all] = ops.readyPages({}); const some = ops.readyPages({ sections: { allowed: ['hero', 'faq'] } });
  assert.ok(all.sections.length > 2); assert.deepEqual(some.find((p) => p.id === all.id).sections.map((s) => s.type), ['hero', 'faq']); assert.deepEqual(ops.readyPages({ sections: { allowed: [] } }), []);
  const here = [{ id: 'hero-1', type: 'hero', slot: all.slot, settings: {} }, { id: 'x', type: 'faq', slot: 'elsewhere', settings: {} }]; const before = structuredClone(here);
  const more = ops.usePage(here, all); assert.deepEqual(more.slice(0, 2), before); assert.equal(more.length, 2 + all.sections.length); assert.equal(new Set(more.map((s) => s.id)).size, more.length);
  const swap = ops.usePage(here, all, true); assert.ok(swap.some((s) => s.id === 'x')); assert.equal(ops.inSlot(swap, all.slot).length, all.sections.length); assert.deepEqual(here, before);
  const full = Array.from({ length: ops.MAX_SECTIONS }, (_, i) => ({ id: `f${i}`, type: 'faq', slot: 'elsewhere', settings: {} })); assert.equal(ops.usePage(full, all), full);
});

test('a digital card starts as an account code and is saved as a digital product', () => {
  const v = toForm({ type: 'card', price: 500 }); assert.deepEqual([v.digital.kind, v.digital.format], ['code', 'account']);
  const b = toBody(v, { isNew: true }); assert.equal(b.type, 'digital'); assert.equal(b.digital.kind, 'code');
  assert.deepEqual(b.digital.fields.map((f) => [f.id, f.secret]), [['username', false], ['password', true], ['server', false]]);
  assert.deepEqual(parseCodes('u1 | p1 | s.com\nu2|p2|s.com', b.digital.fields).codes[1], { username: 'u2', password: 'p2', server: 's.com' });
  assert.deepEqual(toBody({ ...v, digital: { ...v.digital, format: 'code' } }, { isNew: true }).digital.fields, []);
  const back = toForm({ id: 'x', ...b }); assert.equal(back.digital.format, 'account'); assert.deepEqual(toBody(back, {}).digital, b.digital);
  assert.equal(toForm({ type: 'digital', digital: { kind: 'code', fields: [{ id: 'pin', label: {} }] } }).digital.format, 'custom');
});
test('server findings about code are read back as line and code', () => {
  assert.deepEqual(parseProblems('PURCHASE_HIDDEN:12: display: none hides it\nodd'), [{ code: 'PURCHASE_HIDDEN', line: 12, message: 'display: none hides it' }, { code: '', line: 0, message: 'odd' }]);
});
