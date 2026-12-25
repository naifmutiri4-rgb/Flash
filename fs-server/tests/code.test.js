import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers.js';
import { cssProblems, jsProblems, KEEP, MAX_BYTES } from '../services/store-code.js';

let t, demo, atlas, m, merchant, am;   // m: the platform owner, who is also a merchant of the demo store
before(async () => { t = await boot(); demo = t.demo.id; atlas = t.atlas.id; 
  await t.q("INSERT INTO store_members (store_id, user_id, role) SELECT $1, id, 'merchant' FROM users WHERE email = 'owner@fs.test'", [demo]);
  m = await t.admin().signIn('owner@fs.test'); merchant = await t.admin().signIn('merchant@demo.test'); am = await t.admin().signIn('merchant@atlas.test'); });
after(() => t?.close());
const C = (store = demo, q = '') => `/stores/${store}/code${q}`;
const page = async (path = '/', slug = 'demo') => (await t.shop(slug).raw('GET', path, { headers: { accept: 'text/html' } })).text;
const urls = (html) => [...html.matchAll(/\/assets\/store\/code-[0-9a-f]{16}\.(?:css|js)/g)].map((x) => x[0]);
const save = async (b, who = m, store = demo) => who.put(C(store), { css: '', js: '', cssOn: true, jsOn: true, revision: (await who.get(C(store))).body.revision, ...b });
const codes = (css) => cssProblems(css).map((p) => p.code);

