/** Section catalogue without render functions: shared by server, storefront and admin. Pure data. */
export const SLOTS = Object.freeze([
  'header.start', 'header.end', 'footer.before', 'home.main', 'product.after-details', 'category.before-grid',
  'cart.before-items', 'cart.after-summary', 'checkout.before', 'order-confirmation.after', 'account.after',
]);

export const ICON_OPTIONS = Object.freeze([
  ['bolt', 'سريع', 'Fast'], ['shield', 'حماية', 'Protection'], ['truck', 'شحن', 'Delivery'], ['headset', 'دعم', 'Support'],
  ['clock', 'وقت', 'Time'], ['calendar', 'موعد', 'Calendar'], ['card', 'دفع', 'Payment'], ['refresh', 'استبدال', 'Returns'],
  ['lock', 'أمان', 'Security'], ['download', 'تحميل', 'Download'], ['gift', 'هدية', 'Gift'], ['box', 'منتج', 'Package'],
  ['chat', 'محادثة', 'Chat'], ['tag', 'عرض', 'Offer'], ['pin', 'موقع', 'Location'], ['user', 'عميل', 'Person'],
  ['screen', 'شاشة', 'Screen'], ['phone', 'جوال', 'Phone'], ['laptop', 'حاسب', 'Laptop'], ['leaf', 'طبيعي', 'Natural'],
  ['star', 'نجمة', 'Star'], ['heart', 'قلب', 'Heart'], ['check', 'صح', 'Check'],
].map(([value, ar, en]) => ({ value, label: { ar, en } })));

const L = (ar, en) => ({ ar, en });
const field = (id, type, ar, en, more = {}) => ({ id, type, label: L(ar, en), ...more });
const text = (id, ar, en, more) => field(id, 'text', ar, en, more);
const area = (id, ar, en, more) => field(id, 'textarea', ar, en, more);
const select = (id, ar, en, options, def, more = {}) => field(id, 'select', ar, en, {
  options: options.map(([value, a, e]) => ({ value, label: L(a, e) })), default: def ?? options[0][0], ...more,
});
const range = (id, ar, en, min, max, def, more = {}) => field(id, 'range', ar, en, { min, max, step: 1, default: def, ...more });
const icon = (def = 'check') => field('icon', 'select', 'الأيقونة', 'Icon', { options: ICON_OPTIONS, default: def });

const title = (ar = '', en = '') => text('title', 'العنوان', 'Title', { maxLength: 120, default: L(ar, en) });
/** Optional small label over a title; empty means it is not drawn. */
const eyebrow = () => text('eyebrow', 'وسم صغير فوق العنوان', 'Small label above the title', { maxLength: 40 });
const intro = () => area('text', 'النص', 'Text', { maxLength: 400 });
const link = (prefix = '', ar = 'الزر', en = 'Button', def = L('', ''), url = '') => [
  text(`${prefix}label`, `نص ${ar}`, `${en} label`, { maxLength: 40, default: def }),
  field(`${prefix}url`, 'url', `رابط ${ar}`, `${en} link`, { default: url }),
];
const tone = () => select('tone', 'خلفية القسم', 'Section background', [
  ['plain', 'خلفية المتجر', 'Store background'], ['surface', 'سطح', 'Surface'], ['brand', 'لون المتجر', 'Brand colour'],
]);
/** The pieces that stand on glass cards have no brand-coloured ground: the glass needs a quiet one behind it. */
const ground = () => select('tone', 'خلفية القسم', 'Section background', [['plain', 'خلفية المتجر', 'Store background'], ['surface', 'سطح', 'Surface']]);
const shimmer = () => field('shimmer', 'switch', 'لمعة تمر على العنوان مرة واحدة', 'Light passes once over the title', { default: false });
const trace = (ar = 'ضوء يدور حول البطاقة', en = 'Light runs around the card') => field('trace', 'switch', ar, en, { default: false });
const columns = (def = 4) => range('columns', 'الأعمدة على سطح المكتب', 'Columns on desktop', 2, 5, def);
const productSource = (withType = true) => [
  select('source', 'مصدر المنتجات', 'Products from', [
    ['latest', 'الأحدث', 'Latest'], ['featured', 'المميزة', 'Featured'], ['category', 'قسم محدد', 'A category'], ['manual', 'اختيار يدوي', 'Chosen by hand'],
  ]),
  field('category', 'category', 'القسم', 'Category', { required: true, conditions: [{ field: 'source', op: '=', value: 'category' }] }),
  field('products', 'products', 'المنتجات', 'Products', { max: 24, conditions: [{ field: 'source', op: '=', value: 'manual' }] }),
  ...(withType ? [select('product_type', 'نوع المنتج', 'Product type', [
    ['all', 'كل الأنواع', 'All types'], ['physical', 'مادي', 'Physical'], ['digital', 'رقمي', 'Digital'], ['service', 'خدمة', 'Service'], ['booking', 'حجز', 'Booking'], ['subscription', 'اشتراك', 'Subscription'],
  ], 'all', { conditions: [{ field: 'source', op: '!=', value: 'manual' }] })] : []),
  range('limit', 'أقصى عدد', 'Maximum items', 1, 24, 8, { conditions: [{ field: 'source', op: '!=', value: 'manual' }] }),
];

