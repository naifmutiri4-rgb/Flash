/* فشار — متجر تجريبي بهيكل ثيم ملاك (سلة). البيانات هنا، والطلب الحقيقي يكون من سلة. */
const STORE = {
  name: "فشار",
  sallaUrl: "",            // رابط متجر فشار على سلة — يتعبّى لاحقًا
  ad: ["تسليم فوري بعد الدفع", "الإيميل والرمز ورقم ملفك توصلك مباشرة", "ادفع بـ Apple Pay أو مدى"],
};

const PRODUCTS = [
  { id: "netflix", name: "اشتراك نتفلكس", plat: "نتفلكس", c: "#E50914", prices: [11, 33, 132],
    mood: "ليلة مطر، شارع أحمر، وحلقة وحدة ما تكفي.",
    shows: ["Breaking Bad", "Stranger Things", "Squid Game", "Money Heist", "Wednesday", "مدرسة الروابي للبنات"] },
  { id: "shahid", name: "اشتراك شاهد", plat: "شاهد", c: "#19C37D", prices: [10, 30, 120],
    mood: "طين الدرعية، صوت البنادق، وحكايات تعرفها من أول مشهد.",
    shows: ["الهيبة", "رشاش", "العاصوف", "شارع الأعشى", "بطلوع الروح"] },
  { id: "osn", name: "اشتراك OSN+", plat: "OSN+", c: "#7B5CFF", prices: [10, 30, 120],
    mood: "ثلج وتنانين وعروش، وموسم جديد ينتظرك.",
    shows: ["House of the Dragon", "Game of Thrones", "The Last of Us", "The Penguin", "Succession"] },
  { id: "prime", name: "اشتراك برايم فيديو", plat: "برايم", c: "#00A8E1", prices: null,
    mood: "مدينة تحترق وأبطال مو أبطال، والقصة تبدأ الحين.",
    shows: ["The Boys", "Reacher", "Fallout", "Invincible", "Jack Ryan"] },
  { id: "youtube", name: "اشتراك يوتيوب بريميوم", plat: "يوتيوب", c: "#FF0033", prices: null,
    mood: "سماعتك، جوالك، وبدون ولا إعلان.",
    perks: ["بدون إعلانات", "تحميل المقاطع والمشاهدة بدون نت", "التشغيل في الخلفية والشاشة مقفلة", "يوتيوب ميوزك بدون إعلانات"] },
];
const DUR = ["شهر", "٣ أشهر", "سنة"];

/* إثباتات تجريبية — تُستبدل بتقييمات وأرقام حقيقية من سلة قبل النشر */
const DEMO_REVIEWS = [
  { n: "اسم العميل", s: 5, t: "نص تقييم تجريبي، يُستبدل بتقييم حقيقي من سلة.", p: "نتفلكس" },
  { n: "اسم العميل", s: 5, t: "نص تقييم تجريبي، يُستبدل بتقييم حقيقي من سلة.", p: "شاهد" },
  { n: "اسم العميل", s: 4, t: "نص تقييم تجريبي، يُستبدل بتقييم حقيقي من سلة.", p: "OSN+" },
];
const DEMO_STATS = [["٠٠٠", "طلب منفّذ"], ["٠٫٠", "متوسط التقييم"], ["٠٠ د", "متوسط وقت التسليم"]];

