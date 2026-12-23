// Fictional data for theme previews and tests. Nothing here comes from any tenant.
import { exponentOf } from '../../fs-core/shared/money.js';
import { inTrade } from './trades.js';

const IMG = '/assets/fs-assets/custom/demo/'; // our own renders
const L = (ar, en) => ({ ar, en });

/** Prices are written in SAR minor units and shown in the preview currency at a fixed, made-up rate. */
const RATE = { SAR: 100, AED: 98, USD: 27, EUR: 25, GBP: 21, KWD: 8.2, BHD: 10, OMR: 10.3, QAR: 97, EGP: 1300, JPY: 4000 };
const convert = (sar, currency) => {
  const major = (sar / 100) * ((RATE[currency] ?? 100) / 100);
  const exp = exponentOf(currency); // whole units, or tenths for the high-value currencies with three decimals
  return Math.round(major * 10 ** Math.max(0, exp - 2)) * 10 ** Math.min(exp, 2);
};

const DAY = 86400000;
const BASE = Date.UTC(2030, 0, 6, 9, 0, 0); // fixed, so previews and screenshots are reproducible
const at = (days, hours = 0) => new Date(BASE + days * DAY + hours * 3600000).toISOString();

const CATEGORIES = [
  { id: 'fx-c1', slug: 'home', name: L('المنزل', 'Home'), image: 'mug', productCount: 3 },
  { id: 'fx-c2', slug: 'digital', name: L('منتجات رقمية', 'Digital'), image: 'ebook', productCount: 2 },
  { id: 'fx-c3', slug: 'services', name: L('خدمات ومواعيد', 'Services and bookings'), image: 'consult', productCount: 2 },
  { id: 'fx-c4', slug: 'plans', name: L('اشتراكات', 'Subscriptions'), image: 'media', productCount: 3 },
];

const plan = (id, slug, title, price, compareAt, interval, intervalCount, features, more = {}) => ({
  id, slug, type: 'subscription', title, price, compareAt, image: 'media', categoryIds: ['fx-c4'],
  description: L('<p>اشتراك يبدأ فور تأكيد الدفع، ويمكنك إلغاء التجديد في أي وقت.</p>', '<p>Starts as soon as payment is confirmed. You can cancel renewal at any time.</p>'),
  plan: { interval, intervalCount, features }, rating: { average: 4.6, count: 18 }, ...more,
});

