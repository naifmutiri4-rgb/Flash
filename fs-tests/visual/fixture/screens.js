// The pictures: name -> { render({ core, ctx, html, customer, ar }), guest?, target?, viewport? }.
// Fixed data only. NOW is the date every remaining time is counted from.
const NOW = '2030-01-15T09:00:00Z';
const sar = (amount) => ({ amount, currency: 'SAR' });
const items = (ar) => {
  const line = (id, title, type, unit, quantity, options = '') => ({ id, productId: `p-${id}`, slug: `item-${id}`, title, type, image: null, optionsLabel: options, unitPrice: sar(unit), quantity, maxQuantity: 5, lineTotal: sar(unit * quantity) });
  return [
    line('i1', ar ? 'سماعة رأس لاسلكية عازلة للضوضاء بعمر بطارية طويل' : 'Wireless noise-cancelling headphones with long battery life', 'physical', 34900, 1, ar ? 'أسود' : 'Black'),
    line('i2', ar ? 'اشتراك شهري' : 'Monthly plan', 'subscription', 4900, 2),
    line('i3', ar ? 'قالب تصميم رقمي' : 'Digital design template', 'digital', 7500, 1),
  ];
};
const cart = (ar, over = {}) => ({
  id: 'cart1', currency: 'SAR', itemCount: 4, requiresShipping: true, shippingMethod: null, coupon: { code: 'WELCOME10', label: ar ? 'خصم 10%' : '10% off' }, items: items(ar),
  totals: { subtotal: sar(52200), discount: sar(5220), shipping: sar(0), tax: sar(6128), total: sar(46980) }, taxIncluded: true, ...over,
});
const emptyCart = { id: 'cart0', currency: 'SAR', itemCount: 0, requiresShipping: false, shippingMethod: null, coupon: null, items: [], totals: { subtotal: sar(0), discount: sar(0), shipping: sar(0), tax: sar(0), total: sar(0) }, taxIncluded: true };
const address = (ar) => ({ id: 'a1', label: ar ? 'المنزل' : 'Home', name: ar ? 'سارة أحمد' : 'Sara Ahmed', phone: '+966501234567', country: 'SA', city: ar ? 'الرياض' : 'Riyadh', district: ar ? 'العليا' : 'Olaya', street: ar ? 'شارع التحلية' : 'Tahlia Street', building: '12', postalCode: '12211', isDefault: true });
const methods = (ar) => [{ id: 's1', name: ar ? 'توصيل عادي' : 'Standard delivery', estimate: ar ? 'من 3 إلى 5 أيام' : '3 to 5 days', price: sar(2500) }, { id: 's2', name: ar ? 'استلام من الفرع' : 'Store pickup', price: sar(0) }];
const pay = (ar) => [{ id: 'card', label: ar ? 'بطاقة' : 'Card' }, { id: 'other', label: ar ? 'طريقة أخرى' : 'Another method', description: ar ? 'وصف قصير' : 'A short description' }];
const order = (ar, customer, over = {}) => ({
  number: '10024', status: 'shipped', createdAt: '2030-01-10T09:30:00Z', items: items(ar), totals: { ...cart(ar).totals, shipping: sar(2500), total: sar(49480) }, taxIncluded: true, contact: customer, address: address(ar), shipping: { id: 's1', name: methods(ar)[0].name },
  payment: { status: 'paid', method: 'card' }, trackingNumber: 'SA123456789', trackingUrl: 'https://track.example.com/1',
  timeline: [{ status: 'pending_payment', at: '2030-01-10T09:30:00Z' }, { status: 'paid', at: '2030-01-10T09:32:00Z' }, { status: 'shipped', at: '2030-01-11T10:00:00Z', note: ar ? 'مع شركة الشحن' : 'With the courier' }],
  deliverables: [{ productTitle: ar ? 'قالب تصميم رقمي' : 'Digital design template', kind: 'link', value: 'https://files.example.com/a' }, { productTitle: ar ? 'بطاقة هدية' : 'Gift card', kind: 'code', value: 'ABCD-1234-EFGH' }, { productTitle: ar ? 'موعد استشارة' : 'Consultation', kind: 'booking', value: '2030-01-20T15:00:00Z' }], ...over,
});
const plans = (ar) => [['active', '2029-12-20', '2030-02-20'], ['expiring', '2029-12-18', '2030-01-18'], ['expired', '2029-11-01', '2029-12-01'], ['cancelled', '2030-01-01', '2030-02-01']].map(([status, from, to], i) => ({
  id: `sub${i}`, productTitle: ar ? 'باقة القهوة الشهرية' : 'Monthly coffee plan', status, startsAt: `${from}T00:00:00Z`, endsAt: `${to}T00:00:00Z`, price: sar(9900), autoRenew: status === 'active', canRenew: status !== 'cancelled' }));

