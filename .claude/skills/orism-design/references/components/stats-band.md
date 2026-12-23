# Stats — إحصائيات (`stats-band`)

- **Category:** Logos and numbers / شعارات وأرقام (`proof`)
- **About (EN):** Four results in glass cards, each number with a small picture that proves it (a before and after bar, a ring, a trend line, a row of uptime days), beside a short heading. Use it after the features, when people want proof it works.
- **الوصف (AR):** أربع نتائج في بطاقات زجاج، كل رقم معه رسمة صغيرة تثبته (شريط قبل وبعد، ودائرة، وخط اتجاه، وصف أيام التشغيل)، وجنبها عنوان قصير. استخدمه بعد المزايا، لما يبي الناس دليل إنه يشتغل.
- **Works with:** salla, zid
- **Goes well with:** `logo-row`, `testimonial-trio`, `closing-band`

## Prompt (EN)
A stats section for a software product called Sijill, on a soft coloured backdrop, in two columns.
Start column: a small glass pill "Results", a heading "Shops on Sijill get paid sooner and count less", one quiet line saying the numbers come from 3,200 shops over the last year, and a text link "Read the full report" with an arrow that slides on hover.
End column: a 2 by 2 grid of glass cards (see-through fill, blur behind, one-pixel light edge). Each card has a big heavy number, one short label, and a small picture that proves it:
"4 days" sooner to get paid, with two thin bars (before: 11 days, with Sijill: 7 days);
"38%" fewer unpaid invoices, with a ring filled to 38% made from a conic gradient;
"6 h" saved every week on stock counts, with a small rising line chart drawn in SVG;
"99.9%" uptime this year, with a row of thirty small green bars, one a little shorter.
The first card has a thin line of light along its top edge. Cards lift 2px on hover.
On a phone the columns stack and the cards become one column.

## الـ Prompt (AR)
قسم إحصائيات لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة، بعمودين.
عمود البداية: حبّة زجاج صغيرة «النتائج»، وعنوان «المتاجر على سجل توصلها فلوسها أسرع وتعدّ أقل»، وسطر هادي يقول إن الأرقام من 3,200 متجر خلال السنة اللي راحت، ورابط نصّي «اقرأ التقرير كامل» بسهم يتحرك وقت المرور.
عمود النهاية: شبكة 2 في 2 من بطاقات زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل). في كل بطاقة رقم كبير ثقيل، وعنوان قصير، ورسمة صغيرة تثبته:
«4 أيام» أسرع توصلك فلوسك، مع شريطين رفيعين (قبل: 11 يوم، مع سجل: 7 أيام)؛
«38%» فواتير متأخرة أقل، مع دائرة معبّاة 38% مصنوعة من تدرّج دائري conic؛
«6 ساعات» توفّرها كل أسبوع في جرد المخزون، مع خط صاعد صغير مرسوم بـ SVG؛
«99.9%» وقت التشغيل هالسنة، مع صف من ثلاثين عمود أخضر صغير، واحد منها أقصر شوي.
البطاقة الأولى على حافتها العلوية خط ضو رفيع. البطاقات ترتفع 2px وقت المرور.
على الجوال ينرص العمودين والبطاقات تصير عمود واحد.

## Why It Works (EN)
- Each number has a small chart beside it, so it reads as measured rather than claimed.
- Every number says what got better and by how much ("4 days sooner"), so nobody has to guess whether big is good.
- The heading sits apart on the start side, so the cards can be read in any order without losing the point.

## ليش يشتغل (AR)
- كل رقم جنبه رسم صغير، فينقرأ كشي مقاس مو كلام.
- كل رقم يقول وش تحسّن وبكم («أسرع بـ 4 أيام»)، فما أحد يحتار هل الرقم الكبير زين أو لا.
- العنوان لحاله في جهة البداية، فالبطاقات تنقرأ بأي ترتيب والفكرة واضحة.

## HTML (AR — RTL)
```html
<section class="o-sb">
  <div class="o-sb__head">
    <p class="o-sb__kicker">النتائج</p>
    <h2>المتاجر على سجل توصلها فلوسها أسرع وتعدّ أقل</h2>
    <p class="o-sb__lead">من قياس 3,200 متجر خلال آخر 12 شهر.</p>
    <a class="o-sb__more" href="#">اقرأ التقرير كامل<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="o-sb__grid">
    <article class="o-sb__card o-sb__card--lit">
      <p class="o-sb__num">4 أيام</p>
      <p class="o-sb__label">أسرع توصلك فلوسك</p>
      <div class="o-sb__bars">
        <p><span>قبل</span><i class="o-sb__was"></i><b>11 يوم</b></p>
        <p><span>مع سجل</span><i class="o-sb__now"></i><b>7 أيام</b></p>
      </div>
    </article>
    <article class="o-sb__card">
      <div class="o-sb__ringrow">
        <div><p class="o-sb__num">38%</p><p class="o-sb__label">فواتير متأخرة أقل</p></div>
        <span class="o-sb__ring" aria-hidden="true"></span>
      </div>
    </article>
    <article class="o-sb__card">
      <p class="o-sb__num">6 ساعات</p>
      <p class="o-sb__label">توفّرها كل أسبوع في جرد المخزون</p>
      <svg class="o-sb__spark" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true"><path class="o-sb__area" d="M0 40 L25 36 L50 37 L75 30 L100 28 L125 20 L150 18 L175 9 L200 5 V44 H0Z"/><path class="o-sb__line" d="M0 40 L25 36 L50 37 L75 30 L100 28 L125 20 L150 18 L175 9 L200 5" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
    </article>
    <article class="o-sb__card">
      <p class="o-sb__num">99.9%</p>
      <p class="o-sb__label">وقت التشغيل هالسنة</p>
      <p class="o-sb__days" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></p>
    </article>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-sb">
  <div class="o-sb__head">
    <p class="o-sb__kicker">Results</p>
    <h2>Shops on Sijill get paid sooner and count less</h2>
    <p class="o-sb__lead">Measured across 3,200 shops over the last twelve months.</p>
    <a class="o-sb__more" href="#">Read the full report<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="o-sb__grid">
    <article class="o-sb__card o-sb__card--lit">
      <p class="o-sb__num">4 days</p>
      <p class="o-sb__label">sooner to get paid</p>
      <div class="o-sb__bars">
        <p><span>Before</span><i class="o-sb__was"></i><b>11 days</b></p>
        <p><span>With Sijill</span><i class="o-sb__now"></i><b>7 days</b></p>
      </div>
    </article>
    <article class="o-sb__card">
      <div class="o-sb__ringrow">
        <div><p class="o-sb__num">38%</p><p class="o-sb__label">fewer unpaid invoices</p></div>
        <span class="o-sb__ring" aria-hidden="true"></span>
      </div>
    </article>
    <article class="o-sb__card">
      <p class="o-sb__num">6 h</p>
      <p class="o-sb__label">saved every week on stock counts</p>
      <svg class="o-sb__spark" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true"><path class="o-sb__area" d="M0 40 L25 36 L50 37 L75 30 L100 28 L125 20 L150 18 L175 9 L200 5 V44 H0Z"/><path class="o-sb__line" d="M0 40 L25 36 L50 37 L75 30 L100 28 L125 20 L150 18 L175 9 L200 5" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
    </article>
    <article class="o-sb__card">
      <p class="o-sb__num">99.9%</p>
      <p class="o-sb__label">uptime this year</p>
      <p class="o-sb__days" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></p>
    </article>
  </div>
</section>
```

