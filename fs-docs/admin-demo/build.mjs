// Builds the admin as static files that run without a server: node fs-docs/admin-demo/build.mjs <out> [store.html]
// The screens are the real ones from fs-admin/. The API is the tests' stand-in, moved into the browser, so nothing is saved or sent.
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = process.argv[2];
if (!OUT) throw new Error('usage: build.mjs <out> [store.html]');
for (const dir of ['client', 'styles', 'i18n', 'data']) cpSync(join(ROOT, 'fs-admin', dir), join(OUT, 'fs-admin', dir), { recursive: true });
for (const dir of ['fs-core/shared', 'fs-custom/schema', 'fs-custom/shared', 'fs-assets/custom/cards', 'fs-assets/custom/demo', 'fs-assets/custom/fonts']) cpSync(join(ROOT, dir), join(OUT, dir), { recursive: true });
const THEMES = readdirSync(join(ROOT, 'fs-themes')).filter((t) => existsSync(join(ROOT, 'fs-themes', t, 'manifest.json'))).sort((a, b) => (b === 'pulse') - (a === 'pulse'));
for (const file of ['fs-server/services/rbac.js', 'fs-themes/theme.schema.json', ...THEMES.map((t) => `fs-themes/${t}/manifest.json`)]) {
  mkdirSync(join(OUT, dirname(file)), { recursive: true }); cpSync(join(ROOT, file), join(OUT, file));
}

const edit = (file, ...swaps) => {
  let s = readFileSync(join(OUT, file), 'utf8');
  for (const [from, to] of swaps) { const next = s.replaceAll(from, to); if (next === s) throw new Error(`${file}: ${from} not found`); s = next; }
  writeFileSync(join(OUT, file), s);
};
const walk = (dir) => readdirSync(join(OUT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

// 1. Addresses: every /assets/ path becomes a file beside the page, and the router gets an address bar of its own.
for (const file of [...walk('fs-admin'), ...walk('fs-core'), ...walk('fs-custom')]) {
  if (/\.css$/.test(file)) {
    const up = relative(dirname(file), '.') || '.';
    writeFileSync(join(OUT, file), readFileSync(join(OUT, file), 'utf8').replaceAll('"/assets/', `"${up}/`));
  } else if (/\.js$/.test(file)) {
    const s = readFileSync(join(OUT, file), 'utf8').replaceAll("'/assets/", "FSB + '").replaceAll('`/assets/', '`${FSB}')
      .replace(/(?<![\w.])location\b(?=\.(pathname|search|host|origin|protocol|hash|reload))/g, 'demoLocation').replaceAll('document.cookie =', 'globalThis.demoCookie =');
    writeFileSync(join(OUT, file), s);
  }
}
edit('fs-admin/client/core/router.js', ["history[replace ? 'replaceState' : 'pushState']", "demoHistory[replace ? 'replaceState' : 'pushState']"], ['history.pushState(null', 'demoHistory.pushState(null'], ['history.replaceState(null', 'demoHistory.replaceState(null'], ["addEventListener('popstate'", "addEventListener('demo:popstate'"]);
edit('fs-admin/client/main.js', ['createApi({', 'createApi({ fetchImpl: globalThis.demoFetch,'], ['export function storefrontUrl(path = \'/\') { return', 'export function storefrontUrl(path = \'/\') { return `${FSB}store.html`; return']);
edit('fs-admin/client/theme/preview.js', ["if (path !== '/') u.pathname = path; ", '']);
edit('fs-admin/client/theme/studio.js', ["const w = window.open('about:blank', '_blank');", 'const w = null;'], ['if (w) { w.opener = null; w.location.href = r.url; }', "document.dispatchEvent(new CustomEvent('demo:store', { detail: r.url }));"]);

// 2. The stand-in API, without its web server.
let mock = readFileSync(join(ROOT, 'fs-admin/tests/mock/server.js'), 'utf8');
mock = mock.replace(/^import http[\s\S]*?^import \{ mergeSchema/m, "import { permissionsOf } from './fs-server/services/rbac.js';\nimport { mergeSchema").replaceAll('../../../', './')
  .replace(/^const ROOT = .*$/m, "const http = { createServer: () => ({}) };\nconst hex = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');")
  .replace(/^const json = .*$/m, 'const json = async (p) => (await fetch(FSB + p)).json();').replace(/^const MIME = .*$/m, '').replace(/^const ALLOWED = .*$/m, '')
  .replace(/crypto\.createHash\('sha256'\)\.update\([^)]*\)\.digest\('hex'\)/g, 'hex()')
  .replace("['aurora', 'mono', 'oasis']", JSON.stringify(THEMES))
  .replace(/const server = http\.createServer\([\s\S]*?\n  \}\);\n/, 'const server = { api };\n').replace(/\nif \(process\.argv\[1\][\s\S]*$/, '\n')
  .replace(/return \{ data: \{ url: `http:\/\/demo\.[^`]*`/, 'return { data: { url: `${FSB}store.html`');
mock = mock.replace(", note: '<img src=x>'", '');
if (/process\.|createHash|node:|Buffer|readFile|handleAdminPage/.test(mock)) throw new Error('the stand-in still needs Node: ' + mock.match(/.*(process\.|createHash|node:|Buffer|readFile|handleAdminPage).*/)[0].slice(0, 200));
writeFileSync(join(OUT, 'mock.js'), mock);
cpSync(join(ROOT, 'fs-docs/admin-demo/demo.js'), join(OUT, 'demo.js'));

const { handleAdminPage } = await import(join(ROOT, 'fs-admin/index.js'));
const { body } = await handleAdminPage({ method: 'GET', headers: { 'accept-language': 'ar' } });
const page = body.replaceAll('/assets/', '').replace(/<meta name="(robots|referrer)"[^>]*>\n/g, '')
  .replace(/<title>.*<\/title>/, '<title>لوحة متجرك التجريبية</title>\n<meta name="claude:search" content="A working demo of a store admin dashboard in Arabic and English with sample data: orders, products, customers, coupons, shipping, payments and a theme editor with live preview. Nothing is saved. Also called a merchant panel or e-commerce back office.">\n<script>globalThis.FSB = new URL(".", document.baseURI).href;</script>')
  .replace(/<script type="module" src="[^"]*main\.js"><\/script>/, '<link rel="stylesheet" href="demo.css">\n<script type="module" src="demo.js"></script>');
writeFileSync(join(OUT, 'index.html'), page);
cpSync(join(ROOT, 'fs-docs/admin-demo/demo.css'), join(OUT, 'demo.css'));
if (process.argv[3]) cpSync(process.argv[3], join(OUT, 'store.html'));
console.log(walk('.').length, 'files');
