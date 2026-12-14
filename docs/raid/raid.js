(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* forecourt: drag or swipe the photo; the next car comes forward and its name lands on top */
  var stage = $("[data-bays]");
  if (stage) {
    var bays = $$(".bay", stage), n = bays.length, cur = 0, timer = 0, prog = $(".fc-prog");
    var paint = function () {
      bays.forEach(function (b, i) {
        var d = (i - cur + n) % n;
        b.className = "bay " + (d === 0 ? "d0" : d === 1 ? "d1" : d === 2 ? "d2" : "dx");
        b.style.transform = "";
        b.setAttribute("aria-hidden", d === 0 ? "false" : "true");
        $$("a", b).forEach(function (a) { a.tabIndex = d === 0 ? 0 : -1; });
      });
      if (prog && timer) { prog.classList.remove("run"); void prog.offsetWidth; prog.classList.add("run"); }
    };
    var go = function (s) { cur = (cur + s + n) % n; paint(); };
    var stop = function () { clearInterval(timer); timer = 0; if (prog) prog.classList.remove("run"); };
    var start = function () { if (!reduce && !timer) { timer = setInterval(function () { go(1); }, 6500); paint(); } };
    if (n > 1) {
      $(".nav-bays").hidden = false;
      var hint = $(".swipe-hint"); if (hint) hint.hidden = false;
      $("[data-next]").addEventListener("click", function () { stop(); go(1); });
      $("[data-prev]").addEventListener("click", function () { stop(); go(-1); });
      var x0 = null, y0 = 0, dx = 0, moved = false, front = null, pid = null;
      stage.addEventListener("pointerdown", function (e) {
        if (e.button > 0 || e.target.closest("a,button")) return;
        x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; front = $(".bay.d0", stage); pid = e.pointerId;
      });
      stage.addEventListener("pointermove", function (e) {
        if (x0 === null || e.pointerId !== pid) return;
        dx = e.clientX - x0;
        if (!moved) {
          if (Math.abs(e.clientY - y0) > Math.abs(dx) && Math.abs(e.clientY - y0) > 8) { x0 = null; return; }
          if (Math.abs(dx) < 8) return;
          moved = true; stop(); stage.classList.add("drag");
          try { stage.setPointerCapture(pid); } catch (err) {}
        }
        if (front) front.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 90).toFixed(2) + "deg)";
      });
      var end = function () {
        if (x0 === null) return;
        x0 = null; stage.classList.remove("drag");
        if (!moved) return;
        if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1); else if (front) front.style.transform = "";
      };
      stage.addEventListener("pointerup", end);
      stage.addEventListener("pointercancel", end);
      stage.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
      addEventListener("keydown", function (e) {
        if (!stage.contains(document.activeElement)) return;
        if (e.key === "ArrowLeft") { stop(); go(1); }
        if (e.key === "ArrowRight") { stop(); go(-1); }
      });
      stage.addEventListener("mouseenter", stop);
      stage.addEventListener("focusin", stop);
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


  /* arrivals: sections replay their entrance every time they come back into view */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle("in", en.isIntersecting); });
    }, { threshold: 0, rootMargin: "-12% 0px -12% 0px" });
    $$("[data-in]").forEach(function (el) { io.observe(el); });
  }

  /* how: the road draws with scroll; the car stops at each step it reaches */
  var road = $("[data-road]"), steps = road ? $$("li", road) : [];
  var roadUpd = function () {
    if (!road) return;
    var r = road.getBoundingClientRect(), vh = innerHeight;
    var p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.35)));
    if (reduce) p = 1;
    road.style.setProperty("--p", p.toFixed(3));
    steps.forEach(function (li, i) { li.classList.toggle("lit", p >= i / Math.max(1, steps.length - 1) - 0.02); });
  };

  /* sell: headlight beam follows the pointer */
  var sellEl = $(".sell");
  if (sellEl && !reduce && matchMedia("(hover:hover)").matches) {
    sellEl.addEventListener("pointermove", function (e) {
      var r = sellEl.getBoundingClientRect();
      sellEl.classList.add("aim");
      sellEl.style.setProperty("--bx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      sellEl.style.setProperty("--by", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
    sellEl.addEventListener("pointerleave", function () { sellEl.classList.remove("aim"); });
  }

  /* scroll-linked: review words fill, sell photo drifts */
  var lead = $("[data-fill]"), words = lead ? $$("p span", lead) : [], sell = $(".sell"), ph = $(".sell-ph");
  if (reduce) { words.forEach(function (w) { w.classList.add("lit"); }); }
  var ticking = false;
  var onScroll = function () {
    ticking = false;
    roadUpd();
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
