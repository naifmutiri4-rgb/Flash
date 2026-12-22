// The part of a store record that may leave the server, with localised text resolved.
export const localised = (v, locale, fallback) => {
  if (v == null || typeof v !== 'object' || Array.isArray(v)) return v ?? '';
  return v[locale] || v[fallback] || Object.values(v).find((x) => typeof x === 'string' && x) || '';
};

const list = (v) => (Array.isArray(v) ? v : []);
const httpUrl = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u) ? u : null);

export function socialLinks(social) {
  const pairs = Array.isArray(social) ? social.map((s) => [s.type, s.url]) : Object.entries(social ?? {});
  return pairs.map(([type, url]) => ({ type, url: httpUrl(url) })).filter((s) => s.url);
}

export function storeView(store, locale) {
  const defaultLocale = store.defaultLocale ?? 'ar';
  const l = (v) => localised(v, locale, defaultLocale);
  const contact = store.contact ?? {};
  const locales = list(store.locales).length ? store.locales : [defaultLocale];
  const currencies = list(store.currencies).map((c) => c.code ?? c);
  const baseCurrency = store.baseCurrency ?? currencies[0] ?? 'SAR';
  return {
    id: store.id, slug: store.slug, name: l(store.name), description: l(store.description), logo: store.logo || null, logoSize: store.logoSize ?? null, favicon: store.favicon || null,
    defaultLocale, locales, baseCurrency, currencies: currencies.length ? currencies : [baseCurrency],
    country: store.country ?? contact.country ?? undefined,
    contact: { phone: contact.phone || null, email: contact.email || null, whatsapp: contact.whatsapp || null },
    social: socialLinks(store.social),
    seo: { title: l(store.seo?.title), description: l(store.seo?.description), image: store.seo?.image || null, noindex: Boolean(store.seo?.noindex) },
    taxNumber: store.tax?.number || null,
    sandbox: Boolean(store.sandbox),
  };
}
