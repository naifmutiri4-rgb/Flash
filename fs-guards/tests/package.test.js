import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkTheme, satisfiesContract } from '../check-theme.js';
import { readThemeZip, readThemeDir, hashFiles } from '../theme-package.js';
import { makeZip, makePng, manifest, theme, SVG } from './helpers.js';

const codes = (files, o) => checkTheme(files, o).errors.map((e) => e.code);
const entries = (files, prefix = '') => [...files].map(([name, data]) => ({ name: prefix + name, data }));
const zipCode = async (list, o) => { try { await readThemeZip(Buffer.isBuffer(list) ? list : makeZip(list, o)); return null; } catch (e) { assert.equal(e.name, 'GuardError', e.stack); return e.code; } };

test('a valid package passes and reports hash and manifest', () => {
  const r = checkTheme(theme(), { expectedId: 'nova' });
  assert.deepEqual(r.errors, []);
  assert.equal(r.ok, true);
  assert.match(r.hash, /^[0-9a-f]{64}$/);
  assert.equal(r.manifest.id, 'nova');
});

const badManifest = {
  'unknown key': [{ scripts: ['x.js'] }, 'MANIFEST_UNKNOWN_KEY'], 'short id': [{ id: 'ab' }, 'MANIFEST'], 'reserved id': [{ id: 'fs-core' }, 'MANIFEST'],
  'id with a quote': [{ id: 'a"] body{}' }, 'MANIFEST'], 'id as a list': [{ id: ['nova'] }, 'MANIFEST'],
  'version': [{ version: '1.0' }, 'MANIFEST'], 'version with a path': [{ version: '1.0.0/../2' }, 'MANIFEST'],
  'name without ar': [{ name: { en: 'x' } }, 'MANIFEST'], 'name with markup': [{ name: { ar: '<b>', en: 'x' } }, 'JSON_VALUE'],
  'name with direction override': [{ name: { ar: 'a\u202eb', en: 'x' } }, 'JSON_VALUE'],
  'future contract': [{ contract: '^2.0.0' }, 'CONTRACT_RANGE'], 'any contract': [{ contract: '*' }, 'MANIFEST'],
  'unknown page': [{ pages: ['checkout'] }, 'MANIFEST'], 'css not in the package': [{ css: ['tokens.css', 'styles.css', 'more.css'] }, 'MANIFEST_FILE_MISSING'],
  'css not listed': [{ css: ['styles.css'] }, 'FILE_NOT_LISTED'], 'asset not listed': [{ assets: [] }, 'FILE_NOT_LISTED'],
  'asset missing': [{ assets: ['assets/preview.svg', 'assets/x.png'] }, 'MANIFEST_FILE_MISSING'], 'asset traversal': [{ assets: ['assets/preview.svg', '../x.png'] }, 'MANIFEST_FILE_MISSING'],
  'preview not listed': [{ preview: 'assets/y.svg' }, 'MANIFEST'], 'external preview': [{ preview: 'https://evil.test/x.png' }, 'JSON_VALUE'],
  'supports nothing': [{ supports: { rtl: false, ltr: false } }, 'MANIFEST'], 'supports extra': [{ supports: { rtl: true, ltr: true, js: true } }, 'MANIFEST'],
  'missing license': [{ license: undefined }, 'MANIFEST'],
};
for (const [name, [over, code]] of Object.entries(badManifest)) test(`manifest: rejects ${name}`, () => { const c = codes(theme({}, over)); assert.ok(c.includes(code), c.join()); });
test('manifest: __proto__, broken JSON, missing file, id mismatch', () => {
  assert.ok(codes(theme({ 'manifest.json': JSON.stringify(manifest()).replace('{', '{"__proto__":{"ok":true},') })).includes('JSON_VALUE'));
  assert.ok(codes(theme({ 'manifest.json': '{' })).includes('JSON_PARSE'));
  assert.ok(codes(theme({ 'manifest.json': '[]' })).includes('JSON_PARSE'));
  assert.ok(codes(theme({ 'manifest.json': null })).includes('MANIFEST_MISSING'));
  assert.ok(codes(theme(), { expectedId: 'other' }).includes('ID_MISMATCH'));
});
test('contract ranges', () => {
  assert.equal(satisfiesContract('^1.0.0'), true, 'themes built for 1.0.0 keep working on the current contract');
  assert.equal(satisfiesContract('~1.0.0', '1.0.0'), true); assert.equal(satisfiesContract('1.0.0', '1.0.0'), true);
  assert.equal(satisfiesContract('^1.1.0', '1.0.0'), false); assert.equal(satisfiesContract('^1.0.0', '1.4.2'), true); assert.equal(satisfiesContract('~1.0.0', '1.4.2'), false);
  assert.equal(satisfiesContract('>=1.0.0'), null);
});

