"""يبني متجر فشار التجريبي من لقطة حقيقية لمتجر فلاش على ثيم ملاك (docs/live/home-preview).
نفس الهيكل والكلاسات الأصلية + app.css الأصلي للثيم، والمحتوى والألوان لفشار.
التشغيل: python3 docs/fashar/build.py
"""
import copy, html, json, os, re
from bs4 import BeautifulSoup, Comment

HERE = os.path.dirname(os.path.abspath(__file__))
SNAP = os.path.join(HERE, "..", "live", "home-preview", "index.html")

STORE = "فشار"
PRODUCTS = [
    dict(id="netflix", name="اشتراك نتفلكس", plat="نتفلكس", c="#E50914", prices=[11, 33, 132],
         mood="ليلة مطر، شارع أحمر، وحلقة وحدة ما تكفي.",
         shows=["Breaking Bad", "Stranger Things", "Squid Game", "Money Heist", "Wednesday", "مدرسة الروابي للبنات"]),
    dict(id="shahid", name="اشتراك شاهد", plat="شاهد", c="#19C37D", prices=[10, 30, 120],
         mood="طين الدرعية، صوت البنادق، وحكايات تعرفها من أول مشهد.",
         shows=["الهيبة", "رشاش", "العاصوف", "شارع الأعشى", "بطلوع الروح"]),
    dict(id="osn", name="اشتراك OSN+", plat="OSN+", c="#7B5CFF", prices=[10, 30, 120],
         mood="ثلج وتنانين وعروش، وموسم جديد ينتظرك.",
         shows=["House of the Dragon", "Game of Thrones", "The Last of Us", "The Penguin", "Succession"]),
    dict(id="prime", name="اشتراك برايم فيديو", plat="برايم", c="#00A8E1", prices=None,
         mood="مدينة تحترق وأبطال مو أبطال، والقصة تبدأ الحين.",
         shows=["The Boys", "Reacher", "Fallout", "Invincible", "Jack Ryan"]),
    dict(id="youtube", name="اشتراك يوتيوب بريميوم", plat="يوتيوب", c="#FF0033", prices=None,
         mood="سماعتك، جوالك، وبدون ولا إعلان.",
         perks=["بدون إعلانات", "تحميل المقاطع والمشاهدة بدون نت", "التشغيل في الخلفية والشاشة مقفلة", "يوتيوب ميوزك بدون إعلانات"]),
]
DUR = ["شهر", "٣ أشهر", "سنة"]
AD = ["تسليم فوري بعد الدفع", "الإيميل والرمز ورقم ملفك توصلك مباشرة", "ادفع بـ Apple Pay أو مدى"]
FAQ = [
    ("كيف أستلم اشتراكي؟", "بعد الدفع يوصلك الإيميل والرمز ورقم ملفك الخاص."),
    ("وش أكتب في خانة رقم الجوال؟", "رقم جوالك السعودي اللي يبدأ بـ 05، ونرسل عليه بيانات اشتراكك."),
    ("وش المدد المتوفرة؟", "شهر، ٣ أشهر، أو سنة. السعر يظهر لك قبل الإضافة للسلة."),
    ("وش طرق الدفع؟", "الدفع يكون عن طريق سلة، ومنها Apple Pay ومدى."),
]
# إثباتات تجريبية — تُستبدل بتقييمات حقيقية من سلة
REVIEWS = [("اسم العميل", 5, "نص تقييم تجريبي، يُستبدل بتقييم حقيقي من سلة.")] * 3

ar = lambda n: str(n).translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))
e = html.escape
def nm(s):  # نص لاتيني داخل عربي
    return f'<bdi dir="ltr">{e(s)}</bdi>' if re.search(r"[A-Za-z]", s) else e(s)

snap = BeautifulSoup(open(SNAP, encoding="utf-8").read(), "html.parser")
for c in snap.find_all(string=lambda t: isinstance(t, Comment)):
    c.extract()

# ---------- head: أنماط ملاك الأصلية + مكونات سلة، بدون تخصيص فلاش ----------
KEEP_STYLE = set(range(0, 22)) | {24, 25, 27}
styles = [str(st) for i, st in enumerate(snap.find_all("style")) if i in KEEP_STYLE]
ROOT_VARS = """<style>:root{--font-main:'THs';--font-secondary:'THs';--color-primary:#F3E7C8;--color-primary-dark:#D9C9A3;
--color-primary-light:#FFF6E2;--color-primary-reverse:#1A1206;--bg-color:#120C09;--footer-bg:#0E0907;--dark-bg-main:#120C09}</style>"""

