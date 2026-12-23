// Builds the fixtures through the public and admin APIs, the way a merchant and a shopper would:
//   <theme>-qa - copy of the demo catalogue for every theme that no seeded store uses, published through the admin API
//   poor   - copy of the demo catalogue with an unreadable palette
//   bare   - a store without any product, for empty states
//   a "every section" design of each theme, opened through a signed preview link
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, REPORT_DIR, ROOT, STATE_FILE } from './lib/env.js';
import { THEMES } from './lib/themes.js';
import { Client, download } from './lib/http.js';
import { NEWSLETTER_CONSENT_VERSION } from '../../fs-core/fs-sdk.js';
import { sectionSchemas, sectionTypes } from '../../fs-custom/sections.schema.js';

const MERCHANT = 'merchant@demo.test';
const SEEDED = { aurora: 'demo', mono: 'atlas' };
const PASSWORD = 'fs-dev-password';
export const POOR = { color_primary: '#ffe66b', color_on_primary: '#ffffff', color_secondary: '#f4f4a8', color_on_secondary: '#ffffff', color_background: '#ffffff', color_surface: '#fafafa', color_text: '#c9c9c9', color_muted: '#dedede', color_border: '#f2f2f2', color_success: '#b6f0c8', color_danger: '#ffc9c9', color_warning: '#fff0b3' };

async function adminLogin(email) {
  const c = new Client('admin');
  await c.post('/api/admin/v1/auth/login', { email, password: PASSWORD });
  const s = await c.get('/api/admin/v1/session');
  c.csrf = s.csrf;
  return Object.assign(c, { session: s });
}
const all = async (c, p) => (await c.get(`${p}${p.includes('?') ? '&' : '?'}pageSize=100`)).items;
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]));

async function upload(c, sid, bytes, name) { return c.request('POST', `/api/admin/v1/stores/${sid}/uploads`, bytes, { 'x-file-name': encodeURIComponent(name) }); }

/** The platform owner opens a store and invites its merchant; the membership starts when that merchant, signed in, accepts the link. */
async function openStore(owner, merchant, { slug, name }) {
  const store = await owner.post('/api/admin/v1/stores', { name, slug, baseCurrency: 'SAR', defaultLocale: 'ar', country: 'SA', merchantEmail: MERCHANT });
  const joined = await merchant.post('/api/admin/v1/auth/accept-invite', { token: store.invite.token });
  if (joined.storeId !== store.id) throw new Error(`the invitation opened ${joined.storeId}, not ${store.id}`);
  merchant.session = await merchant.get('/api/admin/v1/session');
  merchant.csrf = merchant.session.csrf;
  if (merchant.session.stores.find((s) => s.id === store.id)?.role !== 'merchant') throw new Error(`no merchant role in ${slug} after accepting`);
  return store;
}