const PRODUCTS = [
  { id: 'fx-p1', slug: 'ceramic-mug', type: 'physical', title: L('كوب سيراميك يدوي', 'Handmade ceramic mug'), price: 6900, compareAt: 8900, image: 'mug', categoryIds: ['fx-c1'], featured: true,
    badge: L('عرض', 'Offer'), rating: { average: 4.8, count: 32 },
    description: L('<p>كوب من السيراميك مصنوع يدويًا، بسعة 350 مل. آمن في غسالة الصحون والميكروويف.</p><ul><li>الارتفاع 9 سم</li><li>طلاء خالٍ من الرصاص</li></ul>', '<p>A handmade ceramic mug that holds 350 ml. Safe in the dishwasher and microwave.</p><ul><li>9 cm tall</li><li>Lead-free glaze</li></ul>'),
    options: [{ id: 'fx-o1', name: L('اللون', 'Colour'), values: [{ id: 'fx-v1', label: L('أخضر', 'Green'), swatch: '#2f5d62' }, { id: 'fx-v2', label: L('رملي', 'Sand'), swatch: '#c9b48f' }] },
      { id: 'fx-o2', name: L('السعة', 'Size'), values: [{ id: 'fx-v3', label: L('350 مل', '350 ml') }, { id: 'fx-v4', label: L('500 مل', '500 ml') }] }],
    variants: [['fx-v1', 'fx-v3', 6900, true], ['fx-v1', 'fx-v4', 8400, true], ['fx-v2', 'fx-v3', 6900, true], ['fx-v2', 'fx-v4', 8400, false]] },
  { id: 'fx-p2', slug: 'canvas-bag', type: 'physical', title: L('حقيبة قماش يومية بسعة كبيرة وجيب داخلي', 'Everyday canvas bag with a large inner pocket'), price: 14900, image: 'backpack', categoryIds: ['fx-c1'], featured: true, rating: { average: 4.3, count: 9 },
    description: L('<p>قماش قطني سميك وحزام قابل للتعديل.</p>', '<p>Heavy cotton canvas with an adjustable strap.</p>') },
  { id: 'fx-p3', slug: 'sold-out-bag', type: 'physical', title: L('حقيبة سفر صغيرة', 'Small travel bag'), price: 21900, image: 'backpack', categoryIds: ['fx-c1'], inStock: false, rating: { average: 0, count: 0 },
    description: L('<p>حقيبة خفيفة لرحلات اليوم الواحد.</p>', '<p>A light bag for day trips.</p>') },
  { id: 'fx-p4', slug: 'gift-card', type: 'digital', title: L('بطاقة هدية رقمية', 'Digital gift card'), price: 10000, image: 'card-gift', categoryIds: ['fx-c2'], featured: true, rating: { average: 5, count: 4 },
    description: L('<p>يصلك الرمز في صفحة الطلب بعد تأكيد الدفع.</p>', '<p>The code appears on your order page once payment is confirmed.</p>') },
  { id: 'fx-p5', slug: 'cooking-ebook', type: 'digital', title: L('كتاب وصفات إلكتروني', 'Recipe e-book'), price: 3500, image: 'ebook', categoryIds: ['fx-c2'], rating: { average: 4.1, count: 12 },
    description: L('<p>ستون وصفة سهلة بصيغة PDF.</p>', '<p>Sixty easy recipes as a PDF.</p>') },
  { id: 'fx-p6', slug: 'home-setup', type: 'service', title: L('تركيب وصيانة في المنزل', 'Home setup and repair'), price: 25000, image: 'cleaning', categoryIds: ['fx-c3'], featured: true, rating: { average: 4.7, count: 21 },
    description: L('<p>يزورك الفني في المدينة التي تحددها.</p>', '<p>A technician visits you in the city you choose.</p>'),
    fields: [{ id: 'fx-f1', label: L('وصف المشكلة', 'Describe the problem'), type: 'textarea', required: true }, { id: 'fx-f2', label: L('المدينة', 'City'), type: 'text', required: true }] },
  { id: 'fx-p7', slug: 'consultation', type: 'booking', title: L('جلسة استشارية (45 دقيقة)', 'Consultation (45 minutes)'), price: 18000, image: 'consult', categoryIds: ['fx-c3'], featured: true, rating: { average: 4.9, count: 15 },
    description: L('<p>اختر الموعد المناسب، ونرسل لك رابط الجلسة بعد الدفع.</p>', '<p>Choose a time that suits you. We send the session link after payment.</p>'),
    slots: [[1, 0, 3], [1, 2, 1], [2, 1, 0], [3, 0, 4], [3, 3, 2]] },
  plan('fx-p8', 'monthly-plan', L('اشتراك شهري', 'Monthly plan'), 2900, null, 'month', 1, [L('جهاز واحد', 'One device'), L('جودة عالية', 'High definition')]),
  plan('fx-p9', 'quarterly-plan', L('اشتراك 3 أشهر', 'Three-month plan'), 6900, 8700, 'month', 3, [L('جهازان', 'Two devices'), L('جودة عالية', 'High definition'), L('دعم بالأولوية', 'Priority support')], { featured: true, badge: L('الأنسب', 'Best fit') }),
  plan('fx-p10', 'yearly-plan', L('اشتراك سنوي', 'Yearly plan'), 19900, 34800, 'year', 1, [L('أربعة أجهزة', 'Four devices'), L('جودة 4K', '4K quality'), L('دعم بالأولوية', 'Priority support'), L('تحميل للمشاهدة لاحقًا', 'Downloads for later')]),
];

const REVIEWS = [
  ['ليان', 'Layan', 5, L('وصل الطلب مغلفًا بعناية واللون مطابق للصورة.', 'It arrived well packed and the colour matches the photo.')],
  ['فهد', 'Fahad', 4, L('الجودة ممتازة، وتمنيت مقاسًا أكبر.', 'Great quality. I would have liked a larger size.')],
  ['نورة', 'Noura', 5, L('تجربة سهلة من الطلب إلى الاستلام.', 'Easy from order to delivery.')],
];

const PAGE_BODY = L('<h2>من نحن</h2><p>هذه صفحة تجريبية تعرض كيف تظهر النصوص في متجرك.</p><p>عدّل المحتوى من لوحة التحكم.</p>', '<h2>About us</h2><p>This sample page shows how text looks in your store.</p><p>Edit the content from your dashboard.</p>');

