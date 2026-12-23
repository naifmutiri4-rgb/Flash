// Head metadata, JSON-LD, sitemap and robots.
import { toDecimalString as decimal } from '../../fs-core/shared/money.js';
import { localePath } from '../client/urls.js';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const plainText = (htmlText = '', max = 0) => {
  let s = String(htmlText ?? '').replace(/<[^>]*>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, e) => {
      if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? all;
      const code = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    }).replace(/\s+/g, ' ').trim();
  if (max && s.length > max) s = `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
  return s;
};

export const abs = (origin, u) => { try { return new URL(u, origin).href; } catch { return undefined; } };

export function organizationLd(store, origin) {
  const social = store.social ?? {};
  const sameAs = (Array.isArray(social) ? social.map((s) => s?.url ?? s) : Object.values(social)).filter((u) => /^https:\/\//.test(u));
  return {
    '@context': 'https://schema.org', '@type': 'Organization', name: store.name, url: `${origin}/`,
    ...(store.logo && { logo: abs(origin, store.logo.url ?? store.logo) }),
    ...(sameAs.length && { sameAs }),
    ...(store.contact?.phone && { contactPoint: { '@type': 'ContactPoint', telephone: store.contact.phone, contactType: 'customer service' } }),
  };
}

export function websiteLd(store, origin, searchUrl) {
  return {
    '@context': 'https://schema.org', '@type': 'WebSite', name: store.name, url: `${origin}/`,
    potentialAction: { '@type': 'SearchAction', target: `${abs(origin, searchUrl)}?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
  };
}

export function productLd(product, { origin, url, store }) {
  const availability = `https://schema.org/${product.inStock ? 'InStock' : 'OutOfStock'}`;
  const amounts = (product.variants ?? []).map((v) => v.price?.amount).filter(Number.isInteger);
  const low = Math.min(...amounts);
  const high = Math.max(...amounts);
  const offers = amounts.length > 1 && low !== high
    ? { '@type': 'AggregateOffer', lowPrice: decimal({ ...product.price, amount: low }), highPrice: decimal({ ...product.price, amount: high }), offerCount: amounts.length }
    : { '@type': 'Offer', price: decimal(product.price) };
  return {
    '@context': 'https://schema.org', '@type': 'Product', name: product.title, sku: String(product.id), url,
    description: plainText(product.description, 5000) || product.title,
    ...(product.images?.length && { image: product.images.map((i) => abs(origin, i.url)).filter(Boolean) }),
    offers: { ...offers, priceCurrency: product.price.currency, availability, url, seller: { '@type': 'Organization', name: store.name } },
    // No rating is emitted without real reviews behind it.
    ...(product.rating?.count > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating.average, reviewCount: product.rating.count, bestRating: 5, worstRating: 1 } }),
  };
}

export const articleLd = (post, { origin, url, store }) => ({
  '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title.slice(0, 110), url, mainEntityOfPage: url, datePublished: post.publishedAt, dateModified: post.updatedAt,
  ...(post.summary && { description: post.summary }), ...(post.cover && { image: abs(origin, post.cover.url) }),
  author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', name: store.name }, publisher: { '@type': 'Organization', name: store.name },
});

export const breadcrumbLd = (crumbs, origin) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, ...(c.url && { item: abs(origin, c.url) }) })),
});

export const itemListLd = (products, origin, url) => ({
  '@context': 'https://schema.org', '@type': 'ItemList',
  itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(origin, url(`/p/${encodeURIComponent(p.slug)}`)), name: p.title })),
});

const xml = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

/** entries: [{path, lastmod?}] with locale-less paths; every locale gets its own <url> with alternates. */
export function sitemapXml(entries, store, origin) {
  const locales = store.locales?.length ? store.locales : [store.defaultLocale];
  const href = (p, l) => xml(origin + encodeURI(localePath(p, l, store)));
  const urls = entries.slice(0, Math.floor(50000 / locales.length)).flatMap((e) => locales.map((l) => [
    '<url>', `<loc>${href(e.path, l)}</loc>`,
    e.lastmod ? `<lastmod>${xml(String(e.lastmod).slice(0, 10))}</lastmod>` : '',
    ...(locales.length > 1 ? [...locales.map((a) => `<xhtml:link rel="alternate" hreflang="${xml(a)}" href="${href(e.path, a)}"/>`),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${href(e.path, store.defaultLocale)}"/>`] : []),
    '</url>'].join('')));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

export function robotsTxt(store, origin, { indexable = true } = {}) {
  if (!indexable) return 'User-agent: *\nDisallow: /\n';
  const locales = store.locales?.length ? store.locales : [store.defaultLocale];
  const priv = ['cart', 'checkout', 'order/', 'orders', 'account', 'subscriptions', 'wishlist', 'wallet', 'login', 'register', 'search'];
  const lines = locales.flatMap((l) => priv.map((p) => `Disallow: ${localePath(`/${p}`, l, store)}`));
  return ['User-agent: *', ...lines, 'Disallow: /api/', 'Disallow: /sandbox-pay/', 'Disallow: /*fs_preview=', '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n');
}
