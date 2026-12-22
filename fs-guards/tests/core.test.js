import { CONTRACT_VERSION } from '../check-theme.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCore, classesInJs, protectedMatcher, registryHash, REGISTRY_LOCK } from '../check-core.js';
import { registry, tierOf, classesOf } from '../registry.js';

const GUARDS = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => JSON.parse(readFileSync(join(GUARDS, p), 'utf8'));
const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };

test('registry: 37 / 4 / 36 / 5 / 30, unique and locked', () => {
  const n = Object.fromEntries(Object.keys(registry.tiers).map((t) => [t, classesOf(t).length]));
  assert.deepEqual(n, { core: 37, 'core-extension': 4, custom: 36, 'custom-extension': 5, admin: 30 });
  assert.equal(registryHash(registry), REGISTRY_LOCK);
  assert.equal(tierOf('fs-cart-item__name--big'), 'core');
  assert.equal(tierOf('fs-section-title'), 'custom');
  assert.equal(tierOf('fs-admin-table__row'), 'admin');
  for (const c of ['fs-cartx', 'fs-', 'cart', 'fs-hero__', 'fs-hero--A', 'constructor']) assert.equal(tierOf(c), 'unknown', c);
});
test('protected paths: matching', () => {
  const m = protectedMatcher(read('protected-paths.json'));
  for (const p of ['fs-core/cart/cart.js', 'fs-tokens/core.css', 'fs-guards/x', '.github/workflows/a.yml', 'fs-server/services/payments.js', 'fs-docs/CONTRACT.md', 'package.json', 'fs-storefront/assets.js', 'fs-storefront/client/main.js', 'fs-custom/schema/engine.js', 'fs-custom/client/index.js', 'fs-custom/shared/rich-text.js']) assert.equal(m(p), true, p);
  for (const p of ['fs-custom/home/hero.js', 'fs-custom/home/home.css', 'fs-custom/i18n/ar.json', 'fs-custom/sections.js', 'fs-storefront/tests/a.test.js', 'fs-tokens/custom.css', 'fs-themes/x/styles.css', 'fs-tokensXcore.css', 'fs-server/tests/a.test.js', 'x/fs-core/a']) assert.equal(m(p), false, p);
});
test('class scanner: markup, helpers and selectors, not comments or paths', () => {
  const names = classesInJs('// class="fs-nope"\nhtml`<a class="fs-hero ${x} fs-hero--${tone}">`; el.classList.add("fs-badge"); q.closest(".fs-card__x"); view({ block: \'fs-grid\' }); const d = ".fs-data"; "/assets/fs-core/a.js"').map((c) => c.name);
  assert.deepEqual(names.sort(), ['fs-badge', 'fs-card__x', 'fs-grid', 'fs-hero', 'fs-hero']);
});