/** A new store with the catalogue, shipping and settings of `source`. */
async function cloneStore(owner, c, source, { slug, name }) {
  const A = '/api/admin/v1/stores';
  const store = await openStore(owner, c, { slug, name });
  const to = `${A}/${store.id}`; const from = `${A}/${source}`;
  const files = new Map();
  const copyFile = async (url) => {
    if (!url) return null;
    if (!files.has(url)) files.set(url, (await upload(c, store.id, await download('demo', url), path.basename(url))).url);
    return files.get(url);
  };
  const s = await c.get(`${from}/settings`);
  await c.request('PATCH', `${to}/settings`, { ...pick(s, ['description', 'locales', 'currencies', 'tax', 'contact', 'policies', 'loyalty', 'sandbox']), logo: await copyFile(s.logo) });
  const categories = new Map();
  for (const x of await all(c, `${from}/categories`)) categories.set(x.id, (await c.post(`${to}/categories`, { ...pick(x, ['slug', 'title', 'sort']), image: await copyFile(x.image?.url ?? x.image) })).id);
  for (const x of (await all(c, `${from}/products`)).sort((a, b) => a.sort - b.sort)) {
    const images = [];
    for (const i of x.images) images.push({ ...i, url: await copyFile(i.url) });
    const made = await c.post(`${to}/products`, {
      ...pick(x, ['slug', 'type', 'title', 'description', 'price', 'compareAt', 'options', 'plan', 'digital', 'fields', 'featured', 'badge', 'sort', 'stock']), images, categoryIds: x.categoryIds.map((k) => categories.get(k)).filter(Boolean),
      variants: x.variants.map((v) => pick(v, ['optionValueIds', 'price', 'stock', 'interval', 'intervalCount'])),
    });
    if (x.type === 'digital' && x.digital?.kind === 'code') await c.request('PATCH', `${to}/products/${made.id}/inventory`, { codes: ['QA-1', 'QA-2', 'QA-3', 'QA-4'] });
    if (x.type === 'booking') for (let d = 1; d <= 3; d += 1) {
      const at = new Date(Date.now() + d * 864e5); at.setUTCMinutes(0, 0, 0);
      await c.post(`${to}/booking-slots`, { productId: made.id, startsAt: at.toISOString(), endsAt: new Date(+at + 36e5).toISOString(), capacity: 5 });
    }
  }
  for (const x of await all(c, `${from}/shipping-methods`)) await c.post(`${to}/shipping-methods`, pick(x, ['name', 'description', 'price', 'freeOver', 'countries', 'cities', 'minDays', 'maxDays', 'sort']));
  for (const x of await all(c, `${from}/pages`)) await c.post(`${to}/pages`, pick(x, ['slug', 'title', 'body']));
  for (const x of (await all(c, `${from}/articles`)).reverse()) { const full = await c.get(`${from}/articles/${x.id}`); await c.post(`${to}/articles`, { ...pick(full, ['slug', 'title', 'summary', 'body', 'author', 'status']), cover: await copyFile(full.cover) }); }
  return store;
}

async function makeCopy(c, sid, themeId, { name, change, publish }) {
  const base = `/api/admin/v1/stores/${sid}/themes`;
  const theme = (await c.get(`${base}/market`)).items.find((t) => t.themeId === themeId);
  let copy = await c.post(`${base}/copies`, { name, themeId, version: theme.version });
  if (change) {
    copy = await c.get(`${base}/copies/${copy.id}`);
    const next = change(copy);
    copy = { ...copy, ...await c.request('PUT', `${base}/copies/${copy.id}`, { name, settings: next.settings ?? copy.settings, sections: next.sections ?? copy.sections, revision: copy.revision }) };
  }
  if (publish) await c.post(`${base}/copies/${copy.id}/publish`, {}, { 'idempotency-key': `qa-publish-${copy.id}` });
  return copy;
}

