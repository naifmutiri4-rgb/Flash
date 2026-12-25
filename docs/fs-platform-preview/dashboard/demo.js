// Runs the admin on sample data inside the page: an address bar of its own, the stand-in API, and a merchant already signed in.
const stack = ['/']; let at = 0;
const parse = () => new URL(stack[at], 'https://demo.example');
const jar = { set: (v) => { const [pair] = v.split(';'); const [k, x] = pair.split('='); try { localStorage.setItem(`demo:${k}`, x); } catch { /* private window */ } }, get: (k) => { try { return localStorage.getItem(`demo:${k}`); } catch { return null; } } };
Object.defineProperty(globalThis, 'demoCookie', { set: jar.set });
globalThis.demoLocation = {
  get pathname() { return parse().pathname; }, get search() { return parse().search; }, get hash() { return parse().hash; },
  host: 'admin.example.com', origin: 'https://admin.example.com', protocol: 'https:', reload: () => location.reload()
};
// Each step gets a plain #p<n> name, so the phone's Back button walks through the screens.
globalThis.demoHistory = {
  pushState: (_, __, url) => { stack.length = ++at; stack.push(url); location.hash = `p${at}`; },
  replaceState: (_, __, url) => { stack[at] = url; }
};
addEventListener('hashchange', () => {
  const n = Number(/^#p(\d+)$/.exec(location.hash)?.[1] ?? 0);
  if (n === at || !stack[n]) return;
  at = n; dispatchEvent(new Event('demo:popstate'));
});
document.addEventListener('demo:store', (e) => { const a = Object.assign(document.createElement('a'), { href: e.detail, target: '_blank', rel: 'noopener' }); a.click(); });

const lang = jar.get('fs_admin_lang'); const scheme = jar.get('fs_admin_scheme');
if (lang === 'en') { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
if (scheme) document.documentElement.dataset.fsScheme = scheme;

const { createMock } = await import('./mock.js');
const mock = await createMock();
let cookie = '';
const read = async (body) => (body == null ? null : typeof body === 'string' ? body : body);
globalThis.demoFetch = async (address, init = {}) => {
  const url = new URL(address, 'https://admin.example.com');
  const headers = { ...Object.fromEntries(Object.entries(init.headers || {}).map(([k, v]) => [k.toLowerCase(), v])), cookie };
  const raw = await read(init.body);
  const answer = (status, data) => new Response(JSON.stringify(data ?? null), { status, headers: { 'content-type': 'application/json' } });
  await new Promise((r) => setTimeout(r, 120));
  try {
    const body = (headers['content-type'] || '').includes('json') && raw ? JSON.parse(raw) : null;
    const r = await mock.api({ method: init.method || 'GET', headers }, url, body, raw);
    if (r.cookie) cookie = r.cookie.split(';')[0];
    if (r.data?.url?.startsWith('/uploads/') && raw instanceof Blob) r.data.url = URL.createObjectURL(raw);
    return answer(r.status || 200, r.data);
  } catch (e) {
    if (!(e instanceof mock.Fail)) console.error(e);
    return answer(e.status || 500, { error: { code: e.code || 'INTERNAL', message: e.message, fields: e.fields } });
  }
};
// What the preview frame wears: the newest saved copy. Read by store.html.
globalThis.demoLook = async () => {
  const { settingsToCss, mergeSchema } = await import('./fs-custom/schema/engine.js');
  const schema = mergeSchema(await (await fetch(`${FSB}fs-themes/theme.schema.json`)).json());
  const copy = mock.copies.toSorted((a, b) => b.revision - a.revision)[0];
  return copy.revision > 1 ? settingsToCss(schema, copy.settings, document.documentElement.dataset.none) : '';
};
// The visitor plays the owner, who runs the platform and this store. The password is confirmed for them: nobody could know it.
for (const [path, body] of [['login', { email: 'me@demo.test', password: 'fs-dev-password' }], ['confirm', { password: 'fs-dev-password' }]]) await demoFetch(`/api/admin/v1/auth/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-fs-csrf': 'mock-csrf' }, body: JSON.stringify(body) });

const note = document.createElement('p');
note.className = 'fs-admin-app__demo';
const root = document.documentElement;
const say = () => { note.innerHTML = root.lang === 'en' ? 'This is a preview with sample data: nothing is saved or sent. <a href="../en.html">Home page</a>' : 'هذي معاينة ببيانات تجريبية: ما ينحفظ فيها شي ولا ينرسل. <a href="../index.html">الصفحة الرئيسية</a>'; };
say();
new MutationObserver(say).observe(root, { attributeFilter: ['lang'] });
document.body.append(note);
await import('./fs-admin/client/main.js');
