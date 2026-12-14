"""معاينة تصميم جديد لموقع رائد التميز للسيارات.
البيانات كلها تُسحب من نسخة الصفحة الرئيسية الحقيقية (raidaltmyz.com)، والروابط ترجع للموقع الحقيقي.
التشغيل: python3 build.py <snapshot.html>   (بدون مسار يستخدم data.json الموجود)
"""
import html, json, os, re, sys, urllib.parse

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


D = scrape(sys.argv[1]) if len(sys.argv) > 1 else json.load(open(os.path.join(HERE, "data.json")))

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


def hero():
    slides = []
    for i, h in enumerate(D["hero"]):
        pts = "".join(f"<li>{e(p)}</li>" for p in h["points"])
        sub = h["sub"] or ""
        note = h["note"]
        slides.append(f"""<article class="bay d{min(i, 2)}" data-i="{i}" aria-roledescription="سيارة" aria-label="{e(h['name'])}">
  <img class="bay-car" style="{e(h['pos'].replace('--pos', 'object-position'))}" src="{e(h['img'])}" alt="{e(h['name'])}" {'fetchpriority="high"' if i == 0 else 'loading="lazy"'} decoding="async">
  <div class="glass">
    <p class="marker-price" dir="ltr"><span>{e(h['price'])}</span><small>ريال</small></p>
    {f'<p class="marker-note">{e(note)}</p>' if note else ''}
  </div>
  <div class="bay-copy">
    <h2>{e(h['name'])}</h2>
    {f'<p class="bay-sub">{e(sub)}</p>' if sub else ''}
    <ul class="bay-points">{pts}</ul>
    <div class="acts">
      <a class="btn btn-gold" href="{e(wa('مرحبا، أسأل عن ' + h['name']))}">{ICON['wa']}<span>اسأل عنها بالواتساب</span></a>
      <a class="btn btn-line" href="{e(h['href'])}">تفاصيل السيارة</a>
    </div>
  </div>
</article>""")
    return f"""<section class="forecourt" aria-label="سيارات مميزة في المعرض">
  <div class="canopy" aria-hidden="true"></div>
  <div class="fc-head wrap">
    <h1><span>رائد التميز</span> <small>للسيارات</small></h1>
    <p class="loc">{ICON['pin']} الرياض · حي القادسية</p>
  </div>
  <div class="bays" data-bays>{''.join(slides)}</div>
  <div class="fc-ctrl wrap">
    <a class="btn btn-ghost" href="#cars">شوف السيارات المتوفرة</a>
    <div class="nav-bays" hidden>
      <button type="button" class="round" data-prev aria-label="السيارة السابقة">{ICON['next']}</button>
      <button type="button" class="round" data-next aria-label="السيارة التالية">{ICON['arrow']}</button>
    </div>
  </div>
</section>"""


def offers():
    rows = "".join(f"""<a class="tag" href="{e(o['href'])}">
  <span class="tag-name">{e(o['name'])}</span>
  <span class="tag-was" dir="ltr"><s>{e(o['was'])}</s></span>
  <span class="tag-now marker" dir="ltr">{e(o['price'])}</span>
  <span class="tag-save">وفّر {e(o['save'])} ريال</span>
</a>""" for o in D["offers"])
    return f"""<section class="offers wrap" aria-labelledby="offers-t">
  <h2 id="offers-t">عروض هالأسبوع</h2>
  <p class="lede">شامل كل شي، عليك التأمين فقط.</p>
  <div class="tags">{rows}</div>
</section>"""


def budgets():
    lanes = []
    for i, (k, label, cap) in enumerate(BUDGETS):
        inside = [c for c in D["cars"] if num(c["price"]) < cap]
        pic = max(inside, key=lambda c: num(c["price"])) if inside else None
        lanes.append(f"""<a class="lane{' on' if i == 1 else ''}" href="{SITE}/cars/cars-under-{cap}" data-lane>
  <span class="lane-big marker" dir="ltr" aria-hidden="true">{k}</span>
  {f'<img src="{e(pic["img"])}" alt="" loading="lazy">' if pic else ''}
  <span class="lane-t">{label}</span>
  <span class="lane-n">شوف السيارات</span>
</a>""")
    return f"""<section class="budget" aria-labelledby="budget-t">
  <div class="wrap"><h2 id="budget-t">كم ميزانيتك؟</h2><p class="lede">اختر الحد، ونوريك اللي يناسبك.</p></div>
  <div class="lanes">{''.join(lanes)}</div>
</section>"""


