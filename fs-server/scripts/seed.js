// Development data. `--reset` empties the whole database first; it refuses in production and on a database it did not create.
import fs from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config.js';
import { migrate } from '../db/migrate.js';
import { syncBuiltinThemes } from '../db/builtin-themes.js';
import { createPool } from '../db/pool.js';
import { createLogger } from '../lib/log.js';
import { hashPassword } from '../lib/crypto.js';
import { signWebhook } from '../providers/payments/sandbox.js';
import { createServices } from '../services/index.js';
import { refreshRating } from '../services/engagement.js';

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'seed-assets');
const PICTURES = path.join(ASSETS, '../../fs-assets/custom/demo');
export const PASSWORD = 'fs-dev-password';
const t = (ar, en) => ({ ar, en });
const p = (...xs) => xs.map((x) => `<p>${x}</p>`).join('');
const opt = (id, ar, en, values) => ({ id, name: t(ar, en), values: values.map(([vid, a, e, swatch]) => ({ id: vid, label: t(a, e), ...(swatch ? { swatch } : {}) })) });
const cross = (a, b, stock) => a.flatMap((x, i) => b.map((y, j) => ({ optionValueIds: [x, y], stock: stock[(i + j) % stock.length] })));

const DEMO = {
  store: { name: 'متجر ديمو', slug: 'demo', baseCurrency: 'SAR', defaultLocale: 'ar', country: 'SA' },
  settings: { description: t('منتجات مختارة وخدمات وباقات في مكان واحد.', 'Curated products, services and plans in one place.'), locales: ['ar', 'en'], currencies: [{ code: 'SAR', rate: 1 }, { code: 'USD', rate: 0.2667 }, { code: 'KWD', rate: 0.0819 }], tax: { rateBps: 1500, included: true, number: '' },
    contact: { email: 'hello@demo.test', phone: '+966500000000', city: 'الرياض' }, sandbox: true, loyalty: { enabled: true, pointsPerUnit: 1 },
    policies: { shipping: t(p('نجهّز الطلبات خلال يوم عمل واحد، ويصل التوصيل خلال ٢ إلى ٥ أيام عمل.'), p('Orders are prepared within one working day and delivered in 2 to 5 working days.')), returns: t(p('يمكن إرجاع المنتجات غير المستخدمة خلال ١٤ يومًا من الاستلام.', 'المنتجات الرقمية المسلّمة لا تُسترجع.'), p('Unused items can be returned within 14 days of delivery.', 'Delivered digital items cannot be returned.')), privacy: t(p('نستخدم بياناتك لتنفيذ طلبك فقط ولا نبيعها لأي طرف.'), p('We use your data only to fulfil your order and never sell it.')) } },
  logo: 'logo-demo.svg', theme: 'aurora', copyName: 'التصميم الأساسي',
  categories: [['home', 'المنزل', 'Home', 'lamp'], ['fashion', 'الأزياء', 'Fashion', 'shirt'], ['coffee', 'القهوة', 'Coffee', 'beans'], ['digital', 'منتجات رقمية', 'Digital', 'gift'], ['services', 'الخدمات والحجوزات', 'Services & bookings', 'consult'], ['plans', 'الاشتراكات', 'Subscriptions', 'box']],
  products: [
    { slug: 'linen-shirt', type: 'physical', cat: 'fashion', img: ['shirt'], title: t('قميص كتان بقصّة مريحة', 'Relaxed linen shirt'), description: t(p('كتان مغسول ناعم الملمس، بقصّة مريحة تناسب الأيام الحارة.') + '<ul><li>كتان ١٠٠٪</li><li>يُغسل على حرارة ٣٠</li></ul>', p('Soft washed linen in a relaxed cut for hot days.') + '<ul><li>100% linen</li><li>Machine wash at 30</li></ul>'), price: 18900, compareAt: 24900, featured: true, badge: t('الأكثر طلبًا', 'Bestseller'),
      options: [opt('size', 'المقاس', 'Size', [['s', 'صغير', 'S'], ['m', 'وسط', 'M'], ['l', 'كبير', 'L']]), opt('color', 'اللون', 'Color', [['sky', 'أزرق', 'Blue', '#557a9e'], ['sand', 'رملي', 'Sand', '#c9b08c']])], variants: cross(['s', 'm', 'l'], ['sky', 'sand'], [8, 14, 3, 0]) },
    { slug: 'running-shoes', type: 'physical', cat: 'fashion', img: ['shoes'], title: t('حذاء جري خفيف', 'Lightweight running shoes'), description: t(p('نعل مرن ووزن خفيف للجري اليومي.'), p('A flexible sole and low weight for daily runs.')), price: 32900, featured: true,
      options: [opt('shoe', 'المقاس', 'Size', [['40', '٤٠', '40'], ['42', '٤٢', '42'], ['44', '٤٤', '44']])], variants: [['40', 6], ['42', 9], ['44', 2]].map(([v, stock]) => ({ optionValueIds: [v], stock })) },
    { slug: 'leather-wallet', type: 'physical', cat: 'fashion', img: ['wallet'], title: t('محفظة جلد طبيعي', 'Leather wallet'), description: t(p('جلد طبيعي بخياطة يدوية وستة جيوب للبطاقات.'), p('Hand-stitched natural leather with six card slots.')), price: 14900, stock: 25 },
    { slug: 'table-lamp', type: 'physical', cat: 'home', img: ['lamp'], title: t('مصباح طاولة بإضاءة دافئة', 'Warm table lamp'), description: t(p('إضاءة دافئة قابلة للتعتيم لركن القراءة.'), p('Dimmable warm light for your reading corner.')), price: 21900, compareAt: 25900, stock: 12, featured: true },
    { slug: 'ceramic-mug', type: 'physical', cat: 'home', img: ['mug'], title: t('كوب خزف يدوي', 'Handmade ceramic mug'), description: t(p('خزف مصنوع يدويًا بسعة ٣٠٠ مل.'), p('Handmade stoneware, 300 ml.')), price: 6900, stock: 40 },
    { slug: 'coffee-beans', type: 'physical', cat: 'coffee', img: ['beans'], title: t('حبوب قهوة محمّصة ٢٥٠ جم', 'Roasted coffee beans 250 g'), description: t(p('تحميص متوسط بإيحاءات الشوكولاتة والتمر.'), p('Medium roast with notes of chocolate and dates.')), price: 5800, stock: 60, featured: true },
    { slug: 'gift-card', type: 'digital', cat: 'digital', img: ['gift'], title: t('بطاقة هدية رقمية ١٠٠ ريال', 'Digital gift card, 100 SAR'), description: t(p('يصلك الرمز في صفحة الطلب فور تأكيد الدفع.'), p('The code appears on your order page as soon as payment is confirmed.')), price: 10000, digital: { kind: 'code' }, codes: 20, featured: true, badge: t('تسليم فوري', 'Instant delivery') },
    { slug: 'home-organising-guide', type: 'digital', cat: 'digital', img: ['ebook'], title: t('دليل تنظيم المنزل (PDF)', 'Home organising guide (PDF)'), description: t(p('خطة عملية من أربعة أسابيع مع قوائم جاهزة للطباعة.'), p('A practical four-week plan with printable checklists.')), price: 3900, digital: { kind: 'link', url: 'https://downloads.example.com/home-organising-guide.pdf' } },
    { slug: 'logo-design', type: 'service', cat: 'services', img: ['design'], title: t('تصميم شعار', 'Logo design'), description: t(p('ثلاثة مقترحات أولية وجولتا تعديل وملفات مفتوحة.'), p('Three first concepts, two revision rounds and source files.')), price: 75000,
      fields: [{ id: 'brand', label: t('اسم النشاط', 'Business name'), type: 'text', required: true }, { id: 'notes', label: t('ملاحظات عن الأسلوب المطلوب', 'Notes about the style you want'), type: 'textarea', required: false }] },
    { slug: 'home-cleaning', type: 'service', cat: 'services', img: ['cleaning'], title: t('تنظيف منزلي شامل', 'Full home cleaning'), description: t(p('فريق من شخصين لمدة أربع ساعات مع المواد.'), p('A team of two for four hours, supplies included.')), price: 28000, fields: [{ id: 'district', label: t('الحي', 'District'), type: 'text', required: true }] },
    { slug: 'consultation', type: 'booking', cat: 'services', img: ['consult'], title: t('جلسة استشارية ٦٠ دقيقة', '60-minute consultation'), description: t(p('جلسة فردية عن بُعد. اختر الموعد المناسب وسنرسل التفاصيل بعد الدفع.'), p('One-to-one remote session. Pick a time; details follow after payment.')), price: 25000, featured: true, slots: { days: 10, hours: [10, 13, 17], minutes: 60, capacity: 1 } },
    { slug: 'photo-workshop', type: 'booking', cat: 'services', img: ['camera'], title: t('ورشة تصوير للمبتدئين', 'Beginner photography workshop'), description: t(p('ورشة حضورية لمجموعة صغيرة.'), p('An in-person workshop for a small group.')), price: 19000, slots: { days: 3, hours: [16], minutes: 180, capacity: 8 } },
    { slug: 'coffee-box', type: 'subscription', cat: 'plans', img: ['box'], title: t('صندوق القهوة', 'Coffee box'), description: t(p('محاصيل مختارة تتجدد كل دورة.'), p('Selected lots, refreshed every cycle.')), price: 9900, featured: true, badge: t('وفّر مع السنوي', 'Save yearly'),
      plan: { interval: 'month', intervalCount: 1, features: [t('محصولان مختاران', 'Two selected lots'), t('بطاقة نكهات', 'Tasting card'), t('إلغاء في أي وقت', 'Cancel any time')] },
      options: [opt('term', 'المدة', 'Term', [['m1', 'شهري', 'Monthly'], ['m3', 'كل ٣ أشهر', 'Every 3 months'], ['y1', 'سنوي', 'Yearly']])],
      variants: [{ optionValueIds: ['m1'], price: null, interval: 'month', intervalCount: 1 }, { optionValueIds: ['m3'], price: 26900, interval: 'month', intervalCount: 3 }, { optionValueIds: ['y1'], price: 94900, interval: 'year', intervalCount: 1 }] },
    { slug: 'fitness-plan', type: 'subscription', cat: 'plans', img: ['fitness'], title: t('برنامج تدريب منزلي', 'Home training programme'), description: t(p('خطة أسبوعية وتمارين مصوّرة ومتابعة.'), p('A weekly plan, video exercises and follow-up.')), price: 14900, plan: { interval: 'month', intervalCount: 1, features: [t('خطة أسبوعية جديدة', 'New weekly plan'), t('متابعة عبر الرسائل', 'Follow-up by message')] } },
    { slug: 'media-library-pass', type: 'subscription', cat: 'plans', img: ['media'], title: t('عضوية مكتبة الوسائط', 'Media library pass'), description: t(p('حساب خاص بك يظهر على صفحة الطلب، ويستمر نفسه عند التجديد.'), p('Your own account appears on the order page and stays the same when you renew.')), price: 3900, plan: { interval: 'month', intervalCount: 1, features: [t('حساب خاص', 'Private account'), t('تجديد دون تغيير البيانات', 'Renew and keep your details')] },
      digital: { kind: 'code', renewal: 'extend', fields: [{ id: 'username', label: t('اسم المستخدم', 'User name') }, { id: 'password', label: t('كلمة المرور', 'Password'), secret: true }, { id: 'host', label: t('الخادم', 'Server') }] },
      codes: Array.from({ length: 12 }, (_, n) => ({ username: `demo-user-${n + 1}`, password: `demo-pass-${n + 1}`, host: 'media.example.com' })) },
    { slug: 'photo-presets', type: 'digital', cat: 'digital', img: ['presets'], title: t('مفتاح حزمة فلاتر الصور', 'Photo presets licence'), description: t(p('مفتاح يصدر باسمك.'), p('A licence key issued for you.')), price: 5900, digital: { kind: 'code' }, stockPolicy: 'manual', deliveryEstimate: t('خلال ٢٤ ساعة من تأكيد الدفع', 'Within 24 hours of payment confirmation') },
  ],
  manualMethods: [{ id: 'bank_transfer', enabled: true, config: { accounts: [{ bankName: 'بنك تجريبي', accountName: 'متجر ديمو', iban: 'SA0380000000608010167519' }], instructions: t('اكتب رقم الطلب في خانة الملاحظات. هذا حساب تجريبي، لا تحوّل إليه.', 'Write the order number in the transfer note. This is a sample account, do not send money to it.'), expiryHours: 48 } },
    { id: 'cod', enabled: true, config: { fee: 1500, countries: ['SA'] } }],
  coupons: [{ code: 'WELCOME10', type: 'percent', value: 1000, maxDiscount: 10000, perCustomerLimit: 1 }, { code: 'SHIPFREE', type: 'free_shipping', minSubtotal: 15000 }, { code: 'SAVE25', type: 'fixed', value: 2500, minSubtotal: 20000 }],
  shipping: [{ name: t('توصيل قياسي', 'Standard delivery'), description: t('خلال ٢ إلى ٥ أيام عمل', 'In 2 to 5 working days'), price: 2500, freeOver: 30000, countries: ['SA'], minDays: 2, maxDays: 5 }, { name: t('توصيل سريع', 'Express delivery'), description: t('الرياض وجدة خلال يوم', 'Riyadh and Jeddah, next day'), price: 4500, countries: ['SA'], cities: ['الرياض', 'جدة', 'Riyadh', 'Jeddah'], minDays: 1, maxDays: 1, sort: 1 }, { name: t('شحن دول الخليج', 'GCC shipping'), price: 6500, countries: ['AE', 'KW', 'QA', 'BH', 'OM'], minDays: 4, maxDays: 8, sort: 2 }],
  pages: [{ slug: 'about', title: t('من نحن', 'About us'), body: t(p('متجر تجريبي يعرض إمكانات المنصة: منتجات مادية ورقمية وخدمات وحجوزات واشتراكات.'), p('A sample store that shows what the platform can do: physical and digital products, services, bookings and subscriptions.')) }],
  articles: [
    { slug: 'store-coffee-beans', status: 'published', picture: 'coffee', author: 'سارة العتيبي', title: t('كيف تحفظ حبوب القهوة طازجة', 'How to keep coffee beans fresh'), summary: t('أربع عادات بسيطة تحفظ الطعم أسابيع أطول.', 'Four small habits that keep the taste for weeks longer.'),
      body: t('<p>الهواء والضوء والحرارة والرطوبة هي ما يفسد القهوة. أبعدها عن الأربعة وستبقى نكهتها أطول.</p><h2>الوعاء أولًا</h2><p>استخدم وعاءً محكم الإغلاق لا يمرّ منه الضوء، وضعه في خزانة بعيدة عن الفرن.</p><h2>اطحن عند الحاجة</h2><ul><li>اطحن ما يكفي كوبك فقط.</li><li>اشترِ كمية تكفي أسبوعين أو ثلاثة.</li><li>لا تضع الحبوب في الثلاجة، فهي تمتص الرطوبة والروائح.</li></ul>', '<p>Air, light, heat and damp are what spoil coffee. Keep it away from all four and the taste lasts longer.</p><h2>Start with the jar</h2><p>Use a tight jar that lets no light in, and keep it in a cupboard away from the oven.</p><h2>Grind when you need it</h2><ul><li>Grind only enough for your cup.</li><li>Buy what you will drink in two or three weeks.</li><li>Keep beans out of the fridge: they take in damp and smells.</li></ul>') },
    { slug: 'warm-light-at-home', status: 'published', picture: 'lamp', author: 'خالد المطيري', title: t('إضاءة دافئة لغرفة المعيشة', 'Warm light for the living room'), summary: t('أين تضع المصباح، وأي درجة لون تختار.', 'Where to put the lamp and which colour of light to choose.'),
      body: t('<p>مصباح واحد في السقف يضيء الغرفة كلها بالتساوي، لذلك تبدو مسطحة. وزّع الضوء على مستويات مختلفة.</p><h2>اختر الدرجة</h2><p>درجة 2700 كلفن مريحة للمساء، و4000 كلفن أنسب للعمل.</p>', '<p>One ceiling light covers the whole room evenly, so the room looks flat. Spread the light over different heights.</p><h2>Choose the colour</h2><p>2700 K is restful in the evening. 4000 K suits work better.</p>') },
    { slug: 'care-for-linen', status: 'published', title: t('العناية بقماش الكتان', 'Looking after linen'), summary: t('الغسيل والكي والتخزين في دقيقة.', 'Washing, ironing and storing it, in a minute.'),
      body: t('<p>اغسل الكتان بماء فاتر وجففه في الظل، واكوه وهو رطب قليلًا.</p>', '<p>Wash linen in lukewarm water, dry it in the shade and iron it while it is still slightly damp.</p>') },
    { slug: 'gift-ideas', title: t('أفكار للهدايا', 'Gift ideas'), summary: t('مسودة لم تُنشر.', 'A draft that is not published.') },
  ],
  reviews: [['linen-shirt', 'سارة', 5, 'القماش ناعم والمقاس مضبوط.'], ['linen-shirt', 'خالد', 4, 'جودة ممتازة، التوصيل أخذ أربعة أيام.'], ['coffee-beans', 'نورة', 5, 'طعم متوازن ورائحة رائعة.'], ['table-lamp', 'فهد', 5, 'إضاءة هادئة ومناسبة للقراءة.'], ['gift-card', 'ريم', 5, 'وصلني الرمز مباشرة بعد الدفع.'], ['consultation', 'عبدالله', 4, 'جلسة مفيدة ومنظمة.'], ['ceramic-mug', 'هند', 5, 'أجمل من الصورة.'], ['coffee-box', 'ماجد', 5, 'اختيارات مختلفة كل شهر.']],
};
const ATLAS = {
  store: { name: 'Atlas Goods', slug: 'atlas', baseCurrency: 'USD', defaultLocale: 'en', country: 'US' },
  settings: { description: t('أدوات يومية بتصميم بسيط.', 'Everyday gear, simply designed.'), locales: ['en', 'ar'], currencies: [{ code: 'USD', rate: 1 }, { code: 'EUR', rate: 0.92 }], tax: { rateBps: 800, included: false, number: '' }, contact: { email: 'hello@atlas.test' }, sandbox: true,
    policies: { shipping: t(p('نشحن خلال يومي عمل.'), p('We ship within two working days.')), returns: t(p('إرجاع خلال ٣٠ يومًا.'), p('30-day returns on unused items.')) } },
  logo: 'logo-atlas.svg', theme: 'mono', copyName: 'Main design',
  categories: [['carry', 'حقائب', 'Carry', 'backpack'], ['home', 'المنزل', 'Home', 'lamp'], ['learn', 'تعلّم', 'Learn', 'ebook'], ['membership', 'العضوية', 'Membership', 'box']],
  products: [
    { slug: 'day-pack', type: 'physical', cat: 'carry', img: ['backpack'], title: t('حقيبة يومية', 'Day pack'), description: t(p('سعة ١٨ لترًا بقماش معاد تدويره.'), p('18 litres, recycled fabric, padded laptop sleeve.')), price: 8900, compareAt: 11000, featured: true, badge: t('جديد', 'New'), options: [opt('color', 'اللون', 'Color', [['ink', 'فحمي', 'Ink', '#262d37'], ['sage', 'زيتي', 'Sage', '#5d7f69']])], variants: [{ optionValueIds: ['ink'], stock: 20 }, { optionValueIds: ['sage'], stock: 7 }] },
    { slug: 'steel-bottle', type: 'physical', cat: 'carry', img: ['bottle'], title: t('قارورة ستيل', 'Steel bottle'), description: t(p('تحفظ البرودة ٢٤ ساعة.'), p('Keeps drinks cold for 24 hours. 500 ml.')), price: 2800, stock: 80, featured: true },
    { slug: 'card-wallet', type: 'physical', cat: 'carry', img: ['wallet'], title: t('محفظة بطاقات', 'Card wallet'), description: t(p('ست بطاقات ونقود مطوية.'), p('Holds six cards and folded notes.')), price: 3900, stock: 30, featured: true },
    { slug: 'desk-lamp', type: 'physical', cat: 'home', img: ['lamp'], title: t('مصباح مكتب', 'Desk lamp'), description: t(p('ذراع قابلة للضبط.'), p('Adjustable, dimmable, warm to cool.')), price: 6400, stock: 15, featured: true },
    { slug: 'field-notes-ebook', type: 'digital', cat: 'learn', img: ['ebook'], title: t('كتاب ملاحظات الرحلات', 'Field notes, the e-book'), description: t(p('دليل رقمي قصير.'), p('A short digital guide to packing light.')), price: 1200, digital: { kind: 'link', url: 'https://downloads.example.com/field-notes.pdf' } },
    { slug: 'member-club', type: 'subscription', cat: 'membership', img: ['box'], title: t('عضوية أطلس', 'Atlas membership'), description: t(p('شحن مجاني وإصدارات مبكرة.'), p('Early releases and members-only pieces.')), price: 900, featured: true, plan: { interval: 'month', intervalCount: 1, features: [t('إصدارات مبكرة', 'Early releases'), t('أسعار خاصة', 'Member prices')] } },
  ],
  coupons: [{ code: 'WELCOME10', type: 'percent', value: 1000 }],
  shipping: [{ name: t('شحن قياسي', 'Standard shipping'), price: 600, freeOver: 7500, countries: ['US'], minDays: 3, maxDays: 6 }, { name: t('شحن دولي', 'International shipping'), price: 1900, countries: [], minDays: 7, maxDays: 14, sort: 1 }],
  pages: [{ slug: 'about', title: t('عن أطلس', 'About Atlas'), body: t(p('متجر تجريبي.'), p('A sample store in English and US dollars.')) }],
  reviews: [['day-pack', 'Maya', 5, 'Light, well organised, and it fits under the seat.'], ['steel-bottle', 'Jonas', 4, 'Does what it says. The lid takes some getting used to.'], ['desk-lamp', 'Priya', 5, 'Lovely light and a small footprint.']],
};