/** A small repository that passes; each case breaks one thing. */
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'fs-core-'));
  const area = (dir, tiers) => {
    const list = tiers.flatMap(classesOf);
    put(root, `${dir}/index.js`, list.map((c) => `export const x${c.replace(/-/g, '_')} = html\`<div class="${c}"></div>\`;`).join('\n'));
    put(root, `${dir}/all.css`, list.map((c) => `.${c} { color: red; }`).join('\n'));
  };
  area('fs-core', ['core', 'core-extension']); area('fs-custom', ['custom', 'custom-extension']); area('fs-admin', ['admin']);
  put(root, 'fs-storefront/page.js', 'html`<main class="fs-layout"></main>`');
  put(root, 'fs-tokens/core.css', '.fs-app { --fs-core-space-1: 4px; }'); put(root, 'fs-tokens/custom.css', '.fs-app { --fs-custom-color-text: #111; }');
  const { types, slots } = read('section-types.json');
  put(root, 'fs-custom/schema/sections.js', `export const SLOTS = ${JSON.stringify(slots)}; export const sectionSchemas = ${JSON.stringify(Object.fromEntries(types.map((t) => [t, {}])))};`);
  put(root, 'fs-themes/nova/manifest.json', '{"id":"nova"}');
  put(root, 'fs-docs/CONTRACT.md', `# Contract v${CONTRACT_VERSION}\n`);
  put(root, 'package.json', JSON.stringify({ type: 'module', dependencies: { pg: '^8.0.0' } }));
  put(root, 'package-lock.json', JSON.stringify({ packages: { '': {}, 'node_modules/pg': { resolved: 'https://registry.npmjs.org/pg/-/pg-8.0.0.tgz', integrity: 'sha512-x' } } }));
  put(root, '.github/CODEOWNERS', read('protected-paths.json').protected.map((g) => `/${g.replace(/\*\*$/, '')} @owner`).join('\n'));
  return root;
}
const cases = {
  'unregistered block in markup': ['UNKNOWN_CLASS', { 'fs-core/a.js': 'html`<p class="fs-basket">`' }],
  'unregistered block in CSS': ['UNKNOWN_CLASS', { 'fs-custom/a.css': '.fs-ribbon { color: red }' }],
  'class without prefix': ['UNKNOWN_CLASS', { 'fs-core/a.css': '.fs-cart .active { color: red }' }],
  'admin class in the storefront': ['ADMIN_ISOLATION', { 'fs-storefront/a.js': 'html`<p class="fs-admin-table">`' }],
  'storefront class in admin CSS': ['ADMIN_ISOLATION', { 'fs-admin/a.css': '.fs-cart { color: red }' }],
  'custom class in core markup': ['CORE_USES_CUSTOM', { 'fs-core/a.js': 'html`<button class="fs-button-style">`' }],
  'core class styled by custom CSS': ['CUSTOM_TARGETS_CORE', { 'fs-custom/a.css': '.fs-hero .fs-cart { color: red }' }],
  'core token set by custom': ['CORE_TOKEN', { 'fs-custom/a.css': '.fs-hero { --fs-core-z-modal: 1 }' }],
  'core token in custom tokens': ['CORE_TOKEN', { 'fs-tokens/custom.css': '.fs-app { --fs-core-space-1: 1px }' }],
  '!important': ['IMPORTANT', { 'fs-core/a.css': '.fs-cart { color: red !important }' }],
  '!important in custom reduced motion': ['IMPORTANT', { 'fs-custom/a.css': '@media (prefers-reduced-motion: reduce) { .fs-hero { animation: none !important } }' }],
  '@layer in source': ['AT_RULE', { 'fs-core/a.css': '@layer x { .fs-cart { color: red } }' }],
  'keyframes prefix': ['KEYFRAMES_NAME', { 'fs-custom/a.css': '@keyframes spin { to { opacity: 0 } }' }],
  'physical property': ['PHYSICAL_PROPERTY', { 'fs-core/a.css': '.fs-cart { margin-left: 1px }' }],
  'external url': ['EXTERNAL_URL', { 'fs-core/a.css': '.fs-cart { background: url(https://x.test/a.png) }' }],
  'inline style': ['INLINE_CODE', { 'fs-core/a.js': 'html`<p class="fs-cart" style="color:red">`' }],
  'inline handler': ['INLINE_CODE', { 'fs-custom/a.js': 'html`<p onclick="x()">`' }],
  'core imports custom': ['IMPORT_BOUNDARY', { 'fs-core/a.js': "import { hero } from '../fs-custom/index.js';" }],
  'admin imports storefront core': ['IMPORT_BOUNDARY', { 'fs-admin/a.js': "import x from '/assets/fs-core/cart/cart.js';" }],
  'missing component': ['CLASS_NOT_IMPLEMENTED', { 'fs-admin/index.js': 'html`<p class="fs-admin-app">`' }],
  'extra dependency': ['DEPENDENCY', { 'package.json': JSON.stringify({ dependencies: { lodash: '^4.0.0' } }) }],
  'dependency from git': ['DEPENDENCY', { 'package.json': JSON.stringify({ dependencies: { pg: 'github:x/pg' } }) }],
  'install hook': ['DEPENDENCY', { 'package.json': JSON.stringify({ scripts: { postinstall: 'x' } }) }],
  'lock file with another registry': ['DEPENDENCY', { 'package-lock.json': JSON.stringify({ packages: { 'node_modules/pg': { resolved: 'https://evil.test/pg.tgz', integrity: 'sha512-x' } } }) }],
  'contract version': ['CONTRACT', { 'fs-docs/CONTRACT.md': '# Contract v2.0.0' }],
  'owner missing': ['CODEOWNERS', { '.github/CODEOWNERS': '/fs-core/ @owner' }],
  'theme folder and id differ': ['THEME_ID', { 'fs-themes/other/manifest.json': '{"id":"nova"}' }],
  'section list differs': ['SECTION_SYNC', { 'fs-custom/schema/sections.js': 'export const SLOTS = []; export const sectionSchemas = { hero: {} };' }],
};
test('check-core: the fixture passes', async () => {
  const root = fixture();
  try { assert.deepEqual((await checkCore(root)).errors, []); } finally { rmSync(root, { recursive: true }); }
});
for (const [name, [code, files]] of Object.entries(cases)) test(`check-core: reports ${name}`, async () => {
  const root = fixture();
  try {
    for (const [p, t] of Object.entries(files)) put(root, p, t);
    const r = await checkCore(root);
    assert.ok(r.errors.some((e) => e.code === code), JSON.stringify(r.errors));
  } finally { rmSync(root, { recursive: true }); }
});
test('check-core: an empty tree gives errors, not a crash', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fs-core-'));
  try { assert.ok((await checkCore(root)).errors.some((e) => e.code === 'AREA_MISSING')); } finally { rmSync(root, { recursive: true }); }
});