const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nm = s => /[A-Za-z]/.test(s) ? `<bdi dir="ltr">${esc(s)}</bdi>` : esc(s);
const icon = {
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  cart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

/* ---------- السلة (محلية للتجربة) ---------- */
const cart = {
  get() { try { return JSON.parse(localStorage.getItem("fs-cart") || "[]"); } catch { return []; } },
  set(v) { try { localStorage.setItem("fs-cart", JSON.stringify(v)); } catch {} renderCount(); },
};
function renderCount() { const n = cart.get().length; document.querySelectorAll(".s-cart-summary-count").forEach(e => { e.textContent = ar(n); e.hidden = !n; }); }

/* ---------- الهيدر والفوتر (هيكل ملاك) ---------- */
function header() {
  return `<header class="store-header dark fixed-sticky"><div id="mainnav" class="main-nav-container"><div class="header-inner inner">
  <div class="angel-ad overflow-hidden"><div class="mask-block"><div class="angel-ad__slider">${STORE.ad.concat(STORE.ad).map(t => `<div class="angel-ad__item"><span class="angel-ad__content">${esc(t)}</span></div>`).join("")}</div></div></div>
  <div class="header-container container"><div class="hdr-row">
    <div class="hdr-side"><button class="header-btn mburger" aria-label="القائمة">${icon.menu}</button></div>
    <a class="navbar-brand" href="index.html"><img src="logo.png" alt="" width="34" height="34"><span>${STORE.name}</span></a>
    <div class="hdr-side hdr-end"><button class="header-btn search-btn" aria-label="بحث">${icon.search}</button><button class="header-btn" aria-label="حسابي">${icon.user}</button>
      <a class="s-cart-summary-wrapper header-btn" href="#" data-open-cart aria-label="السلة">${icon.cart}<span class="s-cart-summary-count" hidden>٠</span></a></div>
  </div></div></div></div></header>`;
}
function footer() {
  return `<footer class="store-footer"><div class="container ftr">
  <a class="navbar-brand" href="index.html"><img src="logo.png" alt="" width="34" height="34"><span>${STORE.name}</span></a>
  <p>كل منصاتك، من متجر واحد. الدفع والطلب عن طريق سلة.</p>
  <nav class="ftr-links"><a href="index.html#products">المنتجات</a><a href="index.html#how">طريقة التسليم</a><a href="index.html#reviews">آراء العملاء</a></nav>
  <small>نسخة تجريبية للمعاينة — ليست المتجر الرسمي.</small></div></footer>
  <div class="cart-drawer" id="cartDrawer" hidden><div class="cart-panel s-modal-body" role="dialog" aria-modal="true" aria-label="السلة"></div></div>`;
}

/* ---------- كرت المنتج (s-product-card) ---------- */
function card(p) {
  const price = p.prices ? `<div class="s-product-card-sale-price"><span class="from">يبدأ من</span> <h4 class="s-product-card-price">${ar(p.prices[0])} ر.س</h4></div>` : `<h4 class="s-product-card-price soon">قريبًا</h4>`;
  return `<div class="s-product-card-entry s-product-card-vertical rounded-2xl" style="--c:${p.c}">
  <div class="s-product-card-image"><a href="product.html?id=${p.id}"><img class="s-product-card-image-cover" src="img/${p.id}.webp" alt="${esc(p.name)}" loading="lazy" width="720" height="720"></a></div>
  <div class="s-product-card-content"><div class="s-product-card-content-main"><h3 class="s-product-card-content-title"><a href="product.html?id=${p.id}">${nm(p.name)}</a></h3></div>
  <div class="s-product-card-content-sub">${price}</div>
  <div class="s-product-card-content-footer"><a class="s-button-element s-button-primary" href="product.html?id=${p.id}">${p.prices ? "اختر المدة" : "التفاصيل"}</a></div></div></div>`;
}

/* ---------- الرئيسية ---------- */
function home() {
  const reviews = DEMO_REVIEWS.map(r => `<figure class="rv"><div class="rv-stars" aria-label="${r.s} من 5">${icon.star.repeat(r.s)}</div><blockquote>${esc(r.t)}</blockquote><figcaption><b>${esc(r.n)}</b> · ${nm(r.p)}</figcaption></figure>`).join("");
  return `<main>
  <section class="s-block s-block--fixed-banner"><div class="container"><a class="banner banner--fixed" href="#products"><picture><source media="(max-width:767px)" srcset="img/banner-m.webp"><img src="img/banner-d.webp" alt="كل منصاتك، من متجر واحد" width="1600" height="640"></picture></a></div></section>
  <section class="s-block s-block--angel-products angel-products" id="products"><div class="container">
    <div class="s-block__title angel-products-title"><h2>اختر منصتك</h2><p>اشتراكات بالشهر أو ٣ أشهر أو سنة، والكود يوصلك بعد الدفع مباشرة.</p></div>
    <div class="s-products-list-wrapper s-products-list-vertical-cards">${PRODUCTS.map(card).join("")}</div></div></section>
  <section class="s-block s-block--fixed-banner"><div class="container"><a class="banner banner--fixed" href="#how"><img src="img/banner-delivery.webp" alt="ادفع بـ Apple Pay ويوصلك الكود فورًا" width="1600" height="640" loading="lazy"></a></div></section>
  <section class="s-block how" id="how"><div class="container"><div class="s-block__title"><h2>طريقة التسليم</h2><p>ثلاث خطوات، وتستلم اشتراكك.</p></div>
    <ol class="fs-steps big"><li><b>اختر المنصة والمدة</b><span>شهر، ٣ أشهر أو سنة.</span></li><li><b>سجّل رقم جوالك</b><span>في خانة رقم الجوال داخل المنتج.</span></li><li><b>ادفع واستلم</b><span>يوصلك الإيميل والرمز ورقم ملفك.</span></li></ol></div></section>
  <section class="s-block proof" id="reviews"><div class="container"><div class="s-block__title"><h2>آراء العملاء</h2><p><span class="demo-tag">تجريبي</span> تُستبدل بالتقييمات والأرقام الحقيقية من سلة.</p></div>
    <div class="stats">${DEMO_STATS.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("")}</div>
    <div class="rv-grid">${reviews}</div></div></section>
  <section class="s-block s-block--fixed-banner"><div class="container"><a class="banner banner--fixed" href="#products"><img src="img/banner-prices.webp" alt="الأسعار الشهرية" width="1600" height="640" loading="lazy"></a></div></section>
  </main>`;
}

/* ---------- صفحة المنتج (product-single) ---------- */
function product(p) {
  const opts = p.prices ? `<div id="product-tabs-options"><div class="s-product-options-wrapper">
    <div class="s-product-options-option-container"><div class="s-product-options-option-label"><b>المدة</b><small>اختر مدة الاشتراك</small></div>
      <div class="s-product-options-grid-mode" role="radiogroup" aria-label="المدة">${DUR.map((d, i) => `<label><input type="radio" name="dur" value="${i}" ${i ? "" : "checked"}><div class="s-product-options-grid-mode-span">${d}<small>${ar(p.prices[i])} ر.س</small></div></label>`).join("")}</div></div>
    <div class="s-product-options-option-container s-product-options-text"><div class="s-product-options-option-label"><b>رقم الجوال <i class="req">*</i></b><small>نرسل عليه بيانات اشتراكك</small></div>
      <input class="s-form-control" id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="05xxxxxxxx" maxlength="10" aria-describedby="phErr"><p class="err" id="phErr" hidden>اكتب رقم جوال سعودي صحيح يبدأ بـ 05</p></div></div></div>
    <div class="sticky-product-bar"><div class="bar-price"><small>الإجمالي</small><b class="total-price" id="tp">${ar(p.prices[0])} ر.س</b></div><button class="s-button-element s-button-primary" id="add" type="submit">إضافة للسلة</button></div>`
    : `<div class="soon-box">هذا المنتج يفتح قريبًا. تابعنا وأول ما ينزل بنعلن عنه.</div>`;
  const list = p.shows ? `<p>اشتراك ${nm(p.plat)} بالمدة اللي تختارها: شهر، ٣ أشهر أو سنة. وتقدر تشوف فيه مسلسلات مثل:</p><ul>${p.shows.map(s => `<li>${nm(s)}</li>`).join("")}</ul>`
    : `<p>اشتراك يوتيوب بريميوم بالمدة اللي تختارها: شهر، ٣ أشهر أو سنة.</p><ul>${p.perks.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`;
  const mood = `<div class="fs-mood fs-mood--art" style="--c:${p.c}"><div class="fs-mood-art" aria-hidden="true"><span>${esc(p.plat)}</span>${(p.shows || p.perks).slice(0, 4).map((s, i) => `<i style="--i:${i}">${nm(s)}</i>`).join("")}</div>
    <div class="fs-mood-t"><h3>${nm(p.name)}</h3><p>${esc(p.mood)}</p></div></div>`;
  return `<main class="product-single"><nav class="breadcrumbs container"><ol class="s-breadcrumb-wrapper"><li><a href="index.html">الرئيسية</a></li><li aria-hidden="true">‹</li><li>${nm(p.name)}</li></ol></nav>
  <div class="container pp"><div class="sidebar"><img class="pp-img" src="img/${p.id}.webp" alt="${esc(p.name)}" width="720" height="720"></div>
  <div class="main-content"><div class="flex flex-col"><h1>${nm(p.name)}</h1></div>
    <div class="price">${p.prices ? `<span class="total-price">${ar(p.prices[0])} ر.س</span> <small class="per">/ شهر</small>` : `<span class="total-price soon">قريبًا</span>`}</div>
    <form class="product-form" id="pf" novalidate>${opts}</form>
    <article class="full-description">${mood}<h3>وصف المنتج</h3>${list}
      <h3>طريقة التسليم</h3><ol class="fs-steps"><li>اختر المدة المناسبة لك</li><li>سجّل رقم جوالك في الخانة</li><li>بعد الدفع يوصلك الإيميل والرمز ورقم ملفك</li></ol></article>
  </div></div>
  <section class="s-block s-block--angel-products angel-products"><div class="container"><div class="s-block__title angel-products-title"><h2>منصات ثانية</h2></div>
    <div class="s-products-list-wrapper s-products-list-vertical-cards">${PRODUCTS.filter(x => x.id !== p.id).map(card).join("")}</div></div></section></main>`;
}

/* ---------- السلة ---------- */
function openCart() {
  const d = $("#cartDrawer"), items = cart.get();
  const total = items.reduce((a, i) => a + i.price, 0);
  $(".cart-panel", d).innerHTML = `<div class="cart-head"><h2>السلة</h2><button class="header-btn" data-close aria-label="إغلاق">${icon.x}</button></div>
  ${items.length ? `<ul class="cart-items">${items.map((i, k) => `<li class="cart-item"><img src="img/${i.id}.webp" alt="" width="64" height="64"><div><b>${nm(i.name)}</b><small>${i.dur} · ${i.phone}</small></div><span>${ar(i.price)} ر.س</span><button class="rm" data-rm="${k}" aria-label="حذف">${icon.x}</button></li>`).join("")}</ul>
  <div class="cart-summary"><span>الإجمالي</span><b>${ar(total)} ر.س</b></div>
  <button class="s-button-element s-button-primary" id="checkout">إتمام الطلب</button><p class="note" id="coNote" hidden>هذي نسخة تجريبية. إتمام الطلب والدفع يكون من متجر فشار على سلة.</p>`
    : `<p class="empty">السلة فاضية. اختر منصتك وابدأ.</p><a class="s-button-element s-button-primary" href="index.html#products" data-close>تصفح المنتجات</a>`}`;
  d.hidden = false; requestAnimationFrame(() => d.classList.add("on"));
  $("[data-close]", d)?.focus();
}
function closeCart() { const d = $("#cartDrawer"); d.classList.remove("on"); setTimeout(() => d.hidden = true, 250); }

function toast(t) { let e = $(".toast"); if (!e) { e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); document.body.append(e); } e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 2200); }

