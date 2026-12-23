# Centered hero — Hero في المنتصف (`hero-center`)

- **Category:** Heroes / واجهات البداية (`heroes`)
- **About (EN):** A centred software hero: a "New" badge, a big tight headline with one word in a gradient, an email field with its button, and a glass screenshot of the product floating under it. Use it at the top of a product's home page.
- **الوصف (AR):** Hero لبرنامج في منتصف الصفحة: شارة «جديد»، وعنوان كبير مشدود فيه كلمة بتدرّج لوني، وحقل إيميل مع زره، وصورة زجاج من البرنامج طايرة تحته. استخدمه أعلى الصفحة الرئيسية لأي منتج.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `logo-marquee`, `bento-features`

## Prompt (EN)
A centred hero for a software product called Sijill, on a soft coloured backdrop with a gentle spotlight of the accent colour behind the middle.
At the top, a small glass pill badge: a filled "New" chip, then "E-invoices are here", then a small arrow that slides forward on hover (it points the other way in Arabic).
Under it a very large, tightly spaced headline over two lines, "Every invoice, sent in seconds", where the word "seconds" is filled with a gradient from the brand colour to the accent colour. One quiet line under it explaining the product.
Then an email field in a glass pill (see-through fill, blur behind, one-pixel light edge) with the "Start now" button inside it at the end: a filled pill with a faint light line on its top edge and a soft coloured shadow, lifting 1px on hover and dropping 1px on press. The pill shows a ring when the field is focused. A small line under it: "Set up in ten minutes. Cancel any time."
Below, a product screenshot drawn in HTML and CSS, floating in a glass frame with a soft shadow: a window bar with three dots and the address, a slim sidebar (Today, Invoices, Customers, Stock), three number tiles (today's sales 12,400 SAR with +8%, 86 invoices, 3 low on stock), a bar chart of the day by hour, and two rows ("Invoice 2041 paid", "Low stock: Sada headphones, 3 left"). The bottom of the screenshot fades into the page.
On a phone the headline shrinks, the field and button stack, the sidebar hides and the tiles sit two by two.

## الـ Prompt (AR)
Hero في منتصف الصفحة لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة وراها ضو خفيف بلون الـ accent في النص.
فوق، شارة صغيرة على شكل حبّة زجاج: قطعة معبّاة «جديد»، بعدها «وصلت الفواتير الإلكترونية»، وبعدها سهم صغير يتقدّم وقت المرور (ويأشر للجهة الثانية بالعربي).
تحتها عنوان كبير جداً بحروف متقاربة على سطرين، «كل فاتورة، تطلع في ثواني»، وكلمة «ثواني» معبّاة بتدرّج من لون الهوية للون الـ accent. وتحته سطر هادي يشرح البرنامج.
بعدها حقل إيميل داخل حبّة زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل) وزر «ابدأ الحين» داخلها في جهة النهاية: حبّة معبّاة فوقها خط ضو خفيف وتحتها ظل ملوّن ناعم، ترتفع 1px وقت المرور وتنزل 1px وقت الضغط. الحبّة يطلع حولها إطار لما يكون الحقل محدد. وتحتها سطر صغير: «تجهّزه في عشر دقايق، وتلغي متى ما تبي».
تحت، صورة من البرنامج مرسومة بـ HTML وCSS، طايرة في إطار زجاج بظل ناعم: شريط نافذة بثلاث نقاط والعنوان، وقائمة جانبية نحيفة (اليوم، الفواتير، العملاء، المخزون)، وثلاث مربعات أرقام (مبيعات اليوم 12,400 ر.س و+8%، و86 فاتورة، و3 قربت تخلص)، ورسم أعمدة لليوم بالساعة، وسطرين («فاتورة 2041 مدفوعة»، «مخزون قليل: سماعة صدى، باقي 3»). أسفل الصورة يذوب في الصفحة.
على الجوال يصغر العنوان، والحقل والزر ينرصّون فوق بعض، والقائمة الجانبية تختفي، والمربعات تصير اثنين اثنين.

## Why It Works (EN)
- The badge carries the news, so the headline is free to say what the product does for the reader.
- One word in a gradient gives the eye a place to land, and the rest of the line stays calm.
- The screenshot under the field shows the thing itself, so "Start now" is a promise people have already seen.

