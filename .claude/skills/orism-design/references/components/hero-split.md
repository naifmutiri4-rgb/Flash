# Split hero — Hero مقسوم (`hero-split`)

- **Category:** Heroes / واجهات البداية (`heroes`)
- **About (EN):** A store hero in two halves: the words and the buy button on one side, the product on a lit stage on the other, with a glass price card in a metal ring. Use it to launch one product.
- **الوصف (AR):** Hero لمتجر بنصّين: الكلام وزر الشراء في جهة، والمنتج على مسرح عليه ضو في الجهة الثانية، ومعه بطاقة سعر زجاج حولها حلقة معدن. استخدمه لما تطلق منتج واحد.
- **Works with:** salla, zid
- **Goes well with:** `centered-nav`, `product-card`, `trust-badges`

## Prompt (EN)
A two-column store hero for a home tech shop called Zawiya, on a soft coloured backdrop.
The start column: a small glass pill "New at Zawiya", a big tight headline "Sada headphones. Quiet, wherever you are.", one quiet line on what they do (noise cancelling, 40 hours of battery, folds into any bag), then two buttons: a filled "Add to cart" with a faint light line on its top edge and a soft coloured shadow (lifts 1px on hover, drops 1px on press), and a glass "See details". Under them two small lines with icons: "Same-day delivery in Riyadh" and "Returns within 14 days".
The end column: a large rounded stage with a soft spotlight of the accent colour, a pair of over-ear headphones drawn in SVG floating gently up and down over a soft oval shadow (the float stops when reduced motion is on).
Over the bottom corner of the stage, a glass price card (see-through fill, blur behind, one-pixel light edge) wearing a thin metal ring that turns slowly with an animated @property angle: "Sada wireless headphones", five stars with "4.8 (212)", the price "449 SAR" big with "549" struck through and a "-18%" chip, and a small green dot "In stock, arrives today".
On a phone the columns stack: words first, then the stage, and the buttons fill the width.

## الـ Prompt (AR)
Hero لمتجر أجهزة منزلية اسمه «زاوية»، بعمودين على خلفية ملوّنة ناعمة.
عمود البداية: حبّة زجاج صغيرة «جديد في زاوية»، وعنوان كبير مشدود «سماعة صدى. هدوء وين ما كنت.»، وسطر هادي عن وش تسوي (عزل الضجيج، وبطارية 40 ساعة، وتنطوي في أي شنطة)، وبعدها زرّين: «أضف للسلة» معبّى فوقه خط ضو خفيف وتحته ظل ملوّن ناعم (يرتفع 1px وقت المرور وينزل 1px وقت الضغط)، و«شوف التفاصيل» زجاج. وتحتهم سطرين صغار بأيقونات: «توصيل نفس اليوم في الرياض» و«إرجاع خلال 14 يوم».
عمود النهاية: مسرح كبير مدوّر عليه ضو ناعم بلون الـ accent، وفوقه سماعة رأس مرسومة بـ SVG تطفو على مهل فوق ظل بيضاوي ناعم (الحركة توقف لما تكون مطفية).
وفوق زاوية المسرح التحتية، بطاقة سعر زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل) حولها حلقة معدن رفيعة تدور على مهل بزاوية @property متحركة: «سماعة صدى اللاسلكية»، وخمس نجوم مع «4.8 (212)»، والسعر «449 ر.س» كبير وجنبه «549» مشطوب وقطعة «-18%»، ونقطة خضرا صغيرة «متوفر، يوصلك اليوم».
على الجوال ينرص العمودين: الكلام أول وبعده المسرح، والأزرار بعرض الشاشة.

## Why It Works (EN)
- The product sits under its own spotlight, so it is the first thing seen and the words read as its caption.
- The price card floats over the stage in glass, so the price is next to the thing it buys, not lost in a paragraph.
- Delivery and returns sit right under the button, answering the two questions people ask just before they pay.