def car(c):
    notes = []
    if c["inspected"]:
        notes.append("فحص معرض رائد التميز")
    if c["docs"]:
        notes.append("فحص واستمارة جديدة")
    return f"""<li class="car" data-maker="{e(c['maker'])}">
  <a href="{e(c['href'])}" class="car-link">
    <span class="car-ph"><img src="{e(c['img'])}" alt="{e(c['title'])}" loading="lazy" decoding="async" width="560" height="420">
      <span class="car-price marker" dir="ltr">{e(c['price'])}<small>ريال</small></span>
      {'<span class="car-new">وصل حديثاً</span>' if c['recent'] else ''}</span>
    <span class="car-maker">{e(c['maker'])}</span>
    <span class="car-t">{e(c['title'])}</span>
    <span class="car-meta"><span>{e(c['year'])}</span><span dir="ltr">{e(c['km'])} كم</span></span>
    {f'<span class="car-notes">{" · ".join(notes)}</span>' if notes else ''}
  </a>
  <a class="car-wa" href="{e(wa('مرحبا، أسأل عن ' + c['title'] + ' بسعر ' + c['price'] + ' ريال'))}" aria-label="اسأل عن {e(c['title'])} بالواتساب">{ICON['wa']}</a>
</li>"""


def cars():
    chips = '<button type="button" class="chip on" data-m="*">الكل</button>' + "".join(
        f'<button type="button" class="chip" data-m="{e(m)}">{e(m)}</button>' for m in MAKERS)
    return f"""<section class="stock" id="cars" aria-labelledby="cars-t">
  <div class="wrap">
    <div class="stock-h"><h2 id="cars-t">السيارات المتوفرة</h2><p class="lede">أحدث السيارات في المعرض، بصورها وممشاها وسعرها.</p></div>
    <div class="chips" role="group" aria-label="فلترة حسب الشركة" hidden>{chips}</div>
    <ul class="cars">{''.join(car(c) for c in D['cars'])}</ul>
    <p class="more"><a class="btn btn-line" href="{SITE}/#available-cars">كل السيارات والفلترة الكاملة</a></p>
  </div>
</section>"""


def how():
    steps = ["تصفح واختر", "تواصل معنا", "نخلص الإجراءات", "نشحنها لك"]
    return f"""<section class="how" aria-labelledby="how-t">
  <div class="wrap">
    <h2 id="how-t">كيف تشتري سيارتك؟</h2>
    <ol>{''.join(f'<li><span class="marker" dir="ltr" aria-hidden="true">{i + 1}</span><b>{s}</b></li>' for i, s in enumerate(steps))}</ol>
    <p class="how-foot">نضمنها لك، وتشتري وأنت مطمّن. ونشحنها لك لين باب بيتك.</p>
  </div>
</section>"""


def sell():
    pic = D["cars"][0]["img"]
    return f"""<section class="sell" aria-labelledby="sell-t">
  <div class="sell-ph" style="--img:url('{e(full(pic))}')" aria-hidden="true"></div>
  <div class="wrap sell-in">
    <h2 id="sell-t">عندك سيارة<br>تبي تبيعها؟</h2>
    <p>أرسل لنا بياناتها وصورها، ونرد عليك بعرضنا. بدون ما تنزل إعلان في حراج.</p>
    <p>أو بدّلها: نشتري سيارتك، أو نحسبها من قيمة سيارتك الجديدة.</p>
    <a class="btn btn-gold" href="{SITE}/sell">بيعنا سيارتك</a>
  </div>
</section>"""


def reviews():
    rs = D["reviews"]
    if not rs:
        return ""
    lead = rs[0]
    words = "".join(f"<span>{e(w)}</span> " for w in lead["text"].split())
    rest = "".join(f"""<li><p>{e(r['text'])}</p><span class="rv-by">{e(r['name'])} · <time datetime="{e(r['date'])}">{e(r['date'][:7].replace('-', '/'))}</time> · <span aria-label="{r['stars']} من 5">{stars(r['stars'])}</span></span></li>""" for r in rs[1:])
    return f"""<section class="reviews" aria-labelledby="rv-t">
  <div class="wrap">
    <h2 id="rv-t">آراء عملائنا في Google</h2>
    <blockquote class="rv-lead" data-fill><p>{words}</p>
      <footer>{e(lead['name'])} · <time datetime="{e(lead['date'])}">{e(lead['date'][:7].replace('-', '/'))}</time> · <span aria-label="{lead['stars']} من 5">{stars(lead['stars'])}</span></footer></blockquote>
    <ul class="rv-list">{rest}</ul>
    <p class="rv-acts"><a class="btn btn-line" href="https://maps.app.goo.gl/SGTZn13sHNnkwCGv9">كل التقييمات في Google</a>
      <a class="btn btn-ghost" href="https://g.page/r/CZjAbKdEvVZ4EBM/review">اشتريت من عندنا؟ قيّمنا</a></p>
  </div>
</section>"""


