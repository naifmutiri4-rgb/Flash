// Static assets for the storefront and admin hosts (contract sections 5 and 6).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import zlib from 'node:zlib';
import postcss from 'postcss';
import { LAYER_DECL, minify, rewriteUrls, wrapInLayer, assertBalanced } from './lib/css.js';
import { bundleModules } from './lib/bundle-js.js';
import { safeCoreCss } from './lib/safe-colors.js';
import { storeScheme } from './lib/scheme.js';
import { IMAGE_EXT, MIME, ROOT, cleanPath, resolveInside, sha256, walk } from './lib/files.js';

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);
const isProd = () => process.env.FS_ENV === 'production';

const IMMUTABLE = 'public, max-age=31536000, immutable';
const REVALIDATE = 'public, no-cache';
const DAY = 'public, max-age=86400';
// SVG is a document format: neutralise it when it is opened directly.
const SVG_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox";

/* ---------- response building: ETag, 304, br/gzip cached by content hash ---------- */

const encoded = new Map(); // `${etag}:${enc}` -> Buffer
let encodedBytes = 0;
const ENCODED_LIMIT = 32 * 1024 * 1024;

async function compress(body, etag, enc) {
  const key = `${etag}:${enc}`;
  const hit = encoded.get(key);
  if (hit) { encoded.delete(key); encoded.set(key, hit); return hit; }
  const out = enc === 'br'
    ? await brotli(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length } })
    : await gzip(body, { level: 9 });
  encoded.set(key, out);
  encodedBytes += out.length;
  while (encodedBytes > ENCODED_LIMIT) {
    const [k, v] = encoded.entries().next().value;
    encoded.delete(k); encodedBytes -= v.length;
  }
  return out;
}

export function pickEncoding(header = '') {
  const q = {};
  for (const part of String(header).toLowerCase().split(',')) {
    const [name, ...params] = part.trim().split(';');
    const m = params.join(';').match(/q=([\d.]+)/);
    q[name.trim()] = m ? Number(m[1]) : 1;
  }
  const br = q.br ?? q['*'] ?? 0;
  const gz = q.gzip ?? q['*'] ?? 0;
  if (br > 0 && br >= gz) return 'br';
  return gz > 0 ? 'gzip' : null;
}