def head(title):
    return f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{e(title)}</title><link rel="icon" href="logo.png">
<script src="fonts.js"></script>
<link rel="stylesheet" href="https://cdn.assets.salla.network/themes/1034648396/1.176.0/app.css">
<link rel="stylesheet" href="https://cdn.salla.network/fonts/sallaicons.css?v=2.0.5">
{''.join(styles)}{ROOT_VARS}
<link rel="stylesheet" href="fashar-malak.css"><link rel="stylesheet" href="store.css"></head>"""

# ---------- header (من اللقطة) ----------
hdr = copy.copy(snap.select_one("header.store-header"))
items = hdr.select(".angel-ad__item")
tmpl_item = copy.copy(items[0])
slider = hdr.select_one(".angel-ad__slider")
slider.clear()
for t in AD * 3:
    it = copy.copy(tmpl_item)
    a = it.select_one(".angel-ad__content"); a.string = t; a["href"] = "index.html"
    slider.append(it)
for a in hdr.find_all("a"):
    if a.get("href", "").startswith("https://flashstore-ksa.com"):
        a["href"] = "index.html"
brand = hdr.select_one("a.navbar-brand")
brand["aria-label"] = STORE
brand.clear()
brand.append(BeautifulSoup(f'<img alt="{STORE}" class="logo-dark" src="logo.png" width="64" height="64" style="width:auto;height:2rem">'
                           f'<span class="fs-brand-name">{STORE}</span><h1 class="sr-only">{STORE}</h1>', "html.parser"))
for el in hdr.select(".currency, salla-localization-modal"):
    el.decompose()
cart_a = hdr.select_one("a.s-cart-summary-wrapper")
if cart_a:
    cart_a["href"] = "#"; cart_a["data-open-cart"] = ""
    for b in cart_a.select(".s-cart-summary-total"):
        b.string = "٠ ر.س"
nav_header = hdr.select_one(".nav-header")
if nav_header:
    nav_header.decompose()
HEADER = str(hdr)

# ---------- footer (من اللقطة) ----------
ftr = copy.copy(snap.select_one("footer.store-footer"))
for a in ftr.find_all("a"):
    if "flashstore-ksa.com" in a.get("href", ""):
        a["href"] = "index.html"
for a in ftr.select("[aria-label]"):
    a["aria-label"] = STORE
for img in ftr.select("img"):
    img["src"] = "logo.png"; img["alt"] = STORE
for p in ftr.select(".footer-profile p"):
    p.decompose()
prof = ftr.select_one(".footer-profile")
if prof:
    prof.append(BeautifulSoup('<p class="footer-description">كل منصاتك، من متجر واحد. الطلب والدفع عن طريق سلة.</p>'
                              '<p class="footer-description fs-demo-note">نسخة تجريبية للمعاينة — ليست المتجر الرسمي.</p>', "html.parser"))
lst = ftr.select_one(".footer-list")
if lst:
    tmpl = copy.copy(lst.find("a")); lst.clear()
    for t, h in [("المنتجات", "index.html#products"), ("طريقة التسليم", "index.html#how"), ("الأسئلة الشائعة", "index.html#faqs")]:
        a = copy.copy(tmpl); a.string = t; a["href"] = h; lst.append(a)
for el in ftr.select("salla-contacts, .footer-bottom, salla-payments, salla-trust-badges, .s-trust-badges-wrapper, .s-trust-badges-content"):
    el.decompose()
FOOTER = str(ftr)

# ---------- كرت المنتج (custom-salla-product-card الأصلي + زر المفضلة) ----------
CARD_T = copy.copy(snap.select_one("custom-salla-product-card"))
def card(p):
    c = copy.copy(CARD_T)
    c["id"] = f"product-{p['id']}"; c["style"] = ""; c["data-id"] = p["id"]
    url = f"product-{p['id']}.html"
    for a in c.find_all("a"):
        if a.get("href", "").startswith("http"):
            a["href"] = url
    img = c.select_one("img.s-product-card-image-cover")
    img["src"] = f"img/{p['id']}.webp"; img["alt"] = p["name"]; img["style"] = "aspect-ratio:1/1"
    for k in ("data-ll-status",):
        img.attrs.pop(k, None)
    for el in c.select(".s-product-card-rating, .s-product-card-discount"):
        el.decompose()
    imgbox = c.select_one(".s-product-card-image")
    imgbox.insert(0, BeautifulSoup(
        f'<salla-button shape="icon" fill="none" class="s-product-card-wishlist-btn animated s-button-wrap hydrated" data-wish="{p["id"]}">'
        f'<button type="button" aria-label="أضف للمفضلة" aria-pressed="false" class="s-product-card-wishlist-btn animated s-button-element s-button-icon s-button-outline s-button-light-outline">'
        f'<span class="s-button-text"><i class="sicon-heart"></i></span></button></salla-button>', "html.parser"))
    c.select_one(".s-product-card-content-title a").clear()
    c.select_one(".s-product-card-content-title a").append(BeautifulSoup(nm(p["name"]), "html.parser"))
    sub = c.select_one(".s-product-card-content-sub"); sub.clear()
    if p["prices"]:
        sub.append(BeautifulSoup(f'<div class="s-product-card-sale-price justify-start"><p class="fs-from">يبدأ من</p>'
                                 f'<h4 class="s-product-card-price">{ar(p["prices"][0])} ر.س</h4></div>', "html.parser"))
    else:
        sub.append(BeautifulSoup('<h4 class="s-product-card-price fs-soon">قريبًا</h4>', "html.parser"))
    btn = c.select_one("salla-add-product-button button")
    btn["data-add"] = p["id"]
    btn.select_one(".s-button-text").clear()
    btn.select_one(".s-button-text").append(BeautifulSoup(
        '<i class="text-[16px] sicon-shopping"></i> ' + ("أضف إلى السلة" if p["prices"] else "التفاصيل"), "html.parser"))
    return str(c)

def products_block(title, sub, plist, sid=None, centered=False):
    sec = copy.copy(snap.select_one("section.angel-products-3"))
    if sid: sec["id"] = sid
    sec.attrs.pop("component-id", None)
    t = sec.select_one(".s-block__title")
    t.select_one("h2").string = title
    pp = t.select_one("p")
    if sub: pp.string = sub
    else: pp.decompose()
    wrap = sec.select_one(".s-products-list-wrapper"); wrap.clear()
    for p in plist:
        wrap.append(BeautifulSoup(card(p), "html.parser"))
    lst = sec.select_one("salla-products-list")
    lst["style"] = "--mob-products-cols:2;--products-cols:5"
    for k in ("source-value", "source", "includes", "limit"):
        lst.attrs.pop(k, None)
    for el in sec.select(".s-infinite-scroll-status"):
        el.decompose()
    return str(sec)

def banner(desk, mob, alt, href):
    sec = copy.copy(snap.select_one("section.s-block--fixed-banner"))
    sec.attrs.pop("component-id", None)
    a = sec.select_one("a.banner"); a["href"] = href; a["aria-label"] = alt
    src = sec.select_one("source"); img = sec.select_one("img")
    src["srcset"] = f"img/{desk}.webp"; img["src"] = f"img/{mob}.webp"; img["alt"] = alt
    img["width"], img["height"] = ("1080", "1350") if mob == "banner-m" else ("1600", "640")
    return str(sec)

def faqs():
    sec = copy.copy(snap.select_one("section.s-block--faqs")); sec["id"] = "faqs"
    sec.attrs.pop("component-id", None)
    lst = sec.select_one(".faqs-list"); tmpl = copy.copy(lst.select_one(".faq-container")); lst.clear()
    for i, (q, a) in enumerate(FAQ):
        f = copy.copy(tmpl)
        inp = f.select_one("input"); inp["id"] = f"faq-{i}"; inp["value"] = str(i)
        lab = f.select_one("label"); lab["for"] = f"faq-{i}"
        icon = lab.select_one("i"); lab.clear(); lab.append(q + " "); lab.append(icon)
        f.select_one(".faq-answer p").string = a
        lst.append(f)
    return str(sec)

def testimonials():
    sec = copy.copy(snap.select_one("section.s-block--testimonials")); sec["id"] = "reviews"
    sec.attrs.pop("component-id", None)
    sl = sec.select_one("salla-slider")
    sl.select_one(".s-slider-block__title-right h2").string = "قالوا عن فشار"
    sl["block-title"] = "قالوا عن فشار"; sl.attrs.pop("display-all-url", None)
    sl.select_one(".s-slider-block__title-right").append(BeautifulSoup(
        '<p class="fs-demo-note"><span class="fs-demo-tag">تجريبي</span> تُستبدل بتقييمات حقيقية من سلة.</p>', "html.parser"))
    for el in sl.select(".s-slider-block__display-all, .swiper-scrollbar"):
        el.decompose()
    wrap = sl.select_one(".swiper-wrapper"); tmpl = copy.copy(wrap.select_one(".swiper-slide"))
    wrap.clear(); wrap["style"] = ""
    for i, (n, s, t) in enumerate(REVIEWS):
        sd = copy.copy(tmpl); sd["style"] = ""; sd["aria-label"] = f"{i+1} / {len(REVIEWS)}"
        stars = sd.select(".s-rating-stars-btn-star")
        for k, st in enumerate(stars):
            if k >= s: st["class"] = [c for c in st["class"] if c != "s-rating-stars-selected"]
        sd.select_one("p.text-base").string = t
        wrap.append(sd)
    return str(sec)

def how():
    return """<section class="s-block s-block--fs-how" id="how"><div class="container"><div class="s-block__title"><div class="flex flex-col w-full">