## ليش يشتغل (AR)
- الشارة تحمل الخبر الجديد، فالعنوان يتفرّغ يقول وش يسوي البرنامج للي يقرأ.
- كلمة وحدة بتدرّج تعطي العين مكان تنزل عليه، وباقي السطر يبقى هادي.
- صورة البرنامج تحت الحقل تورّي الشي نفسه، فـ«ابدأ الحين» تصير وعد الناس شافوه قبل.

## HTML (AR — RTL)
```html
<section class="o-hc">
  <a class="o-hc__badge" href="#"><b>جديد</b>وصلت الفواتير الإلكترونية<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  <h1>كل فاتورة، تطلع في <em>ثواني</em></h1>
  <p class="o-hc__lead">سجل يرسل فواتيرك، ويضبط مخزونك، ويوريك مبيعات كل فرع قبل ما تفتح المحل.</p>
  <form class="o-hc__form">
    <input type="email" placeholder="إيميل الشغل" aria-label="إيميل الشغل" dir="ltr">
    <button class="o-hc__go" type="button">ابدأ الحين</button>
  </form>
  <p class="o-hc__note">تجهّزه في عشر دقايق، وتلغي متى ما تبي.</p>
  <div class="o-hc__shot" role="img" aria-label="شاشة «اليوم» في سجل">
    <div class="o-hc__bar"><i></i><i></i><i></i><span dir="ltr">app.sijill.example.com</span></div>
    <div class="o-hc__app">
      <div class="o-hc__side">
        <b class="o-hc__mark"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-hc__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg>سجل</b>
        <span class="is-on">اليوم</span>
        <span>الفواتير</span>
        <span>العملاء</span>
        <span>المخزون</span>
      </div>
      <div class="o-hc__main">
        <div class="o-hc__head"><b>مبيعات اليوم</b><span>كل الفروع</span></div>
        <div class="o-hc__tiles">
          <div><span>المبيعات</span><b>12,400 <small>ر.س</small></b><em dir="ltr">+8%</em></div>
          <div><span>فواتير مرسلة</span><b>86</b><em dir="ltr">+12</em></div>
          <div><span>قربت تخلص</span><b>3</b><em class="is-warn">منتجات</em></div>
        </div>
        <div class="o-hc__chart"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="o-hc__rows">
          <p><i class="is-ok"></i>فاتورة 2041 مدفوعة<b>1,240 ر.س</b></p>
          <p><i class="is-warn"></i>مخزون قليل: سماعة صدى، باقي 3<b>اطلب</b></p>
        </div>
      </div>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-hc">
  <a class="o-hc__badge" href="#"><b>New</b>E-invoices are here<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  <h1>Every invoice, sent in <em>seconds</em></h1>
  <p class="o-hc__lead">Sijill sends your invoices, keeps your stock honest and shows you every branch's sales before you open the shop.</p>
  <form class="o-hc__form">
    <input type="email" placeholder="Your work email" aria-label="Work email" dir="ltr">
    <button class="o-hc__go" type="button">Start now</button>
  </form>
  <p class="o-hc__note">Set up in ten minutes. Cancel any time.</p>
  <div class="o-hc__shot" role="img" aria-label="Sijill's Today screen">
    <div class="o-hc__bar"><i></i><i></i><i></i><span dir="ltr">app.sijill.example.com</span></div>
    <div class="o-hc__app">
      <div class="o-hc__side">
        <b class="o-hc__mark"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-hc__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg>Sijill</b>
        <span class="is-on">Today</span>
        <span>Invoices</span>
        <span>Customers</span>
        <span>Stock</span>
      </div>
      <div class="o-hc__main">
        <div class="o-hc__head"><b>Today's sales</b><span>All branches</span></div>
        <div class="o-hc__tiles">
          <div><span>Sales</span><b>12,400 <small>SAR</small></b><em dir="ltr">+8%</em></div>
          <div><span>Invoices sent</span><b>86</b><em dir="ltr">+12</em></div>
          <div><span>Low on stock</span><b>3</b><em class="is-warn">items</em></div>
        </div>
        <div class="o-hc__chart"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="o-hc__rows">
          <p><i class="is-ok"></i>Invoice 2041 paid<b>1,240 SAR</b></p>
          <p><i class="is-warn"></i>Low stock: Sada headphones, 3 left<b>Reorder</b></p>
        </div>
      </div>
    </div>
  </div>
</section>
```

