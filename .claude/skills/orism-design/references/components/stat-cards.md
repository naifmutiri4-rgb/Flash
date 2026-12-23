# KPI cards — بطاقات المؤشرات (`stat-cards`)

- **Category:** Cards / البطاقات (`cards`)
- **About (EN):** Four dashboard numbers for today, each with a change chip against yesterday and a tiny line chart that draws itself in, the first card in glass with a light above it. Use it at the top of a dashboard or a daily report.
- **الوصف (AR):** أربع أرقام للوحة التحكم لليوم، كل رقم معه حبّة تغيّر مقارنة بأمس وخط بياني صغير يرسم نفسه، وأول بطاقة زجاج وفوقها ضو. استخدمها في أعلى لوحة التحكم أو التقرير اليومي.
- **Works with:** salla, zid
- **Goes well with:** `data-table`, `activity-feed`, `side-menu`

## Prompt (EN)
A row of four KPI cards for a shop dashboard, on a soft coloured backdrop, under a small header: "Today, Olaya branch" on the start side and a pill with a pulsing green dot "Updated 2 min ago" on the end side.
Each card: a small line icon in a rounded tile and a label (Sales, Invoices sent, New customers, Average basket), the value big and heavy with tabular numbers (12,400 SAR; 214; 27; 58 SAR), a change chip (+8.2%, +12, +5, -2.4%) with a small up or down arrow, green tint for good and red tint for bad, followed by "vs yesterday" in a quiet tone, and at the bottom a small inline SVG line chart of the day with a soft filled area under it. The lines draw themselves in once when the card appears (stroke-dash animation, 1.2s), and stop under reduced motion.
The first card (Sales) is glass (see-through fill, blur behind, one-pixel light edge, soft shadow) with a short bar of light along its top edge, and its line uses the brand colour; the other cards are plain surfaces with a quieter line. Cards lift 2px on hover.
On a phone the cards sit two by two, then one per row on very narrow screens.

## الـ Prompt (AR)
صف أربع بطاقات مؤشرات للوحة تحكم متجر، على خلفية ملوّنة ناعمة، تحت عنوان صغير: «اليوم، فرع العليا» في جهة البداية، وحبّة فيها نقطة خضرا تنبض «تحدّث قبل دقيقتين» في جهة النهاية.
كل بطاقة: أيقونة خطوط صغيرة في مربع مدوّر وعنوان (المبيعات، الفواتير المرسلة، عملاء جدد، متوسط السلة)، والقيمة كبيرة وثقيلة بأرقام متساوية العرض (12,400 ر.س؛ 214؛ 27؛ 58 ر.س)، وحبّة تغيّر (+8.2%، +12، +5، -2.4%) فيها سهم صغير طالع أو نازل، بلون أخضر خفيف للزين وأحمر خفيف للشين، وبعدها «مقارنة بأمس» بلون هادي، وتحت خط بياني SVG صغير لليوم وتحته مساحة معبّاة ناعمة. الخطوط ترسم نفسها مرة وحدة لما تظهر البطاقة (حركة stroke-dash، 1.2 ثانية)، وتوقف لما تكون الحركة مطفية.
أول بطاقة (المبيعات) زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) وعلى حافتها العلوية خط ضو قصير، وخطها بلون الهوية؛ والبطاقات الباقية أسطح عادية وخطوطها أهدى. البطاقات ترتفع 2px وقت المرور.
على الجوال البطاقات تصير اثنين اثنين، ووحدة في كل صف في الشاشات الضيقة جداً.

## Why It Works (EN)
- The number is the biggest thing on each card; the label, the change and the chart all support it, so the eye reads the value first.
- The change chip says up or down with an arrow and a sign as well as a colour, so it reads in black and white and for colour-blind eyes.
- The small line shows the shape of the day, so 12,400 means something: climbing, flat or falling.

## ليش يشتغل (AR)
- الرقم هو أكبر شي في كل بطاقة؛ العنوان والتغيّر والخط كلهم يخدمونه، فالعين تقرأ القيمة أول.
- حبّة التغيّر تقول طالع أو نازل بسهم وإشارة مو بس باللون، فتنقرأ بالأبيض والأسود وللي عندهم عمى ألوان.
- الخط الصغير يوري شكل اليوم، فالـ 12,400 يصير لها معنى: طالعة، ثابتة، أو نازلة.

