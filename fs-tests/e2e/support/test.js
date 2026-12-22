// The `test` object of every spec: each page is watched, and any console error, CSP violation, page error or failed request fails the test.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test as base, expect } from '@playwright/test';
import { ROOT, origin } from './env.js';

export { expect };

const watches = new WeakMap();
/** The watch of the context a page belongs to. */
export const watchOf = (page) => watches.get(page.context());

class Watch {
  problems = [];
  allowed = [];
  /** A test that provokes an HTTP error on purpose names it exactly: method, path pattern and status. */
  allow(method, pattern, ...statuses) { this.allowed.push({ method, pattern, statuses }); }
  isAllowed(method, url, status) {
    const { pathname } = new URL(url);
    return this.allowed.some((a) => (a.method === '*' || a.method === method) && a.pattern.test(pathname) && a.statuses.includes(status));
  }
  attach(context) {
    watches.set(context, this);
    context.on('weberror', (e) => this.problems.push(`pageerror: ${e.error()?.stack ?? e.error()}`));
    context.on('console', (m) => {
      if (m.type() !== 'error' && !/Content Security Policy|violates/i.test(m.text())) return;
      if (/^Failed to load resource: the server responded/.test(m.text())) return; // reported once, by the response below
      this.problems.push(`console ${m.type()} on ${m.page()?.url()}: ${m.text()}`);
    });
    context.on('response', (r) => {
      if (r.status() < 400) return;
      const q = r.request();
      if (!this.isAllowed(q.method(), r.url(), r.status())) this.problems.push(`HTTP ${r.status()} ${q.method()} ${r.url()}`);
    });
    context.on('requestfailed', (q) => {
      const why = q.failure()?.errorText ?? '';
      if (why === 'net::ERR_ABORTED') return; // the page moved on, or a newer request replaced it
      this.problems.push(`request failed ${q.method()} ${q.url()}: ${why}`);
    });
  }
}

export const test = base.extend({
  watch: async ({}, use) => {
    const watch = new Watch();
    await use(watch);
    expect(watch.problems, 'console, CSP, page and network errors').toEqual([]);
  },
  context: async ({ context, watch }, use) => { watch.attach(context); await use(context); },
  /** Extra, separately signed-in browser contexts, watched the same way. */
  another: async ({ browser, watch, viewport, hasTouch, timezoneId }, use) => {
    const made = [];
    await use(async (options = {}) => {
      const context = await browser.newContext({ viewport, hasTouch, timezoneId, ...options });
      watch.attach(context);
      made.push(context);
      return context.newPage();
    });
    for (const context of made) await context.close();
  },
});

/* ---------- texts ---------- */

const cache = new Map();
const look = (o, key) => key.split('.').reduce((x, k) => x?.[k], o) ?? o?.[key];
export function dictionary(locale, dirs) {
  const id = `${locale}:${dirs}`;
  if (!cache.has(id)) cache.set(id, dirs.map((d) => JSON.parse(readFileSync(path.join(ROOT, d, `${locale}.json`), 'utf8'))));
  return cache.get(id);
}
/** Text of the product dictionaries, so a wording change does not break a test but a missing key does. */
export const texts = (locale, dirs = ['fs-core/shared/i18n', 'fs-custom/i18n', 'fs-storefront/i18n']) => (key, vars = {}) => {
  const found = dictionary(locale, dirs).map((d) => look(d, key)).find((v) => typeof v === 'string');
  if (found === undefined) throw new Error(`No text ${key} in ${locale}`);
  return found.replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all);
};
export const adminText = texts('en', ['fs-admin/i18n']);

/** The two shops of the brief: Arabic on demo, English on atlas; demo in English for the types atlas does not sell. */
export const SHOPS = {
  ar: { host: 'demo', origin: origin('demo'), prefix: '', locale: 'ar', dir: 'rtl', t: texts('ar') },
  en: { host: 'atlas', origin: origin('atlas'), prefix: '', locale: 'en', dir: 'ltr', t: texts('en') },
  demoEn: { host: 'demo', origin: origin('demo'), prefix: '/en', locale: 'en', dir: 'ltr', t: texts('en') },
};

export async function noOverflow(page) {
  const wide = await page.evaluate(() => {
    const root = document.documentElement;
    if (root.scrollWidth <= root.clientWidth) return null;
    const out = [...document.querySelectorAll('body *')].filter((n) => { const r = n.getBoundingClientRect(); return r.width && (r.right > root.clientWidth + 1 || r.left < -1); }).slice(0, 5).map((n) => `${n.tagName}.${n.className}`);
    return `${root.scrollWidth} > ${root.clientWidth}: ${out.join(' | ')}`;
  });
  expect(wide, `horizontal overflow on ${page.url()}`).toBeNull();
}
