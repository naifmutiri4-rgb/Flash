"""معاينة تصميم جديد لموقع رائد التميز للسيارات.
البيانات كلها تُسحب من نسخة الصفحة الرئيسية الحقيقية (raidaltmyz.com)، والروابط ترجع للموقع الحقيقي.
التشغيل: python3 build.py <snapshot.html>   (بدون مسار يستخدم data.json الموجود)
"""
import hashlib, html, json, os, re, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = "https://raidaltmyz.com"
e = html.escape


def T(el):
    return " ".join(el.get_text(" ", strip=True).split()) if el else ""


def scrape(path):
    from bs4 import BeautifulSoup
    s = BeautifulSoup(open(path, encoding="utf-8").read(), "html.parser")
    for t in s(["script", "style", "svg"]):
        t.decompose()
    D = {"hero": [], "offers": [], "cars": [], "reviews": [], "consultants": []}
    for a in s.select(".v3-track .v3-slide"):
        img = a.find("img")
        if a.get("aria-label") and img and "/uploads/" in img.get("src", ""):
            pts = [T(x) for x in a.select(".v3l-points > span, .v3h-points > span")]
            price = T(a.select_one(".v3l-price b, .v3h-price b")).replace("ريال", "").strip()
            sub = T(a.select_one(".v3l-sub"))
            D["hero"].append(dict(href=a["href"], name=a["aria-label"], img=img["src"], pos=(a.select_one("[style*='--pos']") or {}).get("style", ""),
                                  points=pts, price=price, sub=sub, note=T(a.select_one(".v3h-price > span"))))
        elif "/offers/" in a.get("href", ""):
            txt = T(a)
            m = re.search(r"عرض خاص (.+?) شامل كل شي، عليك التأمين فقط ([\d,]+) وفّر ([\d,]+) ([\d,]+) ريال", txt)
            if m:
                D["offers"].append(dict(href=a["href"], name=m[1], was=m[2], save=m[3], price=m[4]))
    for c in s.select(".catalog-shell article.vehicle-card"):
        meta = [T(x.strong) for x in c.select(".vehicle-card-meta span")]
        D["cars"].append(dict(href=c.a["href"], title=T(c.h3), maker=T(c.select_one(".vehicle-card-maker")),
                              img=c.find("img")["src"], year=meta[0], km=meta[1].replace(" كم", ""),
                              price=T(c.select_one(".vehicle-card-price strong")).replace(" ر.س", ""),
                              recent=bool(c.select_one(".is-recent")), inspected=bool(c.select_one(".vehicle-card-inspected")),
                              docs=bool(c.select_one(".vehicle-card-docs")), tamara=bool(c.select_one(".vehicle-card-tamara"))))
    for r in s.select(".home-review"):
        D["reviews"].append(dict(name=T(r.select_one(".home-review-author strong")), date=r.select_one("time")["datetime"],
                                 stars=T(r.select_one(".home-review-stars")).count("★"), text=T(r.select_one(".home-review-text"))))
    for k in s.select(".home-consultant-card"):
        wa = [a["href"] for a in k.find_all("a") if "wa.me" in a["href"]]
        tel = [a["href"] for a in k.find_all("a") if a["href"].startswith("tel:")]
        name = T(k.select_one("h3, strong"))
        D["consultants"].append(dict(name=name, wa=wa[0] if wa else "", tel=tel[0] if tel else ""))
    json.dump(D, open(os.path.join(HERE, "data.json"), "w"), ensure_ascii=False, indent=1)
    return D