async function seedStore(sv, owner, merchant, def) {
  const s = await sv.store.create(def.store, owner, sv.auth.members), id = s.id;
  const img = {};
  for (const f of new Set([def.logo, ...def.categories.map((c) => `${c[3]}.webp`), ...def.products.flatMap((x) => x.img.map((i) => `${i}.webp`)), ...(def.articles ?? []).filter((x) => x.picture).map((x) => `${x.picture}.webp`)])) img[path.parse(f).name] = await sv.admin.uploads.create(id, await fs.readFile(path.join(f === def.logo ? ASSETS : PICTURES, f)), f, merchant);
  await sv.store.update(id, { ...def.settings, logo: img[def.logo.replace('.svg', '')].url, favicon: img[def.logo.replace('.svg', '')].url }, merchant);
  const cat = {};
  for (const [i, [slug, ar, en, pic]] of def.categories.entries()) cat[slug] = (await sv.admin.categories.create(id, { slug, title: t(ar, en), image: img[pic].url, sort: i }, merchant)).id;
  const bySlug = {};
  for (const [i, { cat: k, img: pics, codes, slots, ...body }] of def.products.entries()) {
    const x = await sv.admin.products.create(id, { ...body, sort: i, categoryIds: [cat[k]], images: pics.map((n) => ({ url: img[n].url, alt: body.title, width: 800, height: 800 })) }, merchant);
    bySlug[x.slug] = x;
    if (codes) await sv.admin.products.updateInventory(id, x.id, { codes: Array.isArray(codes) ? codes : Array.from({ length: codes }, (_, n) => `DEMO-GIFT-${String(n + 1).padStart(4, '0')}`) }, merchant);
    if (slots) for (let d = 1; d <= slots.days; d++) for (const h of slots.hours) {
      const a = new Date(); a.setUTCHours(h - 3, 0, 0, 0); a.setUTCDate(a.getUTCDate() + d);
      await sv.admin.bookingSlots.create(id, { productId: x.id, startsAt: a.toISOString(), endsAt: new Date(a.getTime() + slots.minutes * 60000).toISOString(), capacity: slots.capacity }, merchant);
    }
  }
  if (def.manualMethods) await sv.payments.settings.update(id, { manualMethods: def.manualMethods }, merchant);
  for (const x of def.coupons) await sv.admin.coupons.create(id, x, merchant);
  for (const x of def.shipping) await sv.admin.shippingMethods.create(id, x, merchant);
  for (const x of def.pages) await sv.admin.pages.create(id, x, merchant);
  for (const { picture, ...x } of def.articles ?? []) await sv.blog.admin.create(id, { ...x, cover: picture ? img[picture].url : null }, merchant);
  await sv.db.withStore(id, async (c) => {
    for (const [slug, author, rating, text] of def.reviews) await c.query("INSERT INTO reviews (store_id, product_id, author, rating, body, status, verified) VALUES ($1,$2,$3,$4,$5,'approved',false)", [id, bySlug[slug].id, author, rating, text]);
    for (const slug of new Set(def.reviews.map((r) => r[0]))) await refreshRating(c, bySlug[slug].id);
  });
  const market = await sv.themes.market(id), theme = market.find((m) => m.themeId === def.theme);
  if (theme) { const copy = await sv.themes.createCopy(id, { name: def.copyName, themeId: theme.themeId, version: theme.version }, merchant); await sv.themes.publish(id, copy.id, merchant); }
  else console.warn(`theme ${def.theme} is not available; ${def.store.slug} uses the platform default`);
  return { id, bySlug };
}