const PAGES = ['home.main', 'footer.before', 'product.after-details', 'category.before-grid', 'order-confirmation.after', 'account.after'];
const CART = [...PAGES, 'cart.before-items', 'cart.after-summary'];
// Nothing that leads the shopper away belongs next to payment: only reassurance does.
const CHECKOUT = [...CART, 'checkout.before'];

const section = (type, label, description, slots, fields, data) => ({ type, label, description, slots, fields, ...(data ? { data } : {}) });

const list = [
  section('hero', L('واجهة رئيسية', 'Hero'), L('أول ما يراه الزائر: عنوان وصورة وزر', 'First thing visitors see: headline, image, button'), ['home.main'], [
    text('title', 'العنوان', 'Title', { required: true, maxLength: 120, default: L('كل ما تحتاجه في مكان واحد', 'Everything you need in one place') }),
    eyebrow(), area('text', 'النص', 'Text', { maxLength: 300, default: L('', '') }),
    select('layout', 'التخطيط', 'Layout', [['split', 'نص بجانب صورة', 'Text beside image'], ['full', 'صورة عريضة ولوحة نص', 'Wide image with text panel'], ['center', 'نص في الوسط', 'Centred text'], ['numbers', 'عنوان كبير يسبق الأرقام', 'Large title that leads into numbers']]),
    field('image', 'image', 'الصورة', 'Image'),
    ...link('primary_', 'الزر الأساسي', 'Main button', L('تصفّح المنتجات', 'Browse products'), '/products'),
    ...link('secondary_', 'الزر الثاني', 'Second button'),
    field('points', 'items', 'نقاط قصيرة', 'Short points', { max: 4, fields: [text('text', 'النص', 'Text', { required: true, maxLength: 60 })] }),
  ]),
  section('slider', L('شرائح', 'Slider'), L('صور متتابعة مع زر إيقاف', 'Rotating images with a pause button'), ['home.main', 'category.before-grid'], [
    text('title', 'اسم الشرائح (لقارئ الشاشة)', 'Slider name (for screen readers)', { maxLength: 80 }),
    field('slides', 'items', 'الشرائح', 'Slides', { min: 1, max: 8, default: [{ image: null, title: L('عنوان الشريحة', 'Slide title'), text: L('', ''), label: L('', ''), url: '' }], fields: [
      field('image', 'image', 'الصورة', 'Image'), text('title', 'العنوان', 'Title', { maxLength: 100 }), area('text', 'النص', 'Text', { maxLength: 200 }), ...link(),
    ] }),
    field('autoplay', 'switch', 'تحريك تلقائي', 'Move automatically', { default: false }),
    range('interval', 'ثوانٍ بين الشرائح', 'Seconds between slides', 4, 15, 7, { conditions: [{ field: 'autoplay', op: '=', value: true }] }),
  ]),
  section('banner', L('بنر', 'Banner'), L('صورة عريضة برابط', 'Wide image with a link'), CART, [
    title(), eyebrow(), intro(), text('code', 'رمز الكوبون', 'Coupon code', { localized: false, maxLength: 32 }), field('image', 'image', 'الصورة', 'Image'), ...link(),
    select('size', 'الارتفاع', 'Height', [['md', 'متوسط', 'Medium'], ['sm', 'قصير', 'Short'], ['lg', 'طويل', 'Tall']]),
  ]),
  section('promo-banner', L('شريط عرض', 'Promo strip'), L('سطر واحد لعرض أو كوبون', 'One line for an offer or a coupon'), ['header.start', 'header.end', ...CART], [
    text('text', 'النص', 'Text', { required: true, maxLength: 140, default: L('وصلنا الجديد', 'New arrivals are in') }),
    field('more', 'items', 'رسائل إضافية تظهر بالتناوب', 'More messages, shown in turn', { max: 3, default: [], fields: [text('text', 'النص', 'Text', { required: true, maxLength: 90 })] }),
    text('code', 'رمز الكوبون', 'Coupon code', { localized: false, maxLength: 32 }), ...link('', 'الرابط', 'Link'),
    select('tone', 'اللون', 'Colour', [['ink', 'داكن', 'Ink'], ['primary', 'الأساسي', 'Primary'], ['secondary', 'الثانوي', 'Secondary'], ['surface', 'هادئ', 'Quiet']]),
  ]),
  section('category-grid', L('شبكة الأقسام', 'Category grid'), L('أقسام المتجر بالصور', 'Store categories with images'), PAGES, [
    title('تسوّق حسب القسم', 'Shop by category'), eyebrow(), intro(),
    field('categories', 'categories', 'الأقسام (اتركها فارغة لعرض الكل)', 'Categories (leave empty to show all)', { max: 12 }),
    select('layout', 'الشكل', 'Look', [['grid', 'بطاقات بالصور', 'Cards with pictures'], ['chips', 'أزرار في صف واحد', 'Pills in one row']]),
    range('limit', 'أقصى عدد', 'Maximum items', 2, 12, 6), { ...columns(3), conditions: [{ field: 'layout', op: '=', value: 'grid' }] }, tone(),
  ], 'categories'),
  section('product-grid', L('شبكة منتجات', 'Product grid'), L('منتجات في شبكة', 'Products in a grid'), CART, [
    title('منتجات مختارة', 'Selected products'), eyebrow(), intro(), ...productSource(), columns(4),
    ...link('more_', 'رابط عرض الكل', 'View all', L('عرض الكل', 'View all'), '/products'), tone(),
  ], 'products'),
  section('product-carousel', L('منتجات متحركة', 'Product carousel'), L('منتجات في صف قابل للسحب', 'Products in a scrollable row'), CART, [
    title('وصل حديثًا', 'New in'), eyebrow(), intro(), ...productSource(), ...link('more_', 'رابط عرض الكل', 'View all'), tone(),
  ], 'products'),
  section('plans', L('باقات الاشتراك', 'Subscription plans'), L('باقات بالمدة والسعر والمزايا', 'Plans with duration, price and features'), PAGES, [
    title('اختر باقتك', 'Choose your plan'), eyebrow(), intro(),
    field('products', 'products', 'الباقات (اتركها فارغة لعرض الكل)', 'Plans (leave empty to show all)', { max: 6 }),
    field('highlight', 'product', 'الباقة المميزة', 'Highlighted plan'),
    text('highlight_label', 'شارة الباقة المميزة', 'Highlight badge', { maxLength: 24, default: L('الأنسب لأغلب العملاء', 'Suits most customers'), conditions: [{ field: 'highlight', op: '!=', value: null }] }), tone(),
  ], 'plans'),
  section('plan-comparison', L('مقارنة الباقات', 'Plan comparison'), L('جدول يقارن مزايا الباقات', 'Table comparing plan features'), PAGES, [
    title('قارن بين الباقات', 'Compare plans'), eyebrow(), intro(),
    field('products', 'products', 'الباقات (اتركها فارغة لعرض الكل)', 'Plans (leave empty to show all)', { max: 4 }),
    field('highlight', 'product', 'الباقة المميزة', 'Highlighted plan'), text('highlight_label', 'شارة الباقة المميزة', 'Highlight badge', { maxLength: 24, conditions: [{ field: 'highlight', op: '!=', value: null }] }), tone(),
  ], 'plans'),
  section('platforms', L('المنصات والأجهزة', 'Platforms and devices'), L('ما يعمل عليه منتجك، أو العلامات التي تبيعها', 'What your product works on, or the brands you sell'), PAGES, [
    title('يعمل على أجهزتك', 'Works on your devices'), eyebrow(), intro(),
    field('items', 'items', 'المنصات', 'Platforms', { max: 12, default: [], fields: [
      text('name', 'الاسم', 'Name', { required: true, maxLength: 40 }), field('logo', 'image', 'الشعار', 'Logo'), icon('screen'), text('note', 'ملاحظة', 'Note', { maxLength: 80 }), field('url', 'url', 'الرابط', 'Link'),
    ] }), tone(),
  ]),
  section('features', L('مزايا', 'Features'), L('مزايا المتجر بأيقونات', 'Store benefits with icons'), CHECKOUT, [
    title('لماذا تشتري منا', 'Why buy from us'), eyebrow(), intro(),
    field('items', 'items', 'المزايا', 'Features', { max: 9, default: [], fields: [icon(), text('title', 'العنوان', 'Title', { required: true, maxLength: 60 }), area('text', 'النص', 'Text', { maxLength: 200 })] }),
    range('columns', 'الأعمدة على سطح المكتب', 'Columns on desktop', 2, 4, 3), trace('ضوء يدور حول البطاقة الأولى', 'Light runs around the first card'), tone(),
  ]),
  section('trust-bar', L('شريط الثقة', 'Trust bar'), L('وعود قصيرة في سطر واحد', 'Short promises in one row'), CHECKOUT, [
    field('items', 'items', 'العناصر', 'Items', { min: 1, max: 5, default: [
      { icon: 'lock', title: L('دفع آمن', 'Secure payment') }, { icon: 'headset', title: L('دعم من فريقنا', 'Support from our team') },
    ], fields: [icon('shield'), text('title', 'النص', 'Text', { required: true, maxLength: 40 }), text('text', 'سطر توضيحي', 'Second line', { maxLength: 80 })] }), tone(),
  ]),
  section('stats', L('أرقام', 'Numbers'), L('أرقام حقيقية عن متجرك', 'Real figures about your store'), PAGES, [
    title(), eyebrow(), intro(), field('items', 'items', 'الأرقام', 'Numbers', { max: 4, default: [], fields: [
      text('value', 'الرقم', 'Number', { required: true, localized: false, maxLength: 16 }), text('label', 'الوصف', 'Label', { required: true, maxLength: 60 }),
      text('before', 'الرقم من قبل (اختياري)', 'Figure before (optional)', { maxLength: 24 }), text('now', 'الرقم الآن (اختياري)', 'Figure now (optional)', { maxLength: 24, help: L('عند كتابة الرقمين يظهر شريطان بنسبتهما', 'With both figures, two bars are drawn to scale') }),
      text('points', 'أرقام خط الاتجاه، من الأقدم للأحدث', 'Trend figures, oldest first', { localized: false, maxLength: 200, help: L('ثلاثة أرقام على الأقل بينها فواصل', 'At least three, with commas between them') }),
    ] }), ...link('more_', 'رابط التفاصيل', 'Details link'), tone(),
  ]),
  section('steps', L('خطوات', 'Steps'), L('كيف يتم الطلب أو التسليم', 'How ordering or delivery works'), CART, [
    title('كيف يتم الطلب', 'How ordering works'), eyebrow(), intro(), field('items', 'items', 'الخطوات', 'Steps', { max: 6, default: [
      { title: L('اختر ما يناسبك', 'Choose what suits you'), text: L('', '') }, { title: L('أكمل الدفع', 'Complete payment'), text: L('', '') }, { title: L('استلم طلبك', 'Receive your order'), text: L('', '') },
    ], fields: [text('title', 'العنوان', 'Title', { required: true, maxLength: 60 }), area('text', 'النص', 'Text', { maxLength: 200 })] }), ...link(), tone(),
  ]),
  section('testimonials', L('آراء العملاء', 'Testimonials'), L('تقييمات المتجر المعتمدة أو اقتباسات تضيفها', 'Approved store reviews, or quotes you add'), PAGES, [
    title('آراء عملائنا', 'What customers say'), eyebrow(), intro(),
    select('source', 'المصدر', 'Source', [['reviews', 'تقييمات المتجر المعتمدة', 'Approved store reviews'], ['manual', 'أكتبها بنفسي', 'I write them']]),
    range('limit', 'أقصى عدد', 'Maximum items', 1, 12, 6, { conditions: [{ field: 'source', op: '=', value: 'reviews' }] }),
    field('items', 'items', 'الاقتباسات', 'Quotes', { max: 12, default: [], conditions: [{ field: 'source', op: '=', value: 'manual' }], fields: [
      area('quote', 'الاقتباس', 'Quote', { required: true, maxLength: 400 }), text('name', 'الاسم', 'Name', { required: true, maxLength: 60 }), text('role', 'الصفة', 'Role', { maxLength: 60 }),
    ] }), tone(),
  ], 'reviews'),
  section('faq', L('أسئلة شائعة', 'FAQ'), L('أسئلة وأجوبة قابلة للفتح', 'Questions that open to show answers'), CHECKOUT, [
    title('أسئلة شائعة', 'Common questions'), eyebrow(), intro(), field('items', 'items', 'الأسئلة', 'Questions', { max: 24, default: [], fields: [
      text('question', 'السؤال', 'Question', { required: true, maxLength: 160 }), field('answer', 'richtext', 'الجواب', 'Answer', { required: true, maxLength: 2000 }),
    ] }),
    text('ask_title', 'بطاقة التواصل: العنوان', 'Contact card: title', { maxLength: 60, help: L('تظهر البطاقة بعد كتابة العنوان', 'The card appears once it has a title') }), area('ask_text', 'بطاقة التواصل: النص', 'Contact card: text', { maxLength: 160 }),
    ...link('ask_', 'زر بطاقة التواصل', 'Contact card button', L('', ''), '/contact'), tone(),
  ]),
  section('rich-text', L('نص منسق', 'Rich text'), L('فقرات وعناوين وقوائم وروابط', 'Paragraphs, headings, lists and links'), CART, [
    title(), field('body', 'richtext', 'المحتوى', 'Content', { help: L('‏**عريض** و## عنوان و- قائمة و[نص](رابط)', '**bold**, ## heading, - list, [text](link)') }),
    select('align', 'المحاذاة', 'Alignment', [['start', 'البداية', 'Start'], ['center', 'الوسط', 'Centre']]), tone(),
  ]),
  section('custom-section', L('قسم مخصص', 'Custom section'), L('صورة ونص وزر بترتيبك', 'Image, text and button, arranged your way'), CART, [
    title('عنوان القسم', 'Section title'), field('body', 'richtext', 'المحتوى', 'Content'), field('image', 'image', 'الصورة', 'Image'),
    select('media_side', 'مكان الصورة', 'Image position', [['end', 'بعد النص', 'After the text'], ['start', 'قبل النص', 'Before the text']]), ...link(), trace('ضوء يدور حول القسم', 'Light runs around the section'), tone(),
  ]),
  section('landing', L('صفحة حملة', 'Campaign block'), L('عنوان ونقاط ومنتجات وزر لحملة واحدة', 'Headline, points, products and one button for a campaign'), ['home.main'], [
    text('title', 'العنوان', 'Title', { required: true, maxLength: 120, default: L('عرض لفترة محدودة', 'Limited-time offer') }), intro(), field('image', 'image', 'الصورة', 'Image'),
    field('points', 'items', 'النقاط', 'Points', { max: 6, default: [], fields: [text('text', 'النص', 'Text', { required: true, maxLength: 100 })] }),
    ...link('', 'الزر', 'Button', L('تسوّق العرض', 'Shop the offer'), '/products'),
    field('products', 'products', 'منتجات الحملة', 'Campaign products', { max: 8 }), text('note', 'ملاحظة صغيرة', 'Small note', { maxLength: 160 }),
  ], 'products'),
  section('services', L('الخدمات', 'Services'), L('خدماتك القابلة للطلب أو الحجز', 'Services people can order or book'), PAGES, [
    title('خدماتنا', 'Our services'), eyebrow(), intro(), ...productSource(false).map((f) => (f.id === 'limit' ? { ...f, default: 6 } : f)), columns(3), tone(),
  ], 'products'),
  section('booking-cta', L('دعوة للحجز', 'Booking call'), L('دعوة واضحة لحجز موعد', 'A clear call to book an appointment'), PAGES, [
    title('احجز موعدك', 'Book your appointment'), intro(), field('image', 'image', 'الصورة', 'Image'),
    ...link('', 'الزر', 'Button', L('اختر موعدًا', 'Choose a time'), '/products?type=booking'),
    text('hours', 'أوقات العمل', 'Opening hours', { maxLength: 80 }), text('phone', 'رقم الهاتف', 'Phone number', { localized: false, maxLength: 24 }),
  ]),
  section('big-quote', L('رأي عميل مميز', 'Featured quote'), L('كلام عميل واحد بخط كبير، ومعه أرقام إن وُجدت', 'One customer in large type, with figures if you have them'), PAGES, [
    area('quote', 'كلام العميل', 'Quote', { maxLength: 320, help: L('كلام حقيقي قاله عميل ووافق على نشره', 'Real words from a customer who agreed to be quoted') }),
    text('phrase', 'جملة مميزة من الكلام نفسه', 'Phrase to highlight, copied from the quote', { maxLength: 120 }),
    text('name', 'اسم العميل', 'Customer name', { maxLength: 60 }), text('role', 'الصفة', 'Role', { maxLength: 80 }), field('photo', 'image', 'الصورة', 'Photo'),
    field('facts', 'items', 'أرقام تحت الكلام', 'Figures under the quote', { max: 3, default: [], fields: [text('value', 'الرقم', 'Number', { required: true, maxLength: 24 }), text('label', 'الوصف', 'Label', { required: true, maxLength: 60 })] }), ground(),
  ]),
  section('newsletter-band', L('النشرة البريدية', 'Newsletter'), L('خانة بريد يشترك بها الزائر في نشرتك', 'An email field to join your newsletter'), PAGES, [
    title('اشترك في نشرتنا', 'Join our newsletter'), intro(), text('code', 'رمز كوبون يظهر تحت النص', 'Coupon code shown under the text', { localized: false, maxLength: 32 }),
    text('label', 'نص الزر', 'Button label', { maxLength: 24 }), shimmer(), trace(), ground(),
  ]),
  section('contact-form', L('نموذج تواصل', 'Contact form'), L('نموذج تصلك رسائله في لوحة التحكم، وبجانبه وسائل التواصل من إعدادات المتجر', 'A form whose messages reach your dashboard, beside the contact details from your store settings'), PAGES, [
    title('تواصل معنا', 'Contact us'), eyebrow(), intro(),
    text('reply', 'متى ترد عادة', 'When you usually reply', { maxLength: 60, help: L('اكتبه فقط إن كنت تلتزم به', 'Fill it in only if you keep to it') }),
    text('address', 'العنوان', 'Address', { maxLength: 120 }), text('hours', 'أوقات العمل', 'Opening hours', { maxLength: 80 }),
    field('ask_phone', 'switch', 'اطلب رقم الجوال أيضًا', 'Ask for a mobile number too', { default: false }),
    text('topic_label', 'سؤال اختيار الموضوع', 'Topic question', { maxLength: 60 }), field('topics', 'items', 'المواضيع', 'Topics', { max: 6, default: [], fields: [text('text', 'الموضوع', 'Topic', { required: true, maxLength: 40 })] }),
    text('label', 'نص الزر', 'Button label', { maxLength: 24 }), shimmer(), trace(), ground(),
  ]),
  section('contact-bubble', L('زر تواصل عائم', 'Floating contact button'), L('زر دائري في زاوية الشاشة يفتح بطاقة تواصل', 'A round button in the corner that opens a contact card'), ['home.main', 'category.before-grid'], [
    text('name', 'الاسم في البطاقة (الافتراضي اسم المتجر)', 'Name on the card (your store name by default)', { maxLength: 40 }),
    text('reply', 'متى ترد عادة', 'When you usually reply', { maxLength: 60, help: L('اكتبه فقط إن كنت تلتزم به', 'Fill it in only if you keep to it') }),
    area('text', 'الرسالة الأولى', 'First message', { maxLength: 160, default: L('أهلًا، كيف نقدر نساعدك؟', 'Hello, how can we help?') }),
    field('links', 'items', 'روابط سريعة', 'Quick links', { max: 4, default: [], fields: [text('label', 'النص', 'Text', { required: true, maxLength: 30 }), field('url', 'url', 'الرابط', 'Link', { required: true })] }),
  ]),
  section('logo-marquee', L('أسماء وشعارات متحركة', 'Moving names and logos'), L('شركاؤك أو العلامات التي تبيعها في صف يتحرك بهدوء، مع زر إيقاف', 'Your partners or the brands you sell in a slow row, with a pause switch'), ['home.main', 'product.after-details', 'category.before-grid'], [
    title(), eyebrow(), field('items', 'items', 'الأسماء', 'Names', { max: 24, default: [], fields: [
      text('name', 'الاسم', 'Name', { required: true, maxLength: 40 }), text('note', 'ملاحظة بجانب الاسم', 'Note beside the name', { maxLength: 40 }), field('logo', 'image', 'الشعار', 'Logo'),
    ] }), shimmer(), ground(),
  ]),
  section('link-page', L('بطاقة روابط', 'Links card'), L('شعارك وروابطك في بطاقة واحدة، تصلح رابطًا لحسابك في المنصات', 'Your logo and links on one card, ready for your social profiles'), ['home.main'], [
    text('title', 'الاسم (الافتراضي اسم المتجر)', 'Name (your store name by default)', { maxLength: 60 }), field('image', 'image', 'الصورة (الافتراضي شعار المتجر)', 'Picture (your store logo by default)'),
    text('handle', 'اسم الحساب', 'Account name', { localized: false, maxLength: 40, placeholder: '@name' }), area('text', 'نبذة', 'About', { maxLength: 160 }),
    field('items', 'items', 'الروابط (الأول هو الأبرز)', 'Links (the first stands out)', { max: 12, default: [], fields: [icon('bolt'), text('label', 'النص', 'Text', { required: true, maxLength: 60 }), field('url', 'url', 'الرابط', 'Link', { required: true })] }),
    field('contacts', 'switch', 'أظهر وسائل التواصل من إعدادات المتجر', 'Show contact details from your store settings', { default: true }), trace(), ground(),
  ]),
  section('cookie-note', L('ملاحظة الكوكيز', 'Cookie note'), L('بطاقة صغيرة تُغلق مرة واحدة. المتجر يستخدم الكوكيز الضرورية فقط، فلا يلزمك إضافتها', 'A small card that closes once. Your store uses only necessary cookies, so you do not have to add it'), ['home.main'], [
    text('title', 'العنوان', 'Title', { required: true, maxLength: 60, default: L('الكوكيز في متجرنا', 'Cookies in our store') }),
    area('text', 'النص', 'Text', { required: true, maxLength: 240, default: L('نستخدم الكوكيز الضرورية فقط، لتبقى سلتك محفوظة وتبقى مسجّل الدخول.', 'We use only the cookies we need to keep your cart and keep you signed in.'), help: L('عدّل النص إن أضفت أدوات أخرى تستخدم الكوكيز', 'Change this if you add other tools that set cookies') }),
    ...link('', 'رابط السياسة', 'Policy link'),
  ]),
];

const freeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.freeze(value); Object.values(value).forEach(freeze); }
  return value;
};
// The light is offered wherever a section has a title of its own; the offer banner already carries one.
for (const s of list) if (['hero', 'category-grid', 'product-grid', 'product-carousel', 'plans', 'features', 'stats', 'steps', 'testimonials', 'faq'].includes(s.type)) s.fields.splice(s.fields.findIndex((f) => f.id === 'title') + 1, 0, shimmer());
export const sectionSchemas = freeze(Object.fromEntries(list.map((s) => [s.type, s])));
export const sectionTypes = Object.freeze(list.map((s) => s.type));

/** What to fetch for a section; null when it needs no data. The storefront maps this to its services. */
export function sectionQuery(type, settings = {}) {
  const kind = sectionSchemas[type]?.data;
  if (!kind) return null;
  if (kind === 'categories') return { kind, ids: settings.categories ?? [], limit: settings.limit ?? 6 };
  if (kind === 'reviews') return settings.source === 'manual' ? null : { kind, limit: settings.limit ?? 6 };
  const manual = settings.source === 'manual' || kind === 'plans' || type === 'landing';
  const ids = manual ? settings.products ?? [] : [];
  if (type === 'landing' && ids.length === 0) return null;
  const query = { kind, ids, limit: settings.limit ?? (ids.length || (type === 'plan-comparison' ? 4 : 6)) };
  if (kind === 'plans') query.type = 'subscription';
  else if (type === 'services') query.type = 'service';
  else if (settings.product_type && settings.product_type !== 'all') query.type = settings.product_type;
  if (settings.source === 'category' && settings.category) query.category = settings.category;
  if (settings.source === 'featured') query.featured = true;
  if (settings.source === 'latest') query.sort = 'latest';
  return query;
}