## HTML (AR — RTL)
```html
<section class="o-kpi">
  <div class="o-kpi__head">
    <h3>اليوم، فرع العليا</h3>
    <p class="o-kpi__live"><i aria-hidden="true"></i>تحدّث قبل دقيقتين</p>
  </div>
  <div class="o-kpi__grid">
    <article class="o-kpi__card o-kpi__card--lead">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/></svg></span>المبيعات</p>
      <p class="o-kpi__value">12,400<small>ر.س</small></p>
      <p class="o-kpi__delta"><b class="o-kpi__up"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span dir="ltr">+8.2%</span></b>مقارنة بأمس</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 40 L25 36 L50 38 L75 30 L100 31 L125 22 L150 24 L175 14 L200 8 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 40 L25 36 L50 38 L75 30 L100 31 L125 22 L150 24 L175 14 L200 8"/></svg>
    </article>
    <article class="o-kpi__card">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg></span>الفواتير المرسلة</p>
      <p class="o-kpi__value">214</p>
      <p class="o-kpi__delta"><b class="o-kpi__up"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span dir="ltr">+12</span></b>مقارنة بأمس</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 34 L25 30 L50 32 L75 26 L100 28 L125 20 L150 22 L175 18 L200 14 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 34 L25 30 L50 32 L75 26 L100 28 L125 20 L150 22 L175 18 L200 14"/></svg>
    </article>
    <article class="o-kpi__card">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M18 8v6M15 11h6"/></svg></span>عملاء جدد</p>
      <p class="o-kpi__value">27</p>
      <p class="o-kpi__delta"><b class="o-kpi__up"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span dir="ltr">+5</span></b>مقارنة بأمس</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 30 L25 32 L50 26 L75 28 L100 22 L125 26 L150 18 L175 20 L200 16 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 30 L25 32 L50 26 L75 28 L100 22 L125 26 L150 18 L175 20 L200 16"/></svg>
    </article>
    <article class="o-kpi__card">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.5 11h11L21 7H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg></span>متوسط السلة</p>
      <p class="o-kpi__value">58<small>ر.س</small></p>
      <p class="o-kpi__delta"><b class="o-kpi__down"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg><span dir="ltr">-2.4%</span></b>مقارنة بأمس</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 14 L25 18 L50 16 L75 22 L100 20 L125 26 L150 24 L175 30 L200 28 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 14 L25 18 L50 16 L75 22 L100 20 L125 26 L150 24 L175 30 L200 28"/></svg>
    </article>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-kpi">
  <div class="o-kpi__head">
    <h3>Today, Olaya branch</h3>
    <p class="o-kpi__live"><i aria-hidden="true"></i>Updated 2 min ago</p>
  </div>
  <div class="o-kpi__grid">
    <article class="o-kpi__card o-kpi__card--lead">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/></svg></span>Sales</p>
      <p class="o-kpi__value">12,400<small>SAR</small></p>
      <p class="o-kpi__delta"><b class="o-kpi__up"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span dir="ltr">+8.2%</span></b>vs yesterday</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 40 L25 36 L50 38 L75 30 L100 31 L125 22 L150 24 L175 14 L200 8 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 40 L25 36 L50 38 L75 30 L100 31 L125 22 L150 24 L175 14 L200 8"/></svg>
    </article>
    <article class="o-kpi__card">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg></span>Invoices sent</p>
      <p class="o-kpi__value">214</p>
      <p class="o-kpi__delta"><b class="o-kpi__up"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span dir="ltr">+12</span></b>vs yesterday</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 34 L25 30 L50 32 L75 26 L100 28 L125 20 L150 22 L175 18 L200 14 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 34 L25 30 L50 32 L75 26 L100 28 L125 20 L150 22 L175 18 L200 14"/></svg>
    </article>
    <article class="o-kpi__card">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M18 8v6M15 11h6"/></svg></span>New customers</p>
      <p class="o-kpi__value">27</p>
      <p class="o-kpi__delta"><b class="o-kpi__up"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span dir="ltr">+5</span></b>vs yesterday</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 30 L25 32 L50 26 L75 28 L100 22 L125 26 L150 18 L175 20 L200 16 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 30 L25 32 L50 26 L75 28 L100 22 L125 26 L150 18 L175 20 L200 16"/></svg>
    </article>
    <article class="o-kpi__card">
      <p class="o-kpi__label"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.5 11h11L21 7H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg></span>Average basket</p>
      <p class="o-kpi__value">58<small>SAR</small></p>
      <p class="o-kpi__delta"><b class="o-kpi__down"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg><span dir="ltr">-2.4%</span></b>vs yesterday</p>
      <svg class="o-kpi__spark" viewBox="0 0 200 48" aria-hidden="true"><path class="o-kpi__area" d="M0 14 L25 18 L50 16 L75 22 L100 20 L125 26 L150 24 L175 30 L200 28 L200 48 L0 48 Z"/><path class="o-kpi__line" pathLength="1" d="M0 14 L25 18 L50 16 L75 22 L100 20 L125 26 L150 24 L175 30 L200 28"/></svg>
    </article>
  </div>
</section>
```