<h2 class="w-full da-cp">طريقة التسليم</h2><p class="w-full !p-0 text-gray-400 da-ts">ثلاث خطوات، وتستلم اشتراكك.</p></div></div>
<ol class="fs-steps fs-steps--home"><li><b>اختر المنصة والمدة</b><span>شهر، ٣ أشهر أو سنة.</span></li>
<li><b>سجّل رقم جوالك</b><span>في خانة رقم الجوال داخل المنتج.</span></li>
<li><b>ادفع واستلم</b><span>يوصلك الإيميل والرمز ورقم ملفك.</span></li></ol></div></section>"""

def body(page_cls, inner):
    inner = re.sub(r'https://flashstore-ksa\.com[^"\']*', "index.html", inner)
    return (f'<body id="app" class="{page_cls} rtl color-mode-dark da-bgm is-sticky-product-bar" style="background-color:var(--bg-color)">'
            f'<div class="app-inner flex flex-col min-h-full">{re.sub(r"https://flashstore-ksa\\.com[^\"]*", "index.html", HEADER)}{inner}{FOOTER}</div>'
            '<div class="fs-cart" id="cartDrawer" hidden><div class="fs-cart-panel s-modal-body" role="dialog" aria-modal="true" aria-label="السلة"></div></div>'
            '<script src="store.js"></script></body></html>')

# ---------- الرئيسية ----------
home = (banner("banner-d", "banner-m", "كل منصاتك، من متجر واحد", "#products")
        + products_block("اختر منصتك", "اشتراكات بالشهر أو ٣ أشهر أو سنة، والكود يوصلك بعد الدفع مباشرة.", PRODUCTS, "products")
        + banner("banner-delivery", "banner-delivery", "ادفع بـ Apple Pay ويوصلك الكود فورًا", "#how")
        + how() + testimonials()
        + banner("banner-prices", "banner-prices", "الأسعار الشهرية", "#products")
        + faqs())
open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(head(f"{STORE} | كل منصاتك، من متجر واحد") + body("index", home))

# ---------- صفحة المنتج (هيكل product-single من ملاك) ----------
def product(p):
    cur = ar(p["prices"][0]) + " ر.س" if p["prices"] else "قريبًا"
    if p["prices"]:
        grid = "".join(f'<label for="dur-{i}"><input type="radio" class="hidden" name="dur" id="dur-{i}" value="{i}" {"checked" if i == 0 else ""}>'
                       f'<div class="s-product-options-grid-mode-span">{d}<small>{ar(p["prices"][i])} ر.س</small></div></label>' for i, d in enumerate(DUR))
        options = f"""<div id="product-tabs-options" class="product-options details"><salla-product-options class="s-product-options-wrapper hydrated">
