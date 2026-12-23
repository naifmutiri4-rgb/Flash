# Hero with stats — Hero بالأرقام (`hero-numbers`)

- **Category:** Heroes / واجهات البداية (`heroes`)
- **About (EN):** A software hero that leads with proof: a live counter, a big headline beside its buttons, and a glass band of four numbers under them. Use it when your numbers say more than a slogan.
- **الوصف (AR):** Hero لبرنامج يبدأ بالدليل: عدّاد حي، وعنوان كبير جنب أزراره، وتحتهم شريط زجاج فيه أربع أرقام. استخدمه لما تكون أرقامك تقول أكثر من أي شعار.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `logo-marquee`, `steps-row`

## Prompt (EN)
A software hero for Sijill on a soft coloured backdrop, built to lead with numbers.
At the top, a small glass pill with a softly pulsing green dot: "1,284 invoices sent today".
Then two columns: on the start side a very large, tightly spaced headline "Know your shop's numbers before you open"; on the end side, aligned to the bottom of the headline, one quiet paragraph (sales, invoices and stock from every branch on one screen, with the day's report at 7 am) and two buttons: a filled "Start now" with a faint light line on its top edge and a soft coloured shadow (lifts 1px on hover, drops 1px on press) and a quiet "Watch a 2-minute tour" with a round play icon.
Under them, a full-width glass band (see-through fill, blur behind, one-pixel light edge) with a thin line of light along its top edge, split into four cells by thin dividers: "3,200" shops on Sijill; "2.1M" invoices sent this year; "4 days" sooner to get paid; "4.9" from shop owners, with five small stars. The numbers are big and heavy, the labels small and quiet.
On a phone the columns stack, the buttons fill the width, and the band becomes two by two.

## الـ Prompt (AR)
Hero لبرنامج «سجل» على خلفية ملوّنة ناعمة، يبدأ بالأرقام.
فوق، حبّة زجاج صغيرة فيها نقطة خضرا تنبض بهدوء: «1,284 فاتورة طلعت اليوم».
بعدها عمودين: في جهة البداية عنوان كبير جداً بحروف متقاربة «اعرف أرقام متجرك قبل ما تفتح»؛ وفي جهة النهاية، على مستوى أسفل العنوان، فقرة هادية (مبيعات وفواتير ومخزون كل الفروع في شاشة وحدة، وتقرير اليوم يوصلك الساعة 7 الصبح) وزرّين: «ابدأ الحين» معبّى فوقه خط ضو خفيف وتحته ظل ملوّن ناعم (يرتفع 1px وقت المرور وينزل 1px وقت الضغط)، و«شوف جولة دقيقتين» هادي بأيقونة تشغيل دائرية.
تحتهم شريط زجاج بعرض الصفحة (تعبئة شفافة، ضباب وراه، وحافة ضو بعرض بكسل) على حافته العلوية خط ضو رفيع، مقسوم لأربع خانات بخطوط رفيعة: «3,200» متجر على سجل؛ «2.1M» فاتورة طلعت هالسنة؛ «4 أيام» أسرع توصلك فلوسك؛ «4.9» من أصحاب المتاجر مع خمس نجوم صغيرة. الأرقام كبيرة وثقيلة، والعناوين صغيرة وهادية.
على الجوال ينرص العمودين، والأزرار تصير بعرض الشاشة، والشريط يصير اثنين في اثنين.

## Why It Works (EN)
- The live counter at the top says "people are using this right now" before the headline says anything.
- Headline on one side and buttons on the other keeps the first screen short, so the numbers are seen without scrolling.
- Each number carries one short line of what it counts, so it reads as a fact and not a boast.

## ليش يشتغل (AR)
- العدّاد الحي فوق يقول «فيه ناس تستخدمه الحين» قبل ما يقول العنوان أي شي.
- العنوان في جهة والأزرار في الجهة الثانية يخلّي أول شاشة قصيرة، فالأرقام تنشاف بدون سكرول.
- كل رقم معه سطر قصير يقول وش يعدّ، فينقرأ كحقيقة مو كتفاخر.

## HTML (AR — RTL)
```html
<section class="o-hn">
  <p class="o-hn__live"><i></i>1,284 فاتورة طلعت اليوم</p>
  <div class="o-hn__top">
    <h1>اعرف أرقام متجرك قبل ما تفتح</h1>
    <div class="o-hn__side">
      <p>مبيعات وفواتير ومخزون كل الفروع في شاشة وحدة، وتقرير اليوم يوصلك على الإيميل الساعة 7 الصبح.</p>
      <div class="o-hn__acts">
        <a class="o-hn__go" href="#">ابدأ الحين</a>
        <a class="o-hn__tour" href="#"><span><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span>شوف جولة دقيقتين</a>
      </div>
    </div>
  </div>
  <dl class="o-hn__band">
    <div><dt>متجر على سجل</dt><dd>3,200</dd></div>
    <div><dt>فاتورة طلعت هالسنة</dt><dd><span dir="ltr">2.1M</span></dd></div>
    <div><dt>أسرع توصلك فلوسك</dt><dd>4 أيام</dd></div>
    <div><dt>من أصحاب المتاجر</dt><dd>4.9<svg viewBox="0 0 120 24" width="64" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.3l7-.8zM36 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L26 9.3l7-.8zM60 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L50 9.3l7-.8zM84 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L74 9.3l7-.8zM108 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L98 9.3l7-.8z"/></svg></dd></div>
  </dl>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-hn">
  <p class="o-hn__live"><i></i>1,284 invoices sent today</p>
  <div class="o-hn__top">
    <h1>Know your shop's numbers before you open</h1>
    <div class="o-hn__side">
      <p>Sales, invoices and stock from every branch on one screen, and the day's report in your inbox at 7 am.</p>
      <div class="o-hn__acts">
        <a class="o-hn__go" href="#">Start now</a>
        <a class="o-hn__tour" href="#"><span><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span>Watch a 2-minute tour</a>
      </div>
    </div>
  </div>
  <dl class="o-hn__band">
    <div><dt>Shops on Sijill</dt><dd>3,200</dd></div>
    <div><dt>Invoices sent this year</dt><dd><span dir="ltr">2.1M</span></dd></div>
    <div><dt>Sooner to get paid</dt><dd>4 days</dd></div>
    <div><dt>From shop owners</dt><dd>4.9<svg viewBox="0 0 120 24" width="64" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.3l7-.8zM36 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L26 9.3l7-.8zM60 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L50 9.3l7-.8zM84 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L74 9.3l7-.8zM108 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L98 9.3l7-.8z"/></svg></dd></div>
  </dl>
</section>
```

## CSS
```css
.o-hn { padding: 72px 48px 64px; background: var(--o-backdrop); }
.o-hn__live { display: inline-flex; align-items: center; gap: 10px; padding: 6px 14px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); font-size: 13.5px; font-weight: 500; font-variant-numeric: tabular-nums; }
.o-hn__live i { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--o-ok); }
.o-hn__live i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-hn-pulse 2.4s ease-out infinite; }
@keyframes o-hn-pulse { from { transform: scale(1); opacity: 0.6; } to { transform: scale(3); opacity: 0; } }
.o-hn__top { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); align-items: end; gap: 48px; margin-block-start: 26px; }
.o-hn h1 { font-size: clamp(40px, 6.4cqw, 72px); letter-spacing: -0.04em; line-height: 1; text-wrap: balance; }
.o-hn h1:dir(rtl) { letter-spacing: 0; line-height: 1.15; }
.o-hn__side p { color: var(--o-quiet); font-size: 17px; line-height: 1.55; }
.o-hn__acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-block-start: 22px; }
.o-hn__acts a { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; font-size: 15px; font-weight: 600; transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-hn__acts a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; border-radius: var(--o-radius-btn); }
.o-hn__go { padding: 0 26px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hn__go:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hn__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hn__tour { color: var(--o-text); }
.o-hn__tour span { display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-glass); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: transform 0.2s ease; }
.o-hn__tour span svg { translate: 1px 0; }
.o-hn__tour:hover span { transform: scale(1.08); }
.o-hn__band { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-block-start: 56px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-hn__band::before { content: ""; position: absolute; inset-block-start: -1px; inset-inline: 12%; height: 1px; background: linear-gradient(90deg, transparent, var(--o-brand), color-mix(in srgb, var(--o-accent) 80%, var(--o-brand)), transparent); box-shadow: 0 0 14px 1px color-mix(in srgb, var(--o-brand) 35%, transparent); }
.o-hn__band div { display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 6px; padding: 26px 28px; }
.o-hn__band div + div { border-inline-start: 1px solid var(--o-line); }
.o-hn__band dt { color: var(--o-quiet); font-size: 14px; }
.o-hn__band dd { display: flex; align-items: center; gap: 10px; margin: 0; font-family: var(--o-font-head); font-size: clamp(30px, 4cqw, 44px); font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.05; font-variant-numeric: tabular-nums; }
.o-hn__band dd svg { flex: none; }
@media (prefers-reduced-motion: reduce) { .o-hn__live i::after { animation: none; opacity: 0; } .o-hn__acts a, .o-hn__tour span { transition: none; } }
@container (max-width: 760px) {
  .o-hn { padding: 48px 16px; }
  .o-hn__top { grid-template-columns: minmax(0, 1fr); gap: 18px; }
  .o-hn h1 { font-size: clamp(34px, 10.5cqw, 48px); }
  .o-hn__side p { font-size: 16px; }
  .o-hn__go { flex: 1 1 100%; }
  .o-hn__band { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-block-start: 40px; }
  .o-hn__band div { padding: 20px 18px; }
  .o-hn__band div:nth-child(3) { border-inline-start: 0; }
  .o-hn__band div:nth-child(n+3) { border-block-start: 1px solid var(--o-line); }
  .o-hn__band dd { flex-wrap: wrap; gap: 4px 8px; }
}
```