const badFiles = {
  'JavaScript': ['main.js', 'alert(1)', 'FILE_NOT_ALLOWED'], 'HTML': ['index.html', '<html>', 'FILE_NOT_ALLOWED'], 'dotfile': ['.htaccess', 'x', 'FILE_NOT_ALLOWED'],
  'script in assets': ['assets/x.js', 'alert(1)', 'FILE_NOT_ALLOWED'], 'double extension': ['assets/x.png.html', 'x', 'FILE_NOT_ALLOWED'], 'ttf': ['assets/f.ttf', 'x', 'FILE_NOT_ALLOWED'],
  'HTML named png': ['assets/x.png', '<html><script>', 'MIME_MISMATCH'], 'png named svg': ['assets/x.svg', makePng(), 'MIME_MISMATCH'],
  'zip named png': ['assets/x.png', makeZip([{ name: 'a', data: 'b' }]), 'ZIP_NESTED_ARCHIVE'], 'gzip named json': ['components/x.json', gzipSync('{}'), 'ZIP_NESTED_ARCHIVE'],
  'SVG with script': ['assets/x.svg', SVG.replace('<path', '<script/><path'), 'SVG_ELEMENT'], 'broken woff2': ['assets/f.woff2', Buffer.concat([Buffer.from('wOF2'), Buffer.alloc(60)]), 'FONT_CORRUPT'],
  'traversal': ['../x.css', 'x', 'ZIP_SLIP'], 'case collision': ['Styles.css', 'x', 'ZIP_DUPLICATE_NAME'], 'binary CSS': ['more.css', Buffer.from([0, 1, 2]), 'TEXT_ENCODING'],
};
for (const [name, [path, data, code]] of Object.entries(badFiles)) test(`files: rejects ${name}`, () => { const c = codes(theme({ [path]: data })); assert.ok(c.includes(code), c.join()); });
test('files: budgets', () => {
  const big = Object.fromEntries(Array.from({ length: 201 }, (_, i) => [`assets/a${i}.svg`, SVG]));
  assert.ok(codes(theme(big)).includes('BUDGET'));
  assert.ok(codes(theme({ 'theme.schema.json': JSON.stringify({ $version: '1.0.0', x: 'a'.repeat(140000) }) })).includes('BUDGET'));
});

const preset = (over) => ({ 'components/x.json': JSON.stringify({ id: 'x-one', label: { ar: 'أ', en: 'A' }, slot: 'home.main', section: 'hero', settings: {}, ...over }) });
test('components: accepts a preset, rejects everything unknown', () => {
  assert.deepEqual(codes(theme(preset())), []);
  for (const over of [{ slot: 'checkout.pay' }, { section: 'cart' }, { html: 'x' }, { settings: [] }, { label: 'x' }, { id: 'X' }, { section: 'constructor' }]) assert.ok(codes(theme(preset(over))).includes('COMPONENT'), JSON.stringify(over));
  for (const v of ['<img onerror=1>', 'javascript:alert(1)', ' java\nscript:alert(1)', 'https://evil.test', '//evil.test', '\\\\evil.test', 'data:text/html,x']) assert.ok(codes(theme(preset({ settings: { a: [{ b: v }] } }))).includes('JSON_VALUE'), v);
  assert.deepEqual(codes(theme(preset({ settings: { a: 'Note: free delivery', b: '/plans', c: 'خصم: 20%', d: 'tel:+966500000000' } }))), []);
});