<div class="s-product-options-option-container"><div class="s-product-options-option"><label class="s-product-options-option-label"><b>المدة</b><small>اختر مدة الاشتراك</small></label>
<div class="s-product-options-option-content"><div class="s-product-options-grid-mode" role="radiogroup" aria-label="المدة">{grid}</div></div></div></div>
<div class="s-product-options-option-container"><div class="s-product-options-option"><label class="s-product-options-option-label" for="phone"><b>رقم الجوال <span class="fs-req">*</span></b><small>نرسل عليه بيانات اشتراكك</small></label>
<div class="s-product-options-option-content s-product-options-text"><input class="s-form-control" id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="05xxxxxxxx" maxlength="10" aria-describedby="phErr">
<p class="fs-err" id="phErr" hidden>اكتب رقم جوال سعودي صحيح يبدأ بـ 05</p></div></div></div></salla-product-options></div>
<section class="sticky-product-bar bg-white da-bgg p-5 mt-4 rounded-md dark"><div class="container flex flex-col md:flex-row justify-between items-center gap-2 md:gap-4">
<div class="fs-bar-price"><small>الإجمالي</small><b class="total-price" id="tp">{cur}</b></div>
<salla-add-product-button class="flex gap-2 w-full sticky-product-bar__btn hydrated"><div class="s-add-product-button-main w-full"><salla-button class="s-button-wrap hydrated">
<button type="submit" class="s-button-element s-button-btn s-button-solid s-button-wide s-button-primary s-button-loader-center" id="add"><span class="s-button-text"><i class="sicon-shopping"></i> إضافة للسلة</span></button>
</salla-button></div></salla-add-product-button></div></section>"""
    else:
        options = '<div class="fs-soon-box">هذا المنتج يفتح قريبًا. أول ما ينزل بنعلن عنه.</div>'
    items = p.get("shows") or p.get("perks")
    intro = (f"اشتراك {nm(p['plat'])} بالمدة اللي تختارها: شهر، ٣ أشهر أو سنة. وتقدر تشوف فيه مسلسلات مثل:" if p.get("shows")
             else "اشتراك يوتيوب بريميوم بالمدة اللي تختارها: شهر، ٣ أشهر أو سنة.")
    mood = (f'<div class="fs-mood fs-mood--art" style="--c:{p["c"]}"><div class="fs-mood-art" aria-hidden="true"><span>{e(p["plat"])}</span>'
            + "".join(f'<i style="--i:{i}">{nm(s)}</i>' for i, s in enumerate(items[:3]))
            + f'</div><div class="fs-mood-t"><h3>{nm(p["name"])}</h3><p>{e(p["mood"])}</p></div></div>')
    desc = (mood + f"<h3>وصف المنتج</h3><p>{intro}</p><ul>" + "".join(f"<li>{nm(s)}</li>" for s in items) + "</ul>"
            + '<h3>طريقة التسليم</h3><ol class="fs-steps"><li>اختر المدة المناسبة لك</li><li>سجّل رقم جوالك في الخانة</li><li>بعد الدفع يوصلك الإيميل والرمز ورقم ملفك</li></ol>')
    inner = f"""<div class="flex flex-col bg-gray-100 da-bgg relative md:mb-6"><div class="container"><nav class="breadcrumbs w-full py-3"><salla-breadcrumb class="hydrated">
