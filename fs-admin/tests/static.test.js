// Source rules: translations, class ownership, CSP safety, visible states.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleAdminPage, adminCsp, pickLang, pickScheme } from '../index.js';
import { EVENT_TYPES } from '../../fs-server/services/events.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const read = (f) => readFileSync(f, 'utf8');
const js = [...walk(path.join(ROOT, 'client')), path.join(ROOT, 'index.js')].map((f) => ({ f: path.relative(ROOT, f), s: read(f) }));
const css = walk(path.join(ROOT, 'styles')).filter((f) => f.endsWith('.css')).map((f) => ({ f: path.relative(ROOT, f), s: read(f).replace(/\/\*[\s\S]*?\*\//g, '') }));
const dict = { ar: JSON.parse(read(path.join(ROOT, 'i18n/ar.json'))), en: JSON.parse(read(path.join(ROOT, 'i18n/en.json'))) };
const BLOCKS = ('app sidebar topbar main stats kpi chart toolbar filters table pagination status-badge form field uploader editor modal products orders customers coupons shipping '
  + 'payments settings theme-customizer color-picker section-builder theme-review guard-log rollback').split(' ');
const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('ar and en have the same keys, no blanks and the same placeholders', () => {
  assert.deepEqual(Object.keys(dict.ar), Object.keys(dict.en));
  const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const k of Object.keys(dict.ar)) {
    assert.ok(dict.ar[k].trim() && dict.en[k].trim(), k);
    assert.deepEqual(vars(dict.ar[k]), vars(dict.en[k]), k);
  }
});

test('every literal translation key used in code exists', () => {
  const missing = [];
  for (const { f, s } of js) for (const m of s.matchAll(/\bt\(\s*'([\w.-]+)'/g)) if (!(m[1] in dict.ar)) missing.push(`${f}: ${m[1]}`);
  for (const { f, s } of js) for (const m of s.matchAll(/\bt\([^'`()]*\? '([\w.-]+)' : '([\w.-]+)'/g)) for (const k of [m[1], m[2]]) if (!(k in dict.ar) && !(`sections.${k}` in dict.ar)) missing.push(`${f}: ${k}`);
  assert.deepEqual(missing, []);
});

test('every dynamic key family is complete', () => {
  const need = {
    scheme: ['system', 'light', 'dark'], status: ['active', 'draft', 'archived', 'pending', 'approved', 'rejected', 'pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded'],
    payStatus: ['pending', 'paid', 'failed', 'refunded'], type: ['physical', 'digital', 'service', 'booking', 'subscription'], 'stores.type': ['physical', 'digital', 'service', 'booking', 'subscription'],
    role: ['merchant', 'designer', 'support', 'platform_owner', 'merchant.can', 'designer.can', 'support.can'], 'coupons.type': ['percent', 'fixed', 'free_shipping'],
    'product.delivery': ['code', 'link', 'manual'], 'product.planInterval': ['week', 'month', 'year'], 'product.fieldType': ['text', 'textarea', 'email', 'tel', 'number', 'date'], 'refund.to': ['original', 'wallet'],
    save: ['saved', 'dirty', 'saving', 'invalid', 'error', 'conflict', 'undo', 'redo'], sections: ['up', 'down', 'hide', 'show', 'duplicate', 'delete'], device: ['phone', 'tablet', 'desktop'],
    slot: ['header.start', 'header.end', 'footer.before', 'home.main', 'category.before-grid', 'product.after-details', 'cart.before-items', 'cart.after-summary', 'checkout.before', 'account.after', 'order-confirmation.after'],
    review: ['validated', 'preview', 'approved', 'published', 'rejected', 'rolled-back'], 'review.do': ['preview', 'approved', 'published', 'rejected', 'rolled-back'],
    'delivery.error': ['http', 'timeout', 'connection_failed', 'tls_error', 'dns_failed', 'blocked_address', 'https_required', 'port_not_allowed', 'invalid_url', 'redirect_refused', 'endpoint_disabled', 'endpoint_deleted', 'recipient_missing', 'sms_failed', 'sms_not_configured', 'worker_lost', 'internal_error'],
    'delivery.channel': ['webhook', 'customer_sms', 'merchant_sms'], 'webhook.done': ['active', 'disabled'],
    nav: ['automation', 'dashboard', 'orders', 'products', 'categories', 'customers', 'messages', 'subscribers', 'reviews', 'coupons', 'themes', 'pages', 'blog', 'shipping', 'payments', 'domains', 'members', 'settings', 'audit', 'marketing', 'design', 'setup']
  };
  need.event = EVENT_TYPES; need.status.push('paused', 'disabled', 'running', 'retrying', 'succeeded', 'dead');
  for (const [p, keys] of Object.entries(need)) for (const k of keys) assert.ok(`${p}.${k}` in dict.ar, `${p}.${k}`);
});

test('CSS and JS use only the 30 registered admin blocks, and every block is used by both', () => {
  const seen = { css: new Set(), js: new Set() };
  for (const [kind, files] of [['css', css], ['js', js]]) for (const { f, s } of files) {
    const text = kind === 'js' ? code(s).replace(/fs-admin\/|'fs-admin-(live|modal-form|slot|section-name)'|fs-admin-(app|sidebar|main)'\)/g, '') : s;
    for (const m of text.matchAll(/(?<![\w-])(?:\.|)fs-admin-([a-z]+(?:-[a-z]+)*)/g)) {
      if (kind === 'css' && text[m.index] !== '.') { continue; }
      const block = BLOCKS.find((b) => m[1] === b);
      assert.ok(block, `${f}: fs-admin-${m[1]}`);
      seen[kind].add(block);
    }
  }
  assert.deepEqual(BLOCKS.filter((b) => !seen.css.has(b)), []);
  assert.deepEqual(BLOCKS.filter((b) => !seen.js.has(b)), []);
});

test('no storefront class or token leaks into the admin', () => {
  // scale.css holds the type and spacing steps shared with the platform's public page. Only those names may be used besides the dashboard's own.
  for (const { f, s } of css.filter((x) => !x.f.endsWith('styles/scale.css'))) {
    for (const m of s.matchAll(/\.(-?[_a-zA-Z][\w-]*)(?=[^{}]*\{)/g)) assert.match(m[1], /^fs-admin-/, `${f}: .${m[1]}`);
    for (const m of s.matchAll(/--[\w-]+/g)) if (!/__[\w-]*$/.test(s.slice(Math.max(0, m.index - 40), m.index)) && !/[\w]$/.test(s[m.index - 1] || '')) assert.match(m[0], /^--fs-(?:admin|type|space|font|lead|track)-/, `${f}: ${m[0]}`);
  }
  for (const { f, s } of js) assert.doesNotMatch(code(s), /['" .]fs-(core|custom)-|--fs-(core|custom)-/, f);
});

test('CSP safe: no inline style or handler, no HTML parsing of data, no !important', () => {
  for (const { f, s } of js) {
    const c = code(s);
    assert.doesNotMatch(c, /setAttribute\(\s*['"](style|on\w+)['"]/, f);
    assert.doesNotMatch(c, /insertAdjacentHTML|outerHTML\s*=|document\.write|\beval\(|new Function/, f);
    if (!f.endsWith('editor.js')) assert.doesNotMatch(c, /\.innerHTML\s*=/, f);
    assert.doesNotMatch(c, /[^/]style="|\son(click|load|error)=/, f);
  }
  for (const { f, s } of css) { assert.doesNotMatch(s, /!important|@import|@layer/, f); assert.doesNotMatch(s, /(^|[;{\s])(margin|padding|border)-(left|right)\s*:/, f); }
  assert.ok(css.some(({ s }) => /prefers-reduced-motion/.test(s)));
  assert.ok(css.some(({ s }) => /:focus-visible/.test(s)));
});

test('keyframes are prefixed and used variables are defined', () => {
  const all = css.map((x) => x.s).join('\n');
  for (const m of all.matchAll(/@keyframes\s+([\w-]+)/g)) assert.match(m[1], /^fs-admin-/);
  const set = new Set(['--fs-admin-drag', '--fs-admin-swatch']); // set at run time
  for (const m of all.matchAll(/(--fs-[\w-]+)\s*:/g)) set.add(m[1]);
  for (const m of all.matchAll(/var\((--[\w-]+)/g)) assert.ok(set.has(m[1]), m[1]);
});

test('page shell: static, localised, strict CSP', async () => {
  const ar = await handleAdminPage({ method: 'GET', headers: { host: 'admin.localhost:4100' } });
  assert.equal(ar.status, 200);
  assert.match(ar.body, /<html lang="ar" dir="rtl">/);
  assert.doesNotMatch(ar.body, /<style|style=|\son\w+=|<script(?![^>]*src=)/);
  const csp = ar.headers['content-security-policy'];
  assert.match(csp, /default-src 'none'/); assert.match(csp, /frame-src http:\/\/\*\.localhost:4100/); assert.doesNotMatch(csp, /unsafe/);
  const en = await handleAdminPage({ method: 'GET', headers: { cookie: 'x=1; fs_admin_lang=en' } });
  assert.match(en.body, /<html lang="en" dir="ltr">/);
  assert.equal((await handleAdminPage({ method: 'POST', headers: {} })).status, 405);
  // Colour scheme: the device by default; a saved choice is already in the HTML; nothing else from the cookie is echoed.
  assert.doesNotMatch(ar.body, /data-fs-scheme/); assert.match(ar.body, /content="#[0-9a-f]{6}" media="\(prefers-color-scheme: dark\)"/);
  const dark = await handleAdminPage({ method: 'GET', headers: { cookie: 'fs_admin_lang=en; fs_admin_scheme=dark' } });
  assert.match(dark.body, /<html lang="en" dir="ltr" data-fs-scheme="dark">/); assert.match(dark.body, /media="not all">\n<meta name="theme-color" content="#[0-9a-f]{6}" media="all">/);
  assert.equal(pickScheme({ cookie: 'fs_admin_scheme="><script>' }), null);
  assert.equal(pickLang({ 'accept-language': 'fr,en;q=0.8' }), 'en');
  assert.doesNotMatch(adminCsp({ host: "evil.com:80; script-src *" }, {}), /evil|script-src \*/);
});