## CSS
```css
.o-sb { display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); align-items: center; gap: 56px; padding: 80px 48px; background: var(--o-backdrop); }
.o-sb__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-sb h2 { margin-block-start: 16px; font-size: clamp(30px, 4.2cqw, 46px); letter-spacing: -0.03em; text-wrap: balance; }
.o-sb h2:dir(rtl) { letter-spacing: 0; line-height: 1.25; }
.o-sb__lead { margin-block-start: 14px; color: var(--o-quiet); font-size: 16.5px; }
.o-sb__more { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-block-start: 14px; font-size: 15px; font-weight: 600; }
.o-sb__more svg { transition: transform 0.2s ease; }
.o-sb__more:dir(rtl) svg { transform: scaleX(-1); }
.o-sb__more:hover svg { transform: translateX(3px); }
.o-sb__more:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-sb__more:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 4px; }
.o-sb__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.o-sb__card { position: relative; display: grid; align-content: start; gap: 4px; min-height: 176px; padding: 22px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: transform 0.25s ease; }
.o-sb__card:hover { transform: translateY(-2px); }
.o-sb__card--lit::before { content: ""; position: absolute; inset-block-start: -1px; inset-inline: 14%; height: 1px; background: linear-gradient(90deg, transparent, var(--o-brand), color-mix(in srgb, var(--o-accent) 80%, var(--o-brand)), transparent); box-shadow: 0 0 14px 1px color-mix(in srgb, var(--o-brand) 40%, transparent); }
.o-sb__num { font-family: var(--o-font-head); font-size: 40px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.05; font-variant-numeric: tabular-nums; }
.o-sb__label { color: var(--o-quiet); font-size: 14px; }
.o-sb__bars { display: grid; gap: 8px; margin-block-start: 16px; }
.o-sb__bars p { display: grid; grid-template-columns: 76px minmax(0, 1fr) auto; align-items: center; gap: 10px; font-size: 13px; }
.o-sb__bars span { color: var(--o-quiet); }
.o-sb__bars i { height: 8px; border-radius: 999px; }
.o-sb__was { background: color-mix(in srgb, var(--o-text) 16%, transparent); }
.o-sb__now { width: 64%; background: linear-gradient(90deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 70%, var(--o-brand))); }
.o-sb__now:dir(rtl) { background: linear-gradient(270deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 70%, var(--o-brand))); }
.o-sb__ringrow { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 100%; }
.o-sb__ring { flex: none; width: 92px; height: 92px; border-radius: 50%; background: conic-gradient(var(--o-brand) 0 38%, color-mix(in srgb, var(--o-text) 10%, transparent) 38% 100%); -webkit-mask: radial-gradient(closest-side, transparent 72%, var(--o-text) 73%); mask: radial-gradient(closest-side, transparent 72%, var(--o-text) 73%); }
.o-sb__spark { display: block; width: 100%; height: 48px; margin-block-start: 14px; }
.o-sb__line { stroke: var(--o-brand); }
.o-sb__area { fill: color-mix(in srgb, var(--o-accent) 22%, transparent); }
.o-sb__days { display: flex; align-items: flex-end; gap: 3px; height: 30px; margin-block-start: 16px; }
.o-sb__days i { flex: 1; height: 100%; border-radius: 2px; background: color-mix(in srgb, var(--o-ok) 75%, transparent); }
.o-sb__days i:nth-child(19) { height: 60%; background: var(--o-warn); }
@media (prefers-reduced-motion: reduce) { .o-sb__card, .o-sb__more svg { transition: none; } }
@container (max-width: 820px) {
  .o-sb { grid-template-columns: minmax(0, 1fr); gap: 32px; padding: 56px 16px; }
  .o-sb h2 { font-size: clamp(28px, 8cqw, 36px); }
}
@container (max-width: 520px) {
  .o-sb__grid { grid-template-columns: minmax(0, 1fr); }
  .o-sb__card { min-height: 0; }
}
```
