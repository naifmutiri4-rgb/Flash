// What each built-in theme sells in its preview. Prices and stock are those of the base fixtures; names, words and pictures change.
// Categories and products are [Arabic, English, picture, type when it differs]. p1 also names its second option and that option's two values. All pictures are our own renders.
const words = (ar, en) => ({ ar, en });
const option = (name, a, b) => ({ name: words(...name), values: [words(...a), words(...b)] });
const SIZE = ['المقاس', 'Size'], VOLUME = ['الحجم', 'Volume'];

const TRADES = {
  tayya: {
    categories: [['الحقائب', 'Bags', 'bag-rose'], ['الملابس', 'Clothing', 'shirt'], ['الأحذية', 'Shoes', 'shoes'], ['الإكسسوارات', 'Accessories', 'wallet']],
    option: option(SIZE, ['وسط', 'Medium'], ['كبير', 'Large']),
    products: [['حقيبة يد جلدية', 'Leather handbag', 'bag-olive'], ['قميص كتان بقصّة واسعة', 'Loose linen shirt', 'shirt'], ['حقيبة يد صغيرة', 'Small handbag', 'bag-rose'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل العناية بالأقمشة', 'Fabric care guide', 'ebook'], ['تعديل المقاس', 'Alterations', 'scarf'], ['جلسة تنسيق ملابس (45 دقيقة)', 'Styling session (45 minutes)', 'consult'],
      ['شال كتان شهريًا', 'A linen scarf every month', 'scarf'], ['حذاء كل 3 أشهر', 'Shoes every three months', 'shoes'], ['محفظة وحقيبة كل سنة', 'A wallet and a bag every year', 'wallet']],
  },
  dukhoon: {
    colour: ['لون القارورة', 'Bottle colour'],
    categories: [['العطور', 'Perfumes', 'perfume'], ['البخور والعود', 'Incense and oud', 'mabkhara'], ['الدهن', 'Perfume oils', 'attar'], ['الشموع', 'Candles', 'candle']],
    option: option(VOLUME, ['50 مل', '50 ml'], ['100 مل', '100 ml']),
    products: [['عطر العود والعنبر', 'Oud and amber perfume', 'perfume'], ['مبخرة نحاسية مع عود', 'Brass burner with oud chips', 'mabkhara'], ['شمعة خشب الصندل', 'Sandalwood candle', 'candle'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل طبقات العطر', 'Guide to layering scents', 'ebook'], ['تغليف الهدايا', 'Gift wrapping', 'gift'], ['جلسة اختيار عطر (45 دقيقة)', 'Scent consultation (45 minutes)', 'attar'],
      ['شمعة كل شهر', 'A candle every month', 'candle'], ['ثلاثة أدهان كل 3 أشهر', 'Three oils every three months', 'attar'], ['بخور السنة', 'A year of incense', 'mabkhara']],
  },
  sofra: {
    colour: ['لون العلبة', 'Box colour'],
    categories: [['القهوة', 'Coffee', 'coffee'], ['الحلويات', 'Sweets', 'cookies'], ['المشروبات', 'Drinks', 'juice'], ['التمور', 'Dates', 'dates']],
    option: option(VOLUME, ['لشخصين', 'For two'], ['لأربعة', 'For four']),
    products: [['قهوة سعودية مع تمر', 'Saudi coffee with dates', 'coffee'], ['كوكيز بالشوكولاتة', 'Chocolate cookies', 'cookies'], ['صحن تمر سكري', 'Plate of sukkari dates', 'dates'], ['بطاقة هدية', 'Gift card', 'gift'], ['وصفات القهوة السعودية', 'Saudi coffee recipes', 'ebook'], ['ضيافة للمناسبات', 'Catering for occasions', 'coffee'], ['حجز طاولة (45 دقيقة)', 'Table booking (45 minutes)', 'juice'],
      ['بن محمّص كل شهر', 'Roasted beans every month', 'beans'], ['صندوق قهوة كل 3 أشهر', 'A coffee box every three months', 'box'], ['تمر السنة', 'A year of dates', 'dates']],
  },
  fihris: {
    categories: [['السماعات', 'Audio', 'headphones'], ['الشحن والطاقة', 'Power', 'powerbank'], ['التصوير', 'Cameras', 'camera'], ['الشاشات', 'Screens', 'media']],
    option: option(['التوصيل', 'Connection'], ['سلكي', 'Wired'], ['لاسلكي', 'Wireless']),
    products: [['سماعة رأس مغلقة', 'Closed-back headphones', 'headphones'], ['بطارية متنقلة بمنفذين', 'Power bank with two ports', 'powerbank'], ['سماعات أذن مع علبة شحن', 'Earbuds with charging case', 'earbuds'], ['بطاقة هدية', 'Gift card', 'gift'], ['حزمة فلاتر للصور', 'Photo filter pack', 'presets'], ['تنظيف وفحص الكاميرا', 'Camera cleaning and check', 'camera'], ['درس تصوير (45 دقيقة)', 'Photography lesson (45 minutes)', 'camera'],
      ['مكتبة أفلام شهريًا', 'Film library, monthly', 'media'], ['مكتبة أفلام 3 أشهر', 'Film library, three months', 'media'], ['مكتبة أفلام سنة', 'Film library, one year', 'media']],
  },
  ramz: {
    colour: ['لون البطاقة', 'Card colour'],
    categories: [['بطاقات الألعاب', 'Game cards', 'card-game'], ['شحن الرصيد', 'Top-ups', 'card-topup'], ['بطاقات الهدايا', 'Gift cards', 'card-gift'], ['الاشتراكات', 'Subscriptions', 'media']],
    option: option(['الفئة', 'Value'], ['50 ريال', 'SAR 50'], ['100 ريال', 'SAR 100']),
    products: [['بطاقة ألعاب', 'Game card', 'card-game'], ['بطاقة شحن رصيد', 'Top-up card', 'card-topup'], ['بطاقة ألعاب، فئة كبيرة', 'Game card, large value', 'card-game'], ['بطاقة هدية رقمية', 'Digital gift card', 'card-gift'], ['حزمة فلاتر للصور', 'Photo filter pack', 'presets'], ['تصميم بطاقة باسم شركتك', 'Cards with your company name', 'cards'], ['جلسة إعداد الجهاز (45 دقيقة)', 'Device setup session (45 minutes)', 'media'],
      ['مكتبة أفلام شهريًا', 'Film library, monthly', 'media'], ['مكتبة أفلام 3 أشهر', 'Film library, three months', 'media'], ['مكتبة أفلام سنة', 'Film library, one year', 'media']],
  },
  aurora: {
    colour: ['لون الواجهة', 'App colour'],
    categories: [['الاشتراكات', 'Subscriptions', 'media'], ['التطبيقات', 'Apps', 'phone'], ['الكتب والأدلة', 'Books and guides', 'ebook'], ['أدوات التصميم', 'Design tools', 'design']],
    option: option(['الأجهزة', 'Devices'], ['جهاز واحد', 'One device'], ['خمسة أجهزة', 'Five devices']),
    products: [['ترخيص تطبيق المهام', 'Task app licence', 'phone'], ['قوالب هوية تجارية', 'Brand identity templates', 'design'], ['حزمة فلاتر للصور', 'Photo filter pack', 'presets'], ['بطاقة هدية رقمية', 'Digital gift card', 'card-gift'], ['دليل تنظيم العمل', 'Work planning guide', 'ebook'], ['تصميم شعار', 'Logo design', 'design'], ['جلسة استشارية (45 دقيقة)', 'Consultation (45 minutes)', 'consult'],
      ['مكتبة أفلام شهريًا', 'Film library, monthly', 'media'], ['مكتبة أفلام 3 أشهر', 'Film library, three months', 'media'], ['مكتبة أفلام سنة', 'Film library, one year', 'media']],
  },
  mono: {
    categories: [['الخزف', 'Ceramics', 'vase'], ['الإضاءة', 'Lighting', 'lamp'], ['الأثاث', 'Furniture', 'consult'], ['للخارج', 'Outdoors', 'bottle']],
    option: option(VOLUME, ['صغير', 'Small'], ['كبير', 'Large']),
    products: [['مصباح طاولة بقاعدة خشب', 'Table lamp with a wooden base', 'lamp'], ['مزهرية خزف', 'Ceramic vase', 'vase'], ['قارورة ستيل', 'Steel bottle', 'bottle'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل تنظيم المنزل', 'Home organising guide', 'ebook'], ['تنسيق غرفة الجلوس', 'Living room styling', 'consult'], ['زيارة المعرض (45 دقيقة)', 'Showroom visit (45 minutes)', 'consult'],
      ['كوب خزف كل شهر', 'A ceramic mug every month', 'mug'], ['مزهرية كل 3 أشهر', 'A vase every three months', 'vase'], ['حقيبة السنة', 'Bag of the year', 'backpack']],
  },
  oasis: {
    colour: ['لون العبوة', 'Jar colour'],
    categories: [['العناية والاسترخاء', 'Spa', 'spa'], ['اللياقة', 'Fitness', 'fitness'], ['الاستشارات', 'Consultations', 'consult'], ['منتجات العناية', 'Care products', 'jar']],
    option: option(VOLUME, ['100 مل', '100 ml'], ['200 مل', '200 ml']),
    products: [['كريم للجسم', 'Body cream', 'jar'], ['تدريب شخصي', 'Personal training', 'fitness', 'service'], ['شمعة معطّرة', 'Scented candle', 'candle'], ['بطاقة هدية', 'Gift card', 'gift'], ['عناية بالبشرة', 'Skin care session', 'jar', 'service'], ['حمّام زيوت', 'Oil bath', 'spa'], ['جلسة تدليك (45 دقيقة)', 'Massage session (45 minutes)', 'spa'],
      ['تدريب شهري', 'Monthly training', 'fitness'], ['تدريب 3 أشهر', 'Three months of training', 'fitness'], ['تدريب سنة', 'A year of training', 'fitness']],
  },
  pulse: {
    categories: [['الأحذية', 'Shoes', 'shoes'], ['السماعات', 'Audio', 'headphones'], ['الحقائب', 'Bags', 'backpack'], ['للخارج', 'Outdoors', 'bottle']],
    option: option(SIZE, ['وسط', 'Medium'], ['كبير', 'Large']),
    products: [['حذاء يومي خفيف', 'Light everyday shoes', 'shoes'], ['سماعة رأس لاسلكية', 'Wireless headphones', 'headphones'], ['حقيبة ظهر عملية', 'Everyday backpack', 'backpack'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل الجري للمبتدئ', 'Running guide for beginners', 'ebook'], ['تغليف الهدايا', 'Gift wrapping', 'gift'], ['استشارة مقاس (45 دقيقة)', 'Fitting session (45 minutes)', 'consult'],
      ['تدريب شهري', 'Monthly training', 'fitness'], ['تدريب 3 أشهر', 'Three months of training', 'fitness'], ['تدريب سنة', 'A year of training', 'fitness']],
  },
  lapis: {
    colour: ['لون الجهاز', 'Device colour'],
    categories: [['الجوالات', 'Phones', 'phone'], ['السماعات', 'Audio', 'earbuds'], ['الشحن والطاقة', 'Power', 'powerbank'], ['الشاشات', 'Screens', 'media']],
    option: option(['السعة', 'Storage'], ['128 جيجا', '128 GB'], ['256 جيجا', '256 GB']),
    products: [['جوال بشاشة واسعة', 'Phone with a wide screen', 'phone'], ['سماعات أذن مع علبة شحن', 'Earbuds with charging case', 'earbuds'], ['بطارية متنقلة', 'Power bank', 'powerbank'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل إعداد البيت الذكي', 'Smart home setup guide', 'ebook'], ['تركيب وتجهيز', 'Setup at home', 'box'], ['استشارة تقنية (45 دقيقة)', 'Tech consultation (45 minutes)', 'consult'],
      ['مكتبة أفلام شهريًا', 'Film library, monthly', 'media'], ['مكتبة أفلام 3 أشهر', 'Film library, three months', 'media'], ['مكتبة أفلام سنة', 'Film library, one year', 'media']],
  },
  metal: {
    colour: ['لون الهيكل', 'Body colour'],
    categories: [['التصوير', 'Cameras', 'camera'], ['الصوتيات', 'Audio', 'headphones'], ['الحقائب', 'Bags', 'backpack'], ['الملحقات', 'Accessories', 'powerbank']],
    option: option(['الحزمة', 'Kit'], ['الجهاز فقط', 'Body only'], ['مع الملحقات', 'With accessories']),
    products: [['كاميرا بهيكل معدني', 'Metal-body camera', 'camera'], ['سماعة رأس مغلقة', 'Closed-back headphones', 'headphones'], ['بطارية متنقلة بمنفذين', 'Power bank with two ports', 'powerbank'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل التصوير الليلي', 'Night photography guide', 'ebook'], ['تنظيف وصيانة', 'Cleaning and care', 'cleaning'], ['جلسة تصوير (45 دقيقة)', 'Photo session (45 minutes)', 'consult'],
      ['فلاتر جديدة كل شهر', 'New filters every month', 'presets'], ['فلاتر 3 أشهر', 'Three months of filters', 'presets'], ['فلاتر سنة', 'A year of filters', 'presets']],
  },
  ink: {
    colour: ['لون الغلاف', 'Cover colour'],
    categories: [['الكتب', 'Books', 'ebook'], ['البطاقات', 'Cards', 'cards'], ['القرطاسية', 'Stationery', 'design'], ['الهدايا', 'Gifts', 'gift']],
    option: option(['الغلاف', 'Cover'], ['ورقي', 'Paperback'], ['مقوّى', 'Hardcover']),
    products: [['كتاب بغلاف قماش', 'Clothbound book', 'ebook'], ['بطاقات اقتباسات', 'Quote cards', 'cards'], ['طقم أدوات كتابة', 'Writing set', 'design'], ['بطاقة هدية', 'Gift card', 'gift'], ['كتاب رقمي', 'Digital book', 'ebook'], ['تغليف الهدايا', 'Gift wrapping', 'gift'], ['جلسة تحرير نص (45 دقيقة)', 'Editing session (45 minutes)', 'consult'],
      ['كتاب كل شهر', 'A book every month', 'ebook'], ['صندوق قراءة كل 3 أشهر', 'A reading box every three months', 'box'], ['رف السنة', 'Shelf of the year', 'ebook']],
  },
  souq: {
    colour: ['لون القطعة', 'Piece colour'],
    categories: [['الفخار', 'Pottery', 'vase'], ['التمور', 'Dates', 'dates'], ['المباخر', 'Burners', 'mabkhara'], ['المنسوجات', 'Textiles', 'scarf']],
    option: option(VOLUME, ['صغير', 'Small'], ['كبير', 'Large']),
    products: [['مزهرية فخار', 'Clay vase', 'vase'], ['علبة تمر سكري', 'Box of sukkari dates', 'dates'], ['مبخرة نحاسية', 'Brass burner', 'mabkhara'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل الضيافة', 'Hosting guide', 'ebook'], ['تغليف الهدايا', 'Gift wrapping', 'gift'], ['ورشة فخار (45 دقيقة)', 'Pottery workshop (45 minutes)', 'vase'],
      ['تمر كل شهر', 'Dates every month', 'dates'], ['صندوق ضيافة كل 3 أشهر', 'A hosting box every three months', 'box'], ['بخور السنة', 'A year of incense', 'mabkhara']],
  },
  cloud: {
    colour: ['لون القطعة', 'Piece colour'],
    categories: [['الإضاءة', 'Lighting', 'lamp'], ['الهدايا', 'Gifts', 'gift'], ['العناية', 'Care', 'jar'], ['المشروبات', 'Drinks', 'juice']],
    option: option(VOLUME, ['صغير', 'Small'], ['كبير', 'Large']),
    products: [['مصباح طاولة هادئ', 'Gentle table lamp', 'lamp'], ['شمعة معطّرة', 'Scented candle', 'candle'], ['كوب خزف', 'Ceramic mug', 'mug'], ['بطاقة هدية', 'Gift card', 'gift'], ['دليل ترتيب الغرفة', 'Guide to a tidy room', 'ebook'], ['تغليف الهدايا', 'Gift wrapping', 'gift'], ['جلسة استرخاء (45 دقيقة)', 'Relaxation session (45 minutes)', 'spa'],
      ['صندوق لطيف كل شهر', 'A gentle box every month', 'box'], ['شمعة كل 3 أشهر', 'A candle every three months', 'candle'], ['هدايا السنة', 'A year of gifts', 'gift']],
  },
};

/** The base catalogue in the words and pictures of one theme's trade. An unknown theme keeps the base. */
export function inTrade(themeId, categories, products) {
  const trade = Object.hasOwn(TRADES, themeId ?? '') ? TRADES[themeId] : null;
  if (!trade) return { categories, products };
  return {
    categories: categories.map((c, i) => { const [ar, en, image] = trade.categories[i]; return { ...c, name: words(ar, en), image }; }),
    products: products.map((p, i) => {
      const [ar, en, image, type = p.type] = trade.products[i];
      return { ...p, type, title: words(ar, en), image, description: type === 'physical' || type !== p.type ? words('<p>وصف تجريبي يوضّح مكان النص. اكتب وصف منتجك من لوحة التحكم.</p>', '<p>Sample text that shows where the description goes. Write your own from the dashboard.</p>') : p.description,
        ...(p.options && { options: [trade.colour ? { ...p.options[0], name: words(...trade.colour) } : p.options[0], { ...p.options[1], name: trade.option.name, values: p.options[1].values.map((v, n) => ({ ...v, label: trade.option.values[n] })) }] }) };
    }),
  };
}