test('--diff: runs from a copy without node_modules, needs the approval, sees renames and odd names', () => {
  const root = mkdtempSync(join(tmpdir(), 'fs-diff-')), guard = mkdtempSync(join(tmpdir(), 'fs-guard-copy-'));
  const git = (...a) => execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' }).trim();
  try {
    cpSync(GUARDS, join(guard, 'fs-guards'), { recursive: true });
    const run = (base, env = {}) => spawnSync(process.execPath, [join(guard, 'fs-guards/check-core.js'), '--diff', base, '--repo', root], { encoding: 'utf8', env: { PATH: process.env.PATH, ...env } });
    git('init', '-q');
    put(root, 'fs-core/cart.js', 'a\n'.repeat(20)); put(root, 'fs-custom/hero.js', 'a');
    git('add', '.'); git('commit', '-qm', 'base');
    const base = git('rev-parse', 'HEAD');
    put(root, 'fs-custom/hero.js', 'b'); git('commit', '-qam', 'custom');
    assert.equal(run(base).status, 0);
    // The guard of the pull request cannot loosen the check that runs from the base copy.
    put(root, 'fs-guards/protected-paths.json', '{"protected":[]}'); git('add', '.'); git('commit', '-qm', 'guard');
    assert.equal(run(base).status, 1);
    const mid = git('rev-parse', 'HEAD');
    git('mv', 'fs-core/cart.js', 'fs-custom/cart.js'); git('commit', '-qm', 'move');
    const moved = run(mid);
    assert.equal(moved.status, 1);
    assert.match(moved.stdout, /fs-core\/cart\.js/);
    put(root, 'fs-core/سلة\n.js', 'x'); git('add', '.'); git('commit', '-qm', 'name');
    assert.equal(run('HEAD~1').status, 1, 'HEAD~1 is not an accepted revision form');
    assert.equal(run(git('rev-parse', 'HEAD~1')).status, 1);
    assert.equal(run(base, { CORE_APPROVED: 'true' }).status, 0);
    for (const v of ['false', '1', 'TRUE', '']) assert.equal(run(base, { CORE_APPROVED: v }).status, 1, v);
    assert.equal(run('--output=/tmp/x').status, 1);
    assert.equal(run('').status, 1);
  } finally { rmSync(root, { recursive: true }); rmSync(guard, { recursive: true }); }
});

test('README lists every code the guards can emit', () => {
  const readme = readFileSync(join(GUARDS, 'README.md'), 'utf8');
  const codes = new Set();
  for (const f of ['check-theme.js', 'check-css.js', 'purchase.js', 'css-lex.js', 'css-selector.js', 'check-images.js', 'sanitize-svg.js', 'theme-package.js', 'check-core.js']) {
    for (const m of readFileSync(join(GUARDS, f), 'utf8').matchAll(/(?:\b(?:fail|err|cerr|warn|bad)\(|GuardError\(|\? |: |, )'([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)'/g)) if (m[1].length > 3 && !/^(IHDR|IDAT|IEND|VP8|ANMF|RIFF|WEBP)/.test(m[1])) codes.add(m[1]);
  }
  assert.ok(codes.size > 90, String(codes.size));
  assert.deepEqual([...codes].filter((c) => !readme.includes(`\`${c}\``)), []);
});
