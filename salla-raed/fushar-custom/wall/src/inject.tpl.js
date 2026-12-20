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

/*@JS@*/

  var CSS = /*@CSS@*/;
  var HTML = /*@HTML@*/;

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
