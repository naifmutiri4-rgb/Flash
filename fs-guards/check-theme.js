#!/usr/bin/env node
// Gate for theme packages: a theme is data plus CSS that only reaches registered custom classes.
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { checkCss } from './check-css.js';
import { checkUpload } from './check-images.js';
import { decodeText, sniffMime, ARCHIVE_MIMES } from './sniff.js';
import { GuardError, hashFiles, readThemeDir, readThemeZip, safePath } from './theme-package.js';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const LIMITS = read('./budgets.json').theme;
const { types: SECTION_TYPES, slots: SLOTS } = read('./section-types.json');
export const CONTRACT_VERSION = '1.0.0';

const ID = /^[a-z][a-z0-9-]{2,31}$/;
const SEMVER = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const PAGES = ['home', 'product', 'category', 'landing'];
const MIME_BY_EXT = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', woff2: 'font/woff2',
};
const ASSET = /^assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png|jpe?g|webp|avif|svg|woff2)$/;
const ROOT_FILES = new Set(['manifest.json', 'theme.schema.json']);
const FIELD_TYPES = new Set('text textarea richtext number range switch select color font image url product products category categories items'.split(' '));
const FIELD_KEYS = new Set('id type label default cssVar min max step unit options help description placeholder required maxLength maxlength localized fields conditions itemLabel accept'.split(' '));
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CUSTOM_VAR = /^--fs-custom-[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** `^1.0.0`, `~1.0.0` or `1.0.0` against the version of the platform contract. */
export function satisfiesContract(range, version = CONTRACT_VERSION) {
  const m = /^([\^~]?)(\d{1,6})\.(\d{1,6})\.(\d{1,6})$/.exec(range);
  if (!m) return null;
  const want = m.slice(2).map(Number), have = version.split('.').map(Number);
  const cmp = have[0] - want[0] || have[1] - want[1] || have[2] - want[2];
  if (m[1] === '') return cmp === 0;
  if (cmp < 0 || have[0] !== want[0]) return false;
  if (m[1] === '~' || want[0] === 0) return have[1] === want[1];
  return true;
}

/**
 * @param {Map<string,Buffer>} files paths relative to the package root
 * @param {{expectedId?:string}} [options]
 * @returns {{ok:boolean, errors:object[], warnings:object[], hash:string|null, manifest:object|null}}
 */
export function checkTheme(files, { expectedId } = {}) {
  const errors = [], warnings = [];
  const push = (list) => (code, message, file, line) => { if (list.length < 300) list.push({ code, message, ...(file ? { file } : {}), ...(line ? { line } : {}) }); };
  const fail = push(errors), warn = push(warnings);
  let manifest = null, hash = null;
  const result = () => ({ ok: errors.length === 0, errors, warnings, hash, manifest });
  try {
    hash = hashFiles(files);
    manifest = run(files, expectedId, fail, warn);
  } catch (e) {
    // A crash must never let a theme through.
    fail(e instanceof GuardError ? e.code : 'INTERNAL', e.message);
  }
  return result();
}

function run(files, expectedId, fail, warn) {
  // --- files -------------------------------------------------------------
  const assets = new Set(), css = [], components = [];
  let assetBytes = 0, cssBytes = 0, total = 0;
  if (files.size > LIMITS.files) fail('BUDGET', `more than ${LIMITS.files} files`);
  const folded = new Map();
  for (const [path, buf] of files) {
    total += buf.length;
    try { safePath(path); } catch (e) { fail(e.code, e.message, path); continue; }
    const key = path.normalize('NFKC').toLowerCase();
    if (folded.has(key)) fail('ZIP_DUPLICATE_NAME', `collides with ${folded.get(key)}`, path);
    folded.set(key, path);
    const mime = sniffMime(buf);
    if (ARCHIVE_MIMES.has(mime)) { fail('ZIP_NESTED_ARCHIVE', 'archives are not allowed', path); continue; }
    const asset = ASSET.exec(path);
    if (asset) {
      assets.add(path); assetBytes += buf.length;
      const want = MIME_BY_EXT[asset[1]];
      if (mime !== want) fail('MIME_MISMATCH', `the content is ${mime ?? 'unknown'}, expected ${want}`, path);
      else if (want === 'font/woff2') { if (buf.length < 48 || buf.readUInt32BE(8) !== buf.length) fail('FONT_CORRUPT', 'WOFF2 length does not match', path); }
      else for (const e of checkUpload(buf, path.slice(path.lastIndexOf('/') + 1)).errors) fail(e.code, e.message, path, e.line);
    } else if (/^[a-z][a-z0-9-]*\.css$/.test(path)) { css.push(path); cssBytes += buf.length; }
    else if (/^components\/[a-z][a-z0-9-]*\.json$/.test(path)) components.push(path);
    else if (!ROOT_FILES.has(path)) fail('FILE_NOT_ALLOWED', 'only manifest.json, theme.schema.json, *.css, components/*.json and assets/* (png jpg webp avif svg woff2) are accepted', path);
    if (/\.(css|json)$/.test(path) && decodeText(buf) === null) fail('TEXT_ENCODING', 'must be UTF-8 without BOM or control characters', path);
  }
  if (total > LIMITS.packageBytes) fail('BUDGET', `the package has ${total} bytes, the limit is ${LIMITS.packageBytes}`);
  if (assetBytes > LIMITS.assetsBytes) fail('BUDGET', `assets have ${assetBytes} bytes, the limit is ${LIMITS.assetsBytes}`);
  if (cssBytes > LIMITS.cssBytes) fail('BUDGET', `CSS has ${cssBytes} bytes, the limit is ${LIMITS.cssBytes}`);

  const json = (path) => {
    const buf = files.get(path);
    if (!buf) return undefined;
    if (buf.length > LIMITS.jsonBytes) { fail('BUDGET', 'JSON file is too large', path); return undefined; }
    const text = decodeText(buf);
    if (text === null) return undefined;
    let value;
    try { value = JSON.parse(text); } catch (e) { fail('JSON_PARSE', e.message, path); return undefined; }
    if (!checkTree(value, path, fail)) return undefined;
    if (!isObject(value)) { fail('JSON_PARSE', 'must be an object', path); return undefined; }
    return value;
  };

  // --- manifest ----------------------------------------------------------
  if (!files.has('manifest.json')) { fail('MANIFEST_MISSING', 'manifest.json is missing'); return null; }
  const m = json('manifest.json');
  if (!m) return null;
  const M = 'manifest.json';
  const mf = (message) => fail('MANIFEST', message, M);
  const keys = { id: 1, version: 1, name: 1, description: 1, author: 1, license: 1, contract: 1, pages: 1, css: 1, schema: 0, assets: 1, preview: 1, supports: 1 };
  for (const k of Object.keys(m)) if (!Object.hasOwn(keys, k)) fail('MANIFEST_UNKNOWN_KEY', `unknown key "${k}"`, M);
  for (const [k, required] of Object.entries(keys)) if (required && !Object.hasOwn(m, k)) mf(`"${k}" is missing`);
  const idOk = typeof m.id === 'string' && ID.test(m.id);
  if (!idOk) mf('id must match ^[a-z][a-z0-9-]{2,31}$');
  else if (/^(?:fs-|salla|core$|admin$|platform$)|--|-$/.test(m.id)) mf(`id "${m.id}" is reserved`);
  if (expectedId !== undefined && m.id !== expectedId) fail('ID_MISMATCH', `id is "${m.id}", expected "${expectedId}"`, M);
  if (typeof m.version !== 'string' || m.version.length > 64 || !SEMVER.test(m.version)) mf('version must be semver');
  for (const [k, max] of [['name', 60], ['description', 400]]) if (Object.hasOwn(m, k)) localised(m[k], max, (why) => mf(`${k}: ${why}`));
  for (const k of ['author', 'license']) if (Object.hasOwn(m, k)) { const why = plainText(m[k], 120); if (why) mf(`${k}: ${why}`); }
  const range = typeof m.contract === 'string' ? satisfiesContract(m.contract) : null;
  if (range === null) mf('contract must be like ^1.0.0');
  else if (!range) fail('CONTRACT_RANGE', `the theme needs contract ${m.contract}, this platform has ${CONTRACT_VERSION}`, M);
  const list = (k) => {
    const v = m[k];
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string') || new Set(v).size !== v.length) { if (v !== undefined) mf(`${k} must be a list of different strings`); return []; }
    return v;
  };
  const pages = list('pages');
  if (!pages.length || pages.some((p) => !PAGES.includes(p))) mf(`pages must be some of ${PAGES.join(', ')}`);
  const same = (k, listed, found) => {
    for (const p of listed) if (!found.has(p)) fail('MANIFEST_FILE_MISSING', `${k} lists "${p}", which is not in the package`, M);
    for (const p of found) if (!listed.includes(p)) fail('FILE_NOT_LISTED', `not listed in manifest ${k}`, p);
  };
  const cssList = list('css');
  if (!cssList.length) mf('css must list at least one file');
  same('css', cssList, new Set(css));
  same('assets', list('assets'), assets);
  if (Object.hasOwn(m, 'preview') && !(typeof m.preview === 'string' && assets.has(m.preview) && !m.preview.endsWith('.woff2'))) mf('preview must be an image listed in assets');
  if (Object.hasOwn(m, 'schema') && m.schema !== 'theme.schema.json') mf('schema must be "theme.schema.json"');
  if (Object.hasOwn(m, 'schema') !== files.has('theme.schema.json')) mf('schema and theme.schema.json must both exist or both be absent');
  if (Object.hasOwn(m, 'supports')) {
    const v = m.supports;
    if (!isObject(v) || Object.keys(v).sort().join() !== 'ltr,rtl' || typeof v.rtl !== 'boolean' || typeof v.ltr !== 'boolean' || !(v.rtl || v.ltr)) mf('supports must be {"rtl":bool,"ltr":bool} with one of them true');
  }

  // --- css, schema, presets ---------------------------------------------
  if (!idOk) return m;
  const sheets = css.map((file) => ({ file, text: decodeText(files.get(file)) })).filter((x) => x.text !== null);
  if (cssBytes <= LIMITS.cssBytes) checkCss(sheets, { themeId: m.id, assets, fail, warn });
  const schema = json('theme.schema.json');
  if (schema) checkSchema(schema, m.id, fail, warn);
  const ids = new Set();
  for (const path of components) {
    const c = json(path);
    if (!c) continue;
    const cf = (message) => fail('COMPONENT', message, path);
    for (const k of Object.keys(c)) if (!['id', 'label', 'slot', 'section', 'settings'].includes(k)) cf(`unknown key "${k}"`);
    if (typeof c.id !== 'string' || !/^[a-z][a-z0-9-]{1,63}$/.test(c.id)) cf('id must match ^[a-z][a-z0-9-]*$');
    else if (ids.has(c.id)) cf(`id "${c.id}" is used twice`);
    ids.add(c.id);
    localised(c.label, 80, (why) => cf(`label: ${why}`));
    if (!SLOTS.includes(c.slot)) cf(`unknown slot "${c.slot}"`);
    if (!SECTION_TYPES.includes(c.section)) cf(`unknown section "${c.section}"`);
    if (!isObject(c.settings)) cf('settings must be an object');
  }
  return m;
}

/** Walks any JSON value: no prototype keys, no markup, no script or external addresses, bounded depth. */
function checkTree(value, file, fail) {
  let nodes = 0, ok = true;
  const bad = (code, message) => { ok = false; fail(code, message, file); };
  const walk = (v, path, depth) => {
    if (++nodes > 20000 || depth > 12) { if (ok) bad('JSON_COMPLEX', 'JSON is too deep or too large'); return; }
    if (typeof v === 'string') {
      const why = unsafeString(v);
      if (why) bad('JSON_VALUE', `${path}: ${why}`);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, depth + 1));
    else if (isObject(v)) for (const [k, x] of Object.entries(v)) {
      if (FORBIDDEN_KEYS.has(k)) bad('JSON_VALUE', `${path}: key "${k}" is not allowed`);
      else walk(x, path ? `${path}.${k}` : k, depth + 1);
    }
  };
  walk(value, '', 0);
  return ok;
}
function unsafeString(v) {
  if (/[<>]/.test(v)) return 'markup is not allowed';
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v)) return 'control or direction override characters are not allowed';
  if (/^[\s\u0000-\u0020]*(?:[a-z][a-z0-9+.-]*:(?:\/\/|\S)|\/\/|\\)/i.test(v.replace(/[\t\n\r]/g, '')) && !/^(?:tel:\+?[\d-]+|mailto:[^\s:]+@[^\s:]+)$/i.test(v)) return 'external and script addresses are not allowed';
  return null;
}
function plainText(v, max) {
  if (typeof v !== 'string' || !v.trim()) return 'must be a non-empty string';
  if (v.length > max) return `is longer than ${max} characters`;
  return unsafeString(v);
}
function localised(v, max, bad) {
  if (!isObject(v) || Object.keys(v).sort().join() !== 'ar,en') { bad('must be {"ar","en"}'); return; }
  for (const k of ['ar', 'en']) { const why = plainText(v[k], max); if (why) bad(`${k} ${why}`); }
}