const schema = (fields, more = {}) => theme({ 'theme.schema.json': JSON.stringify({ $version: '1.0.0', groups: [{ id: 'extra', label: { ar: 'أ', en: 'A' }, fields }], ...more }) });
const F = { id: 'nova_x', label: { ar: 'أ', en: 'A' } };
test('schema: accepts valid fields', () => {
  assert.deepEqual(checkTheme(schema([{ ...F, type: 'range', min: 0, max: 40, default: 8, unit: 'px', cssVar: '--fs-custom-nova-gap' }], { sections: { allowed: ['hero'], default: [{ type: 'hero', settings: {} }] } })).errors, []);
});
for (const [name, field, code] of [
  ['core cssVar', { ...F, type: 'color', default: '#112233', cssVar: '--fs-core-color-text' }, 'SCHEMA_CSS_VAR'],
  ['cssVar injection', { ...F, type: 'color', default: '#112233', cssVar: '--fs-custom-x:red;--fs-core-y' }, 'SCHEMA_CSS_VAR'],
  ['option writing a core token', { ...F, type: 'select', options: [{ value: 'a', label: F.label, cssVars: { '--fs-core-z-modal': '0' } }] }, 'SCHEMA_CSS_VAR'],
  ['option css injection', { ...F, type: 'select', cssVar: '--fs-custom-nova', options: [{ value: 'a', label: F.label, css: 'red} body{display:none' }] }, 'SCHEMA'],
  ['option css with a second declaration', { ...F, type: 'select', cssVar: '--fs-custom-nova', options: [{ value: 'a', label: F.label, css: 'red;color:red' }] }, 'SCHEMA'],
  ['option css url', { ...F, type: 'select', cssVar: '--fs-custom-nova', options: [{ value: 'a', label: F.label, css: 'url("/x")' }] }, 'URL_FORBIDDEN'],
  ['colour injection', { ...F, type: 'color', default: 'red;}', cssVar: '--fs-custom-nova' }, 'SCHEMA'],
  ['unknown type', { ...F, type: 'html' }, 'SCHEMA'], ['unknown key', { ...F, type: 'text', render: 'x' }, 'SCHEMA'],
  ['range without bounds', { ...F, type: 'range', default: 1, cssVar: '--fs-custom-nova' }, 'SCHEMA'],
  ['invisible text through the scale', { ...F, type: 'range', min: 0, max: 1, default: 1, unit: '', cssVar: '--fs-custom-font-scale' }, 'TOKEN_VALUE'],
]) test(`schema: rejects ${name}`, () => { const c = codes(schema([field])); assert.ok(c.includes(code), c.join()); });
test('schema: rejects unknown sections and weak contrast pairs', () => {
  assert.ok(codes(schema([], { sections: { allowed: ['checkout'] } })).includes('SCHEMA'));
  assert.ok(codes(schema([{ ...F, type: 'color', default: '#111111' }], { contrastPairs: [{ fg: 'nova_x', bg: 'nova_x', min: 1 }] })).includes('SCHEMA'));
});

