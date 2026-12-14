(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* forecourt: drag the car or pick a thumbnail; the frame wipes in, the name rises, the glass facts settle */
  var stage = $("[data-bays]");
  if (stage) {
    var bays = $$(".bay", stage), n = bays.length, cur = 0, timer = 0, ths = $(".ths"), thb = ths ? $$(".th", ths) : [];
    var paint = function () {
      bays.forEach(function (b, i) {
        b.className = "bay" + (i === cur ? " d0" : "");
        var f = $(".bay-frame", b); if (f) f.style.transform = "";
        b.setAttribute("aria-hidden", i === cur ? "false" : "true");
        $$("a", b).forEach(function (a) { a.tabIndex = i === cur ? 0 : -1; });
      });
      thb.forEach(function (t, i) { t.classList.toggle("on", i === cur); t.setAttribute("aria-pressed", i === cur ? "true" : "false"); });
      if (ths && timer) { ths.classList.remove("run"); void ths.offsetWidth; ths.classList.add("run"); }
      var on = thb[cur];
      if (on && ths.scrollWidth > ths.clientWidth) ths.scrollTo({ left: on.offsetLeft - ths.clientWidth / 2 + on.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
    };
    var to = function (i) { cur = (i + n) % n; paint(); };
    var go = function (s) { to(cur + s); };
    var stop = function () { clearInterval(timer); timer = 0; if (ths) ths.classList.remove("run"); };
    var start = function () { if (!reduce && !timer) { timer = setInterval(function () { go(1); }, 6500); paint(); } };
    if (n > 1) {
      $(".nav-bays").hidden = false;
      $("[data-next]").addEventListener("click", function () { stop(); go(1); });
      $("[data-prev]").addEventListener("click", function () { stop(); go(-1); });
      thb.forEach(function (t, i) { t.addEventListener("click", function () { stop(); to(i); }); });
      var x0 = null, y0 = 0, dx = 0, moved = false, front = null, pid = null;
      stage.addEventListener("pointerdown", function (e) {
        if (e.button > 0 || !e.target.closest(".bay-stage") || e.target.closest("a,button")) return;
        x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; front = $(".bay.d0 .bay-frame", stage); pid = e.pointerId;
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
        if (front) front.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 120).toFixed(2) + "deg)";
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
        if (!stage.contains(document.activeElement) && !(ths && ths.contains(document.activeElement))) return;
        if (e.key === "ArrowLeft") { stop(); go(1); }
        if (e.key === "ArrowRight") { stop(); go(-1); }
      });
      stage.addEventListener("mouseenter", stop);
      stage.addEventListener("focusin", stop);
      paint(); start();
    }
  }

  /* sticky filter sits under the header */
  var topEl = $(".top");
  var setHH = function () { if (topEl) doc.style.setProperty("--hh", topEl.offsetHeight + "px"); };
  setHH(); addEventListener("resize", setHH);


  /* budget: the bar glints while you drag it; cars over budget step back, the rest move to the front */
  var bud = $("[data-budget]");
  if (bud) {
    var rng = $("[data-range]", bud), sl = $(".slide", bud), bv = $("[data-bv]", bud), bn = $("[data-bn]", bud), list = $("[data-bcars]", bud);
    var items = $$("li", list), idle = 0, lastIn = -1;
    var upd = function () {
      var v = +rng.value, min = +rng.min, max = +rng.max, k = 0;
      sl.style.setProperty("--pct", ((v - min) / (max - min) * 100).toFixed(2) + "%");
      bv.textContent = v.toLocaleString("en-US");
      items.forEach(function (li) { var ok = +li.getAttribute("data-p") <= v; li.classList.toggle("out", !ok); if (ok) k++; });
      bn.textContent = k;
      if (k !== lastIn) {
        lastIn = k;
        var edge = items[Math.max(0, k - 1)];
        if (edge && list.scrollWidth > list.clientWidth) list.scrollTo({ left: edge.offsetLeft - list.clientWidth + edge.clientWidth + 24, behavior: reduce ? "auto" : "smooth" });
      }
    };
    rng.addEventListener("input", function () {
      upd();
      if (!reduce) { sl.classList.add("moving"); clearTimeout(idle); idle = setTimeout(function () { sl.classList.remove("moving"); }, 380); }
    });
    rng.addEventListener("pointerdown", function () { if (!reduce) sl.classList.add("moving"); });
    rng.addEventListener("pointerup", function () { idle = setTimeout(function () { sl.classList.remove("moving"); }, 380); });
    upd();
  }

  /* car page: gallery (drag, arrows, thumbs), floating glass parallax, buy bar */
  var gv = $("[data-gal]");
  if (gv) {
    var gi = $$(".pg-img", gv), gt = $$(".pg-th"), gn = $("[data-gn]"), g = 0;
    var show = function (i) {
      g = (i + gi.length) % gi.length;
      gi.forEach(function (im, k) { im.classList.toggle("on", k === g); });
      gt.forEach(function (t, k) { t.classList.toggle("on", k === g); });
      if (gn) gn.textContent = g + 1;
      var t = gt[g], row = t && t.closest(".pg-ths");
      if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - row.clientWidth / 2 + t.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
    };
    gt.forEach(function (t, k) { t.addEventListener("click", function () { show(k); }); });
    var gp = $("[data-gp]"), gx = $("[data-gx]");
    if (gp) gp.addEventListener("click", function () { show(g - 1); });
    if (gx) gx.addEventListener("click", function () { show(g + 1); });
    var sx = null, sy0 = 0;
    gv.addEventListener("pointerdown", function (e) { if (!e.target.closest("button")) { sx = e.clientX; sy0 = e.clientY; } });
    gv.addEventListener("pointerup", function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sy0)) show(dx < 0 ? g + 1 : g - 1);
    });
    gv.addEventListener("pointercancel", function () { sx = null; });
  }
  var tilt = $("[data-tilt]");
  if (tilt && !reduce && matchMedia("(hover:hover)").matches) {
    addEventListener("pointermove", function (e) {
      tilt.style.setProperty("--mx", ((e.clientX / innerWidth - 0.5) * 2).toFixed(3));
      tilt.style.setProperty("--my", ((e.clientY / innerHeight - 0.5) * 2).toFixed(3));
    });
  }
  var bar = $(".buybar"), heroAct = $(".pd-info .acts");
  if (bar && heroAct && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { bar.classList.toggle("on", !es[0].isIntersecting && es[0].boundingClientRect.top < 0); }).observe(heroAct);
  }

  /* maker -> model -> cars */
  var filt = $("[data-filt]");
  if (filt) {
    var allCars = $$(".cars .car"), count = $("[data-count]", filt), modsWrap = $(".mods-wrap", filt), maker = "*", model = "*";
    var press = function (list, el) { list.forEach(function (b) { var on = b === el; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); };
    var apply = function () {
      var k = 0;
      allCars.forEach(function (c) {
        var ok = (maker === "*" || c.getAttribute("data-maker") === maker) && (model === "*" || c.getAttribute("data-model") === model);
        c.hidden = !ok; c.classList.remove("show");
        if (ok) { c.style.setProperty("--k", k++); }
      });
      if (!reduce) { void filt.offsetWidth; allCars.forEach(function (c) { if (!c.hidden) c.classList.add("show"); }); }
      if (count) { count.textContent = k; count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump"); }
    };
    $$(".mk", filt).forEach(function (b) {
      b.addEventListener("click", function () {
        maker = b.getAttribute("data-m"); model = "*";
        press($$(".mk", filt), b);
        var open = false;
        $$(".mods", filt).forEach(function (g) {
          var on = g.getAttribute("data-for") === maker;
          g.hidden = !on;
          if (on) { open = true; var mds = $$(".md", g); press(mds, mds[0]); mds.forEach(function (m, i) { m.style.setProperty("--k", i); }); }
        });
        modsWrap.classList.toggle("open", open);
        apply();
      });
    });
    $$(".md", filt).forEach(function (b) {
      b.addEventListener("click", function () { model = b.getAttribute("data-md"); press($$(".md", b.parentNode), b); apply(); });
    });
  }

  /* cards: the rim lights up where the pointer is */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$(".car").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        c.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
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
  var marq = $("[data-marq]"), rows = marq ? $$(".rv-row", marq) : [];
  var ticking = false;
  var onScroll = function () {
    ticking = false;
    roadUpd();
    var vh = innerHeight;
    if (rows.length && !reduce) {
      var mr = marq.getBoundingClientRect();
      if (mr.bottom > -200 && mr.top < vh + 200) {
        var off = (vh - mr.top) * 0.3;
        rows.forEach(function (row) { row.style.setProperty("--off", (off * (+row.getAttribute("data-dir") || 1)).toFixed(1) + "px"); });
      }
    }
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
