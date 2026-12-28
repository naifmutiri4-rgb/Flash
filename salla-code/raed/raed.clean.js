(function() {
    "use strict";
    var TELEGRAM = "";
    var WA = "966539555636";
    var IMG = "../img/";
    var PACKS = [ [ 1368006104, "بكج التوفير", "9.99", "40977b3e40.webp", [ 2e3, 250, 50, 50 ] ], [ 1949748553, "بكج التوفير المطور", "17.99", "42173be333.webp", [ 5e3, 500, 100, 100 ] ], [ 1246605374, "بكج التفاعل", "29.99", "89105353e1.webp", [ 1e4, 750, 250, 250 ] ], [ 950743674, "بكج الذهبي", "39.99", "d9f9435689.webp", [ 15e3, 1e3, 500, 500 ] ], [ 651289082, "بكج اكسبلور", "54.99", "e9a4664d2b.webp", [ 2e4, 1500, 750, 750 ] ] ];
    var DESC = {
        1368006104: "ابدأ بأقل سعر، وعطِ مقطعك أول دفعة.",
        1949748553: "ارفع مستواك: أكثر من ضعف مشاهدات التوفير.",
        1246605374: "خلّ مقطعك يبان: 10,000 مشاهدة في طلب واحد.",
        950743674: "للي ما يرضى بالقليل. حضور أقوى لمقطعك.",
        651289082: "أقوى بكج عندنا. عطِ مقطعك أكبر دفعة.",
        1591098480: "مقطعك يستاهل ينشاف! من 2,000 إلى 1,000,000 مشاهدة.",
        767542597: "قلوب أكثر، حضور أقوى. من 250 إلى 100,000 لايك.",
        904807258: "مقطع ينرسل يلفت النظر. من 50 إلى 10,000 شير.",
        2046465224: "خلّ مقطعك ينحفظ ويرجعون له. من 50 إلى 10,000 حفظ."
    };
    if (window.__flashOrism) return;
    window.__flashOrism = 1;
    var P = {
        home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
        search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
        bag: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
        box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-5 8-5s6.500 1 8 5"/>',
        chat: '<path d="M4 5h16v11H9l-5 4z"/>',
        lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
        shield: '<path d="m12 3 7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/>'
    };
    function ic(n, s) {
        return '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + "</svg>";
    }
    function $(s, r) {
        return (r || document).querySelector(s);
    }
    function all(s, r) {
        return Array.prototype.slice.call((r || document).querySelectorAll(s));
    }
    function el(tag, cls, html) {
        var e = document.createElement(tag);
        e.className = cls;
        e.innerHTML = html || "";
        return e;
    }
    function wa(t) {
        return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t);
    }
    function safe(f) {
        try {
            f();
        } catch (e) {
            if (window.console) console.warn("flash-orism", e);
        }
    }
    function mem(k, v) {
        try {
            if (v === undefined) return localStorage.getItem(k);
            localStorage.setItem(k, v);
        } catch (e) {
            return null;
        }
    }
    function start() {
        var logo = $(".navbar-brand");
        var root = location.hostname === "salla.sa" ? location.origin + "/" + location.pathname.split("/")[1] : location.origin;
        var bc = document.body.classList, base = root, pg = bc.contains("index") ? "home" : bc.contains("cart") ? "cart" : "";
        var lost = $('.e404-container a[href="/"]');
        if (lost) lost.href = base + "/";
        var isHome = pg === "home";
        var isProduct = document.body.classList.contains("product-single");
        var isCart = pg === "cart";
        var packs = base + "/باقات-تيك-توك/c342670768";
        var policy = base + "/سياسية-التعويض/page-874817686";
        var privacy = base + "/سياسة-الخصوصية/page-540553089";
        if (isHome) {
            safe(sections);
            safe(live);
            safe(why);
            safe(arrange);
            safe(reviews);
            safe(telegram);
        } else if (!isProduct && !isCart) safe(trust);
        if (!isProduct && !isCart) safe(tabs);
        if (!isCart || innerWidth > 767) safe(chat);
        safe(skeleton);
        safe(describe);
        var later = 0;
        new MutationObserver(function() {
            if (!later) later = setTimeout(function() {
                later = 0;
                safe(describe);
            }, 200);
        }).observe(document.body, {
            childList: true,
            subtree: true
        });
        safe(cookies);
        safe(names);
        setTimeout(function() {
            safe(names);
        }, 2500);
        function live() {
            var before = $(".lv-packs");
            if (!before) return;
            var h2 = $(".s-block__title h2", before);
            if (h2) h2.appendChild(el("span", "fo-lv", "LIVE")).setAttribute("aria-hidden", "true");
            var tries = 0;
            (function glow() {
                var cards = all(".s-product-card-entry", before);
                if (!cards.length) {
                    if (tries++ < 20) setTimeout(glow, 500);
                    return;
                }
                if (!window.IntersectionObserver) return;
                var io = new IntersectionObserver(function(x) {
                    x.forEach(function(e) {
                        e.target.classList.toggle("fo-on", e.isIntersecting);
                    });
                }, {
                    rootMargin: "-35% 0px -35% 0px"
                });
                cards.forEach(function(c) {
                    io.observe(c);
                });
            })();
        }
        function describe() {
            all(".s-product-card-entry").forEach(function(c) {
                if ($(".fo-desc", c)) return;
                var a = $(".s-product-card-content-title a", c), m = a && a.href.match(/\/p(\d+)/);
                var sub = $(".s-product-card-content-sub", c);
                if (!m || !sub || !DESC[m[1]]) return;
                sub.parentNode.insertBefore(el("p", "fo-desc", DESC[m[1]]), sub);
                PACKS.forEach(function(p) {
                    var v = p[4];
                    if (String(p[0]) === m[1]) sub.parentNode.insertBefore(el("p", "fo-mini", [ v[0].toLocaleString("en-US") + " مشاهدة", v[1].toLocaleString("en-US") + " لايك", v[2] + " شير", v[3] + " حفظ" ].map(function(t) {
                        return "<span>" + t + "</span>";
                    }).join(" · ")), sub);
                });
            });
        }
        function skeleton() {
            function ready(i) {
                return i.classList.contains("lazy") ? /(^| )(loaded|error)( |$)/.test(i.className) : i.complete;
            }
            function image(i) {
                if (i.foSk) return;
                i.foSk = 1;
                var box = i.closest(".s-product-card-image, .s-block--fixed-banner a, .s-block--hero-slider .swiper-slide a");
                if (!box || ready(i) || getComputedStyle(i).display === "none") return;
                box.classList.add("fo-sk");
                var mo = new MutationObserver(check), t;
                function done() {
                    box.classList.remove("fo-sk");
                    mo.disconnect();
                    clearTimeout(t);
                }
                function check() {
                    if (ready(i)) done();
                }
                function failed() {
                    done();
                }
                mo.observe(i, {
                    attributes: true,
                    attributeFilter: [ "class" ]
                });
                i.addEventListener("load", check);
                i.addEventListener("error", failed);
                function wait() {
                    t = setTimeout(done, 12e3);
                }
                if (window.IntersectionObserver) {
                    var io = new IntersectionObserver(function(x) {
                        if (x[x.length - 1].isIntersecting) {
                            io.disconnect();
                            wait();
                        }
                    });
                    io.observe(box);
                } else wait();
            }
            function list(l) {
                if (l.foSk) return;
                l.foSk = 1;
                var sel = ".s-product-card-entry, .s-products-list-placeholder";
                if ($(sel, l)) return;
                var n = 0;
                try {
                    n = JSON.parse(l.getAttribute("source-value")).length;
                } catch (e) {}
                n = Math.min(n || 4, 5);
                var k = el("div", "fo fo-skl", new Array(n + 1).join('<div class="fo-skc"><i></i><i></i><i></i><i></i></div>'));
                k.setAttribute("aria-hidden", "true");
                l.parentNode.insertBefore(k, l);
                var mo = new MutationObserver(function() {
                    if ($(sel, l)) done();
                });
                function done() {
                    k.remove();
                    mo.disconnect();
                }
                mo.observe(l, {
                    childList: true,
                    subtree: true
                });
                setTimeout(done, 12e3);
            }
            function scan() {
                all(".s-product-card-image img, .s-block--fixed-banner img, .s-block--hero-slider img").forEach(image);
                all("salla-products-list").forEach(list);
            }
            scan();
            var queued = 0;
            new MutationObserver(function() {
                if (!queued) queued = setTimeout(function() {
                    queued = 0;
                    scan();
                }, 150);
            }).observe(document.body, {
                childList: true,
                subtree: true
            });
        }
        function sec(id, product) {
            var s = $('section[component-id="' + id + '"]'), c = $('[id="' + product + '"]');
            return s || c && c.closest("section");
        }
        function sections() {
            [ [ sec(999991112, 1368006104), "باقات تيك توك", "lv-packs" ], [ sec(824771659, 1591098480), "خدمات تيك توك", "fo-services" ] ].forEach(function(x) {
                if (!x[0]) return;
                x[0].classList.add(x[2]);
                var h = $("h2", x[0]);
                if (h) h.textContent = x[1];
            });
        }
        function banner(id) {
            return $('section[component-id="' + id + '"]');
        }
        function arrange() {
            var at = $(".s-block--hero-slider"), why = $(".fo-why");
            if (!at) return;
            [ banner(1774032975), $(".lv-packs"), banner(1733092682), $(".fo-services"), banner(49685332), $(".s-block--features"), why && why.closest("section") ].forEach(function(s) {
                if (!s || s.parentNode !== at.parentNode) return;
                at.parentNode.insertBefore(s, at.nextSibling);
                at = s;
            });
        }
        function names() {
            [ [ "#back-Btn", "رجوع" ], [ ".s-user-menu-login-btn--avatar-only", "تسجيل الدخول" ], [ ".s-block--hero-slider .swiper-slide a", "شوف باقات تيك توك" ] ].forEach(function(x) {
                all(x[0]).forEach(function(e) {
                    e.setAttribute("aria-label", x[1]);
                });
            });
            var h = $("h1.font-bold");
            if (h && h.textContent.trim() === "قالوا عن") {
                h.textContent = "قالوا عن فلاش ستور";
                h.parentNode.classList.add("fo-ttl");
            }
        }
        function why() {
            var after = $(".lv-packs") || $(".lv-packs");
            if (!after) return;
            after.parentNode.insertBefore(el("section", "fo fo-sec", '<h2 class="fo-h">مزايا فلاش</h2><div class="fo-why">' + '<article class="fo-card"><span class="fo-ic">' + ic("lock") + '</span><h3>بدون كلمة مرور</h3><p>نحتاج رابط المقطع أو الحساب فقط.</p><div class="fo-proof"><bdi dir="ltr">tiktok.com/@user/video/…</bdi></div></article>' + '<article class="fo-card"><span class="fo-ic">' + ic("bolt") + '</span><h3>يبدأ بعد الدفع مباشرة</h3><p>التنفيذ آلي، وأغلب الطلبات تبدأ خلال دقائق.</p><div class="fo-proof"><i></i>تتابعه من صفحة «طلباتي»</div></article>' + '<article class="fo-card"><span class="fo-ic">' + ic("shield") + '</span><h3>ضمان على النقص</h3><p>إذا نقص طلبك نعوّضك حسب شروط سياسة التعويض.</p><a class="fo-proof" href="' + policy + '">اقرأ سياسة التعويض</a></article></div>'), after.nextSibling);
        }
        function reviews() {
            var sec = $(".s-block--testimonials");
            if (!sec) return;
            var tries = 0;
            (function run() {
                var slides = all(".swiper-slide", sec), box = $(".swiper", sec);
                if (!slides.length && tries++ < 40) return setTimeout(run, 400);
                var list = [], seen = {};
                slides.forEach(function(s) {
                    var pp = $(".s-reviews-testimonial__text p", s) || $("p", s);
                    var txt = pp ? pp.textContent.replace(/\s+/g, " ").trim().replace(/[\s?\uFFFD]+$/, "") : "";
                    var n = all(".s-rating-stars-selected", s).length || 5;
                    if (txt.length > 2 && !/براين|برايت/.test(txt) && !seen[txt]) {
                        seen[txt] = 1;
                        list.push(txt);
                    }
                });
                if (list.length < 6) return;
                if (box && box.swiper && box.swiper.autoplay) box.swiper.autoplay.stop();
                sec.classList.add("fo-rv");
                var old = $(".fo-mq", sec);
                if (old) old.remove();
                var star = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="m12 2.500 2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.900z"/></svg>';
                var wrap = el("div", "fo o-rv");
                var head = el("div", "o-rv__head", '<span class="o-rv__chip">' + star + ' تقييمات حقيقية من عملائنا</span><h2 class="o-rv__title">وش قالوا عن فلاش ستور</h2>');
                wrap.appendChild(head);
                [ 0, 1 ].forEach(function(side) {
                    var row = el("div", "o-rv__row" + (side ? " o-rv__row--b" : ""));
                    var track = el("div", "o-rv__track");
                    [ 0, 1 ].forEach(function(copy) {
                        var ul = el("ul", "o-rv__list");
                        if (copy) ul.setAttribute("aria-hidden", "true");
                        list.forEach(function(txt, k) {
                            if (k % 2 !== side) return;
                            var li = document.createElement("li");
                            li.className = "o-rv__pill";
                            var b = document.createElement("span");
                            b.className = "o-rv__badge";
                            b.innerHTML = star + "<b>5</b>";
                            b.setAttribute("role", "img");
                            b.setAttribute("aria-label", "5 من 5");
                            var tx = document.createElement("span");
                            tx.className = "o-rv__txt";
                            var p = document.createElement("span");
                            p.className = "o-rv__quote";
                            p.textContent = txt;
                            p.dir = "auto";
                            var q = document.createElement("span");
                            q.className = "o-rv__who";
                            q.textContent = "عميل فلاش · تقييم المتجر";
                            tx.appendChild(p);
                            tx.appendChild(q);
                            li.appendChild(b);
                            li.appendChild(tx);
                            ul.appendChild(li);
                        });
                        track.appendChild(ul);
                    });
                    row.appendChild(track);
                    wrap.appendChild(row);
                });
                sec.appendChild(wrap);
            })();
        }
        function telegram() {
            if (!/^https:\/\/(t|telegram)\.me\//.test(TELEGRAM)) return;
            var faq = $(".s-block--faqs");
            if (!faq) return;
            var t = el("section", "fo fo-sec", '<div class="fo-tg"><div><h2>عروض فلاش على تيليجرام</h2><p>اشترك بالقناة ويوصلك الجديد والعروض أول بأول.</p></div><a class="fo-btn" target="_blank" rel="noopener">اشترك بالقناة</a></div>');
            $("a", t).href = TELEGRAM;
            faq.parentNode.insertBefore(t, faq.nextSibling);
        }
        function trust() {
            var f = $(".store-footer");
            if (!f) return;
            f.parentNode.insertBefore(el("section", "fo fo-sec", '<div class="fo-trust"><div>' + ic("lock") + "بدون كلمة مرور</div><div>" + ic("bolt") + "تنفيذ آلي بعد الدفع</div><div>" + ic("shield") + "ضمان على النقص</div></div>"), f);
        }
        function tabs() {
            var path = decodeURI(location.pathname);
            var bar = el("nav", "fo fo-tab", "");
            bar.setAttribute("aria-label", "التنقل السريع");
            function add(tag, icon, label, on) {
                var e = document.createElement(tag);
                e.innerHTML = ic(icon) + "<span>" + label + "</span>";
                if (tag === "button") e.type = "button";
                if (on) {
                    e.className = "on";
                    e.setAttribute("aria-current", "page");
                }
                bar.appendChild(e);
                return e;
            }
            add("a", "home", "الرئيسية", isHome).href = base + "/";
            add("button", "search", "ابحث").addEventListener("click", function() {
                var s = $(".o-hdr__btn--search") || $(".store-header .search-btn");
                if (s) s.click(); else if (window.salla && salla.event) salla.event.dispatch("search::open");
            });
            var cart = add("a", "bag", "السلة");
            cart.href = base + "/cart";
            var em = document.createElement("em");
            cart.appendChild(em);
            add("a", "box", "طلباتي", /\/orders/.test(path)).href = base + "/orders";
            add("button", "user", "حسابي", /\/profile/.test(path)).addEventListener("click", function() {
                var u = $(".store-header .s-user-menu-login-btn");
                if (u) u.click(); else location.href = base + "/profile";
            });
            document.body.appendChild(bar);
            document.body.classList.add("fo-hastab");
            function count() {
                var c = $(".s-cart-summary-count"), n = c ? c.textContent.trim() : "";
                n = n === "0" ? "" : n;
                if (em.textContent !== n) em.textContent = n;
            }
            count();
            var src = $("salla-cart-summary");
            if (src && window.MutationObserver) new MutationObserver(count).observe(src, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }
        function lift() {
            var b = 16;
            if (innerWidth < 768) {
                if ($(".fo-tab")) b = $(".fo-tab").offsetHeight + 12; else if (isProduct) {
                    var s = $(".sticky-product-bar");
                    b = (s ? s.offsetHeight : 130) + 12;
                }
            } else if (isProduct) b = 100;
            document.documentElement.style.setProperty("--fo-b", b + "px");
        }
        function chat() {
            var c = el("div", "fo fo-chat", '<div class="fo-pop" id="fo-pop" hidden><b>خدمة عملاء فلاش</b><p>هلا بك، وش تحتاج؟ اختر وتكمل معنا بالواتساب.</p><div class="fo-chips"></div></div><button type="button" aria-label="تواصل معنا" aria-expanded="false" aria-controls="fo-pop">' + ic("chat", 24) + "</button>");
            [ "أبي أتابع طلبي", "وش الباقة المناسبة لي؟", "طلبي نقص" ].forEach(function(t) {
                var a = document.createElement("a");
                a.href = wa(t);
                a.target = "_blank";
                a.rel = "noopener";
                a.textContent = t;
                $(".fo-chips", c).appendChild(a);
            });
            var pop = $(".fo-pop", c), b = $("button", c);
            function set(o) {
                pop.hidden = !o;
                b.setAttribute("aria-expanded", String(o));
                if (o) $(".fo-chips a", c).focus({
                    preventScroll: true
                });
            }
            b.addEventListener("click", function(e) {
                e.stopPropagation();
                set(pop.hidden);
            });
            document.addEventListener("click", function(e) {
                if (!c.contains(e.target)) set(false);
            });
            document.addEventListener("keydown", function(e) {
                if (e.key === "Escape" && !pop.hidden) {
                    set(false);
                    b.focus();
                }
            });
            document.body.appendChild(c);
            lift();
            setTimeout(lift, 2500);
            addEventListener("resize", lift);
        }
        function cookies() {
            if (isProduct || isCart || mem("fo-ck")) return;
            setTimeout(function() {
                var k = el("div", "fo fo-ck", '<p>نستخدم الكوكيز عشان تشتغل سلتك ونحسّن المتجر. <a href="' + privacy + '">سياسة الخصوصية</a></p><button type="button" class="fo-btn">تمام</button>');
                k.setAttribute("role", "region");
                k.setAttribute("aria-label", "تنبيه الكوكيز");
                $("button", k).addEventListener("click", function() {
                    mem("fo-ck", "1");
                    k.remove();
                    document.body.classList.remove("fo-hasck");
                });
                document.body.appendChild(k);
                document.body.classList.add("fo-hasck");
            }, 2500);
        }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

(function() {
    var LINK = (location.hostname === "salla.sa" ? location.origin + "/" + location.pathname.split("/")[1] : location.origin) + "/باقات-تيك-توك/c342670768";
    function fix() {
        var mob = window.matchMedia("(max-width:767px)").matches;
        document.querySelectorAll(".s-block--hero-slider .swiper-slide").forEach(function(s) {
            var bg = s.querySelector(".bg-cover");
            if (bg) {
                if (!bg.dataset.foDesk) bg.dataset.foDesk = bg.style.backgroundImage;
                var d = bg.dataset.foDesk;
                bg.style.backgroundImage = mob ? d.replace("1920x640", "1080x720") : d;
            }
            if (!s.querySelector(".fo-hero-link")) {
                var a = document.createElement("a");
                a.className = "fo-hero-link";
                a.href = LINK;
                a.setAttribute("aria-label", "شوف باقات تيك توك");
                s.appendChild(a);
            }
        });
    }
    function run() {
        fix();
        setTimeout(fix, 1500);
        setTimeout(fix, 4e3);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
    window.addEventListener("resize", function() {
        clearTimeout(window.__foHr);
        window.__foHr = setTimeout(fix, 200);
    });
})();

(function() {
    function root() {
        return location.hostname === "salla.sa" ? location.origin + "/" + location.pathname.split("/")[1] : location.origin;
    }
    function add() {
        var box = document.querySelector(".store-footer .store-footer__inner>.container");
        if (!box || box.querySelector(".fo-fl")) return;
        var r = root();
        var L = [ [ "باقات تيك توك", "/باقات-تيك-توك/c342670768" ], [ "خدمات تيك توك", "/خدمات-تيك-توك/c981966519" ], [ "طلباتي", "/orders" ], [ "قالوا عن فلاش", "/testimonials" ] ];
        var col = document.createElement("div");
        col.className = "fo-fl";
        col.innerHTML = '<h3>تسوّق</h3><nav class="s-menu-footer-list" aria-label="تسوّق"></nav>';
        var nav = col.querySelector("nav");
        L.forEach(function(x) {
            var a = document.createElement("a");
            a.href = r + x[1];
            a.textContent = x[0];
            nav.appendChild(a);
        });
        var links = box.querySelector(".s-menu-footer-list");
        var after = links ? links.closest(".container>*") : null;
        if (after && after.parentNode === box) box.insertBefore(col, after); else box.appendChild(col);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
    setTimeout(add, 2e3);
})();

(function() {
    function go() {
        var hdr = document.querySelector(".store-header");
        var logo = hdr && hdr.querySelector(".navbar-brand");
        if (!hdr || !logo || hdr.querySelector(".o-hdr")) return;
        var seg = location.pathname.split("/")[1] || "";
        var base = location.hostname === "salla.sa" ? location.origin + "/" + seg : location.origin;
        var path = decodeURI(location.pathname);
        var links = [ [ "باقات تيك توك", "/باقات-تيك-توك/c342670768" ], [ "خدمات تيك توك", "/خدمات-تيك-توك/c981966519" ], [ "طلباتي", "/orders" ], [ "قالوا عن فلاش", "/testimonials" ], [ "عروض", "/التخفيضات/c779761984", "تخفيض" ] ];
        function list(cls) {
            var ul = document.createElement("ul");
            ul.className = cls;
            links.forEach(function(l) {
                var li = document.createElement("li"), a = document.createElement("a");
                a.className = "o-hdr__link";
                a.href = base + l[1];
                a.textContent = l[0];
                if (path.indexOf(l[1]) > -1) {
                    a.classList.add("is-on");
                    a.setAttribute("aria-current", "page");
                }
                if (l[2]) {
                    var c = document.createElement("span");
                    c.className = "o-hdr__tag";
                    c.textContent = l[2];
                    a.appendChild(c);
                }
                li.appendChild(a);
                ul.appendChild(li);
            });
            return ul;
        }
        var I = {
            bolt: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
            lock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
            search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
            menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
        };
        var wrap = document.createElement("div");
        wrap.className = "o-hdr";
        wrap.innerHTML = '<div class="o-hdr__strip"><p class="o-hdr__note">' + I.bolt + "<span>التنفيذ آلي ويبدأ بعد الدفع مباشرة</span></p>" + '<p class="o-hdr__note o-hdr__note--wide">' + I.lock + "<span>بدون كلمة مرور، رابط المقطع يكفي</span></p></div>" + '<nav class="o-hdr__bar" aria-label="القائمة الرئيسية">' + '<div class="o-hdr__start"><details class="o-hdr__menu"><summary class="o-hdr__btn" aria-label="فتح القائمة">' + I.menu + '</summary><div class="o-hdr__panel"></div></details></div>' + '<div class="o-hdr__mid"></div>' + '<div class="o-hdr__end"><button type="button" class="o-hdr__btn o-hdr__btn--search" aria-label="بحث">' + I.search + "</button></div>" + "</nav>";
        var start = wrap.querySelector(".o-hdr__start"), mid = wrap.querySelector(".o-hdr__mid"), end = wrap.querySelector(".o-hdr__end");
        start.appendChild(list("o-hdr__links"));
        wrap.querySelector(".o-hdr__panel").appendChild(list("o-hdr__plinks"));
        mid.appendChild(logo);
        var um = hdr.querySelector("salla-user-menu"), cart = hdr.querySelector("salla-cart-summary");
        if (um) end.appendChild(um);
        if (cart) end.appendChild(cart);
        wrap.querySelector(".o-hdr__btn--search").addEventListener("click", function() {
            var s = document.querySelector("salla-search:not([inline])");
            if (s && typeof s.open === "function") s.open(); else if (window.salla && salla.event) salla.event.dispatch("search::open");
        });
        document.addEventListener("click", function(e) {
            var d = wrap.querySelector(".o-hdr__menu");
            if (d.open && !d.contains(e.target)) d.open = false;
        });
        hdr.classList.add("o-on");
        hdr.insertBefore(wrap, hdr.firstChild);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();