// --- ZIP -----------------------------------------------------------------
test('zip: reads a package, with or without one top folder, and gives the same hash', async () => {
  const files = theme();
  const a = await readThemeZip(makeZip(entries(files)));
  const b = await readThemeZip(makeZip([{ name: 'nova/', mode: 0o40755, method: 0 }, ...entries(files, 'nova/'), { name: '__MACOSX/nova/._x', data: 'x' }]));
  assert.equal(hashFiles(a), hashFiles(files));
  assert.equal(hashFiles(b), hashFiles(files));
  assert.equal(checkTheme(b).ok, true);
});
const evil = {
  'zip slip': [[{ name: '../../etc/x', data: 'x' }], 'ZIP_SLIP'], 'zip slip in the middle': [[{ name: 'a/../../x', data: 'x' }], 'ZIP_SLIP'],
  'absolute path': [[{ name: '/etc/passwd', data: 'x' }], 'ZIP_SLIP'], 'drive letter': [[{ name: 'C:/x', data: 'x' }], 'ZIP_SLIP'],
  'backslashes': [[{ name: '..\\..\\x', data: 'x' }], 'ZIP_BAD_NAME'], 'NUL in the name': [[{ name: 'a.css\0.png', data: 'x' }], 'ZIP_BAD_NAME'],
  'invalid UTF-8 name': [[{ name: Buffer.from([0x61, 0xff]), data: 'x' }], 'ZIP_BAD_NAME'], 'dot segment': [[{ name: './a.css', data: 'x' }], 'ZIP_BAD_NAME'],
  'double slash': [[{ name: 'a//b.css', data: 'x' }], 'ZIP_BAD_NAME'], 'trailing dot': [[{ name: 'a.css.', data: 'x' }], 'ZIP_BAD_NAME'], 'alternate stream': [[{ name: 'a.css:x', data: 'x' }], 'ZIP_BAD_NAME'],
  'empty name': [[{ name: '', data: 'x' }], 'ZIP_BAD_NAME'],
  'Unicode path field': [[{ name: 'a.css', data: 'x', extra: Buffer.from([0x75, 0x70, 1, 0, 1]) }], 'ZIP_BAD_NAME'],
  'symlink': [[{ name: 'a.css', data: '/etc/passwd', mode: 0o120777 }], 'ZIP_SYMLINK'], 'device': [[{ name: 'a.css', data: '', mode: 0o020666 }], 'ZIP_SPECIAL_FILE'],
  'encrypted flag': [[{ name: 'a.css', data: 'x', flags: 0x801 }], 'ZIP_ENCRYPTED'], 'strong encryption': [[{ name: 'a.css', data: 'x', flags: 0x841 }], 'ZIP_ENCRYPTED'],
  'method': [[{ name: 'a.css', data: 'x', method: 12 }], 'ZIP_METHOD'],
  'same name twice': [[{ name: 'a.css', data: 'x' }, { name: 'a.css', data: 'y' }], 'ZIP_DUPLICATE_NAME'], 'case collision': [[{ name: 'a.css', data: 'x' }, { name: 'A.css', data: 'y' }], 'ZIP_DUPLICATE_NAME'],
  'composition collision': [[{ name: 'caf\u00e9.css', data: 'x' }, { name: 'cafe\u0301.css', data: 'y' }], 'ZIP_DUPLICATE_NAME'], 'compatibility collision': [[{ name: 'a.css', data: 'x' }, { name: '\uff41.css', data: 'y' }], 'ZIP_DUPLICATE_NAME'],
  'folder case collision': [[{ name: 'x/a.css', data: 'x' }, { name: 'X/b.css', data: 'y' }], 'ZIP_DUPLICATE_NAME'], 'file used as a folder': [[{ name: 'x', data: 'x' }, { name: 'x/b.css', data: 'y' }], 'ZIP_DUPLICATE_NAME'],
  'nested archive by name': [[{ name: 'assets/a.zip', data: 'x' }], 'ZIP_NESTED_ARCHIVE'], 'nested archive by content': [[{ name: 'assets/a.png', data: makeZip([{ name: 'a', data: 'b' }]) }], 'ZIP_NESTED_ARCHIVE'],
  'compression bomb': [[{ name: 'a.css', data: Buffer.alloc(900000) }], 'ZIP_BOMB'], 'bomb with a small declared size': [[{ name: 'a.css', data: Buffer.alloc(900000), size: 10 }], ['ZIP_BOMB', 'ZIP_INVALID', 'ZIP_SIZE_MISMATCH']],
  'large file': [[{ name: 'a.css', data: Buffer.alloc(1100000), method: 0 }], 'FILE_TOO_LARGE'], 'wrong declared size': [[{ name: 'a.css', data: 'abc', size: 2 }], ['ZIP_SIZE_MISMATCH', 'ZIP_INVALID']],
  'wrong CRC': [[{ name: 'a.css', data: 'abc', crc: 1 }], ['ZIP_CORRUPT', 'ZIP_INVALID']], 'garbage deflate data': [[{ name: 'a.css', data: 'abc', body: Buffer.from([255, 255, 255]) }], 'ZIP_INVALID'],
  'too many files': [Array.from({ length: 201 }, (_, i) => ({ name: `a${i}.css`, data: 'x' })), 'PACKAGE_TOO_MANY_FILES'], 'too many folders': [Array.from({ length: 401 }, (_, i) => ({ name: `a${i}/`, method: 0, mode: 0o40755 })), 'PACKAGE_TOO_MANY_FILES'],
  'no files': [[], 'PACKAGE_EMPTY'],
};
for (const [name, [list, want]] of Object.entries(evil)) test(`zip: rejects ${name}`, async () => { const got = await zipCode(list); assert.ok([want].flat().includes(got), `${got}`); });
test('zip: many files that are small alone but large together', async () => {
  assert.equal(await zipCode(Array.from({ length: 7 }, (_, i) => ({ name: `a${i}.css`, data: randomBytes(450000).toString('hex') }))), 'PACKAGE_TOO_LARGE');
});
test('zip: repetitive entries still count every produced byte', async () => {
  const zip = makeZip(Array.from({ length: 150 }, (_, i) => ({ name: `a${String(i).padStart(3, '0')}.css`, data: Buffer.alloc(50000, 'ab') })));
  assert.equal(await zipCode(zip), 'PACKAGE_TOO_LARGE');
});
test('zip: not a zip, truncated, trailing data', async () => {
  assert.equal(await zipCode(Buffer.from('hello')), 'ZIP_INVALID');
  assert.equal(await zipCode(Buffer.alloc(0)), 'ZIP_INVALID');
  const ok = makeZip(entries(theme()));
  assert.equal(await zipCode(ok.subarray(0, ok.length - 30)), 'ZIP_INVALID');
  assert.equal(await zipCode(Buffer.concat([ok, Buffer.from('x')])), 'ZIP_INVALID');
  assert.equal(await zipCode(Buffer.alloc(5242881)), 'PACKAGE_TOO_LARGE');
});