test('CSS: ordinary styles pass, a hidden price, a locked part and a foreign address do not', () => {
  for (const ok of ['', '.fs-hero__title{font-size:20px}', '@media (max-width:600px){.my-box{color:red}}', 'body{background:#fff}', '.a{background:url("/uploads/x/y.webp")}', '@keyframes k{from{opacity:0}to{opacity:1}}']) assert.deepEqual(codes(ok), [], ok);
  for (const [css, code] of [['.a{b', 'CSS_PARSE'], ['.a{color:red!important}', 'IMPORTANT'], ['@import "/x.css";', 'AT_RULE'], ['.fs-product-card__price{display:none}', 'PURCHASE_HIDDEN'], ['button{display:none}', 'PURCHASE_HIDDEN'], ['.x *{opacity:0}', 'PURCHASE_HIDDEN'], ['.fs-cart{color:red}', 'CORE_CLASS'],
    ['.a{background:url(https://evil.example/x.png)}', 'URL_FORBIDDEN'], ['.a{background:url("//evil.example/x")}', 'URL_FORBIDDEN'], ['.a{background:url(/uploads/../x)}', 'URL_FORBIDDEN']]) assert.ok(codes(css).includes(code), `${css} → ${codes(css)}`);
  assert.equal(cssProblems('.ok{color:red}\n\n.fs-product-card__price{display:none}')[0].line, 3);
});
test('CSS: every way to name an outside address is refused', () => {
  for (const css of ['.a{background:u\\72l(https://e.example/x)}', '.a{background:image-set("https://e.example/x" 1x)}', '.a{background:URL( https://e.example/x )}', '.a{--x:url(https://e.example/x)}', '@font-face{font-family:x;src:url(https://e.example/x)}', '.a{background:url(/**/"https://e.example/x")}', '.a{background:src("https://e.example/x")}']) assert.notDeepEqual(codes(css), [], css);
});
test('CSS: a price stays visible whichever broad selector is used', () => {
  for (const css of [':is(button){display:none}', ':where(*){opacity:0}', '[class]{display:none}', ':not(.x){display:none}', '.a>span{font-size:1px}', '.a :first-child{display:none}', '.a{&>button{display:none}}', 'button{transform:translateX(9999px)}', '#x{display:none}']) assert.notDeepEqual(codes(css), [], css);
});
test('JavaScript is compiled, not run, and a mistake is named by its line', () => {
  globalThis.fsRan = 0; assert.deepEqual(jsProblems('globalThis.fsRan = 1;'), []); assert.equal(globalThis.fsRan, 0); delete globalThis.fsRan;
  const [p] = jsProblems('const a = 1;\nconst b = ;'); assert.deepEqual([p.code, p.line], ['JS_PARSE', 2]);
});
test('saving puts both files on the store; turning one off takes it away', async () => {
  assert.deepEqual(urls(await page()), []);
  const r = await save({ css: '.fs-hero__title{letter-spacing:0}', js: 'document.title;' }); assert.equal(r.status, 200, r.text); assert.equal(r.body.revision, 1);
  const [css, js] = urls(await page());
  const file = await t.shop().raw('GET', css); assert.match(file.headers['content-type'], /text\/css/); assert.match(file.text, /^@layer fs-store\{/); assert.match(file.text, /letter-spacing/);
  const script = await t.shop().raw('GET', js); assert.match(script.headers['content-type'], /javascript/); assert.match(script.text, /document\.title/);
  assert.match((await t.shop().raw('GET', '/', { headers: { accept: 'text/html' } })).headers['content-security-policy'], /script-src 'self'/);
  await save({ css: '.fs-hero__title{letter-spacing:0}', js: 'document.title;', jsOn: false });
  assert.deepEqual(urls(await page()), [css]); assert.equal((await t.shop().raw('GET', js)).status, 404);
  await save({});
});
test('the script never reaches the cart, payment, sign-in or account pages', async () => {
  await save({ css: '.fs-hero__title{letter-spacing:0}', js: 'document.title;' });
  for (const p of ['/', '/products', '/search?q=a']) assert.equal(urls(await page(p)).length, 2, p);
  for (const p of ['/cart', '/checkout', '/login', '/register', '/no-such-page']) assert.ok(!urls(await page(p)).some((u) => u.endsWith('.js')), p);
  const c = await t.shop().login();
  for (const p of ['/account', '/orders', '/addresses', '/account/addresses', '/account/wallet', '/checkout']) assert.ok(!urls((await c.raw('GET', p, { headers: { accept: 'text/html' } })).text).some((u) => u.endsWith('.js')), p);
  await save({});
});
test('what is refused is not stored, and each field says why', async () => {
  const before = (await m.get(C())).body.revision;
  const r = await save({ css: 'button{display:none}', js: 'const = 1' }); assert.equal(r.status, 400);
  assert.match(r.body.error.fields.css, /^PURCHASE_HIDDEN:1: /); assert.match(r.body.error.fields.js, /^JS_PARSE:1: /);
  assert.equal((await save({ css: 'a'.repeat(MAX_BYTES + 1) })).status, 400); assert.equal((await save({ js: 5 })).status, 400);
  assert.equal((await m.get(C())).body.revision, before);
});
test('an older copy cannot overwrite a newer one; earlier versions stay readable, the oldest are dropped', async () => {
  const start = (await m.get(C())).body.revision;
  await save({ css: '.one{color:red}' });
  assert.equal((await save({ revision: start })).code, 'STALE_REVISION');
  await save({ css: '.two{color:red}' });
  assert.equal((await m.get(C(demo, `/versions/${start + 1}`))).body.css, '.one{color:red}'); assert.equal((await m.get(C(demo, '/versions/999999'))).status, 404); assert.equal((await m.get(C(demo, '/versions/x'))).status, 404);
  for (let i = 0; i < KEEP; i++) assert.equal((await save({ css: `.n${i}{color:red}` })).status, 200);
  const { versions } = (await m.get(C())).body; assert.equal(versions.length, KEEP); assert.equal((await m.get(C(demo, `/versions/${start + 1}`))).status, 404);
  assert.ok((await m.get(`/stores/${demo}/audit-log?entity=store_code`)).body.items.some((e) => e.action === 'code.save' && e.actor.id));
});
test('only the platform owner saves, only in a store of their own, and only after typing the password', async () => {
  const now = (await m.get(C())).body.revision, body = { css: '', js: 'document.title;', cssOn: true, jsOn: true };
  assert.equal((await merchant.get(C())).status, 200, 'the merchant still sees the code'); const no = await merchant.put(C(), { ...body, revision: now }); assert.deepEqual([no.status, no.code], [403, 'FORBIDDEN']);
  assert.ok(!merchant.session.stores[0].permissions.includes('code:write'));
  const foreign = await m.put(C(atlas), { ...body, revision: 0 }); assert.deepEqual([foreign.status, foreign.code], [403, 'FORBIDDEN'], 'a store the owner is no merchant of'); assert.equal((await m.get(C(atlas))).status, 403);
  const fresh = await t.admin().signIn('owner@fs.test', { confirm: false }); assert.equal((await fresh.put(C(), { ...body, revision: now })).code, 'PASSWORD_REQUIRED');
  assert.equal((await m.get(C())).body.revision, now, 'nothing was stored');
});
test('only the merchant of the store, and only their own store', async () => {
  const mine = await save({ css: '.mine{color:red}', js: 'document.title;' }); assert.equal(mine.status, 200);
  for (const u of urls(await page())) assert.equal((await t.shop('atlas').raw('GET', u)).status, 404, u);
  assert.deepEqual(urls(await page('/', 'atlas')), []);
  for (const r of [await am.get(C()), await am.put(C(), { css: '', js: '', cssOn: true, jsOn: true, revision: 0 })]) assert.ok([403, 404].includes(r.status));
  assert.equal((await am.get(C(atlas))).body.revision, 0);
  for (const who of ['designer@demo.test', 'support@demo.test']) { const x = await t.admin().signIn(who); assert.equal((await x.get(C())).status, 403, who); assert.equal((await x.put(C(), {})).status, 403, who); }
  assert.equal((await t.shop().raw('GET', '/api/admin/v1' + C())).status, 404);
});
