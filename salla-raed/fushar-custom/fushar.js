/* =====================================================================
   فشار TV · ثيم رائد (سلة / Twilight)
   الصق هذا الملف كاملًا في: تصميم المتجر ← JavaScript مخصص
   يضيف أقسام موقعك (البيت الشعري، وش نشوف الليلة؟، ليش فشار TV؟،
   طريقة التسليم والأجهزة، الأسئلة، الخاتمة) بين بلوكات رائد الأصلية،
   بدون ما يغيّر أي عنصر من رائد أو يعطّل السلة والبحث والقائمة.
   ===================================================================== */
(function () {
  'use strict';

  /* -------------------------------------------------------------------
     1) الإعدادات: بدّل القيم اللي بين [[ ]] فقط
     ------------------------------------------------------------------- */
  var FUSHAR = {
    // روابط الصور (دومينك يسمح بالربط المباشر: CORS مفتوح)
    assets: 'https://fushar-sa.com/assets/',
    // صفحة «عرض الكل ←» للمكتبة
    libraryUrl: 'https://fushar-sa.com/assets/library/posters.html',
    // قائمة المكتبة كاملة (١٢٢ تصميم: مسلسلات وأفلام) تُسحب بالرابط، وأي تصميم تضيفه هناك يطلع هنا تلقائيًا
    catalogUrl: 'https://fushar-sa.com/assets/library/catalog.json',
    v: 'art122',
    // خلفية الخاتمة (PNG ترفعه في سلة أو على دومينك)
    finaleBg: 'https://fushar-sa.com/assets/popcorn.webp',
    // معرّفات منتجات فشار TV في سلة (من رابط المنتج في لوحة سلة: .../p123456789)
    products: {
      m1:  '[[PRODUCT_ID_1_MONTH]]',
      m3:  '[[PRODUCT_ID_3_MONTHS]]',
      m6:  '[[PRODUCT_ID_6_MONTHS]]',
      m12: '[[PRODUCT_ID_12_MONTHS]]',
      m15: '[[PRODUCT_ID_12_PLUS_3]]'
    },
    // الباقة اللي يضيفها زر «اطلب اشتراكك» في الخاتمة (أو اتركه يودّي للباقات)
    finaleProduct: null, // مثال: 'm15'
    // سطر «يعادل … بالشهر» تحت السعر (نفس نص موقعك)، والباقة المميّزة بإطار ليموني
    perMonth: { m1: 'جرّب الخدمة', m3: 'يعادل ١٣ ريال بالشهر', m6: 'يعادل ٩٫٨ ريال بالشهر', m12: 'يعادل ٧٫٤ ريال بالشهر', m15: 'يعادل ٦٫٦ ريال بالشهر' },
    best: 'm15'
  };

  /* -------------------------------------------------------------------
     2) بيانات البوسترات (JSON): الصف ١ = ٧ أعمال، الصف ٢ = ٦ أعمال
     r = تقييم IMDb تقريبي، null = يخفي التقييم
     ------------------------------------------------------------------- */
  var POSTERS = [
    { slug: 'breakingbad', title: 'Breaking Bad',       year: '2008', r: 9.5, row: 1 },
    { slug: 'alhayba',     title: 'الهيبة',              year: '2017', r: 7.3, row: 1 },
    { slug: 'got',         title: 'Game of Thrones',    year: '2011', r: 9.2, row: 1 },
    { slug: 'invincible',  title: 'Invincible',         year: '2021', r: 8.7, row: 1 },
    { slug: 'moneyheist',  title: 'Money Heist',        year: '2017', r: 8.2, row: 1 },
    { slug: 'succession',  title: 'Succession',         year: '2018', r: 8.8, row: 1 },
    { slug: 'theboys',     title: 'The Boys',           year: '2019', r: 8.6, row: 1 },
    { slug: 'wednesday',   title: 'Wednesday',          year: '2022', r: 8.0, row: 2 },
    { slug: 'penguin',     title: 'The Penguin',        year: '2024', r: 8.7, row: 2 },
    { slug: 'fallout',     title: 'Fallout',            year: '2024', r: 8.3, row: 2 },
    { slug: 'squidgame',   title: 'Squid Game',         year: '2021', r: 7.9, row: 2 },
    { slug: 'hotd',        title: 'House of the Dragon', year: '2022', r: 8.3, row: 2 },
    { slug: 'reacher',     title: 'Reacher',            year: '2022', r: 8.0, row: 2 }
  ];

  /* -------------------------------------------------------------------
     3) أدوات صغيرة
     ------------------------------------------------------------------- */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ok(id) { return id && !/^\[\[/.test(id); }
  function isHome() {
    // رائد يحط site-header--home على هيدر الرئيسية، والإصدارات الأقدم تحط body.index
    return !!document.querySelector('.site-header--home') || document.body.classList.contains('index');
  }
  var ICON = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="1.5"/><path d="M8 21h8"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="1.5"/><path d="m10 8 5 2.5-5 2.5z"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M8 20h8"/></svg>',
    pc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
    lib: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M10 9l4 2-4 2z"/></svg>'
  };

  /* -------------------------------------------------------------------
     4) الإضافة للسلة: salla.cart.addItem، وإذا ما توفر يفتح صفحة المنتج
     ------------------------------------------------------------------- */
  window.fusharAddToCart = function (key, qty) {
    var id = FUSHAR.products[key];
    if (!ok(id)) { var shop = document.querySelector('[data-fushar-shop]'); if (shop) shop.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); return Promise.resolve(false); }
    if (window.salla && salla.cart && salla.cart.addItem) return salla.cart.addItem({ id: id, quantity: qty || 1 });
    location.href = '/p' + id; return Promise.resolve(true);
  };

  /* -------------------------------------------------------------------
     5) الأقسام (نفس نصوص موقعك بالحرف)
     ------------------------------------------------------------------- */
  function poemHTML() {
    var W = function (t, k, r, cls) { return '<span class="w' + (cls ? ' ' + cls : '') + '" style="--k:' + k + ';--r:' + r + 'deg">' + t + '</span>'; };
    return '<section data-fushar="poem" class="s-block" id="poem" aria-label="بيت شعر"><blockquote>' +
      '<p class="ln a"><span class="seg">' + W('عن', 0, -2) + ' ' + W('الملل', 1, 1.5) + ' ' + W('لا', 2, -1) + ' ' + W('تغشّى', 3, 2) + '</span> <span class="seg">' + W('روحك', 4, -2) + ' ' + W('ودارك', 5, 1.5) + '</span></p>' +
      '<p class="ln b"><span class="seg">' + W('أزهم', 6, -1) + ' ' + W('منصة', 7, 2) + ' ' + W('فشار', 8, -2, 'hl') + '</span> <span class="seg">' + W('وودّع', 9, 1.5) + ' ' + W('الضيقة', 10, -1) + '</span></p>' +
      '<cite>شاعر منصة فشار</cite></blockquote></section>';
  }
  function statsHTML() {
    return '<section data-fushar="stats" class="s-block"><div class="wrap sv"><h2>اختر <em>باقتك.</em></h2>' +
      '<ul class="nums"><li>حتى <b>8K</b></li><li><b>+٤٨ ألف</b> قناة</li><li><b>+١٤ ألف</b> مسلسل</li><li><b>+٣٣ ألف</b> فيلم</li></ul>' +
      '<span class="same">كل الباقات بنفس المحتوى</span></div></section>';
  }
  function assureHTML() {
    return '<div data-fushar="assure"><span>تسليم فوري</span><span>ضمان كامل المدة</span><span>دعم واتساب</span></div>';
  }
  function posterCard(p) {
    var src = FUSHAR.assets + p.slug + '-poster-s.webp?v=' + FUSHAR.v;
    var rate = p.r ? ' · <i>★ ' + p.r.toFixed(1) + '</i> IMDb' : '';
    return '<a class="card" href="' + esc(FUSHAR.libraryUrl) + '" aria-label="' + esc(p.title) + '">' +
      '<img src="' + src + '" alt="" loading="lazy" decoding="async" width="300" height="450" data-full="' + FUSHAR.assets + p.slug + '-poster.webp?v=' + FUSHAR.v + '">' +
      // الاسم والتقييم مطبوعين على البوستر نفسه، فالنص يظهر فقط لو الصورة ما حمّلت
      '<span class="meta" hidden><b>' + esc(p.title) + '</b><small>' + esc(p.year) + rate + '</small></span></a>';
  }
  // بطاقة من catalog.json: {title, type, path, imdb}
  function small(path) { return /-poster\.webp$/.test(path) ? path.replace(/-poster\.webp$/, '-poster-s.webp') : path.replace(/\.webp$/, '-m.webp'); }
  function catCard(x) {
    var base = FUSHAR.assets.replace(/assets\/$/, '');
    var full = base + x.path + '?v=' + FUSHAR.v, sm = base + small(x.path) + '?v=' + FUSHAR.v;
    return '<a class="card" href="' + esc(FUSHAR.libraryUrl) + '" aria-label="' + esc(x.title) + '">' +
      '<img src="' + esc(sm) + '" data-full="' + esc(full) + '" alt="" loading="lazy" decoding="async" width="300" height="450">' +
      '<span class="meta" hidden><b>' + esc(x.title) + '</b></span></a>';
  }
  function rowHTML(list) { var h = list.join(''); return h + h.replace(/<a class="card"/g, '<a class="card" aria-hidden="true" tabindex="-1"'); }
  // يستبدل الصفّين بالمكتبة كاملة: الصف ١ مسلسلات (عيّنة القسم أولًا)، الصف ٢ أفلام
  function loadCatalog() {
    var wall = document.querySelector('[data-fushar="wall"]');
    if (!wall || wall.hasAttribute('data-full') || !window.fetch) return;
    wall.setAttribute('data-full', '');
    fetch(FUSHAR.catalogUrl + '?v=' + FUSHAR.v).then(function (r) { return r.ok ? r.json() : null; }).then(function (cat) {
      if (!Array.isArray(cat) || cat.length < 14) return;
      var first = POSTERS.map(function (p) { return p.slug; });
      var key = function (x) { var m = x.path.match(/([a-z0-9]+)-poster\.webp$/); return m ? m[1] : ''; };
      var series = cat.filter(function (x) { return x.type !== 'movie'; }), movies = cat.filter(function (x) { return x.type === 'movie'; });
      series.sort(function (a, b) { var i = first.indexOf(key(a)), j = first.indexOf(key(b)); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); });
      var rows = wall.querySelectorAll('.row');
      [[rows[0], series], [rows[1], movies]].forEach(function (rw) {
        if (!rw[0] || !rw[1].length) return;
        rw[0].innerHTML = rowHTML(rw[1].map(catCard));
        rw[0].style.setProperty('--dur', Math.round(rw[1].length * 3.2) + 's');
      });
      fallbacks(wall);
    }).catch(function () { /* تبقى العيّنة الأساسية */ });
  }
  function fallbacks(root) {
    root.querySelectorAll('.card img').forEach(function (img) {
      if (img.dataset.fbw) return; img.dataset.fbw = '1';
      img.addEventListener('error', function () {
        if (img.dataset.full && img.src.indexOf(img.dataset.full) < 0) { img.src = img.dataset.full; return; }
        var c = img.closest('.card'); if (c) { c.classList.add('fb'); img.remove(); var m = c.querySelector('.meta'); if (m) m.hidden = false; }
      });
    });
  }

  function wallHTML() {
    var row = function (n) { var L = POSTERS.filter(function (p) { return p.row === n; }); var h = L.map(posterCard).join(''); return h + h.replace(/<a class="card"/g, '<a class="card" aria-hidden="true" tabindex="-1"'); };
    return '<section data-fushar="wall" class="s-block" id="wall"><div class="wrap whead">' +
      '<div class="sv"><h2>وش نشوف <em>الليلة؟</em></h2></div>' +
      '<div class="wside sv"><p class="lead">عيّنة من أعلى المسلسلات تقييمًا في المكتبة، حسب IMDb. كلها موجودة في فشار TV.</p>' +
      '<a class="fs-btn wall-all" href="' + esc(FUSHAR.libraryUrl) + '">عرض الكل<span aria-hidden="true">←</span></a></div></div>' +
      '<div class="rows"><div class="row" data-dir="1" style="--dur:70s">' + row(1) + '</div><div class="row" data-dir="-1" style="--dur:62s">' + row(2) + '</div></div></section>';
  }
  function whyHTML() {
    var items = ['جودة لين 8K', 'تستلم اشتراكك فورًا', 'مكتبة أفلام ومسلسلات ضخمة', 'نتابع معك لين يشتغل', 'كل الباقات فيها نفس المحتوى', 'حدد المدة اللي تبيها', 'ثابت ومستقر طول الوقت', 'على كل أجهزتك', 'بثوث مباريات لجميع القنوات العالمية والبطولات الكبرى'];
    var imgs = [1, 2, 3, 4].map(function (n, i) { return '<img src="' + FUSHAR.assets + 'app/screen-' + n + '.webp" alt="' + (i ? '' : 'الصفحة الرئيسية في تطبيق فشار TV') + '"' + (i ? ' aria-hidden="true"' : '') + ' loading="lazy" decoding="async" width="1600" height="1062"' + (i ? '' : ' class="on"') + '>'; }).join('');
    var dots = [1, 2, 3, 4].map(function (n, i) { return '<button type="button" aria-label="الشاشة ' + n + '"' + (i ? '' : ' aria-current="true"') + '><i></i></button>'; }).join('');
    return '<section data-fushar="why" class="s-block" id="why" aria-labelledby="fsWhyT"><div class="wrap">' +
      '<div class="fapp-h sv"><h2 id="fsWhyT">ليش <bdi>فشار TV</bdi>؟</h2><p class="lead">اللي يميّز اشتراكك معنا، من أول طلب لين تشغّله على جهازك.</p></div>' +
      '<figure class="fpad sv" aria-label="شاشات من تطبيق فشار TV"><div class="fpad-s">' + imgs + '</div></figure>' +
      '<div class="fpad-d" role="group" aria-label="الشاشات">' + dots + '</div>' +
      '<ul class="fapp-l">' + items.map(function (t) { return '<li>' + ICON.check + '<span>' + t + '</span></li>'; }).join('') + '</ul></div></section>';
  }
  function howHTML() {
    var steps = [
      ['١', 'اختر باقتك', 'شهر، أو ٣ أشهر، أو ٦ أشهر، أو ١٢ شهر، أو سنة مع ٣ أشهر مجانًا. المدة اللي تناسبك.'],
      ['٢', 'سجّل رقم جوالك', 'نحتاجه عشان نوصل لك بيانات اشتراكك.'],
      ['٣', 'استلم بياناتك فورًا', 'بعد الطلب توصلك بيانات الدخول والسيرفر وطريقة التشغيل على جهازك.']
    ];
    var devs = [[ICON.phone, 'آيفون'], [ICON.tv, 'سامسونج / LG'], [ICON.play, 'Android TV'], [ICON.box, 'Apple TV'], [ICON.pc, 'الكمبيوتر']];
    return '<section data-fushar="how" class="s-block" id="how"><div class="wrap hf">' +
      '<div><div class="sv"><h2>طريقة التسليم.</h2><p class="lead">ثلاث خطوات، وتستلم اشتراكك فورًا.</p></div><div class="stack">' +
      steps.map(function (s) { return '<article class="scard sv"><div class="n">' + s[0] + '</div><div><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div></article>'; }).join('') + '</div></div>' +
      '<div id="devices"><div class="sv"><h2>كيف تشغّل الاشتراك <em>على جهازك.</em></h2><p class="lead">مع بيانات اشتراكك توصلك طريقة التشغيل على جهازك، ونتابع معك لين يشتغل.</p></div>' +
      '<ul class="dev-l sv">' + devs.map(function (d) { return '<li>' + d[0] + '<b>' + d[1] + '</b></li>'; }).join('') + '</ul></div></div></section>';
  }
  function faqHTML() {
    var Q = [
      ['وش الفرق بين الباقات؟', 'كل الباقات فيها نفس المحتوى: القنوات المباشرة، والمباريات، والمكتبة كاملة بنفس الجودة. الفرق في المدة فقط، وكل ما طالت المدة قلّ سعر الشهر.'],
      ['على أي أجهزة يشتغل؟', 'الآيفون (٣ تطبيقات)، وApple TV، وأندرويد على الجوال والتلفزيون، ورابط لسوني وويندوز وماك.'],
      ['متى يوصلني الاشتراك؟', 'بعد ما تطلب، توصلك بيانات الدخول (اسم المستخدم وكلمة المرور) وطريقة التشغيل على جهازك.'],
      ['وش الجودة اللي أحصلها؟', 'SD وHD وFHD و4K و8K، على حسب جهازك وسرعة النت عندك.']
    ];
    return '<section data-fushar="faq" class="s-block" id="faq" aria-labelledby="fsFaqT"><div class="wrap"><h2 id="fsFaqT" class="sv">أسئلة قبل ما تشترك.</h2><div class="faq-l">' +
      Q.map(function (q) { return '<details class="sv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div></section>';
  }
  function finaleHTML() {
    var logo = document.querySelector('.site-header__brand img');
    var mark = logo ? '<img class="mark" src="' + esc(logo.currentSrc || logo.src) + '" alt="" aria-hidden="true">' : '';
    return '<section data-fushar="finale" class="s-block" aria-labelledby="fsFinT"><img class="bg" src="' + esc(FUSHAR.finaleBg) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">' +
      '<div class="sv">' + mark + '<h2 id="fsFinT">الفشار جاهز؟</h2><p class="lead">باقي بس تختار وش تشوف.</p>' +
      '<button type="button" class="fs-btn" data-fs-order>اطلب اشتراكك</button></div></section>';
  }

  /* -------------------------------------------------------------------
     6) أماكن الإضافة بين بلوكات رائد (رتّب البلوكات في سلة:
        سلايدر متقدم ← مميزات المتجر ← منتجات (الباقات) ← آراء العملاء)
     ------------------------------------------------------------------- */
  var SEL = {
    hero: '.s-block--enhanced-slider',
    trust: '.s-block--store-features',
    shop: '.s-block--featured-products,.s-block--fixed-products,.s-block--products-slider,.s-block--special-products,.s-block--tabs-produtcs,.s-block--slider-products-with-header,.s-block--features-products',
    reviews: '.s-block--testimonials,.s-block--custom-testimonials,.s-block--testimonial',
    footer: '.store-footer'
  };
  function after(ref, node) { ref.parentNode.insertBefore(node, ref.nextSibling); return node; }
  function before(ref, node) { ref.parentNode.insertBefore(node, ref); return node; }

  function mount() {
    if (!isHome() || document.querySelector('[data-fushar="poem"]')) return;
    var hero = document.querySelector(SEL.hero), trust = document.querySelector(SEL.trust), shop = document.querySelector(SEL.shop),
        reviews = document.querySelector(SEL.reviews), footer = document.querySelector(SEL.footer);
    if (!hero && !trust && !shop) return; // الصفحة لسه ما انرسمت

    var poem = el(poemHTML());
    if (trust) after(trust, poem); else if (hero) after(hero, poem); else before(shop, poem);

    // ما نحرّك ولا نعدّل أي بلوك من رائد: نضيف أقسامنا جنبه فقط
    var last;
    if (shop) {
      before(shop, el(statsHTML()));
      last = after(shop, el(assureHTML()));
    } else { last = after(poem, el(statsHTML())); }
    last = after(last, el(wallHTML()));
    last = after(last, el(whyHTML()));
    last = after(last, el(howHTML()));
    // التقييمات: بلوك رائد نفسه (تقييمات سلة الحقيقية). خلّه بعد بلوك الباقات في ترتيب سلة.
    if (reviews && (last.compareDocumentPosition(reviews) & Node.DOCUMENT_POSITION_FOLLOWING)) last = reviews;
    last = after(last, el(faqHTML()));
    after(last, el(finaleHTML()));
    wire();
  }

  /* -------------------------------------------------------------------
     7) الحركة والتفاعل
     ------------------------------------------------------------------- */
  function wire() {
    // ظهور تدريجي
    var io = 'IntersectionObserver' in window && !RM ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 }) : null;
    document.querySelectorAll('[data-fushar] .sv').forEach(function (n) { io ? io.observe(n) : n.classList.add('in'); });

    // البيت الشعري: يشتغل كل ما دخل الشاشة
    var pm = document.querySelector('[data-fushar="poem"]');
    if (pm && !RM && 'IntersectionObserver' in window) {
      pm.classList.add('pm');
      new IntersectionObserver(function (es) { es.forEach(function (e) { pm.classList.toggle('on', e.isIntersecting); }); }, { threshold: .3 }).observe(pm);
    }

    // البوستر الاحتياطي لو الصورة ما حمّلت
    var wl = document.querySelector('[data-fushar="wall"]');
    if (wl) { fallbacks(wl); loadCatalog(); }

    // شاشات التطبيق: تتبدّل كل ٣٫٥ ثانية، والنقاط تنقلك
    var why = document.querySelector('[data-fushar="why"]');
    if (why) {
      var imgs = why.querySelectorAll('.fpad-s img'), dots = why.querySelectorAll('.fpad-d button'), cur = 0, t;
      var go = function (i) { cur = (i + imgs.length) % imgs.length; imgs.forEach(function (m, k) { m.classList.toggle('on', k === cur); }); dots.forEach(function (d, k) { if (k === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); };
      var play = function () { if (RM) return; clearInterval(t); t = setInterval(function () { go(cur + 1); }, 3500); };
      var stop = function () { clearInterval(t); };
      dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
      // يوقف لما المستخدم يأشّر أو يركّز عليه، أو لما الصفحة مخفية
      why.addEventListener('mouseenter', stop); why.addEventListener('mouseleave', play);
      why.addEventListener('focusin', stop); why.addEventListener('focusout', play);
      document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
      play();
    }

    // زر الخاتمة
    var ord = document.querySelector('[data-fs-order]');
    if (ord) ord.addEventListener('click', function () {
      if (FUSHAR.finaleProduct) { window.fusharAddToCart(FUSHAR.finaleProduct); return; }
      var s = document.querySelector('[data-fushar-shop]') || document.querySelector('[data-fushar="stats"]');
      if (s) s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    });
  }

  /* -------------------------------------------------------------------
     8) شريط الجوال: الرئيسية · المتجر · المكتبة · السلة · حسابي
     البحث يبقى في الهيدر، والقائمة (المتجر) تفتح أقسام سلة نفسها.
     ------------------------------------------------------------------- */
  // كروت المنتجات: نتعرّف على كل باقة من رابطها في سلة (…/p<id>) ونضيف سطر «يعادل» والإطار
  function cards() {
    Object.keys(FUSHAR.products).forEach(function (k) {
      var id = FUSHAR.products[k]; if (!ok(id)) return;
      document.querySelectorAll('.s-product-card-entry').forEach(function (c) {
        if (c.hasAttribute('data-fs-plan') || !c.querySelector('a[href*="/p' + id + '"],[data-id="' + id + '"],[product-id="' + id + '"]')) return;
        c.setAttribute('data-fs-plan', k);
        if (k === FUSHAR.best) c.classList.add('fs-best');
        var pr = c.querySelector('.s-product-card-price');
        if (pr && FUSHAR.perMonth[k]) { var p = document.createElement('p'); p.className = 'fs-pm'; p.textContent = FUSHAR.perMonth[k]; pr.insertAdjacentElement('afterend', p); }
      });
    });
  }

  function bottomBar() {
    var bar = document.querySelector('.mobile-bottom-bar__inner');
    if (!bar) return;
    var label = function (sel, t) { var n = bar.querySelector(sel + ' .mobile-bottom-bar__label'); if (n && n.textContent !== t) n.textContent = t; };
    label('[data-testid="mobile-bottom-bar-home"]', 'الرئيسية');
    label('[data-testid="mobile-bottom-bar-categories"]', 'المتجر');
    label('[data-testid="mobile-bottom-bar-cart"]', 'السلة');
    label('[data-testid="mobile-bottom-bar-account"]', 'حسابي');
    if (!bar.querySelector('[data-fushar-lib]')) {
      var a = document.createElement('a');
      a.className = 'mobile-bottom-bar__item';
      a.setAttribute('data-fushar-lib', '');
      a.href = FUSHAR.libraryUrl;
      a.innerHTML = '<span class="mobile-bottom-bar__icon">' + ICON.lib + '</span><span class="mobile-bottom-bar__label">المكتبة</span>';
      var cart = bar.querySelector('[data-testid="mobile-bottom-bar-cart"]');
      cart ? bar.insertBefore(a, cart) : bar.appendChild(a);
    }
  }

  /* -------------------------------------------------------------------
     9) التشغيل: رائد يرسم الصفحة بعد التحميل (وأحيانًا يعيد رسمها)،
        فنراقب الصفحة ونركّب الأقسام أول ما تجهز بلوكات رائد.
     ------------------------------------------------------------------- */
  var pending = false;
  function markShop() { var s = document.querySelector(SEL.shop); if (s && !s.hasAttribute('data-fushar-shop')) s.setAttribute('data-fushar-shop', ''); }
  function tick() { pending = false; try { markShop(); mount(); cards(); bottomBar(); } catch (e) { /* لا نكسر المتجر */ } }
  function schedule() { if (!pending) { pending = true; (window.requestAnimationFrame || setTimeout)(tick); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
  if ('MutationObserver' in window) new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  if (window.salla && salla.onReady) salla.onReady(schedule);
})();