export function createFixtures({ locale = 'ar', currency = 'SAR', themeId = null } = {}) {
  const trade = inTrade(themeId, CATEGORIES, PRODUCTS);
  const tr = (v) => (v && typeof v === 'object' && 'ar' in v ? v[locale] ?? v.en : v);
  const money = (sar) => ({ amount: convert(sar, currency), currency });
  const image = (name, alt) => ({ url: `${IMG}${name}.webp`, alt, width: 800, height: 800 });

  const products = trade.products.map((p) => ({
    id: p.id, slug: p.slug, type: p.type, title: tr(p.title), description: tr(p.description), price: money(p.price),
    compareAt: p.compareAt ? money(p.compareAt) : null, images: [image(p.image, tr(p.title))], categoryIds: p.categoryIds, rating: p.rating,
    inStock: p.inStock !== false, featured: Boolean(p.featured), badge: tr(p.badge) ?? null,
    options: (p.options ?? []).map((o) => ({ id: o.id, name: tr(o.name), values: o.values.map((v) => ({ ...v, label: tr(v.label) })) })),
    variants: (p.variants ?? []).map((v, i) => ({ id: `${p.id}-var${i + 1}`, optionValueIds: v.slice(0, 2), price: money(v[2]), inStock: v[3] })),
    plan: p.plan ? { ...p.plan, features: p.plan.features.map(tr) } : null,
    ...(p.slots && { bookingSlots: p.slots.map(([d, h, remaining], i) => ({ id: `fx-s${i + 1}`, startsAt: at(d, h), endsAt: at(d, h + 0.75), remaining })) }),
    ...(p.fields && { fields: p.fields.map((f) => ({ ...f, label: tr(f.label) })) }),
  }));
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const categories = trade.categories.map((c) => ({ id: c.id, slug: c.slug, name: tr(c.name), title: tr(c.name), description: '', image: image(c.image, tr(c.name)), productCount: c.productCount, parentId: null }));

  const line = (id, productId, quantity, optionsLabel = '') => {
    const p = byId[productId];
    return { id, productId, slug: p.slug, title: p.title, type: p.type, image: p.images[0], optionsLabel, unitPrice: p.price, quantity, maxQuantity: p.type === 'booking' ? 1 : 10, lineTotal: { amount: p.price.amount * quantity, currency } };
  };
  const items = [line('fx-i1', 'fx-p1', 2, trade.products[0].options.map((o) => tr(o.values[0].label)).join(locale === 'ar' ? '، ' : ', ')), line('fx-i2', 'fx-p9', 1), line('fx-i3', 'fx-p7', 1)];
  const sum = (list) => list.reduce((n, i) => n + i.lineTotal.amount, 0);
  const totals = (list, shippingSar) => {
    const subtotal = sum(list);
    const shipping = money(shippingSar).amount;
    return { subtotal: { amount: subtotal, currency }, discount: { amount: 0, currency }, shipping: { amount: shipping, currency }, tax: { amount: Math.round((subtotal + shipping) * 15 / 115), currency }, total: { amount: subtotal + shipping, currency } };
  };
  const shippingMethods = [
    { id: 'fx-sh1', name: L('توصيل عادي', 'Standard delivery')[locale] ?? 'Standard delivery', price: money(2500), estimate: tr(L('من 3 إلى 5 أيام عمل', '3 to 5 working days')) },
    { id: 'fx-sh2', name: tr(L('توصيل سريع', 'Express delivery')), price: money(4500), estimate: tr(L('يوم عمل واحد', '1 working day')) },
  ];
  // The sample cart holds a booking, so cash on delivery is refused exactly as the server would.
  const paymentMethods = [{ id: 'card', kind: 'online' }, { id: 'applepay', kind: 'online' }, { id: 'bank_transfer', kind: 'manual' }, { id: 'cod', kind: 'manual', fee: money(1500), available: false, reason: 'physical_only' }]
    .map((m) => ({ available: true, ...m }));
  const cart = { id: 'fx-cart', currency, items, coupon: null, requiresShipping: true, shippingMethod: null, totals: totals(items, 0), taxIncluded: true, itemCount: 4 };

  const customer = { id: 'fx-customer', name: tr(L('عميل تجريبي', 'Sample customer')), phone: '+966500000000', email: 'customer@example.com' };
  const address = { id: 'fx-a1', name: customer.name, phone: customer.phone, country: 'SA', city: tr(L('الرياض', 'Riyadh')), district: tr(L('العليا', 'Olaya')), street: tr(L('شارع تجريبي', 'Sample street')), postalCode: '12211', isDefault: true };
  const order = (number, status, list, more = {}) => ({
    number, status, createdAt: at(-4), items: list, totals: totals(list, 0), contact: { name: customer.name, phone: customer.phone, email: customer.email }, address: null, shipping: null,
    payment: { status: status === 'pending_payment' ? 'pending' : 'paid', method: 'card' }, timeline: [{ status: 'pending_payment', at: at(-4), note: null }, ...(status === 'pending_payment' ? [] : [{ status: 'paid', at: at(-4, 1), note: null }])],
    deliverables: [], trackingNumber: null, trackingUrl: null, ...more,
  });
  const credentials = [
    { id: 'fx-cr1', label: tr(L('اسم المستخدم', 'Username')), value: 'sample-user', secret: false },
    { id: 'fx-cr2', label: tr(L('كلمة المرور', 'Password')), value: 'SAMPLE-PASSWORD', secret: true },
  ];
  const paidOn = (day) => ({ createdAt: at(day), timeline: [{ status: 'pending_payment', at: at(day), note: null }, { status: 'paid', at: at(day, 1), note: null }] });
  const transferItems = [line('o5', 'fx-p2', 1)];
  const transferTotals = totals(transferItems, 2500);
  const orders = [
    order('FX-1005', 'pending_payment', transferItems, { createdAt: at(-1), expiresAt: at(1), totals: transferTotals, amountDue: transferTotals.total, address, shipping: { name: shippingMethods[0].name, price: shippingMethods[0].price },
      timeline: [{ status: 'pending_payment', at: at(-1), note: null }],
      payment: { id: null, status: 'pending', method: 'bank_transfer', kind: 'manual', transfer: null, instructions: {
        accounts: [{ bankName: tr(L('بنك تجريبي', 'Sample Bank')), accountName: tr(L('متجر المعاينة', 'Preview store')), iban: 'SA0000000000000000000000', accountNumber: '', swift: '' }],
        reference: 'FX-1005', text: tr(L('هذه بيانات تجريبية. لا تحوّل إليها أي مبلغ.', 'These are sample details. Do not send money to them.')), amount: transferTotals.total, expiresAt: at(1) } } }),
    order('FX-1004', 'paid', [line('o6', 'fx-p5', 1), { ...line('o7', 'fx-p4', 1), awaitingQuantity: 1, delivery: { mode: 'manual', text: tr(L('خلال يوم عمل واحد', 'Within one working day')) } }], {
      ...paidOn(-2), fulfilment: 'awaiting_stock', deliverables: [{ productTitle: byId['fx-p5'].title, kind: 'link', value: 'https://example.com/sample.pdf' }] }),
    order('FX-1003', 'paid', [line('o1', 'fx-p4', 1), line('o2', 'fx-p7', 1)], { deliverables: [{ productTitle: byId['fx-p4'].title, kind: 'code', value: 'SAMPLE-CODE-0000' }, { productTitle: byId['fx-p7'].title, kind: 'booking', value: at(1) }] }),
    order('FX-1002', 'shipped', [line('o3', 'fx-p1', 1)], { createdAt: at(-9), totals: totals([line('o3', 'fx-p1', 1)], 2500), address, shipping: { name: shippingMethods[0].name, price: shippingMethods[0].price }, trackingNumber: 'SAMPLE-TRACK-01', trackingUrl: 'https://example.com/track/SAMPLE-TRACK-01',
      timeline: [['pending_payment', -9], ['paid', -9], ['processing', -8], ['shipped', -7]].map(([s, d]) => ({ status: s, at: at(d), note: null })) }),
    order('FX-1001', 'pending_payment', [line('o4', 'fx-p6', 1)], { createdAt: at(-12) }),
  ];
  const subscriptions = [
    { id: 'fx-sub1', productTitle: byId['fx-p9'].title, status: 'active', startsAt: at(-30), endsAt: at(60), price: byId['fx-p9'].price, autoRenew: true, awaitingDelivery: false,
      deliverables: [{ productTitle: byId['fx-p9'].title, kind: 'code', value: credentials.map((f) => `${f.label}: ${f.value}`).join('\n'), fields: credentials }] },
    { id: 'fx-sub3', productTitle: byId['fx-p10'].title, status: 'active', startsAt: at(-1), endsAt: at(364), price: byId['fx-p10'].price, autoRenew: false, awaitingDelivery: true, deliverables: [] },
    { id: 'fx-sub2', productTitle: byId['fx-p8'].title, status: 'expired', startsAt: at(-90), endsAt: at(-60), price: byId['fx-p8'].price, autoRenew: false },
  ];
  const reviews = REVIEWS.map(([ar, en, rating, body], i) => ({ id: `fx-r${i + 1}`, author: locale === 'ar' ? ar : en, name: locale === 'ar' ? ar : en, rating, body: tr(body), createdAt: at(-10 - i), verified: true, productSlug: 'ceramic-mug' }));

  return {
    products, categories, cart, shippingMethods, paymentMethods, customer, addresses: [address], orders, subscriptions, reviews,
    wishlist: [byId['fx-p2'], byId['fx-p10']],
    wallet: { balance: money(5000), transactions: [{ id: 'fx-w1', amount: money(5000), note: tr(L('رصيد تجريبي', 'Sample credit')), createdAt: at(-20) }] },
    loyalty: { points: 240, value: money(1200), transactions: [{ id: 'fx-l1', points: 240, note: tr(L('نقاط تجريبية', 'Sample points')), createdAt: at(-20) }] },
    page: (slug) => ({ slug, title: tr(L('صفحة تجريبية', 'Sample page')), body: tr(PAGE_BODY), updatedAt: at(-30) }),
  };
}