async function respond(body, ext, cacheControl, reqHeaders, extra = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  const etag = `"${sha256(buf).slice(0, 32)}"`;
  const headers = {
    'content-type': MIME[ext], 'cache-control': cacheControl, etag,
    'x-content-type-options': 'nosniff', 'cross-origin-resource-policy': 'same-origin', ...extra,
  };
  if (ext === '.svg') headers['content-security-policy'] = SVG_CSP;
  const compressible = /^(text|application)\/|svg/.test(MIME[ext]) && buf.length > 512;
  if (compressible) headers.vary = 'accept-encoding';
  const inm = reqHeaders?.['if-none-match'];
  if (inm && inm.split(',').some((t) => t.trim().replace(/^W\//, '') === etag || t.trim() === '*')) {
    return { status: 304, headers, body: '' };
  }
  const enc = compressible ? pickEncoding(reqHeaders?.['accept-encoding']) : null;
  if (!enc) return { status: 200, headers: { ...headers, 'content-length': String(buf.length) }, body: buf };
  const out = await compress(buf, etag, enc);
  // Same representation family, different bytes: strong validators must differ, so weaken it.
  return { status: 200, headers: { ...headers, etag: `W/${etag}`, 'content-encoding': enc, 'content-length': String(out.length) }, body: out };
}

/* ---------- bundle and versioned module tree ---------- */

const isCss = (f) => f.endsWith('.css');

/** Ordered lists come from fs-core/css.js and (when present) fs-custom/css.js; unlisted fs-custom files follow. */
async function bundleSources(root) {
  const lists = { 'fs-reset': [], 'fs-tokens': [], 'fs-custom': [], 'fs-core': [] };
  for (const mod of ['fs-core/css.js', 'fs-custom/css.js']) {
    const file = path.join(root, mod);
    try { await fs.access(file); } catch { continue; }
    for (const { layer, file: css } of (await import(pathToFileURL(file))).cssFiles) lists[layer]?.push(path.join(root, css));
  }
  lists['fs-tokens'].push(path.join(root, 'fs-tokens/custom.css'));
  lists['fs-custom'].unshift(...await walk(path.join(root, 'fs-assets/custom'), isCss));
  lists['fs-custom'].push(...await walk(path.join(root, 'fs-custom'), isCss));
  return Object.entries(lists).map(([layer, files]) => [layer, [...new Set(files)]]);
}

/** Source url(): already-absolute /assets paths stay; relative ones resolve against the source file. */
function sourceUrl(file, root) {
  return (url) => {
    if (/^(data:image\/|#)/i.test(url)) return url;
    if (url.startsWith('/')) return url.startsWith('/assets/') ? url : null;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
    const rel = path.relative(root, path.resolve(path.dirname(file), url)).split(path.sep).join('/');
    return rel.startsWith('..') ? null : `/assets/${rel}`;
  };
}

export async function buildBundle(root = ROOT) {
  const parts = [LAYER_DECL, 'body{margin:0}']; // <body> is outside .fs-app, so the scoped reset cannot reach it
  for (const [layer, list] of await bundleSources(root)) {
    let css = '';
    for (const file of list) {
      let text;
      try { text = await fs.readFile(file, 'utf8'); } catch { continue; }
      const parsed = postcss.parse(text, { from: file, map: false });
      parsed.walkAtRules(/^(layer|import|charset)$/i, (r) => { throw new Error(`@${r.name} is not allowed in source CSS: ${file}`); });
      css += minify(rewriteUrls(parsed, sourceUrl(file, root))).toString();
    }
    parts.push(`@layer ${layer}{${assertBalanced(css)}}`);
  }
  const css = parts.join('\n');
  const hash = sha256(css).slice(0, 12);
  return { css, hash, url: `/assets/bundle/storefront.${hash}.css` };
}

const IMPORT_RE = /(?:^|[\s;}])(?:import|export)\s*(?:[\w*{}\s,$]*?\s*from\s*)?["'](\.{1,2}\/[^"']+)["']/g;

/** Static import graph from client/main.js, breadth-first, as repo-relative paths. */
async function moduleGraph(root) {
  const entry = 'fs-storefront/client/main.js';
  const seen = new Set([entry]);
  const queue = [entry];
  for (const rel of queue) {
    let src;
    try { src = await fs.readFile(path.join(root, rel), 'utf8'); } catch { seen.delete(rel); continue; }
    for (const m of src.matchAll(IMPORT_RE)) {
      const dep = path.posix.join(path.posix.dirname(rel), m[1]);
      if (!dep.startsWith('..') && !seen.has(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  return [...seen];
}

const SCRIPT_DIRS = ['fs-core', 'fs-custom', 'fs-storefront/client', 'fs-storefront/i18n'];
let built = null;
let checkedAt = 0;

async function signature(root) {
  const files = [];
  for (const d of ['fs-core', 'fs-custom', 'fs-tokens', 'fs-storefront/client', 'fs-storefront/i18n', 'fs-assets']) {
    files.push(...await walk(path.join(root, d), (f) => /\.(css|js|json)$/.test(f)));
  }
  const stats = await Promise.all(files.map(async (f) => { const s = await fs.stat(f).catch(() => null); return `${f}:${s?.mtimeMs}:${s?.size}`; }));
  return sha256(stats.join('\n'));
}

/** Build once in production; in development rebuild when a source file changes (checked at most once a second). */
export async function getBuild() {
  if (built && (isProd() || Date.now() - checkedAt < 1000)) return built;
  checkedAt = Date.now();
  const sig = isProd() && built ? built.sig : await signature(ROOT);
  if (built?.sig === sig) return built;
  const bundle = await buildBundle(ROOT);
  const scripts = createScriptHash();
  for (const d of SCRIPT_DIRS) for (const f of await walk(path.join(ROOT, d), (x) => /\.(js|json)$/.test(x))) {
    scripts.add(path.relative(ROOT, f), await fs.readFile(f));
  }
  const version = scripts.digest();
  const base = `/assets/v-${version}`;
  const entry = 'fs-storefront/client/main.js';
  let script = null; let main = `${base}/${entry}`; let preload;
  try {
    const js = await bundleModules(entry, (f) => fs.readFile(path.join(ROOT, f), 'utf8'));
    main = `/assets/bundle/storefront.${sha256(js).slice(0, 12)}.js`;
    script = { js, url: main }; preload = [main];
  } catch (error) {
    // The shop still works from the separate modules, only slower.
    console.error('[fs] storefront script not bundled:', error.message);
    preload = (await moduleGraph(ROOT)).map((m) => `${base}/${m}`);
  }
  built = { sig, bundle, script, version, scriptBase: base, main, preload };
  return built;
}
function createScriptHash() {
  const parts = [];
  return { add: (name, buf) => parts.push(`${name}\0${sha256(buf)}`), digest: () => sha256(parts.join('\n')).slice(0, 12) };
}

/* ---------- theme and store CSS ---------- */

const ID = '[a-z][a-z0-9-]{2,31}';
const VERSION = '\\d+\\.\\d+\\.\\d+(?:[-+][0-9A-Za-z.-]+)?';
const THEME_CSS = new RegExp(`^/assets/theme/(${ID})/(${VERSION})/([0-9a-f]{12})\\.css$`);
const THEME_FILE = new RegExp(`^/assets/theme/(${ID})/(${VERSION})/files/(.+)$`);
const STORE_CSS = /^\/assets\/store\/([A-Za-z0-9_-]{1,120})\.css$/;
const UPLOAD = /^\/uploads\/([A-Za-z0-9_-]{1,64})\/([A-Za-z0-9][A-Za-z0-9._-]{0,200})$/;

export const themeCssUrl = (t) => `/assets/theme/${t.themeId}/${t.version}/${t.hash.slice(0, 12)}.css`;
export const themeFileBase = (t) => `/assets/theme/${t.themeId}/${t.version}/files/`;
const CODE_FILE = /^\/assets\/store\/code-([0-9a-f]{16})\.(css|js)$/;
/** The owner's own code. The style joins the store layer: it wins over the theme and never over the core. */
export const codeUrl = (kind, hash) => `/assets/store/code-${hash}.${kind}`;
export const storeCssUrl = (t) => `/assets/store/${t.publicationId}.css`;

const themeCssCache = new Map();
export function buildThemeCss(files, { themeId, version }) {
  const manifest = JSON.parse(files.get('manifest.json').toString('utf8'));
  if (manifest.id !== themeId) throw new Error('THEME_ID_MISMATCH');
  const names = manifest.css ?? ['tokens.css', 'styles.css'];
  const rewrite = (dir) => (url) => {
    if (/^#/.test(url)) return url;
    if (/^([a-z][a-z0-9+.-]*:|\/|\\)/i.test(url)) return null; // themes may only reference their own files
    const rel = path.posix.normalize(path.posix.join(dir, url.split(/[?#]/)[0]));
    if (rel.startsWith('..') || !files.has(rel)) return null;
    return themeFileBase({ themeId, version }) + rel.split('/').map(encodeURIComponent).join('/');
  };
  return names.filter((n) => files.has(n))
    .map((n) => wrapInLayer('fs-theme', files.get(n).toString('utf8'), { rewrite: rewrite(path.posix.dirname(n)) })).join('');
}

async function themeCss(m, services, reqHeaders) {
  const [, themeId, version, sha12] = m;
  const pack = await services.themes.getFiles(themeId, version);
  if (!pack || pack.hash.slice(0, 12) !== sha12) return null;
  let css = themeCssCache.get(pack.hash);
  if (css == null) {
    css = buildThemeCss(pack.files, { themeId, version });
    if (themeCssCache.size > 200) themeCssCache.clear();
    themeCssCache.set(pack.hash, css);
  }
  return respond(css, '.css', IMMUTABLE, reqHeaders);
}

async function themeFile(m, services, reqHeaders) {
  const [, themeId, version, rel] = m;
  const ext = path.posix.extname(rel).toLowerCase();
  if (!IMAGE_EXT.includes(ext) && ext !== '.woff2') return null;
  const pack = await services.themes.getFiles(themeId, version);
  const file = pack?.files.get(rel);
  return file ? respond(Buffer.from(file), ext, DAY, reqHeaders) : null;
}

let baseSchema;
/** Shared schema merged with the theme's own schema file. */
export async function themeSchema(services, themeId, version) {
  const { mergeSchema } = await import('../fs-custom/schema/engine.js');
  if (!baseSchema || !isProd()) baseSchema = JSON.parse(await fs.readFile(path.join(ROOT, 'fs-themes/theme.schema.json'), 'utf8'));
  const { files } = await services.themes.getFiles(themeId, version);
  const manifest = JSON.parse(files.get('manifest.json').toString('utf8'));
  const own = files.get(manifest.schema ?? 'theme.schema.json');
  return mergeSchema(baseSchema, own ? JSON.parse(own.toString('utf8')) : {});
}

async function storeCss(m, services, store, reqHeaders) {
  const pub = await services.themes.getSettingsFor(m[1], store.id);
  if (!pub || (pub.storeId != null && String(pub.storeId) !== String(store.id))) return null;
  const { settingsToCss } = await import('../fs-custom/schema/engine.js');
  const schema = await themeSchema(services, pub.themeId, pub.version);
  const look = storeScheme(pub.settings, schema);
  // On :root, because scrollbars and the canvas belong to the document, not to .fs-app.
  const css = wrapInLayer('fs-store', [look ? `:root{color-scheme:${look.scheme}}` : '', settingsToCss(schema, pub.settings ?? {}, pub.themeId), safeCoreCss(pub.settings, schema, pub.themeId)]);
  return respond(css, '.css', m[1].startsWith('preview-') ? 'private, no-store' : IMMUTABLE, reqHeaders);
}

/* ---------- entry point ---------- */

const uploadDir = () => path.resolve(ROOT, process.env.FS_UPLOAD_DIR || path.join(process.env.FS_DATA_DIR || '.fs-data', 'uploads'));

/** [prefix, extensions] per host. Longest-lived rule of all: anything not listed here does not exist. */
const STATIC = {
  store: [
    ['fs-core/', ['.js', '.json']], ['fs-custom/', ['.js', '.json']], ['fs-storefront/client/', ['.js', '.json']],
    ['fs-storefront/i18n/', ['.json']], ['fs-storefront/preview/images/', ['.svg']], ['fs-storefront/icons/', ['.svg']],
    ['fs-assets/', [...IMAGE_EXT, '.woff2']],
  ],
  admin: [
    ['fs-admin/', ['.js', '.json', '.css', '.woff2', ...IMAGE_EXT]], ['fs-core/shared/', ['.js', '.json']],
    ['fs-custom/schema/', ['.js', '.json']], ['fs-assets/', [...IMAGE_EXT, '.woff2']],
  ],
  // The root domain knows no store: built-in theme pictures, demo screenshots and its own style only, no uploads and no stored theme packages.
  platform: [
    ['fs-storefront/platform/media/', ['.webp']],
    ['fs-storefront/platform/client/', ['.js']], ['fs-storefront/platform/vendor/', ['.js']],
    ['fs-storefront/platform/page.css', ['.css']], ['fs-admin/styles/tokens.css', ['.css']], ['fs-admin/styles/scale.css', ['.css']], ['fs-admin/styles/icon.svg', ['.svg']],
    ['fs-admin/client/scheme.js', ['.js']], ['fs-themes/', IMAGE_EXT], ['fs-assets/custom/fonts/', ['.woff2']],
  ],
};

export async function serveAsset(pathname, { services, store = null, host = 'store', headers: reqHeaders = {} } = {}) {
  const p = cleanPath(pathname);
  if (!p) return null;
  let m;
  if (host !== 'platform' && (m = UPLOAD.exec(p))) {
    if (host === 'store' && String(store?.id) !== m[1]) return null; // no cross-tenant media
    const ext = path.extname(m[2]).toLowerCase();
    if (!IMAGE_EXT.includes(ext)) return null;
    const file = await resolveInside(uploadDir(), `${m[1]}/${m[2]}`);
    return file ? respond(await fs.readFile(file), ext, IMMUTABLE, reqHeaders) : null;
  }
  if (!p.startsWith('/assets/')) return null;
  if (host !== 'platform' && (m = THEME_FILE.exec(p))) return themeFile(m, services, reqHeaders);
  if (host === 'store') {
    if (p.startsWith('/assets/bundle/')) {
      const { bundle, script } = await getBuild();
      if (script && p === script.url) return respond(script.js, '.js', IMMUTABLE, reqHeaders);
      return p === bundle.url ? respond(bundle.css, '.css', IMMUTABLE, reqHeaders) : null;
    }
    if ((m = THEME_CSS.exec(p))) return themeCss(m, services, reqHeaders);
    if ((m = CODE_FILE.exec(p))) { const text = store ? await services.code?.file(store.id, m[2], m[1]) : null; return text == null ? null : respond(m[2] === 'css' ? wrapInLayer('fs-store', text) : text, `.${m[2]}`, IMMUTABLE, reqHeaders); }
    if ((m = STORE_CSS.exec(p))) return store ? storeCss(m, services, store, reqHeaders) : null;
  }
  let rel = p.slice('/assets/'.length);
  let cache = REVALIDATE;
  if (host === 'store' && (m = /^v-([0-9a-f]{12})\/(.+)$/.exec(rel))) {
    // Content-addressed module tree: relative imports keep the prefix, so the whole graph is immutable.
    rel = m[2];
    if (m[1] === (await getBuild()).version) cache = IMMUTABLE;
  } else if (/\.woff2$/.test(rel)) cache = IMMUTABLE;
  else if (/^fs-(assets|storefront\/(preview|icons|platform\/(media|shots|vendor)))\//.test(rel)) cache = DAY;

  const ext = path.posix.extname(rel).toLowerCase();
  const rule = (STATIC[host] ?? []).find(([prefix, exts]) => rel.startsWith(prefix) && exts.includes(ext));
  if (!rule || rel.split('/').includes('tests') || rel.endsWith('.test.js')) return null;
  const file = await resolveInside(ROOT, rel);
  return file ? respond(await fs.readFile(file), ext, cache, reqHeaders) : null;
}
