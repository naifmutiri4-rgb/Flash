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
