(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* forecourt: cars advance in depth */
  var stage = $("[data-bays]");
  if (stage) {
    var bays = $$(".bay", stage), n = bays.length, cur = 0, timer;
    var paint = function () {
      bays.forEach(function (b, i) {
        var d = (i - cur + n) % n;
        b.className = "bay " + (d === 0 ? "d0" : d === 1 ? "d1" : d === 2 ? "d2" : "dx");
        b.setAttribute("aria-hidden", d === 0 ? "false" : "true");
        $$("a", b).forEach(function (a) { a.tabIndex = d === 0 ? 0 : -1; });
      });
    };
    var go = function (s) { cur = (cur + s + n) % n; paint(); };
    if (n > 1) {
      var ctl = $(".nav-bays"); ctl.hidden = false;
      $("[data-next]").addEventListener("click", function () { go(1); stop(); });
      $("[data-prev]").addEventListener("click", function () { go(-1); stop(); });
      var x0 = null;
      stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) { go(dx > 0 ? 1 : -1); stop(); }
      });
      var start = function () { if (!reduce) timer = setInterval(function () { go(1); }, 6500); };
      var stop = function () { clearInterval(timer); };
      stage.addEventListener("mouseenter", stop); stage.addEventListener("focusin", stop);
      paint(); start();
    }
  }

  /* budget lanes */
  var lanes = $$("[data-lane]");
  lanes.forEach(function (l) {
    l.addEventListener("mouseenter", function () { lanes.forEach(function (o) { o.classList.toggle("on", o === l); }); });
  });

  /* maker filter */
  var chips = $(".chips");
  if (chips) {
    chips.hidden = false;
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", chips).forEach(function (c) { c.classList.toggle("on", c === b); });
      var m = b.getAttribute("data-m");
      $$(".car").forEach(function (c) { c.hidden = m !== "*" && c.getAttribute("data-maker") !== m; });
    });
  }

  /* scroll-linked: review words fill, sell photo drifts */
  var lead = $("[data-fill]"), words = lead ? $$("p span", lead) : [], sell = $(".sell"), ph = $(".sell-ph");
  if (reduce) { words.forEach(function (w) { w.classList.add("lit"); }); }
  var ticking = false;
  var onScroll = function () {
    ticking = false;
    var vh = innerHeight;
    if (words.length && !reduce) {
      var r = lead.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var k = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle("lit", i < k); });
    }
    if (sell && ph && !reduce) {
      var s = sell.getBoundingClientRect();
      if (s.bottom > 0 && s.top < vh) ph.style.setProperty("--sy", ((s.top / vh) * -10).toFixed(2) + "%");
    }
  };
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