/** Real orders through the real services, including a signed sandbox webhook, so the dashboard has something to show. */
async function seedOrders(sv, { id, bySlug }) {
  const buyers = [['+966500000001', 'سارة العتيبي'], ['+966500000002', 'خالد المطيري']];
  const carts = [[['ceramic-mug', 2], ['coffee-beans', 1]], [['gift-card', 1]], [['coffee-box', 1]], [['table-lamp', 1]], [['media-library-pass', 1]], [['photo-presets', 1]], [['home-organising-guide', 1]], [['ceramic-mug', 1]]];
  const manual = { 6: 'bank_transfer', 7: 'cod' };   // 5 is paid but waits for a code
  const contact = { phone: '0500000001' };
  const methods = await sv.payments.methods(id);
  if (!methods.length) return;
  for (const [n, lines] of carts.entries()) {
    const [phone, name] = buyers[n % 2];
    const customer = await sv.db.withStore(id, async (c) => (await c.query('INSERT INTO customers (store_id, phone, name) VALUES ($1,$2,$3) ON CONFLICT (store_id, phone) DO UPDATE SET name = EXCLUDED.name RETURNING id', [id, phone, name])).rows[0]);
    const { session } = await sv.auth.createGuest(id);
    const as = { ...session, customerId: customer.id, customer: { id: customer.id, name, phone } };
    await sv.db.withStore(id, (c) => c.query('UPDATE sessions SET customer_id = $2 WHERE id = $1', [session.id, customer.id]));
    for (const [slug, quantity] of lines) await sv.cart.addItem(id, as, { productId: bySlug[slug].id, quantity, ...(bySlug[slug].variants.length ? { variantId: bySlug[slug].variants[0].id } : {}) }, { locale: 'ar' });
    const shipping = (await sv.cart.shippingMethods(id, as, { locale: 'ar', country: 'SA', city: 'الرياض' }))[0];
    const order = await sv.orders.create(id, as, `seed-order-${n}-000000`, { contact: { ...contact, phone, name }, address: { name, country: 'SA', city: 'الرياض', district: 'النرجس', street: 'شارع الأمير', phone }, shippingMethodId: shipping?.id ?? null, paymentMethod: manual[n] ?? methods[0].id }, { locale: 'ar' });
    if (manual[n] === 'bank_transfer') await sv.orders.submitTransfer(id, customer.id, order.body.number, { reference: 'TRX-100200', senderName: name });
    if (manual[n]) continue;   // both wait for the merchant to confirm
    if (n === 3) continue;   // one order stays unpaid and expires on its own
    const pay = await sv.payments.create(id, as, `seed-payment-${n}-0000`, { orderNumber: order.body.number });
    const { raw } = await sv.payments.sandboxEvent(id, customer.id, pay.body.id, 'paid');
    await sv.payments.handleWebhook('sandbox', raw, { 'x-fs-signature': signWebhook(raw, sv.payments.sandboxSecret(id)) });
  }
}