const links = (ar) => [{ label: ar ? 'المنتجات' : 'Products', url: '/products', active: true }, { label: ar ? 'التصنيفات' : 'Categories', url: '/c', children: [{ label: ar ? 'المنزل' : 'Home', url: '/c/home' }] }, { label: ar ? 'الباقات' : 'Plans', url: '/plans' }];
const locales = (ar) => [{ code: 'ar', label: 'العربية', url: '/', active: ar }, { code: 'en', label: 'English', url: '/en', active: !ar }];
const chrome = (e) => ({
  header: e.core.header({ links: links(e.ar), cartCount: 4, locales: locales(e.ar), currencies: ['SAR', 'USD'] }, e.ctx),
  footer: e.core.footer({
    year: 2030, columns: [{ title: e.ar ? 'المتجر' : 'Shop', links: links(e.ar) }, { title: e.ar ? 'معلومات' : 'Information', links: [{ label: e.ar ? 'سياسة الاسترجاع' : 'Returns', url: '/pages/returns' }] }],
    social: [{ type: 'x', url: 'https://x.com/a' }, { type: 'instagram', url: 'https://instagram.com/a' }], payments: ['mada', 'visa'], description: e.ar ? 'وصف قصير للمتجر' : 'A short description of the store', taxNumber: '300000000000003', contact: { phone: '+966500000000', email: 'hello@example.com', whatsapp: '+966500000000' },
  }, e.ctx),
  mobileNav: e.core.mobileNav({ variant: 'tabbar', current: 'home', cartCount: 4 }, e.ctx),
});
/** Only the component, inside the page's own container. */
const only = (component) => ({ target: '#fs-main', render: (e) => e.core.app({ page: 'fixture', main: e.core.container({ children: component(e) }, e.ctx) }, e.ctx) });
/** A page as shoppers get it: header, title, component, footer, bottom bar. */
const full = (title, component) => ({ render: (e) => e.core.app({ page: 'fixture', ...chrome(e), main: e.core.container({ children: e.core.layout({ title: title(e), main: component(e) }, e.ctx) }, e.ctx) }, e.ctx) });
const checkoutProps = (e) => ({ cart: cart(e.ar), customer: e.customer, addresses: [address(e.ar)], shippingMethods: methods(e.ar), paymentMethods: pay(e.ar), wallet: { balance: sar(5000) } });
const words = (e) => (e.ar ? 'نص قصير داخل النافذة يشرح ما سيحدث بعد التأكيد.' : 'A short text in the dialog that explains what happens after confirming.');
const actions = (e) => e.html`<button type="button" class="fs-app__btn fs-app__btn--secondary">${e.ctx.t('core.action.cancel')}</button><button type="button" class="fs-app__btn fs-app__btn--primary">${e.ctx.t('core.action.save')}</button>`;