## ليش يشتغل (AR)
- المنتج تحت ضوّه الخاص، فهو أول شي ينشاف والكلام يصير تعليق عليه.
- بطاقة السعر طايرة فوق المسرح بالزجاج، فالسعر جنب الشي اللي تشتريه مو ضايع في فقرة.
- التوصيل والإرجاع تحت الزر على طول، ويجاوبون السؤالين اللي يسألهم الواحد قبل ما يدفع.

## HTML (AR — RTL)
```html
<section class="o-hs">
  <div class="o-hs__copy">
    <p class="o-hs__kicker">جديد في زاوية</p>
    <h1>سماعة صدى. هدوء وين ما كنت.</h1>
    <p class="o-hs__lead">عزل يسكّت زحمة الشارع، وبطارية 40 ساعة، وتنطوي وتدخل أي شنطة.</p>
    <div class="o-hs__acts">
      <a class="o-hs__buy" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>أضف للسلة</a>
      <a class="o-hs__more" href="#">شوف التفاصيل</a>
    </div>
    <ul class="o-hs__trust">
      <li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>توصيل نفس اليوم في الرياض</li>
      <li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>إرجاع خلال 14 يوم</li>
    </ul>
  </div>
  <div class="o-hs__stage">
    <svg class="o-hs__phones" viewBox="0 0 240 240" role="img" aria-label="سماعة صدى اللاسلكية">
      <ellipse class="o-hs__floor" cx="120" cy="222" rx="70" ry="8"/>
      <g class="o-hs__float">
        <path class="o-hs__band" d="M58 128V104a62 62 0 0 1 124 0v24" stroke-width="13" stroke-linecap="round" fill="none"/>
        <path class="o-hs__shine" d="M78 70a50 50 0 0 1 56-20" stroke-width="3" stroke-linecap="round" fill="none"/>
        <rect class="o-hs__arm" x="52" y="112" width="12" height="26" rx="5"/>
        <rect class="o-hs__arm" x="176" y="112" width="12" height="26" rx="5"/>
        <rect class="o-hs__cup" x="34" y="126" width="44" height="76" rx="21"/>
        <rect class="o-hs__cup" x="162" y="126" width="44" height="76" rx="21"/>
        <rect class="o-hs__plate" x="40" y="134" width="30" height="60" rx="15"/>
        <rect class="o-hs__plate" x="170" y="134" width="30" height="60" rx="15"/>
        <rect class="o-hs__pad" x="70" y="134" width="16" height="60" rx="8"/>
        <rect class="o-hs__pad" x="154" y="134" width="16" height="60" rx="8"/>
        <rect class="o-hs__glint" x="45" y="142" width="5" height="26" rx="2.5"/>
        <rect class="o-hs__glint" x="175" y="142" width="5" height="26" rx="2.5"/>
      </g>
    </svg>
    <div class="o-hs__card">
      <p class="o-hs__name">سماعة صدى اللاسلكية</p>
      <p class="o-hs__stars"><svg viewBox="0 0 120 24" width="70" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.3l7-.8zM36 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L26 9.3l7-.8zM60 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L50 9.3l7-.8zM84 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L74 9.3l7-.8zM108 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L98 9.3l7-.8z"/></svg><span>4.8 (212)</span></p>
      <p class="o-hs__price"><b>449</b><span>ر.س</span><s>549</s><em><span dir="ltr">-18%</span></em></p>
      <p class="o-hs__stock"><i></i>متوفر، يوصلك اليوم</p>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-hs">
  <div class="o-hs__copy">
    <p class="o-hs__kicker">New at Zawiya</p>
    <h1>Sada headphones. Quiet, wherever you are.</h1>
    <p class="o-hs__lead">Noise cancelling that hushes the street, 40 hours of battery, and a fold that fits any bag.</p>
    <div class="o-hs__acts">
      <a class="o-hs__buy" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>Add to cart</a>
      <a class="o-hs__more" href="#">See details</a>
    </div>
    <ul class="o-hs__trust">
      <li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>Same-day delivery in Riyadh</li>
      <li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>Returns within 14 days</li>
    </ul>
  </div>
  <div class="o-hs__stage">
    <svg class="o-hs__phones" viewBox="0 0 240 240" role="img" aria-label="Sada wireless headphones">
      <ellipse class="o-hs__floor" cx="120" cy="222" rx="70" ry="8"/>
      <g class="o-hs__float">
        <path class="o-hs__band" d="M58 128V104a62 62 0 0 1 124 0v24" stroke-width="13" stroke-linecap="round" fill="none"/>
        <path class="o-hs__shine" d="M78 70a50 50 0 0 1 56-20" stroke-width="3" stroke-linecap="round" fill="none"/>
        <rect class="o-hs__arm" x="52" y="112" width="12" height="26" rx="5"/>
        <rect class="o-hs__arm" x="176" y="112" width="12" height="26" rx="5"/>
        <rect class="o-hs__cup" x="34" y="126" width="44" height="76" rx="21"/>
        <rect class="o-hs__cup" x="162" y="126" width="44" height="76" rx="21"/>
        <rect class="o-hs__plate" x="40" y="134" width="30" height="60" rx="15"/>
        <rect class="o-hs__plate" x="170" y="134" width="30" height="60" rx="15"/>
        <rect class="o-hs__pad" x="70" y="134" width="16" height="60" rx="8"/>
        <rect class="o-hs__pad" x="154" y="134" width="16" height="60" rx="8"/>
        <rect class="o-hs__glint" x="45" y="142" width="5" height="26" rx="2.5"/>
        <rect class="o-hs__glint" x="175" y="142" width="5" height="26" rx="2.5"/>
      </g>
    </svg>
    <div class="o-hs__card">
      <p class="o-hs__name">Sada wireless headphones</p>
      <p class="o-hs__stars"><svg viewBox="0 0 120 24" width="70" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.3l7-.8zM36 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L26 9.3l7-.8zM60 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L50 9.3l7-.8zM84 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L74 9.3l7-.8zM108 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L98 9.3l7-.8z"/></svg><span>4.8 (212)</span></p>
      <p class="o-hs__price"><b>449</b><span>SAR</span><s>549</s><em><span dir="ltr">-18%</span></em></p>
      <p class="o-hs__stock"><i></i>In stock, arrives today</p>
    </div>
  </div>
</section>
```

