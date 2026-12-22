// Locale-prefixed URLs, preview-token propagation and same-site redirect targets.
import { localPath } from '../../fs-core/shared/html.js';

const PASS_THROUGH = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/(?:assets|uploads|api|webhooks|sandbox-pay)\/)/i;

/** '/en/p/x' -> {locale:'en', path:'/p/x'}; the default locale has no prefix. */
export function splitLocale(pathname, store) {
  const m = /^\/([a-z]{2}(?:-[A-Za-z]{2})?)(\/.*)?$/.exec(pathname);
  const locales = store.locales?.length ? store.locales : [store.defaultLocale];
  if (m && locales.includes(m[1])) return { locale: m[1], path: m[2] || '/', prefixed: true };
  return { locale: store.defaultLocale, path: pathname, prefixed: false };
}

export const localePath = (path, locale, store) =>
  locale === store.defaultLocale ? path : `/${locale}${path === '/' ? '' : path}`;

export function createUrl({ locale, store, previewToken }) {
  const prefix = locale === store.defaultLocale ? '' : `/${locale}`;
  return (target = '/') => {
    let u = String(target ?? '/');
    if (u === '' || PASS_THROUGH.test(u)) return u;
    if (!u.startsWith('/')) u = u.startsWith('?') ? u : `/${u}`;
    if (prefix && u.startsWith('/') && u !== prefix && !u.startsWith(`${prefix}/`)) u = u === '/' ? prefix : u.startsWith('/?') ? prefix + u.slice(1) : prefix + u;
    if (previewToken && !/[?&]fs_preview=/.test(u)) {
      const [head, hash] = u.split('#');
      u = `${head}${head.includes('?') ? '&' : '?'}fs_preview=${encodeURIComponent(previewToken)}${hash === undefined ? '' : `#${hash}`}`;
    }
    return u;
  };
}

/**
 * A `redirect` value is honoured only if the browser would resolve it to a page on this same origin.
 * The value is parsed with the same URL parser browsers use, then rebuilt from its parts.
 * localPath (fs-core) is the shared first check; this adds normalisation such as '/..//host' and refuses sign-in loops.
 */
export function safeRedirect(value, fallback = '/account') {
  if (typeof value !== 'string' || value.length > 512) return fallback;
  if (/[\0-\x1f\x7f\\]/.test(value) || localPath(value, '') !== value) return fallback;
  let u;
  try { u = new URL(value, 'http://fs.invalid'); } catch { return fallback; }
  if (u.origin !== 'http://fs.invalid' || u.pathname.startsWith('//')) return fallback;
  if (/^\/(?:[a-z]{2}(?:-[A-Za-z]{2})?\/)?(?:login|register|api|assets|uploads)(?:\/|$)/.test(u.pathname)) return fallback;
  return u.pathname + u.search + u.hash;
}