## CSS
```css
.o-hc { position: relative; overflow: hidden; padding: 72px 32px 0; background: radial-gradient(46% 38% at 50% 58%, color-mix(in srgb, var(--o-accent) 26%, transparent), transparent 72%), var(--o-backdrop); text-align: center; }
.o-hc__badge { display: inline-flex; align-items: center; gap: 10px; padding: 5px 14px 5px 5px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); color: var(--o-text); font-size: 13.5px; font-weight: 500; transition: border-color 0.2s ease; }
.o-hc__badge:dir(rtl) { padding: 5px 5px 5px 14px; }
.o-hc__badge b { padding: 4px 10px; border-radius: 999px; background: var(--o-brand); color: var(--o-on-brand); font-size: 12px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.o-hc__badge svg { color: var(--o-quiet); transition: transform 0.2s ease; }
.o-hc__badge:dir(rtl) svg { transform: scaleX(-1); }
.o-hc__badge:hover { border-color: color-mix(in srgb, var(--o-text) 25%, transparent); }
.o-hc__badge:hover svg { transform: translateX(3px); }
.o-hc__badge:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-hc h1 { max-width: 11em; margin: 24px auto 0; font-size: clamp(40px, 7.4cqw, 80px); letter-spacing: -0.04em; line-height: 1.02; text-wrap: balance; }
.o-hc h1:dir(rtl) { letter-spacing: 0; line-height: 1.15; }
.o-hc h1 em { padding-block-end: 0.08em; font-style: normal; background: linear-gradient(100deg, var(--o-brand) 10%, color-mix(in srgb, var(--o-accent) 80%, var(--o-brand)) 90%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.o-hc__lead { max-width: 32em; margin: 22px auto 0; color: var(--o-quiet); font-size: 18px; line-height: 1.55; text-wrap: pretty; }
.o-hc__form { display: flex; gap: 6px; max-width: 460px; margin: 32px auto 0; padding: 6px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: box-shadow 0.2s ease; }
.o-hc__form:focus-within { box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-brand) 22%, transparent), var(--o-shadow); }
.o-hc__form input { flex: 1; min-width: 0; padding-inline: 16px; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 15px; text-align: start; outline: none; }
.o-hc__form input::placeholder { color: var(--o-quiet); }
.o-hc__go { flex: none; min-height: 44px; padding: 0 22px; border: 0; border-radius: 999px; background: var(--o-brand); color: var(--o-on-brand); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-hc__go:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 12px 22px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-hc__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-hc :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-hc__note { margin-block-start: 14px; color: var(--o-quiet); font-size: 13.5px; }
.o-hc__shot { position: relative; max-width: 860px; margin: 56px auto 0; padding: 8px 8px 0; border: 1px solid var(--o-edge); border-block-end: 0; border-radius: var(--o-radius-l) var(--o-radius-l) 0 0; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 -20px 60px -30px color-mix(in srgb, var(--o-text) 35%, transparent); text-align: start; -webkit-mask-image: linear-gradient(var(--o-text) 62%, transparent); mask-image: linear-gradient(var(--o-text) 62%, transparent); }
.o-hc__bar { display: flex; align-items: center; gap: 6px; padding: 6px 10px 12px; }
.o-hc__bar i { width: 10px; height: 10px; border-radius: 50%; background: color-mix(in srgb, var(--o-text) 18%, transparent); }
.o-hc__bar span { margin-inline: auto; padding: 3px 14px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-quiet); font-size: 11.5px; }
.o-hc__app { display: grid; grid-template-columns: 168px minmax(0, 1fr); min-height: 330px; border: 1px solid var(--o-line); border-block-end: 0; border-radius: calc(var(--o-radius-l) - 6px) calc(var(--o-radius-l) - 6px) 0 0; background: var(--o-surface); }
.o-hc__side { display: grid; align-content: start; gap: 2px; padding: 16px 10px; border-inline-end: 1px solid var(--o-line); font-size: 13px; }
.o-hc__mark { display: flex; align-items: center; gap: 8px; margin-block-end: 12px; padding-inline: 8px; font-family: var(--o-font-head); font-size: 14px; }
.o-hc__lines { stroke: var(--o-surface); fill: none; }
.o-hc__side span { padding: 7px 10px; border-radius: var(--o-radius-s); color: var(--o-quiet); }
.o-hc__side .is-on { background: var(--o-soft); color: var(--o-brand); font-weight: 600; }
.o-hc__main { display: grid; gap: 14px; align-content: start; padding: 18px 20px; }
.o-hc__head { display: flex; align-items: baseline; justify-content: space-between; }
.o-hc__head b { font-size: 15px; }
.o-hc__head span { color: var(--o-quiet); font-size: 12px; }
.o-hc__tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.o-hc__tiles div { display: grid; gap: 4px; padding: 12px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); }
.o-hc__tiles span { color: var(--o-quiet); font-size: 12px; }
.o-hc__tiles b { font-family: var(--o-font-head); font-size: 22px; letter-spacing: var(--o-head-track); line-height: 1.1; font-variant-numeric: tabular-nums; }
.o-hc__tiles small { color: var(--o-quiet); font-size: 12px; font-weight: 500; }
.o-hc__tiles em { justify-self: start; padding: 1px 7px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 14%, transparent); color: var(--o-ok); font-size: 11.5px; font-style: normal; font-weight: 600; }
.o-hc__tiles em.is-warn { background: color-mix(in srgb, var(--o-warn) 14%, transparent); color: var(--o-warn); }
.o-hc__chart { display: flex; align-items: flex-end; gap: 8px; height: 92px; padding: 10px 12px 0; border-block-end: 1px solid var(--o-line); }
.o-hc__chart i { flex: 1; height: 40%; border-radius: 5px 5px 0 0; background: linear-gradient(var(--o-brand), color-mix(in srgb, var(--o-accent) 55%, var(--o-brand))); opacity: 0.85; }
.o-hc__chart i:nth-child(1) { height: 18%; } .o-hc__chart i:nth-child(2) { height: 26%; } .o-hc__chart i:nth-child(3) { height: 44%; } .o-hc__chart i:nth-child(4) { height: 62%; }
.o-hc__chart i:nth-child(5) { height: 54%; } .o-hc__chart i:nth-child(6) { height: 70%; } .o-hc__chart i:nth-child(7) { height: 96%; opacity: 1; } .o-hc__chart i:nth-child(8) { height: 78%; }
.o-hc__chart i:nth-child(9) { height: 64%; } .o-hc__chart i:nth-child(10) { height: 72%; } .o-hc__chart i:nth-child(11) { height: 48%; } .o-hc__chart i:nth-child(12) { height: 30%; }
.o-hc__rows { display: grid; gap: 6px; }
.o-hc__rows p { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-text) 4%, transparent); font-size: 13px; }
.o-hc__rows i { flex: none; width: 8px; height: 8px; border-radius: 50%; }
.o-hc__rows i.is-ok { background: var(--o-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-ok) 20%, transparent); }
.o-hc__rows i.is-warn { background: var(--o-warn); box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-warn) 20%, transparent); }
.o-hc__rows b { margin-inline-start: auto; font-size: 12.5px; }
@media (prefers-reduced-motion: reduce) { .o-hc__badge, .o-hc__badge svg, .o-hc__go, .o-hc__form { transition: none; } }
@container (max-width: 640px) {
  .o-hc { padding: 48px 16px 0; }
  .o-hc h1 { font-size: clamp(34px, 11cqw, 48px); }
  .o-hc__lead { font-size: 16px; }
  .o-hc__form { flex-direction: column; border-radius: var(--o-radius-l); }
  .o-hc__form input { min-height: 44px; }
  .o-hc__shot { margin-block-start: 40px; }
  .o-hc__app { grid-template-columns: minmax(0, 1fr); }
  .o-hc__side { display: none; }
  .o-hc__main { padding: 14px; }
  .o-hc__tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .o-hc__tiles div:nth-child(3) { display: none; }
  .o-hc__chart { gap: 5px; }
}
```