function baseFields() {
  const url = new URL('../fs-themes/theme.schema.json', import.meta.url);
  if (!existsSync(url)) return new Map();
  return new Map(JSON.parse(readFileSync(url, 'utf8')).groups.flatMap((g) => g.fields).map((f) => [f.id, f]));
}

function checkSchema(schema, themeId, fail, warn) {
  const file = 'theme.schema.json';
  const bad = (message, code = 'SCHEMA') => fail(code, message, file);
  for (const k of Object.keys(schema)) if (!['$version', 'groups', 'contrastPairs', 'sections'].includes(k)) bad(`unknown key "${k}"`);
  if (!SEMVER.test(schema.$version ?? '')) bad('$version must be semver');
  const base = baseFields();
  const merged = new Map([...base].map(([id, f]) => [id, { ...f }]));
  const groups = schema.groups ?? [];
  if (!Array.isArray(groups)) return bad('groups must be a list');
  const declared = []; // [cssVar, value] pairs a merchant could end up with
  const cssValue = (v) => typeof v === 'string' && v.length <= 200 && /^[a-zA-Z0-9 .,%()#/+*"'-]+$/.test(v) && !/\/\*|\*\//.test(v);

  const field = (f, where, nested) => {
    if (!isObject(f)) return bad(`${where}: must be an object`);
    const at = `${where}.${f.id}`;
    if (typeof f.id !== 'string' || !/^[a-z][a-z0-9_]{0,63}$/.test(f.id)) return bad(`${where}: invalid field id`);
    for (const k of Object.keys(f)) if (!FIELD_KEYS.has(k)) bad(`${at}: unknown key "${k}"`);
    const known = nested ? undefined : base.get(f.id);
    if (f.type !== undefined || !known) {
      if (!FIELD_TYPES.has(f.type)) return bad(`${at}: unknown type "${f.type}"`);
      if (known && known.type !== f.type) bad(`${at}: the type of a shared field cannot change`);
    }
    if (f.label !== undefined || !known) localised(f.label, 120, (why) => bad(`${at} label: ${why}`));
    if (f.cssVar !== undefined) {
      if (nested || typeof f.cssVar !== 'string' || !CUSTOM_VAR.test(f.cssVar)) bad(`${at}: cssVar must be --fs-custom-*`, 'SCHEMA_CSS_VAR');
      else if (known?.cssVar && known.cssVar !== f.cssVar) bad(`${at}: the cssVar of a shared field cannot change`, 'SCHEMA_CSS_VAR');
    }
    if (f.fields !== undefined) {
      if (f.type !== 'items' || nested || !Array.isArray(f.fields)) bad(`${at}: only a top-level items field has fields`);
      else f.fields.forEach((x) => field(x, at, true));
    }
    const full = { ...known, ...f };
    if (!nested) merged.set(f.id, full);
    if (['number', 'range'].includes(full.type)) {
      for (const k of ['min', 'max', 'step', 'default']) if (full[k] !== undefined && !Number.isFinite(full[k])) bad(`${at}: ${k} must be a number`);
      if (full.min > full.max || full.default < full.min || full.default > full.max) bad(`${at}: min, max and default do not agree`);
      if (full.unit !== undefined && !['', 'px', 'rem', 'em', '%', 'ms', 'ch'].includes(full.unit)) bad(`${at}: unknown unit`);
      if (full.cssVar) {
        if (full.min === undefined || full.max === undefined) bad(`${at}: a field with cssVar needs min and max`);
        for (const k of ['min', 'max', 'default']) if (full[k] !== undefined) declared.push([full.cssVar, `${full[k]}${full.unit ?? ''}`]);
      }
    }
    if (full.type === 'color' && full.default !== undefined && !/^#[0-9a-f]{6}$/i.test(full.default)) bad(`${at}: default must be #rrggbb`);
    if (full.type === 'select') {
      if (!Array.isArray(full.options) || !full.options.length) return bad(`${at}: options are missing`);
      for (const o of full.options) {
        if (!isObject(o) || typeof o.value !== 'string' || Object.keys(o).some((k) => !['value', 'label', 'css', 'cssVars'].includes(k))) { bad(`${at}: invalid option`); continue; }
        localised(o.label, 80, (why) => bad(`${at} option label: ${why}`));
        if (o.css !== undefined) { if (!cssValue(o.css)) bad(`${at}: css is not a single plain value`); else if (full.cssVar) declared.push([full.cssVar, o.css]); }
        if (o.cssVars !== undefined) {
          if (!isObject(o.cssVars)) { bad(`${at}: cssVars must be an object`); continue; }
          for (const [k, v] of Object.entries(o.cssVars)) {
            if (!CUSTOM_VAR.test(k) || typeof v !== 'string') bad(`${at}: ${k} must be --fs-custom-*`, 'SCHEMA_CSS_VAR'); else if (!cssValue(v)) bad(`${at}: ${k} is not a single plain value`);
            else declared.push([k, v]);
          }
        }
      }
      if (full.default !== undefined && !full.options.some((o) => o?.value === full.default)) bad(`${at}: default is not one of the options`);
    }
    return undefined;
  };
  const seen = new Set();
  for (const g of groups) {
    if (!isObject(g) || typeof g.id !== 'string' || !/^[a-z][a-z0-9_-]{0,63}$/.test(g.id) || !Array.isArray(g.fields)) { bad('each group needs an id and fields'); continue; }
    for (const k of Object.keys(g)) if (!['id', 'label', 'fields', 'description', 'help'].includes(k)) bad(`group ${g.id}: unknown key "${k}"`);
    if (g.label !== undefined) localised(g.label, 120, (why) => bad(`group ${g.id} label: ${why}`));
    for (const f of g.fields) {
      field(f, g.id, false);
      if (seen.has(f?.id)) bad(`${g.id}.${f.id}: the id is used twice`);
      seen.add(f?.id);
    }
  }
  for (const p of schema.contrastPairs ?? []) {
    if (!isObject(p) || merged.get(p.fg)?.type !== 'color' || merged.get(p.bg)?.type !== 'color' || !(p.min >= 3 && p.min <= 21)) bad('a contrast pair needs two colour fields and min of 3 or more');
  }
  const sections = schema.sections;
  if (sections !== undefined) {
    if (!isObject(sections) || Object.keys(sections).some((k) => !['allowed', 'default'].includes(k))) bad('sections may only have allowed and default');
    else {
      const allowed = sections.allowed ?? SECTION_TYPES;
      if (!Array.isArray(allowed)) return bad('sections.allowed must be a list');
      for (const t of allowed) if (!SECTION_TYPES.includes(t)) bad(`unknown section "${t}"`);
      if (sections.default !== undefined && !Array.isArray(sections.default)) return bad('sections.default must be a list');
      for (const x of sections.default ?? []) {
        if (!isObject(x) || !allowed.includes(x.type)) { bad(`default section "${x?.type}" is not allowed`); continue; }
        if (Object.keys(x).some((k) => !['id', 'type', 'slot', 'hidden', 'settings'].includes(k))) bad(`default section "${x.type}" has unknown keys`);
        if (x.slot !== undefined && !SLOTS.includes(x.slot)) bad(`unknown slot "${x.slot}"`);
        if (x.settings !== undefined && !isObject(x.settings)) bad(`default section "${x.type}": settings must be an object`);
      }
    }
  }
  // Everything the schema can turn into CSS passes the same rules as CSS written by hand.
  const root = `[data-fs-theme="${themeId}"]`;
  const colours = [...merged.values()].filter((f) => f.type === 'color' && f.cssVar && /^#[0-9a-f]{6}$/i.test(f.default ?? '')).map((f) => `${f.cssVar}: ${f.default};`);
  const sheets = declared.map(([k, v]) => ({ file, text: `${root}{${k}: ${v};}` }));
  if (colours.length) sheets.push({ file, text: `${root}{${colours.join('')}}` });
  // Variables of all sheets are pooled, so each value is checked alone.
  for (const sheet of sheets) checkCss([sheet], { themeId, assets: new Set(), warn, fail: (code, message) => fail(code, message, file) });
  return undefined;
}

export async function main(argv) {
  const target = argv[0];
  if (!target) { console.error('usage: node fs-guards/check-theme.js <theme directory | package.zip>'); return 2; }
  let r;
  try {
    const files = target.endsWith('.zip') ? await readThemeZip(readFileSync(target)) : readThemeDir(target);
    r = checkTheme(files);
  } catch (e) { r = { ok: false, errors: [{ code: e.code ?? 'INTERNAL', message: e.message, file: e.file }], warnings: [] }; }
  const show = (kind, x) => `${kind} ${x.code}${x.file ? ` ${x.file}${x.line ? `:${x.line}` : ''}` : ''} ${x.message}`;
  for (const w of r.warnings) console.log(show('warn ', w));
  for (const e of r.errors) console.error(show('ERROR', e));
  console.log(r.ok ? `PASS ${target} (${r.manifest.id}@${r.manifest.version}, sha256 ${r.hash})` : `FAIL ${target}: ${r.errors.length} error(s)`);
  return r.ok ? 0 : 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main(process.argv.slice(2));
