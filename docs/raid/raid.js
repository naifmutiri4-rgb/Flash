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
      bv.textContent = v.toLocaleString("ar-SA");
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
  /* car page gallery ring (same build as the Flash Store review ring) + lightbox */
  var gst = $("[data-gring]");
  if (gst) {
    var gring = $(".gring", gst), all = $$(".gr", gst), gs = all, K = gs.length, ang = 0, vel = -0.06, R = 600, drag = null, run = false, lx = 0, moved = 0;
    var geo = function () {
      var w = gs[0] ? gs[0].getBoundingClientRect().width / 1 : 340;
      w = innerWidth < 720 ? 210 : 340;
      R = Math.round(w / 2 / Math.tan(Math.PI / Math.max(K, 3))) + (innerWidth < 720 ? 14 : 30);
      gs.forEach(function (f, i) { f.style.transform = "rotateY(" + (i * 360 / K) + "deg) translateZ(" + R + "px)"; });
    };
    var spin = function () {
      if (!drag) { vel += (-0.06 - vel) * 0.03; ang += vel; }
      gring.style.transform = "translateZ(" + (-R) + "px) rotateY(" + ang + "deg)";
      gs.forEach(function (f, i) {
        var c = Math.cos((i * 360 / K + ang) * Math.PI / 180);
        f.style.opacity = (0.08 + 0.92 * Math.max(0, c)).toFixed(2);
        f.tabIndex = c > 0.6 ? 0 : -1;
      });
      if (run) requestAnimationFrame(spin);
    };
    if (reduce || innerWidth < 720 || K < 4) {
      /* phones: photos side by side, swipe, each shown whole */
      gst.classList.add("swipe");
      var dots = gst.parentNode.querySelector(".g-dots");
      all.forEach(function (g, i) {
        $("img", g).src = g.getAttribute("data-src");
        if (dots) dots.insertAdjacentHTML("beforeend", "<i" + (i === 0 ? ' class="on"' : "") + "></i>");
      });
      var dd = dots ? $$("i", dots) : [];
      gring.addEventListener("scroll", function () {
        var w = all[0].getBoundingClientRect().width + 12, k = Math.round(Math.abs(gring.scrollLeft) / w);
        dd.forEach(function (d, i) { d.classList.toggle("on", i === k); });
      }, { passive: true });
    } else {
      gst.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, a: ang }; lx = e.clientX; moved = 0; });
      gst.addEventListener("pointermove", function (e) {
        if (!drag) return;
        moved = Math.max(moved, Math.abs(e.clientX - drag.x));
        if (moved > 6) { gst.classList.add("drag"); try { gst.setPointerCapture(e.pointerId); } catch (err) {} }
        ang = drag.a + (e.clientX - drag.x) * 0.25; vel = (e.clientX - lx) * 0.25; lx = e.clientX;
      });
      var up = function () { drag = null; gst.classList.remove("drag"); };
      gst.addEventListener("pointerup", up); gst.addEventListener("pointercancel", up);
      new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(spin); } else run = v; }).observe(gst);
      addEventListener("resize", geo); geo(); spin();
    }
    var lb = $("[data-lb]"), lbi = $("[data-lbi]"), lbn = $("[data-lbn]"), box = $(".lb-img", lb), cur = 0, opener = null;
    var load = function (i, dir) {
      cur = (i + all.length) % all.length;
      var g = all[cur];
      lbi.src = g.getAttribute("data-src"); lbi.alt = $("img", g).alt; lbn.textContent = cur + 1;
      if (dir) { box.style.setProperty("--sx", (dir > 0 ? -40 : 40) + "px"); box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap"); }
    };
    var open = function (i) { opener = document.activeElement; load(i); lb.hidden = false; lb.classList.remove("open"); void lb.offsetWidth; lb.classList.add("open"); document.body.classList.add("lb-on"); $("[data-lbx]").focus(); };
    var close = function () { lb.hidden = true; document.body.classList.remove("lb-on"); if (opener) opener.focus(); };
    all.forEach(function (g, i) { g.addEventListener("click", function (e) { if (moved > 6) { e.preventDefault(); return; } open(i); }); });
    $("[data-lbx]").addEventListener("click", close);
    $("[data-lbp]").addEventListener("click", function () { load(cur - 1, -1); });
    $("[data-lbq]").addEventListener("click", function () { load(cur + 1, 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") load(cur + 1, 1);
      if (e.key === "ArrowRight") load(cur - 1, -1);
    });
    var tx = null;
    lb.addEventListener("pointerdown", function (e) { if (!e.target.closest("button")) tx = e.clientX; });
    lb.addEventListener("pointerup", function (e) { if (tx === null) return; var dx = e.clientX - tx; tx = null; if (Math.abs(dx) > 50) load(dx < 0 ? cur + 1 : cur - 1, dx < 0 ? 1 : -1); });
  }
  /* finance: cash / instalments take turns until the visitor picks one */
  var fin = $("[data-fin]");
  if (fin) {
    var tabs = $$("[data-tab]", fin), panes = $$("[data-pane]", fin), fw = $$("[data-fw]", fin), fi = 0, ft = 0;
    var setF = function (i) {
      fi = i; fin.setAttribute("data-on", i);
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i ? "true" : "false"); });
      panes.forEach(function (p, k) { p.classList.toggle("on", k === i); });
      fw.forEach(function (w, k) { w.classList.toggle("on", k === i); });
    };
    tabs.forEach(function (t, k) { t.addEventListener("click", function () { clearInterval(ft); ft = -1; setF(k); }); });
    setF(0);
    if (!reduce && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        if (ft === -1) return;
        clearInterval(ft); ft = 0;
        if (es[0].isIntersecting) ft = setInterval(function () { setF(1 - fi); }, 3800);
      }, { threshold: 0.35 }).observe(fin);
    }
  }

  /* how: each card leans back as the next one slides over it */
  var hws = $$(".hw");
  var stackUpd = function () {
    if (reduce) return;
    hws.forEach(function (c, i) {
      var nx = hws[i + 1], inn = c.firstElementChild;
      if (!nx) return;
      var me = c.getBoundingClientRect(), n = nx.getBoundingClientRect();
      var t = Math.min(1, Math.max(0, 1 - (n.top - me.top) / me.height));
      inn.style.setProperty("--sc", (1 - t * 0.06).toFixed(3));
      inn.style.setProperty("--br", (1 - t * 0.45).toFixed(2));
    });
  };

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
    var ftm = null;
    var apply = function () {
      var want = allCars.map(function (c) { return (maker === "*" || c.getAttribute("data-maker") === maker) && (model === "*" || c.getAttribute("data-model") === model); });
      var k = want.filter(Boolean).length;
      if (count) { count.textContent = k; count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump"); }
      var commit = function () {
        /* FLIP: cars that stay slide to their new place, new ones pop in */
        var before = allCars.map(function (c) { return c.hidden ? null : c.getBoundingClientRect(); });
        var n = 0;
        allCars.forEach(function (c, i) {
          c.classList.remove("out", "show", "flip"); c.style.transform = "";
          c.hidden = !want[i]; if (want[i]) c.style.setProperty("--k", n++);
        });
        if (reduce) return;
        allCars.forEach(function (c, i) {
          if (c.hidden) return;
          var a = before[i];
          if (a) {
            var z = c.getBoundingClientRect(), dx = a.left - z.left, dy = a.top - z.top;
            if (dx || dy) { c.style.transform = "translate(" + dx + "px," + dy + "px)"; }
          }
        });
        void filt.offsetWidth;
        allCars.forEach(function (c, i) {
          if (c.hidden) return;
          if (before[i]) { c.classList.add("flip"); c.style.transform = ""; }
          else c.classList.add("show");
        });
      };
      clearTimeout(ftm);
      var leaving = allCars.filter(function (c, i) { return !c.hidden && !want[i]; });
      if (reduce || !leaving.length) { commit(); return; }
      leaving.forEach(function (c) { c.classList.add("out"); });
      ftm = setTimeout(commit, 200);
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
    roadUpd(); stackUpd();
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

  /* how: one line, the active step lights up and its note shows below */
  var hl = $("[data-hl]");
  if (hl) {
    var hw = $$(".hl-w", hl), hd = $$(".hl-d", hl), hi = 0, htm = null, hseen = false;
    var hset = function (i) {
      hi = i;
      hw.forEach(function (w, k) { w.classList.toggle("on", k === i); w.setAttribute("aria-selected", k === i ? "true" : "false"); });
      hd.forEach(function (d, k) { d.classList.toggle("on", k === i); });
      hl.classList.remove("run"); void hl.offsetWidth; if (!reduce && hseen) hl.classList.add("run");
    };
    var hgo = function () { clearInterval(htm); if (reduce || !hseen) return; htm = setInterval(function () { hset((hi + 1) % hw.length); }, 3600); };
    hw.forEach(function (w, k) { w.addEventListener("click", function () { hset(k); hgo(); }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      hseen = es[0].isIntersecting;
      if (hseen) { hset(hi); hgo(); } else { clearInterval(htm); hl.classList.remove("run"); }
    }, { threshold: 0.4 }).observe(hl);
  }

  /* card photo carries over into the car page (cross-document view transition) */
  $$(".car-link").forEach(function (a) {
    a.addEventListener("click", function () {
      $$(".car-ph img").forEach(function (im) { im.style.viewTransitionName = ""; });
      var im = $(".car-ph img", a); if (im) im.style.viewTransitionName = "car-shot";
    });
  });
  addEventListener("pageshow", function () { $$(".car-ph img").forEach(function (im) { im.style.viewTransitionName = ""; }); });

  /* homepage dock: shows after the hero, hides over the footer */
  var dock = $("[data-dock]");
  if (dock && "IntersectionObserver" in window) {
    var past = false, foot = false, hero = $(".hero, .bay, section");
    var dset = function () { dock.classList.toggle("on", past && !foot); };
    if (hero) new IntersectionObserver(function (es) { past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; dset(); }).observe(hero);
    var vf = $(".vfoot");
    if (vf) new IntersectionObserver(function (es) { foot = es[0].isIntersecting; dset(); }).observe(vf);
  }

  /* loading screen: logo comes in, then the page is revealed */
  var root = document.documentElement;
  if (root.classList.contains("ld")) {
    var t0 = performance.now(), done = false;
    var reveal = function () {
      if (done) return; done = true;
      setTimeout(function () {
        root.classList.add("ld-out");
        setTimeout(function () { root.classList.remove("ld", "ld-out"); }, 750);
      }, Math.max(0, 1900 - (performance.now() - t0)));
    };
    if (document.readyState === "complete") reveal(); else addEventListener("load", reveal);
    setTimeout(reveal, 3200);
  }

  /* day / night toggle, remembered on this device */
  var tg = $("[data-theme-tgl]");
  if (tg) {
    var html = document.documentElement, meta = $("meta[name=theme-color]");
    var sync = function () { var l = html.getAttribute("data-theme") === "light"; tg.setAttribute("aria-pressed", l ? "true" : "false"); tg.setAttribute("aria-label", l ? "الوضع الليلي" : "الوضع النهاري"); if (meta) meta.content = l ? "#f6f1e8" : "#0b0b0a"; };
    var flip = function () {
      var l = html.getAttribute("data-theme") !== "light";
      if (l) html.setAttribute("data-theme", "light"); else html.removeAttribute("data-theme");
      try { localStorage.setItem("raid-theme", l ? "light" : "dark"); } catch (e) {}
      sync();
    };
    tg.addEventListener("click", function () {
      if (reduce || !document.startViewTransition) { flip(); return; }
      var r = tg.getBoundingClientRect();
      html.style.setProperty("--tx0", (r.left + r.width / 2) + "px");
      html.style.setProperty("--ty0", (r.top + r.height / 2) + "px");
      html.classList.add("vt-theme");
      var vt = document.startViewTransition(flip);
      vt.finished.then(function () { html.classList.remove("vt-theme"); }, function () { html.classList.remove("vt-theme"); });
    });
    sync();
  }
})();