/**
 * Ready pages: an ordered list of home sections, in the shape a theme's `sections.default` uses. Texts say nothing a new store cannot stand behind;
 * a section that still needs the merchant's own content stays out of the shop until it is filled. Header and footer belong to the store's shell.
 */
export const pageTemplates = freeze([
  { id: 'saas-landing', label: L('صفحة هبوط لخدمة', 'SaaS landing'), description: L('عنوان، وأسماء من يستخدم الخدمة، والمزايا، والباقات، والأسئلة، ودعوة أخيرة', 'Headline, who uses it, features, plans, questions and a last call'), slot: 'home.main', sections: [
    { type: 'hero', settings: { layout: 'center', shimmer: true, title: L('اكتب هنا ماذا تقدّم خدمتك', 'Say here what your service does'), primary_label: L('شوف الباقات', 'See the plans'), primary_url: '/plans' } },
    { type: 'logo-marquee', settings: { title: L('يستخدمون خدمتنا', 'They use our service') } },
    { type: 'features', settings: { title: L('ماذا تحصل عليه', 'What you get'), columns: 3, trace: true } },
    { type: 'plans', settings: {} },
    { type: 'faq', settings: {} },
    { type: 'landing', settings: { title: L('جاهز تبدأ؟', 'Ready to start?'), label: L('اختر باقتك', 'Choose your plan'), url: '/plans' } },
  ] },
  { id: 'links', label: L('صفحة روابط', 'Links page'), description: L('بطاقة واحدة فيها شعارك وروابطك ووسائل التواصل', 'One card with your logo, links and contact details'), slot: 'home.main', sections: [{ type: 'link-page', settings: {} }] },
]);
