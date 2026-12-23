import { readFileSync } from 'node:fs';
import { createI18n } from '../../fs-core/shared/i18n.js';
import { formatDate, formatMoney } from '../../fs-core/shared/money.js';

export const ROOT = new URL('../../', import.meta.url);
export const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');
export const json = (path) => JSON.parse(read(path));
export const THEMES = ['aurora', 'mono', 'oasis', 'dukhoon', 'tayya', 'fihris', 'sofra', 'ramz', 'lapis', 'metal', 'ink', 'souq', 'pulse', 'cloud'];
export const base = json('fs-themes/theme.schema.json');

export function context(locale = 'ar', extra = {}) {
  const i18n = createI18n({ locale, dictionaries: [json(`fs-core/shared/i18n/${locale}.json`), json(`fs-custom/i18n/${locale}.json`)] });
  return {
    t: i18n.t, locale, dir: i18n.dir, currency: 'SAR', formatMoney: (m) => formatMoney(m, locale), formatDate: (d) => formatDate(d, locale),
    url: (p) => (locale === 'en' ? `/en${p}` : p), store: { name: 'Demo', defaultLocale: 'ar', timezone: 'Asia/Riyadh' },
    theme: { id: 'aurora', version: '1.0.0' }, slots: {}, customer: null, csrf: '', preview: false, components: {}, ...extra,
  };
}

export const sar = (amount) => ({ amount, currency: 'SAR' });
export const image = { url: '/uploads/a.webp', alt: 'A', width: 800, height: 1000 };
export const product = (extra = {}) => ({
  id: 'p1', slug: 'lamp', type: 'physical', title: 'Lamp', description: '<p>Text</p>', price: sar(12900), compareAt: null, images: [image, { ...image, url: '/uploads/b.webp' }],
  categoryIds: [], rating: { average: 4.5, count: 3 }, inStock: true, options: [], variants: [], plan: null, featured: false, badge: null, ...extra,
});
export const withVariants = () => product({
  options: [
    { id: 'c', name: 'Colour', values: [{ id: 'r', label: 'Red', swatch: '#aa3333' }, { id: 'g', label: 'Green' }] },
    { id: 's', name: 'Size', values: [{ id: 'm', label: 'M' }, { id: 'l', label: 'L' }] },
  ],
  variants: [
    { id: 'rm', optionValueIds: ['r', 'm'], price: sar(12900), inStock: true },
    { id: 'rl', optionValueIds: ['r', 'l'], price: sar(15900), inStock: true },
    { id: 'gm', optionValueIds: ['g', 'm'], price: sar(12900), inStock: false },
  ],
});
export const plan = (id, features = ['One']) => product({ id, slug: id, type: 'subscription', title: id, plan: { interval: 'month', intervalCount: 1, features } });
export const category = { id: 'k1', slug: 'home', title: 'Home', image, productCount: 4 };