def finance():
    ppl = "".join(f"""<li><b>{e(k['name'])}</b><span>مستشار مبيعات</span>
  <span class="pp-acts"><a href="{e(k['wa'])}" aria-label="واتساب {e(k['name'])}">{ICON['wa']}</a><a href="{e(k['tel'])}" aria-label="اتصل على {e(k['name'])}">{ICON['call']}</a></span></li>""" for k in D["consultants"] if k["wa"])
    return f"""<section class="finance" aria-labelledby="fin-t">
  <div class="wrap fin-grid">
    <div class="fin-copy">
      <h2 id="fin-t">كاش أو تقسيط</h2>
      <p>اختر سيارتك وقدّم طلب التمويل، وفريق الأقساط يتواصل معك.</p>
      <a class="btn btn-gold" href="{SITE}/finance">قدّم طلب تقسيط</a>
    </div>
    <div class="fin-ppl">
      <h3>محتار وش تختار؟ كلّم مستشار</h3>
      <ul>{ppl}</ul>
    </div>
  </div>
</section>"""


def visit():
    return f"""<section class="visit" aria-labelledby="vs-t">
  <div class="wrap vs-grid">
    <div>
      <h2 id="vs-t">زورنا في المعرض</h2>
      <p class="addr">3283 شارع وادي الدواسر، الرقم الفرعي 7122، حي القادسية، الرياض 13261</p>
      <p class="acts"><a class="btn btn-gold" href="https://maps.app.goo.gl/SGTZn13sHNnkwCGv9">{ICON['pin']}<span>الاتجاهات إلى المعرض</span></a>
        <a class="btn btn-line" href="{SITE}/go/call">{ICON['call']}<span>اتصل</span></a></p>
    </div>
    <ul class="social">
      <li><a href="https://www.snapchat.com/@raidaltmyz">سناب شات</a></li>
      <li><a href="https://www.tiktok.com/@raidaltmyz">تيك توك</a></li>
      <li><a href="https://www.instagram.com/raidcars0/">إنستغرام</a></li>
      <li><a href="https://haraj.com.sa/users/%D9%85%D8%B9%D8%B1%D8%B6%20%D8%B1%D8%A7%D8%A6%D8%AF%20%D8%A7%D9%84%D8%AA%D9%85%D9%8A%D8%B2%20%D9%84%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA/">حراج</a></li>
    </ul>
  </div>
</section>
<footer class="foot"><div class="wrap">
  <p>السجل التجاري 1010282023 · الرقم الضريبي 302081665400003 · <a href="tel:0535333766" dir="ltr">0535333766</a></p>
  <p><a href="{SITE}/terms">الشروط والأحكام</a> · <a href="{SITE}/refund-policy">سياسة الإلغاء والاسترجاع</a> · <a href="{SITE}/privacy">سياسة الخصوصية</a></p>
  <p class="preview-note">معاينة تصميم مقترح. الأسعار والسيارات من الموقع الحالي، والروابط تفتح الموقع الحقيقي.</p>
</div></footer>"""


HEADER = f"""<header class="top"><div class="wrap top-in">
  <a class="logo" href="{SITE}"><img src="{SITE}/assets/img/raid-logo.png?v=2" alt="رائد التميز للسيارات" width="120" height="48"></a>
  <nav aria-label="الرئيسية"><a href="#cars">السيارات</a><a href="{SITE}/finance">التقسيط</a><a href="{SITE}/sell">بيعنا سيارتك</a></nav>
  <a class="btn btn-gold btn-sm" href="{e(wa('مرحبا، أرغب في الاستفسار عن السيارات المتاحة'))}">{ICON['wa']}<span>واتساب</span></a>
</div></header>"""

page = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0b0b0a">
<title>رائد التميز للسيارات | سيارات مستعملة بالرياض</title>
<meta name="description" content="سيارات رائد التميز المتوفرة في حي القادسية بالرياض، بالصور والممشى والأسعار. تقسيط، وبيع أو بدل، وشحن لين باب بيتك.">
<link rel="preload" href="fonts/alexandria-arabic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="raid.css"></head>
<body>{HEADER}<main>{hero()}{offers()}{budgets()}{cars()}{how()}{sell()}{reviews()}{finance()}{visit()}</main>
<script src="raid.js" defer></script></body></html>"""
open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(page)
print("ok", len(D["hero"]), "hero,", len(D["offers"]), "offers,", len(D["cars"]), "cars,", len(D["reviews"]), "reviews,", len(D["consultants"]), "consultants")
