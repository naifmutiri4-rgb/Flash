import { readFileSync } from 'node:fs';
import { createI18n } from '../shared/i18n.js';
import { formatDate, formatMoney } from '../shared/money.js';

export const dictionary = (locale) => JSON.parse(readFileSync(new URL(`../shared/i18n/${locale}.json`, import.meta.url), 'utf8'));
export const sar = (amount) => ({ amount, currency: 'SAR' });

export function makeCtx(locale = 'ar', extra = {}) {
  const { t, dir } = createI18n({ locale, dictionaries: [dictionary(locale)] });
  return {
    t, dir, locale, currency: 'SAR', formatMoney: (m) => formatMoney(m, locale), formatDate: (iso) => formatDate(iso, locale),
    url: (p) => (locale === 'en' ? `/en${p === '/' ? '' : p}` : p),
    store: { name: { ar: 'متجر الواحة', en: 'Oasis Store' }, timezone: 'Asia/Riyadh', country: 'SA' },
    theme: { id: 'aurora', version: '1.0.0', settings: {} }, slots: {}, customer: null, csrf: 'token', preview: false, components: {}, ...extra,
  };
}
export const customer = { id: 'c1', name: 'سارة أحمد', phone: '+966501234567', email: 'sara@example.com' };
export function makeCart(locale = 'ar') {
  const ar = locale === 'ar';
  const item = (id, title, options, type, unit, quantity) => ({ id, productId: `p-${id}`, slug: `item-${id}`, title, type, image: null, optionsLabel: options, unitPrice: sar(unit), quantity, maxQuantity: 5, lineTotal: sar(unit * quantity) });
  return {
    id: 'cart1', currency: 'SAR', itemCount: 4, requiresShipping: true, shippingMethod: null, coupon: { code: 'WELCOME10', label: ar ? 'خصم 10%' : '10% off' },
    items: [
      item('i1', ar ? 'سماعة رأس لاسلكية عازلة للضوضاء' : 'Wireless noise-cancelling headphones', ar ? 'أسود' : 'Black', 'physical', 34900, 1),
      item('i2', ar ? 'اشتراك شهري' : 'Monthly plan', '', 'subscription', 4900, 2),
      item('i3', ar ? 'قالب تصميم رقمي' : 'Digital design template', '', 'digital', 7500, 1),
    ],
    totals: { subtotal: sar(52200), discount: sar(5220), shipping: sar(0), tax: sar(6128), total: sar(46980) }, taxIncluded: true,
  };
}
export const addresses = [{ id: 'a1', label: 'المنزل', name: 'سارة', phone: '+966501234567', country: 'SA', city: 'الرياض', district: 'العليا', street: 'شارع التحلية', building: '12', postalCode: '12211', isDefault: true }];
export const shippingMethods = [{ id: 's1', name: { ar: 'توصيل عادي', en: 'Standard' }, estimate: { ar: '3 إلى 5 أيام', en: '3 to 5 days' }, price: sar(2000) }, { id: 's2', name: { ar: 'استلام من الفرع', en: 'Pickup' }, price: sar(0) }];
export const order = {
  number: 'FS-10024', status: 'shipped', createdAt: '2026-12-01T09:30:00Z', items: makeCart().items, totals: makeCart().totals, taxIncluded: true, contact: customer, address: addresses[0], shipping: { id: 's1', name: 'توصيل' },
  payment: { status: 'paid', method: 'card' }, trackingNumber: 'SA123456789', trackingUrl: 'https://track.example.com/1',
  timeline: [{ status: 'pending_payment', at: '2026-12-01T09:30:00Z' }, { status: 'paid', at: '2026-12-01T09:32:00Z' }, { status: 'shipped', at: '2026-12-02T10:00:00Z', note: 'مع شركة الشحن' }],
  deliverables: [{ productTitle: 'قالب', kind: 'link', value: 'https://files.example.com/a' }, { productTitle: 'باقة', kind: 'code', value: 'ABCD-1234-EFGH' }, { productTitle: 'موعد', kind: 'booking', value: '2026-12-05T15:00:00Z' }],
};
export const subscription = { id: 'sub1', productTitle: 'الباقة السنوية', status: 'active', startsAt: '2026-12-01T00:00:00Z', endsAt: '2027-12-01T00:00:00Z', price: sar(9900), autoRenew: true };
const node = 'x';
/** Realistic props for all 41 components. */
export const propsFor = () => ({
  app: { main: node }, container: { children: node }, layout: { title: 'T', breadcrumbs: [{ label: 'A', url: '/' }, { label: 'B' }], main: node, aside: node }, grid: { items: [node, node], label: 'L' }, responsive: { children: node, scroll: true },
  header: { links: [{ label: 'A', url: '/a', active: true }, { label: 'B', url: '/b', children: [{ label: 'C', url: '/c' }] }], cartCount: 3, locales: [{ code: 'ar', label: 'العربية', url: '/' }, { code: 'en', label: 'English', url: '/en' }], currencies: ['SAR', 'USD'] },
  footer: { columns: [{ title: 'T', links: [{ label: 'A', url: '/a' }] }], social: [{ type: 'x', url: 'https://x.com/a' }], payments: ['mada'], taxNumber: '300', contact: { phone: '+966500000000', email: 'a@b.co', whatsapp: '+966500000000' } },
  navbar: { links: [{ label: 'A', url: '/a' }] }, mobileNav: { links: [{ label: 'A', url: '/a' }] }, sidebar: { links: [{ label: 'A', url: '/a' }] },
  auth: { step: 'login' }, login: {}, register: {}, otp: { challengeId: 'ch', phone: '+966501234567', devCode: '123456' }, account: { customer },
  cart: { cart: makeCart() }, cartItem: { item: makeCart().items[0] }, cartSummary: { cart: makeCart() }, cartQuantity: { itemId: 'i1', value: 2, max: 5 },
  checkout: { cart: makeCart(), customer, addresses, shippingMethods, paymentMethods: ['card', 'mada', 'cod'], wallet: { balance: sar(5000) } },
  checkoutForm: { cart: makeCart(), customer, addresses, shippingMethods, paymentMethods: ['card'] }, checkoutSummary: { cart: makeCart(), submit: true }, coupon: {}, priceCalculator: { cart: makeCart() },
  payment: { order: { ...order, status: 'pending_payment', payment: { status: 'pending', method: 'card' } }, methods: ['card'] }, paymentMethods: { methods: ['card', { id: 'custom', label: 'X' }] }, paymentStatus: { status: 'failed', orderNumber: 'FS-1' },
  orderConfirmation: { order }, orderHistory: { orders: { items: [order], page: 1, pageSize: 1, total: 3 } }, orderTracking: { order },
  subscription: { subscriptions: [subscription], now: '2027-06-01T00:00:00Z' }, subscriptionStatus: { subscription, now: '2027-06-01T00:00:00Z' }, subscriptionRenewal: { subscription },
  modal: { title: 'T', body: node, footer: node, open: true }, notification: { message: 'M', type: 'success' }, error: { code: 'E1' }, loading: { variant: 'lines' },
  shipping: { methods: shippingMethods, selected: 's1' }, address: { mode: 'manage', addresses }, wallet: { balance: sar(5000), transactions: [{ id: 1, amount: sar(-500), note: 'n', createdAt: '2026-12-01T00:00:00Z' }] },
  loyalty: { points: 120, value: sar(1200), transactions: [{ id: 1, points: 20, note: 'n', createdAt: '2026-12-01T00:00:00Z' }], nextReward: { points: 200, label: 'R' } },
});