export async function seed(config, { reset = false, orders = true, log = console.log } = {}) {
  if (config.production) throw new Error('refusing to seed a production database');
  const admin = new pg.Client({ connectionString: config.adminDbUrl });
  if (reset && await admin.connect().then(() => true, () => false)) {
    try {
      // Only ever empties a database this platform created.
      const { rows: [r] } = await admin.query("SELECT to_regclass('public.schema_migrations') IS NOT NULL AS ours, (SELECT count(*) FROM pg_tables WHERE schemaname = 'public')::int AS tables");
      if (r.tables && !r.ours) throw new Error(`"${config.dbName}" is not a platform database; refusing to reset it`);
      const stores = r.ours ? (await admin.query('SELECT id FROM stores').catch(() => ({ rows: [] }))).rows : [];
      await admin.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
      for (const { id } of stores) await fs.rm(path.join(config.uploadDir, id), { recursive: true, force: true });
    } finally { await admin.end(); }
  }
  await migrate(config, { log });
  await syncBuiltinThemes(config, { log });
  const c = new pg.Client({ connectionString: config.adminDbUrl }); await c.connect();
  const users = {};
  try {
    if ((await c.query("SELECT 1 FROM stores WHERE slug IN ('demo','atlas')")).rowCount) { log('already seeded (use --reset to start over)'); return false; }
    for (const [email, name, role] of [['owner@fs.test', 'Platform owner', 'platform_owner'], ['merchant@demo.test', 'تاجر ديمو', null], ['designer@demo.test', 'مصمم ديمو', null], ['support@demo.test', 'دعم ديمو', null], ['merchant@atlas.test', 'Atlas merchant', null]]) {
      const { rows: [u] } = await c.query('INSERT INTO users (email, name, password_hash, platform_role) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash RETURNING id', [email, name, await hashPassword(PASSWORD), role]);
      users[email] = { id: u.id, name, platformRole: role };
    }
  } finally { await c.end(); }
  const pool = createPool(config);
  try {
    const sv = createServices(pool, { config, log: createLogger('error') }), owner = users['owner@fs.test'];
    const demo = await seedStore(sv, owner, users['merchant@demo.test'], DEMO), atlas = await seedStore(sv, owner, users['merchant@atlas.test'], ATLAS);
    // Demo accounts already have a password, so they join directly, with the migration role. Real people accept an invitation.
    const root = new pg.Client({ connectionString: config.adminDbUrl }); await root.connect();
    try {
      for (const [store, email, role] of [[demo, 'merchant@demo.test', 'merchant'], [demo, 'designer@demo.test', 'designer'], [demo, 'support@demo.test', 'support'], [atlas, 'merchant@atlas.test', 'merchant']]) await root.query('INSERT INTO store_members (store_id, user_id, role) VALUES ($1,$2,$3)', [store.id, users[email].id, role]);
    } finally { await root.end(); }
    if (orders) await seedOrders(sv, demo);
    log('seeded stores: demo, atlas');
    return { demo, atlas, users };
  } finally { await pool.end(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await seed(loadConfig(), { reset: process.argv.includes('--reset') });