## CSS
```css
@property --o-hs-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-hs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); align-items: center; gap: 48px; padding: 72px 48px; background: var(--o-backdrop); }
.o-hs__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-hs h1 { margin-block-start: 18px; font-size: clamp(36px, 5cqw, 56px); letter-spacing: -0.035em; line-height: 1.04; text-wrap: balance; }
.o-hs h1:dir(rtl) { letter-spacing: 0; line-height: 1.2; }
.o-hs__lead { max-width: 28em; margin-block-start: 18px; color: var(--o-quiet); font-size: 17px; line-height: 1.55; }
.o-hs__acts { display: flex; flex-wrap: wrap; gap: 10px; margin-block-start: 30px; }
.o-hs__acts a { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 24px; border-radius: var(--o-radius-btn); font-size: 15px; font-weight: 600; transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.2s ease; }
.o-hs__acts a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-hs__buy { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hs__buy:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hs__buy:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hs__more { border: 1px solid var(--o-edge); background: var(--o-glass); color: var(--o-text); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 60%, transparent); }
.o-hs__more:hover { background: color-mix(in srgb, var(--o-surface) 85%, transparent); }
.o-hs__more:active { transform: translateY(1px); }
.o-hs__trust { display: flex; flex-wrap: wrap; gap: 10px 22px; margin-block-start: 26px; color: var(--o-quiet); font-size: 14px; }
.o-hs__trust li { display: flex; align-items: center; gap: 8px; }
.o-hs__trust svg { color: var(--o-text); }
.o-hs__stage { position: relative; display: grid; justify-items: center; align-content: start; min-height: 470px; padding-block-start: 36px; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 8px); background: radial-gradient(52% 46% at 50% 42%, color-mix(in srgb, var(--o-accent) 38%, transparent), transparent 75%), linear-gradient(180deg, color-mix(in srgb, var(--o-surface) 70%, transparent), color-mix(in srgb, var(--o-text) 6%, var(--o-page))); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-hs__phones { width: min(64%, 300px); height: auto; }
.o-hs__floor { fill: color-mix(in srgb, var(--o-text) 22%, transparent); filter: blur(5px); }
.o-hs__float { animation: o-hs-float 6s ease-in-out infinite; }
@keyframes o-hs-float { 50% { transform: translateY(-7px); } }
.o-hs__band { stroke: color-mix(in srgb, var(--o-text) 88%, var(--o-page)); }
.o-hs__shine { stroke: color-mix(in srgb, var(--o-page) 45%, transparent); }
.o-hs__arm { fill: color-mix(in srgb, var(--o-text) 55%, var(--o-page)); }
.o-hs__cup { fill: color-mix(in srgb, var(--o-text) 84%, var(--o-page)); }
.o-hs__plate { fill: color-mix(in srgb, var(--o-text) 74%, var(--o-page)); }
.o-hs__pad { fill: color-mix(in srgb, var(--o-text) 62%, var(--o-page)); }
.o-hs__glint { fill: color-mix(in srgb, var(--o-page) 30%, transparent); }
.o-hs__card { position: absolute; inset-block-end: 22px; inset-inline-start: 22px; display: grid; gap: 6px; min-width: 236px; padding: 16px 18px; border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-hs__card::before { content: ""; position: absolute; inset: 0; padding: 1.5px; border-radius: inherit; background: conic-gradient(from var(--o-hs-a), var(--o-edge), color-mix(in srgb, var(--o-text) 75%, transparent), var(--o-edge), color-mix(in srgb, var(--o-brand) 85%, transparent), var(--o-edge)); -webkit-mask: linear-gradient(var(--o-text) 0 0) content-box, linear-gradient(var(--o-text) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--o-text) 0 0) content-box exclude, linear-gradient(var(--o-text) 0 0); pointer-events: none; animation: o-hs-turn 7s linear infinite; }
@keyframes o-hs-turn { to { --o-hs-a: 360deg; } }
.o-hs__name { font-size: 14px; font-weight: 600; }
.o-hs__stars { display: flex; align-items: center; gap: 8px; color: var(--o-text); }
.o-hs__stars span { color: var(--o-quiet); font-size: 12.5px; }
.o-hs__price { display: flex; align-items: baseline; gap: 6px; margin-block-start: 2px; }
.o-hs__price b { font-family: var(--o-font-head); font-size: 30px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-hs__price span { font-size: 13px; font-weight: 600; }
.o-hs__price s { margin-inline-start: 4px; color: var(--o-quiet); font-size: 14px; }
.o-hs__price em { align-self: center; margin-inline-start: auto; padding: 2px 8px; border-radius: 999px; background: var(--o-soft); color: var(--o-brand); font-size: 12px; font-style: normal; font-weight: 700; }
.o-hs__stock { display: flex; align-items: center; gap: 8px; color: var(--o-quiet); font-size: 12.5px; }
.o-hs__stock i { width: 7px; height: 7px; border-radius: 50%; background: var(--o-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-ok) 22%, transparent); }
@media (prefers-reduced-motion: reduce) { .o-hs__float, .o-hs__card::before { animation: none; } .o-hs__acts a { transition: none; } }
@container (max-width: 760px) {
  .o-hs { grid-template-columns: minmax(0, 1fr); gap: 36px; padding: 48px 16px; }
  .o-hs h1 { font-size: clamp(32px, 10cqw, 44px); }
  .o-hs__lead { font-size: 16px; }
  .o-hs__acts a { flex: 1 1 100%; }
  .o-hs__stage { min-height: 400px; padding-block-start: 20px; }
  .o-hs__phones { width: 58%; }
  .o-hs__card { inset-inline: 14px; inset-block-end: 14px; min-width: 0; }
}
```