const NOT_FOUND = new Set(['missing', 'not-found']);

/** Same surface as fs-server services for everything the storefront reads, backed only by fixtures. */
export function createPreviewServices(themes, themeId = null) {
  const fx = (opts) => createFixtures({ ...opts, themeId });
  return {
    themes,
    catalog: {
      async listProducts(_s, q = {}, opts) {
        let list = fx(opts).products;
        const cat = fx(opts).categories.find((c) => c.slug === q.category || c.id === q.category);
        if (q.ids?.length) list = list.filter((p) => q.ids.includes(p.id));
        if (q.category && cat) list = list.filter((p) => p.categoryIds.includes(cat.id));
        if (q.type) list = list.filter((p) => p.type === q.type);
        if (q.q) list = list.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(String(q.q).toLowerCase()));
        if (q.featured) list = [...list].sort((a, b) => b.featured - a.featured);
        const all = list.map((p) => p.price.amount);
        const priceRange = q.priceRange && all.length ? { min: { ...list[0].price, amount: Math.min(...all) }, max: { ...list[0].price, amount: Math.max(...all) } } : null;
        if (q.minPrice) list = list.filter((p) => p.price.amount >= Number(q.minPrice));
        if (q.maxPrice) list = list.filter((p) => p.price.amount <= Number(q.maxPrice));
        const pageSize = Number(q.pageSize ?? q.limit ?? 24);
        const page = Math.max(1, Number(q.page) || 1);
        return { items: list.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: list.length, ...(q.priceRange ? { priceRange } : {}) };
      },
      // Sections of the real theme copy may link to real slugs: show a sample product rather than a dead end.
      async getProduct(_s, slug, opts) { return NOT_FOUND.has(slug) ? null : fx(opts).products.find((p) => p.slug === slug) ?? fx(opts).products[0]; },
      async listCategories(_s, opts) { return fx(opts).categories; },
      async getPage(_s, slug, opts) { return NOT_FOUND.has(slug) ? null : fx(opts).page(slug); },
      async listReviews(_s, q = {}, opts) { const items = fx(opts).reviews.slice(0, q.limit ?? 10); return { items, page: 1, pageSize: items.length, total: items.length }; },
    },
    cart: { async get(_s, _x, opts) { return fx(opts).cart; }, async shippingMethods(_s, _x, opts) { return fx(opts).shippingMethods; },
      async paymentMethods(_s, _x, opts) { return fx(opts).paymentMethods; } },
    orders: {
      async list(_s, _c, opts) { const items = fx(opts).orders; return { items, page: 1, pageSize: 20, total: items.length }; },
      async get(_s, _c, number, opts) { return NOT_FOUND.has(number) ? null : fx(opts).orders.find((o) => o.number === number) ?? fx(opts).orders.find((o) => o.number === 'FX-1003'); },
    },
    // A preview shows no blog: articles are the merchant's own words, and sample ones would be mistaken for them.
    blog: { any: async () => false, list: async () => ({ items: [], page: 1, pageSize: 9, total: 0 }), get: async () => null, addresses: async () => [] },
    payments: { async methods(_s, opts) { return fx(opts).paymentMethods; } },
    subscriptions: { async list(_s, _c, opts) { return fx(opts).subscriptions; } },
    engagement: {
      async wishlist(_s, _c, opts) { return fx(opts).wishlist; }, async wallet(_s, _c, opts) { return fx(opts).wallet; },
      async loyalty(_s, _c, opts) { return fx(opts).loyalty; }, async addresses(_s, _c, opts) { return fx(opts).addresses; },
    },
  };
}