## CSS
```css
.o-kpi { padding: 56px 40px; background: var(--o-backdrop); }
.o-kpi__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; max-width: 980px; margin-inline: auto; }
.o-kpi__head h3 { font-size: 20px; }
.o-kpi__live { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 500; }
.o-kpi__live i { position: relative; width: 7px; height: 7px; border-radius: 50%; background: var(--o-ok); }
.o-kpi__live i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-kpi-pulse 2s ease-out infinite; }
@keyframes o-kpi-pulse { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(2.8); } }
.o-kpi__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; max-width: 980px; margin: 20px auto 0; }
.o-kpi__card { position: relative; display: grid; grid-template-rows: auto auto auto 1fr; gap: 8px; padding: 18px 18px 0; overflow: hidden; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); transition: transform 0.2s ease, box-shadow 0.2s ease; }
.o-kpi__card:hover { transform: translateY(-2px); box-shadow: 0 18px 34px -24px color-mix(in srgb, var(--o-text) 55%, transparent); }
.o-kpi__card--lead { border-color: var(--o-edge); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-kpi__card--lead::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 22%; height: 2px; border-radius: 0 0 4px 4px; background: var(--o-brand); box-shadow: 0 0 14px 3px color-mix(in srgb, var(--o-brand) 45%, transparent), 0 8px 22px 6px color-mix(in srgb, var(--o-brand) 16%, transparent); }
.o-kpi__label { display: flex; align-items: center; gap: 8px; color: var(--o-quiet); font-size: 13.5px; font-weight: 600; }
.o-kpi__label span { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-text); }
.o-kpi__card--lead .o-kpi__label span { background: var(--o-soft); color: var(--o-brand); }
.o-kpi__value { display: flex; align-items: baseline; gap: 6px; margin-block-start: 4px; font-family: var(--o-font-head); font-size: 32px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.05; font-variant-numeric: tabular-nums; }
.o-kpi__value small { color: var(--o-quiet); font-family: var(--o-font-body); font-size: 14px; font-weight: 500; letter-spacing: 0; }
.o-kpi__delta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: var(--o-quiet); font-size: 13px; }
.o-kpi__delta b { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px 2px 6px; border-radius: 999px; font-weight: 700; font-variant-numeric: tabular-nums; }
.o-kpi__delta b:dir(rtl) { padding: 2px 6px 2px 8px; }
.o-kpi__up { background: color-mix(in srgb, var(--o-ok) 14%, transparent); color: color-mix(in srgb, var(--o-ok) 70%, var(--o-text)); }
.o-kpi__down { background: color-mix(in srgb, var(--o-bad) 14%, transparent); color: color-mix(in srgb, var(--o-bad) 70%, var(--o-text)); }
.o-kpi__spark { display: block; align-self: end; width: calc(100% + 36px); height: auto; margin: 6px -18px 0; }
.o-kpi__line { fill: none; stroke: color-mix(in srgb, var(--o-text) 45%, transparent); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 0; animation: o-kpi-draw 1.2s cubic-bezier(0.4, 0, 0.2, 1) both; }
.o-kpi__area { fill: color-mix(in srgb, var(--o-text) 5%, transparent); animation: o-kpi-fade 1.2s ease both; }
.o-kpi__card--lead .o-kpi__line { stroke: var(--o-brand); stroke-width: 2.5; }
.o-kpi__card--lead .o-kpi__area { fill: color-mix(in srgb, var(--o-brand) 12%, transparent); }
@keyframes o-kpi-draw { from { stroke-dashoffset: 1; } }
@keyframes o-kpi-fade { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .o-kpi__line, .o-kpi__area, .o-kpi__live i::after { animation: none; } .o-kpi__card { transition: none; } }
@container (max-width: 860px) {
  .o-kpi { padding: 40px 16px; }
  .o-kpi__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
}
@container (max-width: 380px) {
  .o-kpi__grid { grid-template-columns: minmax(0, 1fr); }
}
```