/* ---------- تشغيل ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page, app = $("#app-root");
  let html = home();
  if (page === "product") {
    const p = PRODUCTS.find(x => x.id === new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
    document.title = `${p.name} | ${STORE.name}`; html = product(p);
    app.innerHTML = header() + html + footer();
    const f = $("#pf"), ph = $("#phone");
    if (p.prices) {
      f.addEventListener("change", e => { if (e.target.name === "dur") $("#tp").textContent = ar(p.prices[+e.target.value]) + " ر.س"; });
      ph.addEventListener("input", () => { ph.value = ph.value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, ""); $("#phErr").hidden = true; ph.removeAttribute("aria-invalid"); });
      f.addEventListener("submit", e => {
        e.preventDefault();
        if (!/^05\d{8}$/.test(ph.value)) { $("#phErr").hidden = false; ph.setAttribute("aria-invalid", "true"); ph.focus(); return; }
        const i = +f.dur.value;
        cart.set(cart.get().concat({ id: p.id, name: p.name, dur: DUR[i], price: p.prices[i], phone: ph.value }));
        toast("انضاف للسلة"); openCart();
      });
    }
  } else app.innerHTML = header() + html + footer();
  renderCount();
  document.addEventListener("click", e => {
    if (e.target.closest("[data-open-cart]")) { e.preventDefault(); openCart(); }
    else if (e.target.closest("[data-close]") || e.target.id === "cartDrawer") closeCart();
    else if (e.target.closest("[data-rm]")) { const k = +e.target.closest("[data-rm]").dataset.rm; const c = cart.get(); c.splice(k, 1); cart.set(c); openCart(); }
    else if (e.target.id === "checkout") { if (STORE.sallaUrl.startsWith("https://")) location.href = STORE.sallaUrl; else $("#coNote").hidden = false; }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#cartDrawer").hidden) closeCart(); });
});