D = scrape(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else json.load(open(os.path.join(HERE, "data.json")))

SKIP = re.compile(r"مبيعات|شحن|تسجيل|حساب|تقيم|اضغط|اعلان|إعلان|البسامي|نقل ملكية|يشرفنا|معرض رائد|عزيزي|خارج الرياض|متابعة")
NEG = re.compile(r"بدون|لا يوجد|ما فيها|مافيها|ملاحظ|رش|صدم|حادث|تعديل|خدش|ضربة|غير شغال|عطل")


def detail(url):
    """يسحب صفحة السيارة الحقيقية: المواصفات، الضمان، المميزات من الوصف، والملاحظات إن ذُكرت."""
    import urllib.request
    from bs4 import BeautifulSoup
    path = url.split("raidaltmyz.com", 1)[1]
    req = urllib.request.Request(SITE + urllib.parse.quote(path, safe="/_-."), headers={"User-Agent": "Mozilla/5.0"})
    s = BeautifulSoup(urllib.request.urlopen(req, timeout=30).read().decode("utf-8"), "html.parser")
    specs = [(T(d.dt), T(d.dd)) for d in s.select("dl.public-spec-grid > div") if d.dt and d.dd]
    guar = []
    for li in s.select("details.raid-inspection li"):
        sv = li.find("svg")
        ok = bool(sv and "22a050" in (sv.get("style") or ""))
        guar.append([T(li), ok])
    feats, neg = [], []
    prose = s.select_one("section.public-prose p")
    if prose:
        for ln in prose.get_text("\n").split("\n"):
            t = " ".join(ln.replace("\u0640", "").split())
            if not t or SKIP.search(t) or len(t) > 110:
                continue
            if t[0] in "•*-" and len(t.strip("•*-—–_ ")) > 2:
                t = t.strip("•*-—–_ ()").strip()
                (neg if NEG.search(t) else feats).append(t)
    price = T(s.select_one(".vehicle-price strong, .public-price strong")) or ""
    return dict(specs=specs, guar=guar, feats=feats, neg=neg)


if "--details" in sys.argv:
    urls = [h["href"] for h in D["hero"]] + [c["href"] for c in D["cars"]]
    D["detail"] = {}
    for u in urls:
        try:
            D["detail"][u] = detail(u)
        except Exception as x:
            print("skip", u, x)
    json.dump(D, open(os.path.join(HERE, "data.json"), "w"), ensure_ascii=False, indent=1)


WA = SITE + "/go/whatsapp"
def wa(text):
    return WA + "?text=" + urllib.parse.quote(text)
num = lambda p: int(p.replace(",", ""))
full = lambda u: u.replace("-thumb.webp", ".webp")

def stars(n):
    return '<span class="stars">' + '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>' * n + "</span>"


BUDGETS = [("30", "أقل من 30 ألف", 30000), ("40", "أقل من 40 ألف", 40000), ("50", "أقل من 50 ألف", 50000),
           ("70", "أقل من 70 ألف", 70000), ("100", "أقل من 100 ألف", 100000)]
MAKERS = []
for c in D["cars"]:
    if c["maker"] not in MAKERS:
        MAKERS.append(c["maker"])

ICON = {
    "wa": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8.6c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.6 1.5c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1 1.4 1.8 2.4 2.3.2.1.4.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.3.3.3.5 0 .9-.7 1.7-1.6 1.8-.6.1-1.4 0-2.9-.7a8.6 8.6 0 0 1-3.5-3.4c-.6-1-.8-1.9-.7-2.6Z" fill="currentColor"/></svg>',
    "call": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.8 9 3.4l1.6 3.9-1.7 1.3a10.5 10.5 0 0 0 6.5 6.5l1.3-1.7 3.9 1.6-.4 2.4a2 2 0 0 1-2 1.7A15.4 15.4 0 0 1 4.9 5.8a2 2 0 0 1 1.7-2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    "pin": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "next": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
}


def lineup():
    """العرض اللي فوق: سيارات الواجهة + سيارات من الكتالوج عندها مواصفات مكتوبة في إعلانها."""
    dd = D.get("detail", {})
    out = []
    for h in D["hero"]:
        c = next((c for c in D["cars"] if c["href"] == h["href"]), None)
        out.append(dict(href=h["href"], name=h["name"], img=h["img"], pos=h["pos"].replace("--pos", "object-position"),
                        price=h["price"], note=h["note"], year=c and c["year"], km=c and c["km"], maker=c and c["maker"]))
    seen = {o["href"] for o in out}
    rich = sorted((c for c in D["cars"] if c["href"] not in seen and c["href"] in dd),
                  key=lambda c: -len([f for f in dd[c["href"]]["feats"] if not f.endswith(":")]))
    titles = set()
    for c in rich:
        key = c["title"].split(" عداد")[0]
        if key in titles:
            continue
        titles.add(key)
        out.append(dict(href=c["href"], name=c["title"], img=c["img"].replace("-thumb.", "."), pos="object-position: 50% 62%",
                        price=c["price"], note="", year=c["year"], km=c["km"], maker=c["maker"]))
        if len(out) >= 8:
            break
    for o in out:
        d = dd.get(o["href"], {})
        sp = dict(d.get("specs", []))
        o["spec"] = [(k, v) for k, v in [("الموديل", o.get("year") or sp.get("الموديل", "")),
                                          ("الكيلو", (o["km"] + " كم") if o.get("km") else sp.get("الممشى", "")),
                                          ("القير", sp.get("نوع القير", "")), ("الوقود", sp.get("الوقود", "")),
                                          ("اللون", sp.get("اللون الخارجي", ""))] if v]
        o["feats"] = [f for f in d.get("feats", []) if not f.endswith(":")]
        o["guar"] = d.get("guar", [])
        o["neg"] = d.get("neg", [])
        o["maker"] = o.get("maker") or sp.get("الشركة", "")
    return out


CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def cut(url, pre=""):
    """صورة السيارة بدون خلفية إذا انقصّت، وإلا None. (موقّف: الصور تطلع بحالتها في المعرض داخل إطار؛ CUT=1 يرجّعها)"""
    if os.environ.get("CUT") != "1":
        return None
    m = re.search(r"cars/(\d+)/([0-9a-f]{8})", url or "")
    if not m:
        return None
    f = "cut/%s-%s.webp" % m.groups()
    return pre + f if os.path.exists(os.path.join(HERE, f)) else None


def hc(h):
    c = next((c for c in D["cars"] if c["href"] == h["href"]), None)
    return (c and cut(c["img"].replace("-thumb.", "."))) or cut(h["img"])


FR = '<span class="fr" aria-hidden="true"></span>'


def framed(html):
    for t in ['<span class="bay-frame">', '<span class="car-ph">', '<span class="deal-stage" aria-hidden="true">', '<span class="bc-ph">', '<figure class="pd-stage" data-tilt>', '<div class="pg-view" data-gal>']:
        html = html.replace(t, t + FR)
    return html


def cid(c):
    m = re.search(r"cars/(\d+)/", c["img"])
    return m.group(1) if m else ""


def page_of(href, pre=""):
    c = next((c for c in D["cars"] if c["href"] == href), None)
    return f"{pre}car/{cid(c)}.html" if c and cid(c) else href


def ver(f):
    return hashlib.md5(open(os.path.join(HERE, f), "rb").read()).hexdigest()[:8]


SHOWROOM = "https://raidaltmyz.com/uploads/cars/148/c355729ec45a908604f062c28d6e53e0.webp"


def words(t):
    return " ".join(f'<span class="w"><span style="--i:{i}">{e(x)}</span></span>' for i, x in enumerate(t.split()))


def hero():
    L = lineup()
    n = len(L)
    slides, thumbs = [], []
    for i, h in enumerate(L):
        fe = h["feats"][:4]
        more = len(h["feats"]) - len(fe)
        feats = "".join(f'<li style="--i:{k}">{CHECK}<span>{e(f)}</span></li>' for k, f in enumerate(fe))
        guar = "".join(f'<li class="{"ok" if ok else "no"}">{CHECK if ok else ""}{e(g)}</li>' for g, ok in h["guar"])
        guar += "".join(f'<li class="note">{e(x)}</li>' for x in h["neg"][:1])
        spec = "".join(f'<li style="--i:{k}"><small>{e(a)}</small><b dir="auto">{e(b)}</b></li>' for k, (a, b) in enumerate(h["spec"]))
        ghost = (h["maker"] or "").split("-")[0]
        slides.append(f"""<article class="bay{' d0' if i == 0 else ''}" data-i="{i}" aria-roledescription="سيارة" aria-label="{e(h['name'])}">
  <div class="bay-info">
    <p class="bay-count"><span class="num" dir="ltr">{i + 1:02d} / {n:02d}</span>{f'<span>{e(h["maker"])}</span>' if h["maker"] else ''}</p>
    <h2 class="bay-h">{words(h['name'])}</h2>
    {f'<ul class="bay-spec">{spec}</ul>' if spec else ''}
    <div class="acts">
      <a class="btn btn-gold" href="{e(wa('مرحبا، أسأل عن ' + h['name']))}">{ICON['wa']}<span>اسأل عنها بالواتساب</span></a>
      <a class="btn btn-line" href="{e(page_of(h['href']))}">تفاصيل السيارة</a>
    </div>
    {f'<div class="bay-blk"><p class="bay-lbl">وش فيها</p><ul class="bay-feats">{feats}</ul>{f"""<a class="bay-more" href="{e(page_of(h["href"]))}">+{more} مواصفة في صفحة السيارة</a>""" if more > 0 else ''}</div>' if feats else ''}
    {f'<div class="bay-blk"><p class="bay-lbl">مضمونة</p><ul class="bay-guar">{guar}</ul></div>' if guar else ''}
  </div>
  <figure class="bay-stage">
    <span class="bay-ghost" aria-hidden="true">{e(ghost)}</span>
    {f"""<span class="bay-frame cutout"><span class="ring" aria-hidden="true"></span><img class="bay-car" src="{e(hc(h))}" alt="{e(h['name'])}" {'fetchpriority="high"' if i == 0 else 'loading="lazy"'} decoding="async" draggable="false"><img class="bay-refl" src="{e(hc(h))}" alt="" aria-hidden="true" loading="lazy" draggable="false"></span>""" if hc(h) else f"""<span class="bay-frame"><img class="bay-car" style="{e(h['pos'])}" src="{e(h['img'])}" alt="{e(h['name'])}" {'fetchpriority="high"' if i == 0 else 'loading="lazy"'} decoding="async" draggable="false"><span class="shine" aria-hidden="true"></span></span>"""}
    <figcaption class="glass">
      <span class="marker-price" dir="ltr"><span class="pr">{AR(e(h['price']))}</span><small>ريال</small></span>
      {f'<span class="marker-note">{e(h["note"])}</span>' if h["note"] else ''}
    </figcaption>
  </figure>
</article>""")
        thumbs.append(f'<button type="button" class="th{" on" if i == 0 else ""}" data-go="{i}" aria-label="{e(h["name"])}"><img src="{e(h["img"].replace(".webp", "-thumb.webp") if "-thumb" not in h["img"] and "/cars/" in h["img"] else h["img"])}" alt="" loading="lazy"><i></i></button>')
    return f"""<section class="forecourt" aria-label="سيارات مميزة في المعرض">
  <div class="canopy" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="bays wrap" data-bays>{''.join(slides)}</div>
  <div class="fc-ctrl wrap">
    <div class="ths" role="group" aria-label="اختر سيارة">{''.join(thumbs)}</div>
    <div class="nav-bays" hidden>
      <button type="button" class="round" data-prev aria-label="السيارة السابقة">{ICON['next']}</button>
      <button type="button" class="round" data-next aria-label="السيارة التالية">{ICON['arrow']}</button>
    </div>
  </div>
</section>"""


def offers():
    rows = []
    for k, o in enumerate(D["offers"]):
        im = cut(o.get("img")) or o.get("img")
        rows.append(f"""<a class="deal" href="{e(o['href'])}" style="--k:{k}">
  <span class="deal-stage" aria-hidden="true"><span class="deal-ring"></span>{f'<img src="{e(im)}" alt="" loading="lazy" decoding="async">' if im else ''}</span>
  <span class="deal-body">
    <span class="deal-name">{e(o['name'])}</span>
    <span class="deal-prices"><span class="deal-was" dir="ltr"><s class="pr">{AR(e(o['was']))}</s></span><span class="deal-now marker pr" dir="ltr">{AR(e(o['price']))}<small>ريال</small></span></span>
    <span class="deal-foot"><span class="deal-save">وفّر <span class="pr">{AR(e(o['save']))}</span> ريال</span>{f'<span class="deal-n">{o["count"]} سيارات بنفس السعر</span>' if o.get('count', 0) > 1 else ''}</span>
  </span>
</a>""")
    return f"""<section class="offers wrap" aria-labelledby="offers-t">
  <div class="offers-h"><h2 id="offers-t">عروض هالأسبوع</h2><p class="lede">شامل كل شي، عليك التأمين فقط.</p></div>
  <div class="deals" data-in>{''.join(rows)}</div>
</section>"""


def budgets():
    prices = [num(c["price"]) for c in D["cars"]]
    lo = (min(prices) // 5000) * 5000
    hi = -(-max(prices) // 5000) * 5000
    start = min(hi, max(lo, 60000))
    items = "".join(f"""<li data-p="{num(c['price'])}"><a href="{e(page_of(c['href']))}"><span class="bc-ph">{f'<img src="{e(cut(c["img"].replace("-thumb.", ".")))}" alt="" loading="lazy">' if cut(c["img"].replace("-thumb.", ".")) else f'<img class="ph" src="{e(c["img"])}" alt="" loading="lazy">'}</span><span class="bc-t">{e(c['title'])}</span><span class="bc-p pr" dir="ltr">{AR(e(c['price']))} <small>ريال</small></span></a></li>""" for c in sorted(D["cars"], key=lambda c: num(c["price"])))
    return f"""<section class="budget" aria-labelledby="budget-t" data-budget>
  <div class="wrap">
    <div class="bg-h"><h2 id="budget-t">كم ميزانيتك؟</h2><p class="bg-val"><span class="marker" dir="ltr" data-bv>{AR(f'{start:,}')}</span> <small>ريال وأقل</small></p></div>
    <p class="lede"><b data-bn>0</b> سيارة تناسب ميزانيتك. حرّك الشريط تحت.</p>
  </div>
  <ul class="bcars" data-bcars>{items}</ul>
  <div class="wrap">
    <div class="slide">
      <label class="sr" for="bud">الميزانية بالريال</label>
      <div class="slide-track"><span class="slide-fill"></span><span class="slide-glint" aria-hidden="true"></span></div>
      <input id="bud" type="range" min="{lo}" max="{hi}" step="1000" value="{start}" data-range>
      <div class="slide-ends" aria-hidden="true"><span class="pr">{AR(lo // 1000)} ألف</span><span class="pr">{AR(hi // 1000)} ألف</span></div>
    </div>
  </div>
</section>"""


MODELS = [(r"جوليان", "جوليان"), (r"H6", "H6 GT"), (r"بيجاس", "بيجاس"), (r"سيلتوس", "سيلتوس"), (r"سي?تي", "سيتي"),
          (r"ديزاير", "ديزاير"), (r"يارس", "يارس"), (r"فان", "فان"), (r"A200", "A200"), (r"اكسنت", "أكسنت"), (r"كريتا", "كريتا")]


def model_of(t):
    for rx, name in MODELS:
        if re.search(rx, t):
            return name
    return ""


def car(c, i=0):
    sp = dict(D.get("detail", {}).get(c["href"], {}).get("specs", []))
    chips = [x for x in [c["year"], (c["km"] + " كم") if c["km"] else "", sp.get("نوع القير", ""), sp.get("الوقود", "")] if x]
    return f"""<li class="car" style="--c:{i}" data-maker="{e(c['maker'])}" data-model="{e(model_of(c['title']))}">
  <a href="{e(page_of(c['href']))}" class="car-link">
    <span class="car-ph{' is-cut' if cut(c['img'].replace('-thumb.', '.')) else ''}">{f'<span class="ring" aria-hidden="true"></span><img src="{e(cut(c["img"].replace("-thumb.", ".")))}" alt="{e(c["title"])}" loading="lazy" decoding="async">' if cut(c['img'].replace('-thumb.', '.')) else f'<img src="{e(c["img"])}" alt="{e(c["title"])}" loading="lazy" decoding="async" width="560" height="420">'}</span>
    <span class="car-veil" aria-hidden="true"></span>
    <span class="car-top">{'<span class="car-new">وصل حديثاً</span>' if c['recent'] else ''}</span>
    <span class="car-body">
      <span class="car-maker">{e(c['maker'])}</span>
      <span class="car-t">{e(c['title'])}</span>
      <span class="car-chips">{''.join(f'<span dir="auto">{e(x)}</span>' for x in chips)}</span>
      {f'<span class="car-gal"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>صورها: {AR(len(D.get("gallery", {}).get(c["href"], [])))} صورة</span>' if D.get("gallery", {}).get(c["href"]) else ''}
      <span class="car-foot"><span class="car-price" dir="ltr"><b class="marker pr">{AR(e(c['price']))}</b><small>ريال</small></span>{'<span class="car-ok">' + CHECK + 'مفحوصة</span>' if c['inspected'] else ''}</span>
    </span>
  </a>
  <a class="car-wa" href="{e(wa('مرحبا، أسأل عن ' + c['title'] + ' بسعر ' + c['price'] + ' ريال'))}" aria-label="اسأل عن {e(c['title'])} بالواتساب">{ICON['wa']}<span>اسأل عنها</span></a>
</li>"""


def cars():
    total = len(D["cars"])
    mk = "".join(f'<button type="button" class="mk" data-m="{e(m)}" aria-pressed="false"><span>{e(m)}</span><small dir="ltr">{sum(1 for c in D["cars"] if c["maker"] == m)}</small></button>' for m in MAKERS)
    groups = ""
    for m in MAKERS:
        ms = []
        for c in D["cars"]:
            if c["maker"] == m:
                x = model_of(c["title"])
                if x and x not in ms:
                    ms.append(x)
        groups += f'<div class="mods" data-for="{e(m)}" hidden><button type="button" class="md on" data-md="*" aria-pressed="true">كل {e(m)}</button>' + "".join(
            f'<button type="button" class="md" data-md="{e(x)}" aria-pressed="false">{e(x)}<small dir="ltr">{sum(1 for c in D["cars"] if c["maker"] == m and model_of(c["title"]) == x)}</small></button>' for x in ms) + "</div>"
    return f"""<section class="stock" id="cars" aria-labelledby="cars-t">
  <div class="filt" data-filt>
    <div class="wrap"><div class="filt-in">
      <div class="filt-h"><h2 id="cars-t">السيارات المتوفرة</h2><p class="filt-n" aria-live="polite"><b data-count>{total}</b> سيارة</p></div>
      <div class="mks" role="group" aria-label="الشركة"><button type="button" class="mk on" data-m="*" aria-pressed="true"><span>الكل</span><small dir="ltr">{total}</small></button>{mk}</div>
      <div class="mods-wrap">{groups}</div>
    </div></div>
  </div>
  <div class="wrap">
    <ul class="cars" data-in>{''.join(car(c, i) for i, c in enumerate(D['cars']))}</ul>
    <p class="more"><a class="btn btn-line" href="{SITE}/#available-cars">كل السيارات والفلترة الكاملة</a></p>
  </div>
</section>"""


_ARD = str.maketrans("0123456789,", "٠١٢٣٤٥٦٧٨٩٬")


def AR(v):
    return str(v).translate(_ARD)


def how():
    steps = [("تصفح واختر", "شوف السيارات المتوفرة بصورها وممشاها وسعرها، واختر اللي تناسبك.", "browse"),
             ("تواصل معنا", "كلمنا بالواتساب أو اتصل، ومستشار المبيعات يجاوبك عن السيارة.", "chat"),
             ("نخلص الإجراءات", "كاش أو تقسيط، نخلص لك الأوراق والإجراءات.", "doc"),
             ("نشحنها لك", "نشحنها لك لين باب بيتك.", "truck")]
    ic = {
        "browse": '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m20 20-4.2-4.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
        "chat": '<path d="M5 5h14v10H10l-4 4v-4H5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
        "doc": '<path d="M7 3h7l4 4v14H7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 12h6M10 16h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
        "truck": '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/>'}
    cards = "".join(f"""<li class="hw hk" style="--n:{i}">
  <div class="hw-in hk-in">
    <span class="hk-num" aria-hidden="true">{AR(i + 1)}</span>
    <span class="hk-ic"><svg viewBox="0 0 24 24" aria-hidden="true">{ic[k]}</svg></span>
    <div class="hk-copy"><h3>{t}</h3><p>{d}</p></div>
  </div>
</li>""" for i, (t, d, k) in enumerate(steps))
    return f"""<section class="how" aria-labelledby="how-t">
  <div class="wrap">
    <div class="how-h"><h2 id="how-t">كيف تشتري سيارتك؟</h2><p class="lede">أربع خطوات، وسيارتك عند بابك.</p></div>
    <ol class="hws hks">{cards}</ol>
  </div>
</section>"""


def sell():
    pic = D["cars"][0]["img"]
    return f"""<section class="sell" aria-labelledby="sell-t">
  <div class="sell-ph" style="--img:url('{e(full(pic))}')" aria-hidden="true"></div>
  <div class="beam" aria-hidden="true"></div>
  <div class="wrap sell-in">
    <h2 id="sell-t">عندك سيارة<br>تبي تبيعها؟</h2>
    <p>أرسل لنا بياناتها وصورها، ونرد عليك بعرضنا. بدون ما تنزل إعلان في حراج.</p>
    <p>أو بدّلها: نشتري سيارتك، أو نحسبها من قيمة سيارتك الجديدة.</p>
    <a class="btn btn-gold" href="{SITE}/sell">بيعنا سيارتك</a>
  </div>
</section>"""


def reviews():
    rs = sorted([r for r in D["reviews"] if r["stars"] == 5 and len(r["text"]) >= 120], key=lambda r: -len(r["text"]))
    if not rs:
        return ""
    def card(r, hid=False):
        return f"""<li class="rv"{' aria-hidden="true"' if hid else ''}><span class="rv-q" aria-hidden="true">”</span><span aria-label="{r['stars']} من 5">{stars(r['stars'])}</span><p>{e(r['text'])}</p><span class="rv-by"><b>{e(r['name'])}</b><time datetime="{e(r['date'])}">{e(r['date'][:7].replace('-', '/'))}</time></span></li>"""
    half = (len(rs) + 1) // 2
    rows = []
    for k, part in enumerate([rs[:half], rs[half:] or rs[:half]]):
        rows.append(f'<ul class="rv-row" data-dir="{1 if k == 0 else -1}">' + "".join(card(r, k == 1 and not rs[half:]) for r in part) + "".join(card(r, True) for _ in range(3) for r in part) + "</ul>")
    return f"""<section class="reviews" aria-labelledby="rv-t">
  <div class="wrap rv-head">
    <h2 id="rv-t">وش قالوا عنّا في Google</h2>
    <p class="lede">أفضل التقييمات، بكلام أصحابها.</p>
  </div>
  <div class="rv-rows" data-marq>{''.join(rows)}</div>
  <p class="wrap rv-acts"><a class="btn btn-line" href="https://maps.app.goo.gl/SGTZn13sHNnkwCGv9">كل التقييمات في Google</a>
    <a class="btn btn-ghost" href="https://g.page/r/CZjAbKdEvVZ4EBM/review">اشتريت من عندنا؟ قيّمنا</a></p>
</section>"""


def finance():
    ppl = "".join(f"""<li class="pp" style="--k:{i}"><span class="pp-av" aria-hidden="true">{e(k['name'][0])}</span><span class="pp-tx"><b>{e(k['name'])}</b><span>مستشار مبيعات</span></span>
  <span class="pp-acts"><a href="{e(k['wa'])}" aria-label="واتساب {e(k['name'])}">{ICON['wa']}</a><a href="{e(k['tel'])}" aria-label="اتصل على {e(k['name'])}">{ICON['call']}</a></span></li>""" for i, k in enumerate(c for c in D["consultants"] if c["wa"]))
    return f"""<section class="finance" aria-labelledby="fin-t" data-fin>
  <div class="fin-glow" aria-hidden="true"></div>
  <div class="wrap">
    <div class="fin-top">
      <h2 id="fin-t"><span class="fin-w" data-fw>كاش</span> <span class="fin-or">أو</span> <span class="fin-w" data-fw>تقسيط</span></h2>
      <div class="fin-sw" role="tablist" aria-label="طريقة الدفع">
        <span class="fin-thumb" aria-hidden="true"></span>
        <button type="button" role="tab" aria-selected="true" data-tab="0">كاش</button>
        <button type="button" role="tab" aria-selected="false" data-tab="1">تقسيط</button>
      </div>
    </div>
    <div class="fin-panes">
      <div class="fin-pane on" role="tabpanel" data-pane="0">
        <p class="fin-big">اختر سيارتك، وادفع، واستلمها.</p>
        <p>تعال المعرض أو كلّم مستشار، ونخلص لك الإجراءات.</p>
        <a class="btn btn-gold" href="#cars">شوف السيارات</a>
      </div>
      <div class="fin-pane" role="tabpanel" data-pane="1">
        <p class="fin-big">اختر سيارتك وقدّم طلب التمويل.</p>
        <p>فريق الأقساط يتواصل معك.</p>
        <a class="btn btn-gold" href="{SITE}/finance">قدّم طلب تقسيط</a>
      </div>
    </div>
    <h3 class="fin-ppl-h">محتار وش تختار؟ كلّم مستشار</h3>
    <ul class="pps" data-in>{ppl}</ul>
  </div>
</section>"""


def visit():
    return f"""<footer class="vfoot" style="--img:url('{e(SHOWROOM)}')">
  <div class="vf-bg" aria-hidden="true"></div><div class="vf-light" aria-hidden="true"></div>
  <div class="wrap vf-in">
    <div class="vf-main">
      <p class="vf-k">معرض رائد التميز للسيارات</p>
      <h2>زورنا في المعرض</h2>
      <p class="addr">3283 شارع وادي الدواسر، الرقم الفرعي 7122، حي القادسية، الرياض 13261</p>
      <p class="acts"><a class="btn btn-gold" href="https://maps.app.goo.gl/SGTZn13sHNnkwCGv9">{ICON['pin']}<span>الاتجاهات إلى المعرض</span></a>
        <a class="btn btn-line" href="{SITE}/go/call">{ICON['call']}<span>اتصل</span></a></p>
    </div>
    <ul class="vf-soc">
      <li><a href="https://www.snapchat.com/@raidaltmyz">سناب شات</a></li>
      <li><a href="https://www.tiktok.com/@raidaltmyz">تيك توك</a></li>
      <li><a href="https://www.instagram.com/raidcars0/">إنستغرام</a></li>
      <li><a href="https://haraj.com.sa/users/%D9%85%D8%B9%D8%B1%D8%B6%20%D8%B1%D8%A7%D8%A6%D8%AF%20%D8%A7%D9%84%D8%AA%D9%85%D9%8A%D8%B2%20%D9%84%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA/">حراج</a></li>
    </ul>
    <div class="vf-legal">
      <p>السجل التجاري 1010282023 · الرقم الضريبي 302081665400003 · <a href="tel:0535333766" dir="ltr">0535333766</a></p>
      <p><a href="{SITE}/terms">الشروط والأحكام</a> · <a href="{SITE}/refund-policy">سياسة الإلغاء والاسترجاع</a> · <a href="{SITE}/privacy">سياسة الخصوصية</a></p>
      <p class="preview-note">معاينة تصميم مقترح. الأسعار والسيارات من الموقع الحالي، والروابط تفتح الموقع الحقيقي.</p>
    </div>
  </div>
</footer>"""


HEADER = f"""<div class="loader" aria-hidden="true"><div class="ld-in"><img src="{SITE}/assets/img/raid-logo.png?v=2" alt="" width="240" height="96"><span class="ld-line"></span></div></div><header class="top"><div class="wrap top-in">
  <a class="logo" href="{SITE}"><img src="{SITE}/assets/img/raid-logo.png?v=2" alt="رائد التميز للسيارات" width="120" height="48"></a>
  <nav aria-label="الرئيسية"><a href="#cars">السيارات</a><a href="{SITE}/finance">التقسيط</a><a href="{SITE}/sell">بيعنا سيارتك</a></nav>
  <div class="top-end"><button type="button" class="tgl" data-theme-tgl aria-label="الوضع النهاري" aria-pressed="false"><span class="tgl-k"><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></button>
  <a class="btn btn-gold btn-sm" href="{e(wa('مرحبا، أرغب في الاستفسار عن السيارات المتاحة'))}">{ICON['wa']}<span>واتساب</span></a></div>
</div></header>"""

page = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0b0b0a">
<script>try{{if(localStorage.getItem("raid-theme")==="light"){{document.documentElement.setAttribute("data-theme","light");document.querySelector("meta[name=theme-color]").content="#f6f1e8"}}}}catch(e){{}}</script>
<script>try{{var n=performance.getEntriesByType("navigation")[0],t=n&&n.type,s=false;try{{var u=new URL(document.referrer);s=u.origin===location.origin&&u.pathname.indexOf("/raid/")>-1}}catch(x){{}}if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&t!=="back_forward"&&(t==="reload"||!s))document.documentElement.classList.add("ld")}}catch(e){{}}</script>
<title>رائد التميز للسيارات | سيارات مستعملة بالرياض</title>
<meta name="description" content="سيارات رائد التميز المتوفرة في حي القادسية بالرياض، بالصور والممشى والأسعار. تقسيط، وبيع أو بدل، وشحن لين باب بيتك.">
<link rel="preload" href="fonts/alexandria-arabic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="raid.css?v={ver('raid.css')}"></head>
<body>{HEADER}<main>{hero()}{cars()}{offers()}{budgets()}{how()}{sell()}{reviews()}{finance()}{visit()}</main>
<div class="dock" data-dock aria-label="تواصل سريع"><a class="btn btn-gold" href="{e(wa('مرحبا، أرغب في الاستفسار عن السيارات المتاحة'))}">{ICON['wa']}<span>واتساب</span></a><a class="btn btn-line" href="{SITE}/go/call">{ICON['call']}<span>اتصال</span></a></div>
<script src="raid.js?v={ver('raid.js')}" defer></script></body></html>"""
open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(framed(page))
print("ok", len(D["hero"]), "hero,", len(D["offers"]), "offers,", len(D["cars"]), "cars,", len(D["reviews"]), "reviews,", len(D["consultants"]), "consultants")


# ===== صفحة السيارة (لما العميل يضغط على السيارة) =====
def carpage(c):
    d = D.get("detail", {}).get(c["href"], {})
    sp = d.get("specs", [])
    spd = dict(sp)
    gal = D.get("gallery", {}).get(c["href"], []) or [c["img"].replace("-thumb.", ".")]
    im = cut(c["img"].replace("-thumb.", "."))
    feats = [f for f in d.get("feats", []) if not f.endswith(":")]
    guar = d.get("guar", [])
    neg = d.get("neg", [])
    float_ = [(k, v) for k, v in [("الموديل", c["year"]), ("الكيلو", (c["km"] + " كم") if c["km"] else spd.get("الممشى", "")), ("القير", spd.get("نوع القير", ""))] if v]
    ask = wa("مرحبا، أسأل عن " + c["title"] + " بسعر " + c["price"] + " ريال")
    sim = [x for x in D["cars"] if x["maker"] == c["maker"] and cid(x) != cid(c)]
    sim += [x for x in D["cars"] if x not in sim and cid(x) != cid(c)]
    seen, simu = set(), []
    for x in sim:
        if cid(x) not in seen:
            seen.add(cid(x)); simu.append(x)
    spec_html = "".join(f'<li style="--i:{i}"><small>{e(k)}</small><b dir="auto">{e(v)}</b></li>' for i, (k, v) in enumerate(sp) if k not in ("الشركة",))
    feat_html = "".join(f'<li style="--i:{i}">{CHECK}<span>{e(f)}</span></li>' for i, f in enumerate(feats))
    guar_html = "".join(f'<li class="{"ok" if ok else "no"}">{CHECK if ok else ""}<span>{e(g)}</span></li>' for g, ok in guar)
    gal_html = "".join(f'<li><button type="button" class="pg-th{" on" if i == 0 else ""}" data-g="{i}" aria-label="صورة {i + 1}"><img src="{e(u.replace(".webp", "-thumb.webp"))}" alt="" loading="lazy"></button></li>' for i, u in enumerate(gal))
    ring_html = "".join(f'<button type="button" class="gr" data-g="{i}" data-src="{e(u)}" aria-label="كبّر صورة {i + 1}"><img src="{e(u.replace(".webp", "-thumb.webp"))}" alt="{e(c["title"])} صورة {i + 1}" loading="lazy" decoding="async" draggable="false"><span class="fr" aria-hidden="true"></span></button>' for i, u in enumerate(gal))
    slides = "".join(f'<img class="pg-img{" on" if i == 0 else ""}" src="{e(u)}" alt="{e(c["title"])} صورة {i + 1}" loading="{"eager" if i == 0 else "lazy"}" decoding="async" draggable="false">' for i, u in enumerate(gal))
    body = f"""<section class="pd-hero">
  <div class="canopy" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap pd-grid">
    <div class="pd-info">
      <nav class="crumbs" aria-label="المسار"><a href="index.html">الرئيسية</a><span aria-hidden="true">/</span><a href="index.html#cars">السيارات</a><span aria-hidden="true">/</span><span>{e(c['maker'])}</span></nav>
      <h1 class="pd-h">{words(c['title'])}</h1>
      <p class="pd-price" dir="ltr"><span class="marker pr">{AR(e(c['price']))}</span><small>ريال</small></p>
      <ul class="pd-tags">{'<li>وصل حديثاً</li>' if c['recent'] else ''}{'<li>فحص معرض رائد التميز</li>' if c['inspected'] else ''}{'<li>فحص واستمارة جديدة</li>' if c['docs'] else ''}</ul>
      <div class="acts">
        <a class="btn btn-gold" href="{e(ask)}">{ICON['wa']}<span>اسأل عنها بالواتساب</span></a>
        <a class="btn btn-line" href="{SITE}/go/call">{ICON['call']}<span>اتصل</span></a>
      </div>
    </div>
    <figure class="pd-stage" data-tilt>
      {f'<span class="ring" aria-hidden="true"></span><img class="pd-car" style="view-transition-name:car-shot" src="{e(im)}" alt="{e(c["title"])}" fetchpriority="high"><img class="pd-refl" src="{e(im)}" alt="" aria-hidden="true">' if im else f'<img class="pd-car ph" style="view-transition-name:car-shot" src="{e(gal[0])}" alt="{e(c["title"])}" fetchpriority="high">'}
      {''.join(f'<span class="pd-float f{i}" style="--d:{0.5 + i * 0.35}"><small>{e(k)}</small><b dir="auto">{e(v)}</b></span>' for i, (k, v) in enumerate(float_))}
    </figure>
  </div>
</section>
<section class="pd-gal" aria-labelledby="pg-t">
  <div class="wrap pd-sec-h"><h2 id="pg-t">صورها</h2><p class="lede">{AR(len(gal))} صورة · <span class="g-hint-d">اسحب الحلقة عشان تلفها</span><span class="g-hint-m">اسحب يمين ويسار</span>، واضغط على الصورة تكبر</p></div>
  <div class="gring-st" data-gring><div class="gring">{ring_html}</div><div class="gfloor" aria-hidden="true"></div></div>
  <div class="g-dots" aria-hidden="true"></div>
  <div class="lb" data-lb hidden role="dialog" aria-modal="true" aria-label="صور السيارة">
    <div class="lb-img"><img alt="" data-lbi><span class="fr" aria-hidden="true"></span></div>
    <p class="lb-n" dir="ltr"><span data-lbn>1</span> / {len(gal)}</p>
    <button type="button" class="round lb-x" data-lbx aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <button type="button" class="round lb-p" data-lbp aria-label="الصورة السابقة">{ICON['next']}</button>
    <button type="button" class="round lb-q" data-lbq aria-label="الصورة التالية">{ICON['arrow']}</button>
  </div>
</section>
<section class="pd-specs wrap" aria-labelledby="ps-t" data-in>
  <div class="pd-sec-h"><h2 id="ps-t">مواصفاتها</h2><p class="lede">من إعلان السيارة في المعرض.</p></div>
  <ul class="ps-grid">{spec_html}</ul>
</section>
<section class="pd-more wrap" data-in>
  {f'<div class="pm-blk"><h2>وش فيها</h2><ul class="pm-feats">{feat_html}</ul></div>' if feats else ''}
  <div class="pm-side">
    {f'<div class="pm-blk pm-guar"><h2>مضمونة</h2><ul>{guar_html}</ul></div>' if guar else ''}
    {f'<div class="pm-blk pm-note"><h2>ملاحظات الإعلان</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in neg)}</ul></div>' if neg else ''}
    <a class="pm-src" href="{e(c['href'])}">الإعلان الأصلي في موقع رائد التميز</a>
  </div>
</section>
<section class="pd-sim stock" aria-labelledby="sm-t">
  <div class="wrap">
    <div class="pd-sec-h"><h2 id="sm-t">سيارات ممكن تعجبك</h2></div>
    <ul class="cars" data-in>{''.join(car(x, i) for i, x in enumerate(simu[:4]))}</ul>
  </div>
</section>
<div class="buybar" role="region" aria-label="شراء السيارة"><div class="wrap buybar-in">
  <p><span class="bb-t">{e(c['title'])}</span><span class="bb-p" dir="ltr"><b class="marker pr">{AR(e(c['price']))}</b> <small>ريال</small></span></p>
  <a class="btn btn-gold" href="{e(ask)}">{ICON['wa']}<span>اسأل عنها</span></a>
</div></div>"""
    return f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<base href="../">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0b0b0a">
<script>try{{if(localStorage.getItem("raid-theme")==="light"){{document.documentElement.setAttribute("data-theme","light");document.querySelector("meta[name=theme-color]").content="#f6f1e8"}}}}catch(e){{}}</script>
<script>try{{var n=performance.getEntriesByType("navigation")[0],t=n&&n.type,s=false;try{{var u=new URL(document.referrer);s=u.origin===location.origin&&u.pathname.indexOf("/raid/")>-1}}catch(x){{}}if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&t!=="back_forward"&&(t==="reload"||!s))document.documentElement.classList.add("ld")}}catch(e){{}}</script>
<title>{e(c['title'])} | رائد التميز للسيارات</title>
<meta name="description" content="{e(c['title'])} بسعر {e(c['price'])} ريال في معرض رائد التميز بالرياض.">
<link rel="stylesheet" href="raid.css?v={ver('raid.css')}"></head>
<body class="pd">{HEADER}<main>{body}</main>{visit()}
<script src="raid.js?v={ver('raid.js')}" defer></script></body></html>"""


os.makedirs(os.path.join(HERE, "car"), exist_ok=True)
made = set()
for c in D["cars"]:
    k = cid(c)
    if not k or k in made:
        continue
    made.add(k)
    open(os.path.join(HERE, "car", k + ".html"), "w", encoding="utf-8").write(framed(carpage(c)))
print("car pages", len(made))