const T = (ar, en) => ({ ar, en });
/** One instance of every section type, with images and an autoplaying slider, valid for the shared schema. */
function everySection(image) {
  const extra = {
    hero: { layout: 'full', image, text: T('نص تعريفي قصير فوق الصورة.', 'A short introduction over the picture.'), primary_label: T('تسوّق', 'Shop'), primary_url: '/products', secondary_label: T('الباقات', 'Plans'), secondary_url: '/plans', points: [{ text: T('توصيل سريع', 'Fast delivery') }] },
    slider: { title: T('عروض', 'Offers'), autoplay: true, interval: 4, slides: [1, 2, 3].map((n) => ({ image, title: T(`عرض ${n}`, `Offer ${n}`), text: T('وصف العرض', 'About the offer'), label: T('التفاصيل', 'Details'), url: '/products' })) },
    banner: { title: T('تشكيلة جديدة', 'New collection'), text: T('قطع مختارة', 'Selected pieces'), image, label: T('شاهدها', 'See it'), url: '/products' },
    'promo-banner': { text: T('خصم على أول طلب', 'Off your first order'), code: 'WELCOME10', label: T('ابدأ', 'Start'), url: '/products' },
    'custom-section': { title: T('قصتنا', 'Our story'), body: T('<p>نص غني مع <a href="/products">رابط</a>.</p>', '<p>Rich text with <a href="/products">a link</a>.</p>'), image, label: T('المزيد', 'More'), url: '/pages/about' },
    landing: { title: T('صفحة هبوط', 'Landing'), text: T('نص', 'Text'), image, label: T('اطلب', 'Order'), url: '/products' },
    'booking-cta': { title: T('احجز', 'Book'), text: T('مواعيد متاحة', 'Open times'), image, label: T('احجز الآن', 'Book now'), url: '/products', hours: T('٩ - ٥', '9 - 5'), phone: '+966500000000' },
    testimonials: { title: T('آراء العملاء', 'What customers say'), source: 'manual', items: [1, 2, 3].map((n) => ({ quote: T(`وصل الطلب في موعده، والتغليف مرتب ${n}.`, `The order came on time and well packed ${n}.`), name: T('سارة', 'Sara'), role: T('عميلة', 'Customer') })) },
    faq: { title: T('أسئلة', 'Questions'), items: [1, 2].map((n) => ({ question: T(`سؤال ${n}؟`, `Question ${n}?`), answer: T('<p>جواب قصير.</p>', '<p>A short answer.</p>') })), ask_title: T('لم تجد جوابك؟', 'Still wondering?'), ask_text: T('اكتب لنا.', 'Write to us.'), ask_label: T('تواصل معنا', 'Contact us'), ask_url: '/contact' },
    stats: { title: T('أرقامنا', 'In numbers'), items: [{ value: '1,240', label: T('طلب هذا العام', 'orders this year'), before: T('620', '620'), now: T('1240', '1240') }, { value: '4.9', label: T('متوسط التقييم', 'average rating'), points: '3,4,4.5,4.9' }, { value: '48h', label: T('مدة التوصيل', 'delivery time') }], more_label: T('التفاصيل', 'Details'), more_url: '/pages/about' },
    'big-quote': { quote: T('وصل الطلب في موعده والقهوة طازجة فعلًا.', 'The order came on time and the coffee is really fresh.'), phrase: T('طازجة فعلًا', 'really fresh'), name: T('نورة', 'Noura'), role: T('عميلة', 'Customer'), photo: image, facts: [{ value: T('3', '3'), label: T('طلبات', 'orders') }, { value: T('5', '5'), label: T('نجوم', 'stars') }] },
    'newsletter-band': { text: T('رسالة واحدة في الشهر.', 'One message a month.'), code: 'WELCOME10', shimmer: true, trace: true },
    'contact-form': { eyebrow: T('الدعم', 'Support'), text: T('نقرأ كل رسالة.', 'We read every message.'), reply: T('نرد خلال يوم', 'We reply within a day'), address: T('الرياض', 'Riyadh'), hours: T('٩ - ٥', '9 - 5'), ask_phone: true, topic_label: T('الموضوع', 'Topic'), topics: [{ text: T('طلب', 'An order') }, { text: T('منتج', 'A product') }] },
    'contact-bubble': { reply: T('نرد خلال يوم', 'We reply within a day'), links: [{ label: T('تتبع طلب', 'Track an order'), url: '/orders' }] },
    'logo-marquee': { title: T('علامات نبيعها', 'Brands we sell'), items: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'].map((x, i) => ({ name: T(x, x), note: T(i ? '' : 'جديد', i ? '' : 'New') })) },
    'link-page': { handle: '@sample', text: T('كل روابطنا', 'All our links'), contacts: true, items: [{ icon: 'gift', label: T('الهدايا', 'Gifts'), url: '/products' }, { icon: 'chat', label: T('راسلنا', 'Write to us'), url: '/contact' }] },
    'cookie-note': { label: T('السياسة', 'Policy'), url: '/pages/shipping' },
  };
  return sectionTypes.filter((t) => sectionSchemas[t].slots.includes('home.main')).map((type, i) => ({ id: `qa-${type}-${i}`, type, slot: 'home.main', hidden: false, settings: extra[type] ?? {} }));
}

const PHONES = { full: '555000111', fresh: '555000222' };
async function signIn(host, national) {
  const c = new Client(host);
  c.csrf = (await c.get('/api/v1/session')).csrf;
  const challenge = await c.post('/api/v1/auth/otp/request', { phone: `+966${national}` });
  const r = await c.post('/api/v1/auth/otp/verify', { challengeId: challenge.challengeId, code: challenge.devCode });
  c.csrf = r.csrf;
  return c;
}
/** The link that a merchant copies into a newsletter. */
async function unsubscribeLink(by, host, id) {
  const visitor = new Client(host);
  visitor.csrf = (await visitor.get('/api/v1/session')).csrf;
  await visitor.post('/api/v1/newsletter', { email: 'reader@example.com', consentVersion: NEWSLETTER_CONSENT_VERSION });
  return new URL((await all(by, `/api/admin/v1/stores/${id}/newsletter`))[0].unsubscribeUrl).searchParams.get('token');
}
async function shoppers(host, products) {
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
  const line = (p, quantity = 1) => ({ productId: p.id, quantity, ...(p.variants.length ? { variantId: (p.variants.find((v) => v.stock !== 0) ?? p.variants[0]).id } : {}) });
  const physical = products.filter((p) => p.type === 'physical' && !p.variants.length);
  const fill = async (c) => { await c.post('/api/v1/cart/items', line(physical[0], 2)); await c.post('/api/v1/cart/items', line(products.find((p) => p.type === 'physical' && p.variants.length) ?? physical[1])); };

  const guest = new Client(host);
  guest.csrf = (await guest.get('/api/v1/session')).csrf;
  await fill(guest);

  const full = await signIn(host, PHONES.full);
  await full.request('PATCH', '/api/v1/account', { name: 'سارة العتيبي', email: 'sara@example.com' });
  const country = host === 'atlas' ? 'US' : 'SA';
  const address = await full.post('/api/v1/addresses', { name: 'سارة العتيبي', phone: `+966${PHONES.full}`, country, city: country === 'US' ? 'Austin' : 'الرياض', district: 'النرجس', street: 'King Fahd Road 12', postalCode: '13322', ...(country === 'US' ? { region: 'TX' } : {}) });
  const method = (await full.get('/api/v1/store')).paymentMethods[0].id;
  const order = async (items, pay) => {
    for (const i of items) await full.post('/api/v1/cart/items', i);
    const shipping = (await full.get('/api/v1/shipping/methods')).items?.[0];
    const key = () => `qa-${host}-${crypto.randomUUID()}`;
    const made = await full.post('/api/v1/orders', { contact: { name: 'سارة العتيبي', phone: `+966${PHONES.full}` }, addressId: address.id, ...(shipping && { shippingMethodId: shipping.id }), paymentMethod: method }, { 'idempotency-key': key() });
    if (pay) {
      const payment = await full.post('/api/v1/payments', { orderNumber: made.number }, { 'idempotency-key': key() });
      const body = Buffer.from(new URLSearchParams({ result: 'paid', csrf: full.csrf }).toString());
      await full.request('POST', `/sandbox-pay/${payment.id}`, body, { 'content-type': 'application/x-www-form-urlencoded' });
    }
    return made.number;
  };
  const sub = products.find((p) => p.type === 'subscription');
  const digital = products.find((p) => p.type === 'digital' && p.digital?.kind === 'link') ?? products.find((p) => p.type === 'digital');
  const paid = await order([line(physical[0]), line(digital), line(sub)], true);
  const unpaid = await order([line(physical[0])], false);
  const payment = await full.post('/api/v1/payments', { orderNumber: unpaid }, { 'idempotency-key': `qa-${host}-${crypto.randomUUID()}` });
  for (const p of products.slice(0, 3)) await full.post('/api/v1/wishlist', { productId: p.id });
  await fill(full);

  const fresh = await signIn(host, PHONES.fresh);
  return { guest: guest.storageState(), full: full.storageState(), fresh: fresh.storageState(), paid, unpaid, sandboxPayment: payment.id, products: { simple: physical[0].id, simpleSlug: physical[0].slug, variant: (products.find((p) => p.type === 'physical' && p.variants.length) ?? physical[0]).slug, booking: products.find((p) => p.type === 'booking')?.slug, service: products.find((p) => p.type === 'service')?.slug, subscription: sub.slug } };
}

export default async function setup() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.rmSync(path.join(REPORT_DIR, 'measured'), { recursive: true, force: true });
  fs.mkdirSync(path.join(REPORT_DIR, 'measured'), { recursive: true });
  const owner = await adminLogin('owner@fs.test');
  const m = await adminLogin(MERCHANT);
  const atlasMerchant = await adminLogin('merchant@atlas.test');
  const stores = Object.fromEntries((await owner.get('/api/admin/v1/stores')).items.map((s) => [s.slug, s.id]));
  const installed = fs.readdirSync(path.join(ROOT, 'fs-themes'), { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(ROOT, 'fs-themes', e.name, 'manifest.json'))).map((e) => e.name).sort();
  if (installed.join() !== [...THEMES].sort().join()) throw new Error(`lib/themes.js covers ${THEMES}, installed are ${installed}`);
  const copies = THEMES.filter((t) => !SEEDED[t]);
  for (const theme of copies) stores[theme] = (await cloneStore(owner, m, stores.demo, { slug: `${theme}-qa`, name: 'متجر تجريبي' })).id;
  stores.poor = (await cloneStore(owner, m, stores.demo, { slug: 'poor-qa', name: 'متجر باهت' })).id;
  stores.bare = (await openStore(owner, m, { slug: 'bare-qa', name: 'متجر فارغ' })).id;
  for (let n = 1; n <= 40; n += 1) await m.post(`/api/admin/v1/stores/${stores.pulse}/articles`, { title: T(`مقال رقم ${n}`, `Article ${n}`), summary: T('ملخص قصير.', 'A short summary.'), body: T('<p>نص.</p>', '<p>Text.</p>'), status: 'published' });
  for (const theme of copies) await makeCopy(m, stores[theme], theme, { name: theme, publish: true });
  const poorCopy = await makeCopy(m, stores.poor, 'aurora', { name: 'Poor palette', publish: true, change: (c) => ({ settings: { ...c.settings, ...POOR } }) });
  await makeCopy(m, stores.bare, 'aurora', { name: 'Bare', publish: true });

  const picture = await upload(m, stores.demo, fs.readFileSync(path.join(import.meta.dirname, 'fixtures', 'photo.png')), 'photo.png');
  const sink = {}; const sinkCopies = {};
  for (const theme of THEMES) {
    const copy = await makeCopy(m, stores.demo, theme, { name: `Every section ${theme}`, change: () => ({ sections: everySection(picture.url) }) });
    sinkCopies[theme] = copy.id;
    sink[theme] = new URL((await m.post(`/api/admin/v1/stores/${stores.demo}/themes/copies/${copy.id}/preview`)).url).search;
  }
  const shops = {};
  for (const [theme, host, id] of [...THEMES, 'poor'].map((t) => [t, SEEDED[t] ?? `${t}-qa`, stores[SEEDED[t] ?? t]])) {
    const by = theme === 'mono' ? atlasMerchant : m;
    const products = (await all(by, `/api/admin/v1/stores/${id}/products`)).sort((a, b) => a.sort - b.sort);
    shops[theme] = { host, id, defaultLocale: host === 'atlas' ? 'en' : 'ar', category: (await all(by, `/api/admin/v1/stores/${id}/categories`))[0].slug, article: (await all(by, `/api/admin/v1/stores/${id}/articles`)).find((x) => x.status === 'published')?.slug, unsubscribe: await unsubscribeLink(by, host, id), ...await shoppers(host, products) };
  }
  const writer = new Client('demo');
  writer.csrf = (await writer.get('/api/v1/session')).csrf;
  for (const n of [1, 2]) await writer.post('/api/v1/messages', { name: 'نورة الشمري', email: 'noura@example.com', topic: 'طلب', message: `متى يصل طلبي رقم ${n}؟\nشكرًا لكم.` });
  const demo = `/api/admin/v1/stores/${stores.demo}`;
  const admin = {
    owner: owner.storageState(), merchant: m.storageState(), sid: stores.demo, poorSid: stores.poor, poorCopy: poorCopy.id, bareSid: stores.bare, sinkCopies,
    product: (await all(m, `${demo}/products`)).find((p) => p.slug === 'linen-shirt').id, order: shops.aurora.paid, page: (await all(m, `${demo}/pages`))[0].id, article: (await all(m, `${demo}/articles`)).find((x) => x.status === 'published').id,
    copy: (await m.get(`${demo}/themes/copies`)).items.find((c) => !/^Every/.test(c.name)).id,
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify({ shops, admin, sink, bareHost: 'bare-qa' }, null, 1));
}