<ol class="s-breadcrumb-wrapper"><li class="s-breadcrumb-item"><a href="index.html">الرئيسية</a></li><li class="s-breadcrumb-arrow"><i class="sicon-keyboard_arrow_left"></i></li><li class="s-breadcrumb-item">{nm(p['name'])}</li></ol></salla-breadcrumb></nav></div></div>
<div class="md:container product-single" data-product="{p['id']}" data-prices='{json.dumps(p["prices"])}'><div class="flex flex-col items-start md:flex-row">
<div class="sidebar md:sticky top-16 w-full md:!w-2/5 md:rtl:ml-8 pb-4 md:pb-16 overflow-hidden shrink-0"><div class="relative">
<div class="wish-share absolute md:top-4 md:rtl:left-4 mob:bottom-4 mob:rtl:right-4 z-[2] text-lg flex-center gap-2 opacity-80">
<salla-button class="btn--wishlist animated sws s-button-wrap hydrated" data-wish="{p['id']}"><button type="button" aria-label="أضف للمفضلة" aria-pressed="false" class="btn--wishlist animated sws s-button-element s-button-icon s-button-outline s-button-light-outline"><span class="s-button-text"><i class="sicon-heart"></i></span></button></salla-button></div>
<div class="details-slider md:rounded-md image-slider"><img class="h-full w-full" src="img/{p['id']}.webp" alt="{e(p['name'])}" width="1080" height="1080"></div></div></div>
<div class="main-content mob:container w-full md:w-1/2 md:pb-16"><div class="flex flex-col"><h1 class="da-tm leading-normal text-lg md:text-xl">{nm(p['name'])}</h1></div>
<div class="price my-1"><div class="flex whitespace-nowrap price-wrapper gap-4 items-center"><span class="total-price font-bold da-tm text-xl inline-block font-primary">{cur}</span>{'<span class="fs-per">/ شهر</span>' if p['prices'] else ''}</div></div>
<form class="form product-form" id="pf" novalidate>{options}</form>
<article class="full-description details opt-text text-light relative">{desc}</article></div></div></div>
{products_block("منصات ثانية", "", [x for x in PRODUCTS if x['id'] != p['id']])}"""
    open(os.path.join(HERE, f"product-{p['id']}.html"), "w", encoding="utf-8").write(head(f"{p['name']} | {STORE}") + body("product-single", inner))

for p in PRODUCTS:
    product(p)
print("built:", sorted(f for f in os.listdir(HERE) if f.endswith(".html")))
