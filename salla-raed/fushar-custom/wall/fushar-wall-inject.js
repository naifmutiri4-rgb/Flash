/* =====================================================================
   فشار · وش نشوف الليلة؟  (نسخة JavaScript مخصص فقط)
   الصق الملف كامل في: تصميم المتجر ← JavaScript مخصص
   يحقن القسم تلقائيًا تحت قسم الباقات في ثيم رائد، في الصفحة الرئيسية فقط.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- وين ينحط القسم ----------
     القسم ينحط بعد أول عنصر يطابق SELECTOR (بلوك المنتجات = الباقات في رائد).
     لو قسم الباقات عندك نوعه مختلف: افتح الصفحة، كليك يمين على الباقات ← فحص،
     وانسخ كلاس الـ <section> اللي يبدأ بـ s-block--… وحطه أول القائمة. */
  var SELECTOR = [
    '.s-block--featured-products',      // منتجات مميزة
    '.s-block--fixed-products',         // منتجات ثابتة
    '.s-block--products-slider',        // سلايدر منتجات
    '.s-block--special-products',       // منتجات مخصصة
    '.s-block--tabs-produtcs',          // منتجات بتبويبات (الإملاء من رائد نفسه)
    '.s-block--slider-products-with-header'
  ].join(',');
  var POSITION = 'afterend';            // 'afterend' تحت الباقات | 'beforebegin' فوقها
  var HOME_ONLY = true;                 // false = يطلع في أي صفحة فيها السلكتور

  /* ---------- الإعدادات: عدّل هنا فقط ---------- */
  var CONFIG = {
    // «عرض الكل ←»: بدّله برابط صفحة داخل سلة لاحقًا (مثال: '/p/library' أو رابط صفحة تعريفية)
    libraryUrl: 'https://fushar-sa.com/assets/library/posters.html',
    libraryNewTab: true,
    // منتج فشار TV الافتراضي لكل البوسترات: رقم المنتج في سلة (من رابطه …/p123456789) أو رابط صفحته الكامل
    defaultProduct: '[[FUSHAR_TV_PRODUCT_ID]]',
    // وش يسوي الضغط لما يكون المنتج رقم: 'cart' يضيفه للسلة، 'page' يفتح صفحته
    onNumericProduct: 'cart',
    // سرعة الحركة: ثواني لكل بوستر (أكبر = أبطأ)
    secondsPerPoster: 4.5
  };

  /* ---------- البيانات: أضف أو عدّل أي مسلسل ----------
     row: 1 أو 2 | rating: تقييم IMDb (null يخفيه) | productUrlOrId: '' = يستخدم defaultProduct */
  var POSTERS = [
    { title: 'Breaking Bad',        row: 1, rating: 9.5, posterUrl: 'https://fushar-sa.com/assets/breakingbad-poster-s.webp?v=art122', productUrlOrId: '' },
    { title: 'الهيبة',               row: 1, rating: 7.3, posterUrl: 'https://fushar-sa.com/assets/alhayba-poster-s.webp?v=art122',     productUrlOrId: '' },
    { title: 'Game of Thrones',     row: 1, rating: 9.2, posterUrl: 'https://fushar-sa.com/assets/got-poster-s.webp?v=art122',         productUrlOrId: '' },
    { title: 'Invincible',          row: 1, rating: 8.7, posterUrl: 'https://fushar-sa.com/assets/invincible-poster-s.webp?v=art122',  productUrlOrId: '' },
    { title: 'Money Heist',         row: 1, rating: 8.2, posterUrl: 'https://fushar-sa.com/assets/moneyheist-poster-s.webp?v=art122',  productUrlOrId: '' },
    { title: 'Succession',          row: 1, rating: 8.8, posterUrl: 'https://fushar-sa.com/assets/succession-poster-s.webp?v=art122',  productUrlOrId: '' },
    { title: 'The Boys',            row: 1, rating: 8.6, posterUrl: 'https://fushar-sa.com/assets/theboys-poster-s.webp?v=art122',     productUrlOrId: '' },
    { title: 'Wednesday',           row: 2, rating: 8.0, posterUrl: 'https://fushar-sa.com/assets/wednesday-poster-s.webp?v=art122',   productUrlOrId: '' },
    { title: 'The Penguin',         row: 2, rating: 8.7, posterUrl: 'https://fushar-sa.com/assets/penguin-poster-s.webp?v=art122',     productUrlOrId: '' },
    { title: 'Fallout',             row: 2, rating: 8.3, posterUrl: 'https://fushar-sa.com/assets/fallout-poster-s.webp?v=art122',     productUrlOrId: '' },
    { title: 'Squid Game',          row: 2, rating: 7.9, posterUrl: 'https://fushar-sa.com/assets/squidgame-poster-s.webp?v=art122',   productUrlOrId: '' },
    { title: 'House of the Dragon', row: 2, rating: 8.3, posterUrl: 'https://fushar-sa.com/assets/hotd-poster-s.webp?v=art122',        productUrlOrId: '' },
    { title: 'Reacher',             row: 2, rating: 8.0, posterUrl: 'https://fushar-sa.com/assets/reacher-poster-s.webp?v=art122',     productUrlOrId: '' }
  ];

  /* ---------- الكود (ما يحتاج تعديل) ---------- */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"/></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function isPlaceholder(v) { return !v || /^\[\[/.test(v); }
  function target(p) {
    var v = isPlaceholder(p.productUrlOrId) ? CONFIG.defaultProduct : p.productUrlOrId;
    if (isPlaceholder(v)) return { href: CONFIG.libraryUrl, ext: CONFIG.libraryNewTab };
    if (/^\d+$/.test(String(v))) return { href: '/p' + v, id: String(v) };
    return { href: String(v) };
  }
  function card(p, clone) {
    var t = target(p);
    var rate = p.rating ? '<small>IMDb <i>★ ' + Number(p.rating).toFixed(1) + '</i></small>' : '';
    return '<a class="fw-card" href="' + esc(t.href) + '"' + (t.id ? ' data-product="' + esc(t.id) + '"' : '') +
      (t.ext ? ' target="_blank" rel="noopener"' : '') +
      (clone ? ' data-clone aria-hidden="true" tabindex="-1"' : ' aria-label="' + esc(p.title) + (p.rating ? '، تقييم IMDb ' + Number(p.rating).toFixed(1) : '') + '"') + '>' +
      '<img src="' + esc(p.posterUrl) + '" alt="" width="300" height="450" loading="lazy" decoding="async">' +
      '<span class="fw-meta"><span class="fw-mark">' + PLAY + '</span><b>' + esc(p.title) + '</b>' + rate + '</span></a>';
  }
  function rowHTML(n) {
    var L = POSTERS.filter(function (p) { return p.row === n; });
    // نكرر المجموعة لين تغطي الشاشات العريضة، ثم ننسخها مرة عشان الحلقة تكون بلا قفزة
    var set = L.slice(); while (set.length && set.length < 10) set = set.concat(L);
    var a = set.map(function (p, i) { return card(p, i >= L.length); }).join('');
    var b = set.map(function (p) { return card(p, true); }).join('');
    return '<div class="fw-row" data-dir="' + (n === 1 ? 'fwd' : 'rev') + '" style="--fw-dur:' + Math.round(set.length * CONFIG.secondsPerPoster) + 's">' + a + b + '</div>';
  }
  function render(root) {
    if (!root || root.getAttribute('data-ready')) return;
    root.setAttribute('data-ready', '1');
    var all = root.querySelector('.fw-all');
    if (all) { all.href = CONFIG.libraryUrl; if (CONFIG.libraryNewTab) { all.target = '_blank'; all.rel = 'noopener'; } else { all.removeAttribute('target'); } }
    root.querySelector('.fw-rows').innerHTML = rowHTML(1) + rowHTML(2);

    // صورة احتياطية نظيفة
    root.querySelectorAll('.fw-card img').forEach(function (img) {
      img.addEventListener('error', function () { var c = img.closest('.fw-card'); c.classList.add('is-fallback'); img.remove(); }, { once: true });
    });

    // اللمس: يوقف الحركة وقت اللمس، ويرجع بعد ثانيتين
    var rows = root.querySelector('.fw-rows'), tm;
    rows.addEventListener('touchstart', function () { clearTimeout(tm); root.classList.add('is-paused'); }, { passive: true });
    rows.addEventListener('touchend', function () { clearTimeout(tm); tm = setTimeout(function () { root.classList.remove('is-paused'); }, 2000); }, { passive: true });

    // يوقف لما القسم برا الشاشة (توفير بطارية)
    if ('IntersectionObserver' in window && !RM) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { root.classList.toggle('is-off', !e.isIntersecting); }); });
      io.observe(root);
    }

    // الضغط على بوستر رقم منتجه موجود: يضيفه للسلة عبر Twilight
    root.addEventListener('click', function (e) {
      var a = e.target.closest('.fw-card[data-product]');
      if (!a || CONFIG.onNumericProduct !== 'cart' || !window.salla || !salla.cart || !salla.cart.addItem) return;
      e.preventDefault();
      salla.cart.addItem({ id: Number(a.getAttribute('data-product')), quantity: 1 })
        .catch(function () { location.href = a.href; }); // لو تعذّر: يفتح صفحة المنتج
    });
  }

  var CSS = "/* ===== فشار · وش نشوف الليلة؟ ===== */\n/* خط ثمانية مرخّص: ارفع ملفاتك في سلة (ملفات المتجر) وفكّ التعليق وحط الروابط\n@font-face{font-family:\"THd\";src:url(\"[[THD_BOLD_WOFF2]]\") format(\"woff2\");font-weight:700;font-display:swap}\n@font-face{font-family:\"THs\";src:url(\"[[THS_REGULAR_WOFF2]]\") format(\"woff2\");font-weight:400;font-display:swap}\n*/\n#fushar-wall{\n  --fw-bg:#131124;--fw-surface:#1A1631;--fw-lime:#DAFF55;--fw-purple:#AB94FF;--fw-text:#F8F7FF;\n  --fw-mute:#CFCAFC;--fw-line:#F8F7FF1F;--fw-on-lime:#131124;\n  --fw-font-d:\"THd\",\"Thmanyah Display\",\"Alexandria\",system-ui,sans-serif;\n  --fw-font-s:\"THs\",\"Thmanyah Sans\",\"Alexandria\",system-ui,sans-serif;\n  --fw-card:clamp(132px,14vw,196px);--fw-gap:clamp(10px,1.2vw,16px);\n  direction:rtl;background:var(--fw-bg);color:var(--fw-text);font-family:var(--fw-font-s);\n  padding:clamp(48px,7vw,96px) 0 clamp(40px,6vw,80px);overflow:hidden;overflow:clip;position:relative;isolation:isolate\n}\n#fushar-wall *,#fushar-wall *::before,#fushar-wall *::after{box-sizing:border-box}\n#fushar-wall .fw-head{width:min(1240px,100% - 32px);margin:0 auto clamp(22px,3vw,40px);display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 40px}\n#fushar-wall h2{margin:0;font-family:var(--fw-font-d);font-weight:700;font-size:clamp(30px,4.4vw,56px);line-height:1.1;letter-spacing:-.02em;color:var(--fw-text)}\n#fushar-wall h2 em{font-style:normal;color:var(--fw-lime)}\n#fushar-wall .fw-side{max-width:440px;display:grid;gap:16px;justify-items:start}\n#fushar-wall .fw-lead{margin:0;color:var(--fw-mute);font-size:clamp(15px,1.3vw,17px);line-height:1.75}\n#fushar-wall .fw-all{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 8px 0 20px;padding-inline:20px 8px;border-radius:999px;background:var(--fw-lime);color:var(--fw-on-lime);font:700 15px/1 var(--fw-font-s);text-decoration:none;transition:transform .2s ease,box-shadow .2s ease}\n#fushar-wall .fw-all span{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--fw-on-lime);color:var(--fw-lime);font-size:16px}\n#fushar-wall .fw-all:hover{transform:translateY(-2px);box-shadow:0 10px 24px #DAFF5533}\n#fushar-wall :focus-visible{outline:2px solid var(--fw-lime);outline-offset:3px}\n\n/* الصفوف: الاتجاه LTR داخليًا عشان الحساب يكون ثابت، والبطاقة نفسها RTL */\n#fushar-wall .fw-rows{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--fw-gap);direction:ltr;overflow:hidden;overflow:clip;\n  -webkit-mask:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}\n#fushar-wall .fw-row{display:flex;gap:var(--fw-gap);width:max-content;padding-inline-end:var(--fw-gap);\n  animation:fwMarq var(--fw-dur,48s) linear infinite;will-change:transform}\n#fushar-wall .fw-row[data-dir=\"rev\"]{animation-direction:reverse}\n#fushar-wall .fw-rows:hover .fw-row,#fushar-wall .fw-rows:focus-within .fw-row,#fushar-wall.is-paused .fw-row,#fushar-wall.is-off .fw-row{animation-play-state:paused}\n@keyframes fwMarq{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}\n\n#fushar-wall .fw-card{position:relative;flex:0 0 auto;width:var(--fw-card);aspect-ratio:2/3;border-radius:16px;overflow:hidden;\n  background:var(--fw-surface);box-shadow:inset 0 0 0 1px var(--fw-line);direction:rtl;color:var(--fw-text);text-decoration:none;\n  transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease}\n#fushar-wall .fw-card img{display:block;width:100%;height:100%;object-fit:cover}\n#fushar-wall .fw-card:hover{transform:translateY(-4px);box-shadow:inset 0 0 0 2px var(--fw-lime),0 14px 30px #0008}\n#fushar-wall .fw-card .fw-meta{display:none}\n/* البطاقة الاحتياطية لو الصورة ما حمّلت */\n#fushar-wall .fw-card.is-fallback{display:grid;place-items:center;padding:16px;text-align:center;\n  background:radial-gradient(90% 70% at 50% 0%,#AB94FF33,transparent 70%),var(--fw-surface)}\n#fushar-wall .fw-card.is-fallback .fw-meta{display:grid;gap:8px;justify-items:center}\n#fushar-wall .fw-meta b{font:700 16px/1.35 var(--fw-font-d)}\n#fushar-wall .fw-meta small{color:var(--fw-mute);font-size:12px;direction:ltr}\n#fushar-wall .fw-meta small i{font-style:normal;color:var(--fw-lime)}\n#fushar-wall .fw-mark{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#DAFF551F;color:var(--fw-lime)}\n\n/* تقليل الحركة: بدون Marquee، تمرير يدوي بالسحب */\n@media (prefers-reduced-motion:reduce){\n  #fushar-wall .fw-rows{-webkit-mask:none;mask:none;padding-inline:16px;overflow:visible}\n  #fushar-wall .fw-row{animation:none;width:auto;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;direction:rtl}\n  #fushar-wall .fw-row [data-clone]{display:none}\n  #fushar-wall .fw-card{scroll-snap-align:start}\n  #fushar-wall .fw-card,#fushar-wall .fw-all{transition:none}\n}\n@media (max-width:640px){\n  #fushar-wall .fw-head{flex-direction:column;align-items:flex-start}\n}";
  var HTML = "<section id=\"fushar-wall\" class=\"s-block\" aria-labelledby=\"fw-title\">\n  <div class=\"fw-head\">\n    <h2 id=\"fw-title\">وش نشوف <em>الليلة؟</em></h2>\n    <div class=\"fw-side\">\n      <p class=\"fw-lead\">عيّنة من أعلى المسلسلات تقييمًا في المكتبة، حسب IMDb. كلها موجودة في فشار TV.</p>\n      <a class=\"fw-all\" href=\"https://fushar-sa.com/assets/library/posters.html\" target=\"_blank\" rel=\"noopener\">عرض الكل <span aria-hidden=\"true\">←</span></a>\n    </div>\n  </div>\n  <div class=\"fw-rows\"></div>\n</section>";

  function isHome() {
    return !!document.querySelector('.site-header--home') || document.body.classList.contains('index') || /^\/(ar|en)?\/?$/.test(location.pathname);
  }
  function mount() {
    if (document.getElementById('fushar-wall')) return true;
    if (HOME_ONLY && !isHome()) return false;
    var anchor = document.querySelector(SELECTOR);
    if (!anchor) return false;
    if (!document.getElementById('fushar-wall-css')) {
      var st = document.createElement('style'); st.id = 'fushar-wall-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    anchor.insertAdjacentHTML(POSITION, HTML);
    render(document.getElementById('fushar-wall'));
    return true;
  }

  // رائد يرسم الصفحة بعد التحميل (React)، فننتظر بلوك الباقات ونرجع نركّب لو انمسح بالتنقّل
  var queued = false;
  function tick() { queued = false; try { mount(); } catch (e) { /* ما نكسر المتجر */ } }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(tick); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  if (window.salla && salla.onReady) salla.onReady(schedule);
})();