export const SCREENS = {
  header: { target: '.fs-header', render: (e) => e.core.app({ page: 'fixture', header: chrome(e).header, main: '' }, e.ctx) },
  footer: { target: '.fs-footer', render: (e) => e.core.app({ page: 'fixture', footer: chrome(e).footer, main: '' }, e.ctx) },
  'menu-drawer': { viewport: true, open: '#fs-mobile-nav', render: (e) => e.core.app({ page: 'fixture', header: chrome(e).header, mobileNav: e.core.mobileNav({ links: links(e.ar), locales: locales(e.ar), currencies: ['SAR', 'USD'] }, e.ctx), main: '' }, e.ctx) },
  'bottom-bar': { viewport: true, render: (e) => e.core.app({ page: 'fixture', mobileNav: chrome(e).mobileNav, main: '' }, e.ctx) },
  'page-cart': full((e) => e.ctx.t('core.cart.title'), (e) => e.core.cart({ cart: cart(e.ar) }, e.ctx)),
  'cart-empty': only((e) => e.core.cart({ cart: emptyCart }, e.ctx)),
  'page-checkout': full((e) => (e.ar ? 'إتمام الطلب' : 'Checkout'), (e) => e.core.checkout(checkoutProps(e), e.ctx)),
  'checkout-new-address': only((e) => e.core.checkout({ ...checkoutProps(e), addresses: [], wallet: null }, e.ctx)),
  'checkout-guest': { ...only((e) => e.core.checkout({ ...checkoutProps(e), customer: null, addresses: [] }, e.ctx)), guest: true },
  login: { ...only((e) => e.core.auth({ step: 'login', country: 'SA' }, e.ctx)), guest: true },
  otp: { ...only((e) => e.core.auth({ step: 'otp', challengeId: 'ch', phone: '+966501234567', expiresIn: 300, resendIn: 60, devCode: '123456' }, e.ctx)), guest: true },
  register: only((e) => e.core.auth({ step: 'register' }, e.ctx)),
  'payment-status': only((e) => e.html`${['pending', 'paid', 'failed', 'refunded'].map((status) => e.core.paymentStatus({ status, orderNumber: '10024', amount: sar(49480), poll: false }, e.ctx))}`),
  payment: only((e) => e.core.payment({ order: order(e.ar, e.customer, { status: 'pending_payment', payment: { status: 'failed', method: 'card' }, deliverables: [] }), payment: { id: 'p1', status: 'failed' }, methods: pay(e.ar) }, e.ctx)),
  'order-confirmation': only((e) => e.core.orderConfirmation({ order: order(e.ar, e.customer) }, e.ctx)),
  'order-transfer': only((e) => e.core.orderConfirmation({ order: order(e.ar, e.customer, { status: 'pending_payment', fulfilment: null, deliverables: [], trackingNumber: null, trackingUrl: null, timeline: [{ status: 'pending_payment', at: '2030-01-10T09:30:00Z' }],
    payment: { status: 'pending', method: 'bank_transfer', kind: 'manual', instructions: { accounts: [{ bankName: e.ar ? 'بنك تجريبي' : 'Sample bank', accountName: e.ar ? 'متجر تجريبي' : 'Sample store', iban: 'SA0380000000608010167519' }], reference: '10024', text: null, amount: sar(49480), expiresAt: '2030-01-12T09:30:00Z' } } }) }, e.ctx)),
  'order-waiting': only((e) => e.core.orderConfirmation({ order: order(e.ar, e.customer, { status: 'paid', fulfilment: 'awaiting_stock', trackingNumber: null, trackingUrl: null, deliverables: [{ productTitle: e.ar ? 'اشتراك' : 'Membership', kind: 'code', value: null, fields: [{ id: 'user', label: e.ar ? 'المستخدم' : 'User', value: 'demo-user', secret: false }, { id: 'pass', label: e.ar ? 'كلمة المرور' : 'Password', value: 'demo-pass', secret: true }] }] }) }, e.ctx)),
  'payment-methods': only((e) => e.core.paymentMethods({ methods: [{ id: 'card' }, { id: 'bank_transfer', kind: 'manual' }, { id: 'cod', kind: 'manual', fee: sar(1500), available: false, reason: 'not_in_area' }], selected: 'bank_transfer' }, e.ctx)),
  'order-history': only((e) => e.core.orderHistory({ orders: { items: ['shipped', 'pending_payment', 'delivered', 'cancelled', 'refunded'].map((status, i) => order(e.ar, e.customer, { number: String(10024 - i), status, payment: { status: status === 'pending_payment' ? 'pending' : status === 'refunded' ? 'refunded' : 'paid', method: 'card' } })), page: 2, pageSize: 5, total: 15 } }, e.ctx)),
  'order-history-empty': only((e) => e.core.orderHistory({ orders: { items: [], page: 1, pageSize: 5, total: 0 } }, e.ctx)),
  'order-tracking': only((e) => e.core.orderTracking({ order: order(e.ar, e.customer) }, e.ctx)),
  subscriptions: only((e) => e.core.subscription({ subscriptions: plans(e.ar), now: NOW }, e.ctx)),
  'page-account': full((e) => (e.ar ? 'حسابي' : 'My account'), (e) => e.core.account({ customer: e.customer, section: 'profile' }, e.ctx)),
  addresses: only((e) => e.core.address({ mode: 'manage', addresses: [address(e.ar), { ...address(e.ar), id: 'a2', label: e.ar ? 'العمل' : 'Work', isDefault: false }] }, e.ctx)),
  modal: { viewport: true, render: (e) => e.core.app({ page: 'fixture', header: chrome(e).header, main: '', after: e.core.modal({ id: 'fs-x', title: e.ar ? 'عنوان النافذة' : 'Dialog title', body: e.html`<p>${words(e)}</p>`, footer: actions(e), open: true }, e.ctx) }, e.ctx) },
  'modal-alert': { viewport: true, render: (e) => e.core.app({ page: 'fixture', main: '', after: e.core.modal({ id: 'fs-x', size: 'sm', alert: true, title: e.ctx.t('core.subscription.cancel_title'), body: e.html`<p>${e.ctx.t('core.subscription.cancel_text')}</p>`, footer: actions(e), open: true }, e.ctx) }, e.ctx) },
  notifications: only((e) => e.html`${['success', 'error', 'warning', 'info'].map((type) => e.core.notification({ type, message: words(e) }, e.ctx))}`),
  error: only((e) => e.html`${e.core.error({ code: 'E-1024', action: { label: e.ctx.t('core.cart.continue'), url: '/products' } }, e.ctx)}${e.core.error({ compact: true }, e.ctx)}`),
  pagination: only((e) => e.html`${[[1, 2], [1, 12], [6, 12], [12, 12]].map(([page, pages]) => e.core.pagination({ page, pages, href: (n) => `/products?page=${n}` }, e.ctx))}`),
  'toast-undo': only((e) => e.core.notificationItem({ type: 'success', message: e.ctx.t('core.cart.removed_item', { title: e.ar ? 'كوب سيراميك' : 'Ceramic mug' }), action: { label: e.ctx.t('core.action.undo'), run: () => {} } }, e.ctx)),
  'waiting-home': { viewport: true, render: (e) => e.core.app({ page: 'fixture', ...chrome(e), main: '', after: e.core.pageLoading(true, e.ctx) }, e.ctx) },
  'waiting-page': { viewport: true, render: (e) => e.core.app({ page: 'fixture', ...chrome(e), main: '', after: e.core.pageLoading(false, e.ctx) }, e.ctx) },
  loading: only((e) => e.html`${['spinner', 'lines', 'cards'].map((variant) => e.core.loading({ variant }, e.ctx))}`),
};
