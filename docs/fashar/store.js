/* متجر فشار التجريبي: سلة + مفضلة + خيارات المنتج. الدفع الفعلي عن طريق سلة (STORE.sallaUrl). */
(function () {
  var STORE = { sallaUrl: "" }; // ضع رابط متجر فشار في سلة هنا
  var NAMES = { netflix: "اشتراك نتفلكس", shahid: "اشتراك شاهد", osn: "اشتراك OSN+", prime: "اشتراك برايم فيديو", youtube: "اشتراك يوتيوب بريميوم" };
  var PRICES = { netflix: [11, 33, 132], shahid: [10, 30, 120], osn: [10, 30, 120] };
  var DUR = ["شهر", "٣ أشهر", "سنة"];
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  var en = function (s) { return String(s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); };
  var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(msg) {
    var t = $("#fsToast");
    if (!t) { t = document.createElement("div"); t.id = "fsToast"; t.className = "fs-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2400);
  }

  /* ---------- السلة ---------- */
  function cart() { return get("fs-cart", []); }
  function total(c) { return c.reduce(function (s, i) { return s + i.price; }, 0); }
  function syncBadge() {
    var c = cart();
    $$(".s-cart-summary-count").forEach(function (b) { b.textContent = ar(c.length); });
    $$(".s-cart-summary-total").forEach(function (b) { b.textContent = ar(total(c)) + " ر.س"; });
  }
  function add(item) { var c = cart(); c.push(item); put("fs-cart", c); syncBadge(); toast("تمت إضافة " + item.name + " للسلة"); }
  function openCart() {
    var d = $("#cartDrawer"), p = d.firstElementChild, c = cart();
    var rows = c.length ? c.map(function (i, k) {
      return '<li class="fs-cart-row"><img src="img/' + i.id + '.webp" alt=""><div><b>' + i.name + '</b><small>' + i.dur + ' · ' + i.phone + '</small></div>' +
        '<span>' + ar(i.price) + ' ر.س</span><button type="button" class="fs-x" data-rm="' + k + '" aria-label="حذف"><i class="sicon-cancel"></i></button></li>';
    }).join("") : '<li class="fs-cart-empty"><i class="sicon-shopping-bag"></i><p>سلتك فاضية</p></li>';
    p.innerHTML = '<div class="fs-cart-head"><h2>سلة المشتريات</h2><button type="button" class="fs-x" data-close aria-label="إغلاق"><i class="sicon-cancel"></i></button></div>' +
      '<ul class="fs-cart-list">' + rows + '</ul>' +
      (c.length ? '<div class="fs-cart-foot"><div class="fs-cart-total"><span>الإجمالي</span><b>' + ar(total(c)) + ' ر.س</b></div>' +
        '<salla-button class="s-button-wrap hydrated"><button type="button" class="s-button-element s-button-btn s-button-solid s-button-wide s-button-primary" data-checkout><span class="s-button-text">إتمام الطلب</span></button></salla-button>' +
        '<p class="fs-cart-note" hidden></p></div>' : "");
    d.hidden = false; document.body.classList.add("fs-lock");
    var x = $("[data-close]", p); x && x.focus();
  }
  function closeCart() { $("#cartDrawer").hidden = true; document.body.classList.remove("fs-lock"); }

  /* ---------- المفضلة (القلب) ---------- */
  function syncWish() {
    var w = get("fs-wish", []);
    $$("[data-wish]").forEach(function (el) {
      var on = w.indexOf(el.getAttribute("data-wish")) > -1, b = $("button", el);
      el.classList.toggle("s-product-card-wishlist-added", on); el.classList.toggle("is-added", on);
      if (b) { b.setAttribute("aria-pressed", on); var i = $("i", b); if (i) i.className = on ? "sicon-heart-fill" : "sicon-heart"; }
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    var wish = t.closest("[data-wish]");
    if (wish) {
      e.preventDefault(); e.stopPropagation();
      var id = wish.getAttribute("data-wish"), w = get("fs-wish", []), k = w.indexOf(id);
      if (k > -1) { w.splice(k, 1); toast("انحذف من المفضلة"); } else { w.push(id); toast("انضاف للمفضلة"); }
      put("fs-wish", w); syncWish(); return;
    }
    var a = t.closest("[data-add]");
    if (a) { e.preventDefault(); location.href = "product-" + a.getAttribute("data-add") + ".html#pf"; return; }
    if (t.closest("[data-open-cart], .s-cart-summary-wrapper")) { e.preventDefault(); openCart(); return; }
    if (t.closest("[data-close]") || t.id === "cartDrawer") { closeCart(); return; }
    var rm = t.closest("[data-rm]");
    if (rm) { var c = cart(); c.splice(+rm.getAttribute("data-rm"), 1); put("fs-cart", c); syncBadge(); openCart(); return; }
    if (t.closest("[data-checkout]")) {
      if (STORE.sallaUrl) { location.href = STORE.sallaUrl; return; }
      var n = $(".fs-cart-note"); n.hidden = false; n.textContent = "هذي نسخة تجريبية. الدفع الفعلي يكون من متجر فشار في سلة بعد ربط الرابط.";
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#cartDrawer").hidden) closeCart(); });

  /* ---------- صفحة المنتج ---------- */
  var pf = $("#pf"), single = $(".product-single[data-product]");
  if (pf && single && $("#add")) {
    var id = single.getAttribute("data-product"), prices = PRICES[id], ph = $("#phone"), err = $("#phErr");
    var cur = function () { var r = $("input[name=dur]:checked"); return r ? +r.value : 0; };
    var upd = function () { var v = ar(prices[cur()]) + " ر.س"; $("#tp").textContent = v; $(".price .total-price").textContent = v;
      var per = $(".fs-per"); if (per) per.textContent = "/ " + DUR[cur()]; };
    $$("input[name=dur]").forEach(function (r) { r.addEventListener("change", upd); });
    ph.addEventListener("input", function () { var v = en(ph.value).replace(/\D/g, "").slice(0, 10); if (ph.value !== v) ph.value = v; if (/^05\d{8}$/.test(v)) { err.hidden = true; ph.removeAttribute("aria-invalid"); } });
    pf.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = en(ph.value).replace(/\D/g, "");
      if (!/^05\d{8}$/.test(v)) { err.hidden = false; ph.setAttribute("aria-invalid", "true"); ph.focus(); return; }
      add({ id: id, name: NAMES[id], dur: DUR[cur()], price: prices[cur()], phone: ar(v) });
    });
    upd();
  }

  syncBadge(); syncWish();
})();
/* مساحة للهيدر الثابت مثل ملاك */
(function(){var h=document.querySelector("header.store-header"),i=h&&h.querySelector(".inner");if(!i)return;
var f=function(){h.style.minHeight=i.offsetHeight+"px"};f();addEventListener("resize",f);addEventListener("load",f);})();
