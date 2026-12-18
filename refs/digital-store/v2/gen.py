import pathlib
I=lambda n:f'icons/{n}.svg'
D=[
 dict(id='d1',name='رف البطاقات',font='Alexandria',fw=800,bg='#F7F7F7',sf='#EBEBEB',ink='#0D2A1C',mut='#5B6B62',acc='#F6E016',onacc='#0D2A1C',card='#FFFFFF',line='#E0E0E0',strip='#0D2A1C',stripink='#F6E016',dark=False,r='22px'),
 dict(id='d2',name='كوبالت',font='IBM Plex Sans Arabic',fw=700,bg='#E6DBC7',sf='#DDD0B9',ink='#062B8A',mut='#4A5A86',acc='#062B8A',onacc='#E6DBC7',card='#F1E9DA',line='#CDBEA4',strip='#062B8A',stripink='#E6DBC7',dark=False,r='14px'),
 dict(id='d3',name='إشارة',font='Readex Pro',fw=700,bg='#0A0A0A',sf='#151515',ink='#FFFFFF',mut='#9A9A9A',acc='#D92B21',onacc='#FFFFFF',card='#141414',line='#262626',strip='#D92B21',stripink='#FFFFFF',dark=True,r='18px'),
]
def bolt(c,s=22): return f'<svg width="{s}" height="{s}" viewBox="0 0 48 48"><path d="M27 3 11 27h11l-3 18 18-26H26z" fill="{c}"/></svg>'
def page(d):
  dk=d['dark']
  giftcards=f'''
  <div class="gc g1" style="background:#E50914"><img src="{I('netflix-icon')}" style="height:46px"><span>بطاقة نتفلكس</span></div>
  <div class="gc g2" style="background:#0070D1"><img src="{I('si-playstation-white')}" style="height:40px"><span>رصيد PlayStation</span></div>
  <div class="gc g3" style="background:#111"><img src="{I('apple')}" style="height:42px;filter:invert(1)"><span>بطاقة App Store</span></div>
  <div class="gc g4" style="background:#fff"><img src="{I('google-play-icon')}" style="height:40px"><span style="color:#222">Google Play</span></div>'''
  tiles=[('si-pubg','شدات ببجي','#1B1B1B'),('si-playstation-white','بلايستيشن','#0070D1'),('steam','ستيم','#1B2838'),
         ('apple','آب ستور','#F2F2F2'),('google-play-icon','قوقل بلاي','#F2F2F2'),('si-roblox','روبلوكس','#E2231A')]
  T=''.join(f'<a class="tile"><span class="ti" style="background:{bg}"><img src="{I(ic)}" style="{"filter:invert(1);" if ic=="steam" else ""}"></span><b>{n}</b></a>' for ic,n,bg in tiles)
  subs=[('netflix-icon','نتفلكس','شهر حتى سنة'),('youtube-icon','يوتيوب بريميوم','3 حتى 12 شهر'),('spotify-icon','سبوتيفاي','شهر حتى سنة')]
  S=''.join(f'<a class="sub"><img src="{I(ic)}"><div><b>{n}</b><small>{m}</small></div><span class="go">‹</span></a>' for ic,n,m in subs)
  uc=''.join(f'<a class="uc"><span class="ucb">بالآيدي</span><img src="{I("si-pubg-white" if dk else "si-pubg")}" class="ucl"><strong>{q}</strong><em>شدة</em><span class="ucp">— ر.س</span></a>' for q in ['60','325','660','1800'])
  return f'''<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=390">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={d['font'].replace(' ','+')}:wght@400;500;700;800;900&family=Sora:wght@400;600;700&display=swap">
<style>
:root{{--strip:{d['strip']};--stripink:{d['stripink']};--bg:{d['bg']};--sf:{d['sf']};--ink:{d['ink']};--mut:{d['mut']};--acc:{d['acc']};--on:{d['onacc']};--card:{d['card']};--line:{d['line']};--r:{d['r']}}}
*{{box-sizing:border-box;margin:0}}a{{color:inherit;text-decoration:none}}
body{{width:390px;background:var(--bg);color:var(--ink);font-family:'{d['font']}',sans-serif;-webkit-font-smoothing:antialiased}}
.hd{{position:sticky;top:0;z-index:5;height:64px;display:flex;align-items:center;gap:10px;padding:0 16px;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}}
.hd .ib{{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;border:1px solid var(--line)}}
.hd .ib img{{width:20px;height:20px;{"filter:invert(1)" if dk else ""}}}
.logo{{display:flex;align-items:center;gap:8px;font-weight:900;font-size:24px;letter-spacing:-.01em;margin-inline-end:auto}}
.mk{{width:36px;height:36px;border-radius:11px;background:var(--acc);display:grid;place-items:center}}
.hero{{margin:14px 16px 0;border-radius:calc(var(--r) + 6px);padding:22px 20px 0;background:{"#151515" if dk else ("#0D2A1C" if d['id']=='d1' else "#062B8A")};color:{"#fff" if True else ""};overflow:hidden;position:relative;height:430px}}
.hero .kk{{font-size:13px;font-weight:500;opacity:.8;display:flex;gap:6px;align-items:center}}
.hero h1{{font-size:34px;line-height:1.15;font-weight:{d['fw']};margin-top:10px;letter-spacing:-.01em}}
.hero h1 mark{{background:var(--acc);color:var(--on);padding:0 8px;border-radius:8px}}
.hero p{{font-size:15px;opacity:.85;margin-top:10px;line-height:1.6}}
.cta{{display:inline-flex;align-items:center;gap:8px;margin-top:16px;background:{"var(--acc)" if d['id']!='d2' else "#E6DBC7"};color:{"var(--on)" if d['id']!='d2' else "#062B8A"};font-weight:800;border-radius:14px;padding:13px 20px;font-size:15px}}
.stack{{position:absolute;left:0;right:0;bottom:-30px;height:200px}}
.gc{{position:absolute;width:180px;height:112px;border-radius:16px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 18px 40px rgba(0,0,0,.35);color:#fff;font-size:12px;font-weight:700}}
.gc img{{align-self:flex-end}}.gc span{{align-self:flex-end}}
.g1{{left:16px;bottom:58px;transform:rotate(-14deg)}} .g2{{left:96px;bottom:40px;transform:rotate(-4deg)}} .g3{{left:176px;bottom:52px;transform:rotate(7deg)}} .g4{{left:236px;bottom:20px;transform:rotate(16deg)}}
.trust{{display:flex;gap:8px;padding:14px 16px 0}}.trust div{{flex:1;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 8px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600}}
.trust img{{width:18px;height:18px;{"filter:invert(1)" if dk else ""}}}
.strip{{margin:26px 16px 14px;height:62px;border-radius:var(--r);background:var(--strip);color:var(--stripink);display:flex;align-items:center;gap:12px;padding:0 18px;position:relative;overflow:hidden}}
.strip h2{{font-size:21px;font-weight:{d['fw']}}}
.strip .si{{width:34px;height:34px;border-radius:10px;background:var(--stripink);display:grid;place-items:center}}
.strip:after{{content:"";position:absolute;left:-20px;top:-30px;width:150px;height:130px;background:repeating-linear-gradient(115deg,transparent 0 14px,color-mix(in srgb,var(--stripink) 14%,transparent) 14px 16px)}}
.strip a{{margin-inline-start:auto;font-size:13px;opacity:.85;position:relative;z-index:1}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 16px}}
.tile{{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:8px 8px 10px;text-align:center;transition:transform .2s}}
.tile:hover{{transform:translateY(-2px)}}
.ti{{display:grid;place-items:center;aspect-ratio:1;border-radius:calc(var(--r) - 6px);margin-bottom:8px}}
.ti img{{width:46%;height:46%;object-fit:contain}}
.tile b{{font-size:13px;font-weight:600}}
.ucs{{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 16px}}
.uc{{position:relative;border-radius:var(--r);padding:16px 14px 14px;background:{"linear-gradient(160deg,#1E1E1E,#0E0E0E)" if dk else "var(--card)"};border:1px solid var(--line);display:flex;flex-direction:column;align-items:center;overflow:hidden}}
.ucl{{height:22px;margin:6px 0 4px;opacity:.95}}
.uc strong{{font-family:Sora,sans-serif;font-weight:700;font-size:46px;line-height:1;letter-spacing:-.03em;margin-top:6px;color:{"#fff" if dk else "var(--ink)"}}}
.uc em{{font-style:normal;font-size:14px;color:var(--mut);margin-top:2px}}
.ucb{{position:absolute;top:10px;right:10px;font-size:10px;font-weight:700;border:1px solid var(--line);border-radius:999px;padding:2px 8px;color:var(--mut)}}
.ucp{{margin-top:12px;width:100%;text-align:center;background:var(--acc);color:var(--on);font-weight:800;border-radius:12px;padding:9px;font-size:14px}}
.subs{{display:grid;gap:10px;padding:0 16px}}
.sub{{display:flex;align-items:center;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px}}
.sub img{{width:40px;height:40px;object-fit:contain}}.sub b{{display:block;font-size:16px}}.sub small{{color:var(--mut);font-size:13px}}
.go{{margin-inline-start:auto;font-size:26px;color:var(--mut)}}
.pay{{display:flex;justify-content:center;gap:10px;padding:28px 16px 8px}}.pay span{{width:62px;height:40px;border-radius:10px;background:#fff;border:1px solid var(--line);display:grid;place-items:center}}.pay img{{max-width:42px;max-height:22px}}
.ft{{text-align:center;color:var(--mut);font-size:11px;padding:6px 16px 26px}}
</style></head><body>
<header class="hd"><span class="ib"><img src="{I('ui-menu')}"></span><a class="logo"><span class="mk">{bolt(d['onacc'] if d['id']!='d2' else '#E6DBC7')}</span>شحنة</a><span class="ib"><img src="{I('ui-search')}"></span><span class="ib"><img src="{I('ui-shopping-cart')}"></span></header>
<section class="hero">
 <div class="kk">{bolt(d['acc'] if d['id']!='d2' else '#E6DBC7',14)} أكواد رسمية · تسليم آلي</div>
 <h1>اشحن لعبتك<br>واشترك <mark>بدقيقة</mark></h1>
 <p>شدات ببجي، بطاقات آب ستور وبلايستيشن،<br>واشتراكات نتفلكس ويوتيوب.</p>
 <a class="cta">تصفّح البطاقات ‹</a>
 <div class="stack">{giftcards}</div>
</section>
<div class="trust"><div><img src="{I('ui-zap')}">تسليم آلي</div><div><img src="{I('ui-shield-check')}">أكواد رسمية</div><div><img src="{I('ui-clock')}">دعم يومي</div></div>
<div class="strip"><span class="si"><img src="{I('ui-gamepad-2')}" style="width:20px;filter:{'invert(1)' if not dk and d['id']!='d1' else ''}"></span><h2>بطاقات الألعاب</h2><a>عرض الكل</a></div>
<div class="grid">{T}</div>
<div class="strip"><span class="si"><img src="{I('si-pubg')}" style="width:22px"></span><h2>شدات ببجي بالآيدي</h2><a>عرض الكل</a></div>
<div class="ucs">{uc}</div>
<div class="strip"><span class="si"><img src="{I('ui-ticket')}" style="width:20px;filter:{'invert(1)' if not dk and d['id']!='d1' else ''}"></span><h2>الاشتراكات</h2><a>عرض الكل</a></div>
<div class="subs">{S}</div>
<div class="pay"><span><img src="{I('apple-pay')}"></span><span><img src="{I('visa')}"></span><span><img src="{I('mastercard')}"></span></div>
<div class="ft">أسماء المنتجات وشعاراتها علامات تجارية لأصحابها</div>
</body></html>'''
for d in D: pathlib.Path(f"{d['id']}.html").write_text(page(d),encoding='utf-8')
print('ok')