test('hash: sensitive to names, bytes and boundaries, not to order', () => {
  const h = (o) => hashFiles(new Map(Object.entries(o).map(([k, v]) => [k, Buffer.from(v)])));
  assert.equal(h({ a: '1', b: '2' }), h({ b: '2', a: '1' }));
  assert.notEqual(h({ a: '1', b: '2' }), h({ a: '12', b: '' }));
  assert.notEqual(h({ a: '1' }), h({ b: '1' }));
});
test('directory: symlinks are refused; the command line reports and exits', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fs-guard-'));
  try {
    for (const [p, b] of theme()) { mkdirSync(join(dir, p, '..'), { recursive: true }); writeFileSync(join(dir, p), b); }
    const cli = () => spawnSync(process.execPath, [new URL('../check-theme.js', import.meta.url).pathname, dir], { encoding: 'utf8' });
    assert.equal(hashFiles(readThemeDir(dir)), hashFiles(theme()));
    assert.equal(cli().status, 0);
    writeFileSync(join(dir, 'x.js'), 'x');
    assert.equal(cli().status, 1);
    symlinkSync('/etc/passwd', join(dir, 'assets/y.svg'));
    assert.throws(() => readThemeDir(dir), { code: 'ZIP_SYMLINK' });
    assert.match(cli().stderr, /ZIP_SYMLINK/);
  } finally { rmSync(dir, { recursive: true }); }
});
