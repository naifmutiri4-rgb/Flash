# Bento grid — شبكة Bento (`bento-features`)

- **Category:** Features / المزايا (`features`)
- **About (EN):** Five features in a bento grid of glass tiles: one big tile with a live sales chart, one with a beam of light running round its border, and three smaller tiles each showing a bit of the product. Use it to show a product's main features at a glance.
- **الوصف (AR):** خمس مزايا في شبكة Bento من بلاطات زجاج: بلاطة كبيرة فيها رسم مبيعات، وبلاطة يدور على حدّها شعاع ضو، وثلاث بلاطات أصغر كل وحدة تورّي جزء من البرنامج. استخدمها عشان تعرض أهم مزايا المنتج بنظرة وحدة.
- **Works with:** salla, zid
- **Goes well with:** `hero-center`, `steps-row`, `three-plans`

## Prompt (EN)
A bento features section for a software product called Sijill, on a soft coloured backdrop.
Centred on top: a small glass pill "Features" and a heading "One screen for the whole shop".
Under it, a grid of five glass tiles (see-through fill, blur behind, one-pixel light edge, large rounded corners), six columns wide:
Row one: a big tile (four columns) "Daily sales report" showing "12,400 SAR" with a "+8%" chip and a small area chart of the week drawn in SVG (a brand-coloured line over a soft accent fill, day labels underneath); next to it a tile (two columns) "E-invoices" with a small invoice card (Invoice 2041, 1,240 SAR, a QR mark) and a short beam of light that runs round the tile's border forever (a conic gradient on an animated @property angle, masked to the border; it stops when reduced motion is on).
Row two: three equal tiles (two columns each): "Stock alerts" with two alert rows ("Sada headphones, 3 left", "Noor smart lamp, 5 left") each with an amber dot; "Every branch" with three labelled bars (Olaya, Malqa, Khobar) and their sales; "Customers" with a row of overlapping round initials and "+1,240".
Each tile: the picture on top, then a bold title and one quiet line. Tiles lift 2px on hover.
On a phone everything becomes one column, big tile first.

## الـ Prompt (AR)
قسم مزايا على شكل Bento لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة.
فوق في النص: حبّة زجاج صغيرة «المزايا» وعنوان «شاشة وحدة للمتجر كله».
تحته، شبكة من خمس بلاطات زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل، وزوايا مدوّرة كبيرة)، عرضها ست أعمدة:
الصف الأول: بلاطة كبيرة (أربع أعمدة) «تقرير المبيعات اليومي» فيها «12,400 ر.س» وقطعة «+8%» ورسم مساحة صغير للأسبوع مرسوم بـ SVG (خط بلون الهوية فوق تعبئة ناعمة بلون الـ accent، وأسماء الأيام تحته)؛ وجنبها بلاطة (عمودين) «الفواتير الإلكترونية» فيها بطاقة فاتورة صغيرة (فاتورة 2041، 1,240 ر.س، علامة QR) وشعاع ضو قصير يدور على حدّ البلاطة بدون توقف (تدرّج دائري conic على زاوية @property متحركة، عليه mask يخلّيه على الحد بس؛ ويوقف لما تكون الحركة مطفية).
الصف الثاني: ثلاث بلاطات متساوية (عمودين لكل وحدة): «تنبيهات المخزون» فيها سطرين تنبيه («سماعة صدى، باقي 3»، «مصباح نور، باقي 5») كل واحد بنقطة كهرمانية؛ «كل الفروع» فيها ثلاث أشرطة بأسمائها (العليا، الملقا، الخبر) ومبيعاتها؛ «العملاء» فيها صف دوائر حروف فوق بعض و«+1,240».
كل بلاطة: الرسمة فوق، بعدها عنوان عريض وسطر هادي. البلاطات ترتفع 2px وقت المرور.
على الجوال يصير كل شي عمود واحد، والبلاطة الكبيرة أول.

## Why It Works (EN)
- Tiles of different sizes rank the features without a word: the biggest is what matters most.
- Each tile shows a small real piece of the product instead of an icon, so people see what they will get.
- The beam runs round one tile only, the newest feature, so the eye goes there second, right after the big one.

## ليش يشتغل (AR)
- البلاطات بأحجام مختلفة ترتّب المزايا بدون كلام: الأكبر هي الأهم.
- كل بلاطة تورّي قطعة حقيقية صغيرة من البرنامج بدل أيقونة، فالناس تشوف وش بيحصّلون.
- الشعاع يدور حول بلاطة وحدة بس، أجدد ميزة، فالعين تروح لها ثاني شي بعد الكبيرة.

## HTML (AR — RTL)
```html
<section class="o-bento">
  <p class="o-bento__kicker">المزايا</p>
  <h2>شاشة وحدة للمتجر كله</h2>
  <div class="o-bento__grid">
    <article class="o-bento__tile o-bento__big">
      <div class="o-bento__pic">
        <p class="o-bento__total"><b>12,400 <small>ر.س</small></b><em dir="ltr">+8%</em></p>
        <svg class="o-bento__chart" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path class="o-bento__grid-line" d="M0 30H400M0 60H400M0 90H400" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="o-bento__area" d="M0 96 C30 90 50 70 67 72 S110 92 133 80 S175 40 200 46 S245 70 267 58 S310 20 333 26 S380 12 400 8 V120 H0Z"/><path class="o-bento__line" d="M0 96 C30 90 50 70 67 72 S110 92 133 80 S175 40 200 46 S245 70 267 58 S310 20 333 26 S380 12 400 8" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
        <p class="o-bento__days" aria-hidden="true"><span>سبت</span><span>أحد</span><span>اثنين</span><span>ثلاثاء</span><span>أربعاء</span><span>خميس</span><span>جمعة</span></p>
      </div>
      <h3>تقرير المبيعات اليومي</h3>
      <p>مبيعات أمس من كل الفروع، توصلك على الإيميل الساعة 7 كل صباح.</p>
    </article>
    <article class="o-bento__tile o-bento__beam">
      <div class="o-bento__pic o-bento__inv">
        <p><b>فاتورة 2041</b><span>1,240 ر.س</span><span class="o-bento__paid">مدفوعة</span></p>
        <svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor" aria-hidden="true"><path d="M3 3h7v7H3zM5 5v3h3V5zM14 3h7v7h-7zM16 5v3h3V5zM3 14h7v7H3zM5 16v3h3v-3zM14 14h3v3h-3zM18 14h3v2h-3zM14 18h2v3h-2zM17 18h4v3h-4z"/></svg>
      </div>
      <h3>الفواتير الإلكترونية</h3>
      <p>كل فاتورة بالصيغة اللي تطلبها أنظمة الضريبة، ومعها رمز QR حقّها.</p>
    </article>
    <article class="o-bento__tile">
      <div class="o-bento__pic o-bento__alerts">
        <p><i></i>سماعة صدى<b>باقي 3</b></p>
        <p><i></i>مصباح نور<b>باقي 5</b></p>
      </div>
      <h3>تنبيهات المخزون</h3>
      <p>تنبيه قبل ما يخلص المنتج اللي يبيع.</p>
    </article>
    <article class="o-bento__tile">
      <div class="o-bento__pic o-bento__branches">
        <p><span>العليا</span><i class="o-bento__b1"></i><b>5,200</b></p>
        <p><span>الملقا</span><i class="o-bento__b2"></i><b>4,100</b></p>
        <p><span>الخبر</span><i class="o-bento__b3"></i><b>3,100</b></p>
      </div>
      <h3>كل الفروع</h3>
      <p>قارن الفروع جنب بعض، اليوم أو أي شهر.</p>
    </article>
    <article class="o-bento__tile">
      <div class="o-bento__pic o-bento__people">
        <p><i>ن</i><i>ف</i><i>س</i><i>خ</i><b><span dir="ltr">+1,240</span></b></p>
      </div>
      <h3>العملاء</h3>
      <p>شوف مين يرجع يشتري ووش يرجع عشانه.</p>
    </article>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-bento">
  <p class="o-bento__kicker">Features</p>
  <h2>One screen for the whole shop</h2>
  <div class="o-bento__grid">
    <article class="o-bento__tile o-bento__big">
      <div class="o-bento__pic">
        <p class="o-bento__total"><b>12,400 <small>SAR</small></b><em dir="ltr">+8%</em></p>
        <svg class="o-bento__chart" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path class="o-bento__grid-line" d="M0 30H400M0 60H400M0 90H400" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="o-bento__area" d="M0 96 C30 90 50 70 67 72 S110 92 133 80 S175 40 200 46 S245 70 267 58 S310 20 333 26 S380 12 400 8 V120 H0Z"/><path class="o-bento__line" d="M0 96 C30 90 50 70 67 72 S110 92 133 80 S175 40 200 46 S245 70 267 58 S310 20 333 26 S380 12 400 8" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
        <p class="o-bento__days" aria-hidden="true"><span>Sat</span><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></p>
      </div>
      <h3>Daily sales report</h3>
      <p>Yesterday's sales from every branch, waiting in your inbox at 7 every morning.</p>
    </article>
    <article class="o-bento__tile o-bento__beam">
      <div class="o-bento__pic o-bento__inv">
        <p><b>Invoice 2041</b><span>1,240 SAR</span><span class="o-bento__paid">Paid</span></p>
        <svg viewBox="0 0 24 24" width="46" height="46" fill="currentColor" aria-hidden="true"><path d="M3 3h7v7H3zM5 5v3h3V5zM14 3h7v7h-7zM16 5v3h3V5zM3 14h7v7H3zM5 16v3h3v-3zM14 14h3v3h-3zM18 14h3v2h-3zM14 18h2v3h-2zM17 18h4v3h-4z"/></svg>
      </div>
      <h3>E-invoices</h3>
      <p>Every invoice in the format the tax rules ask for, QR code and all.</p>
    </article>
    <article class="o-bento__tile">
      <div class="o-bento__pic o-bento__alerts">
        <p><i></i>Sada headphones<b>3 left</b></p>
        <p><i></i>Noor smart lamp<b>5 left</b></p>
      </div>
      <h3>Stock alerts</h3>
      <p>A heads-up before a best seller runs out.</p>
    </article>
    <article class="o-bento__tile">
      <div class="o-bento__pic o-bento__branches">
        <p><span>Olaya</span><i class="o-bento__b1"></i><b>5,200</b></p>
        <p><span>Malqa</span><i class="o-bento__b2"></i><b>4,100</b></p>
        <p><span>Khobar</span><i class="o-bento__b3"></i><b>3,100</b></p>
      </div>
      <h3>Every branch</h3>
      <p>Compare branches side by side, today or any month.</p>
    </article>
    <article class="o-bento__tile">
      <div class="o-bento__pic o-bento__people">
        <p><i>N</i><i>F</i><i>S</i><i>K</i><b><span dir="ltr">+1,240</span></b></p>
      </div>
      <h3>Customers</h3>
      <p>See who buys again and what they come back for.</p>
    </article>
  </div>
</section>
```

## CSS
```css
@property --o-bento-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-bento { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-bento__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-bento h2 { margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); letter-spacing: -0.03em; text-wrap: balance; }
.o-bento h2:dir(rtl) { letter-spacing: 0; }
.o-bento__grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px; max-width: 1000px; margin: 44px auto 0; text-align: start; }
.o-bento__tile { position: relative; display: grid; grid-column: span 2; grid-template-rows: 1fr auto auto; gap: 6px; padding: 18px 18px 22px; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 2px); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: transform 0.25s ease; }
.o-bento__tile:hover { transform: translateY(-2px); }
.o-bento__tile h3 { margin-block-start: 12px; padding-inline: 4px; font-size: 17px; }
.o-bento__tile > p { padding-inline: 4px; color: var(--o-quiet); font-size: 14px; line-height: 1.5; }
.o-bento__pic { display: grid; align-content: center; gap: 8px; min-height: 120px; padding: 16px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 70%, transparent); }
.o-bento__big { grid-column: span 4; }
.o-bento__big .o-bento__pic { align-content: start; min-height: 220px; }
.o-bento__total { display: flex; align-items: center; gap: 10px; }
.o-bento__total b { font-family: var(--o-font-head); font-size: 30px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-bento__total small { color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-bento__total em { padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 14%, transparent); color: var(--o-ok); font-size: 12.5px; font-style: normal; font-weight: 700; }
.o-bento__chart { display: block; width: 100%; height: 130px; }
.o-bento__grid-line { stroke: var(--o-line); }
.o-bento__area { fill: color-mix(in srgb, var(--o-accent) 24%, transparent); }
.o-bento__line { stroke: var(--o-brand); }
.o-bento__days { display: flex; justify-content: space-between; color: var(--o-quiet); font-size: 12px; direction: ltr; }
.o-bento__days:dir(rtl) { flex-direction: row; }
.o-bento__beam::before { content: ""; position: absolute; inset: -1px; padding: 1.5px; border-radius: inherit; background: conic-gradient(from var(--o-bento-a), transparent 0 72%, color-mix(in srgb, var(--o-accent) 70%, transparent) 82%, var(--o-brand) 90%, transparent 96%); -webkit-mask: linear-gradient(var(--o-text) 0 0) content-box, linear-gradient(var(--o-text) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--o-text) 0 0) content-box exclude, linear-gradient(var(--o-text) 0 0); pointer-events: none; animation: o-bento-turn 6s linear infinite; }
@keyframes o-bento-turn { to { --o-bento-a: 360deg; } }
.o-bento__inv { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
.o-bento__inv p { display: grid; gap: 4px; font-size: 13.5px; }
.o-bento__inv p span { color: var(--o-quiet); }
.o-bento__inv .o-bento__paid { justify-self: start; padding: 2px 9px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 14%, transparent); color: var(--o-ok); font-size: 12px; font-weight: 700; }
.o-bento__inv svg { padding: 6px; border-radius: var(--o-radius-s); background: var(--o-page); color: var(--o-text); box-shadow: 0 0 0 1px var(--o-line); }
.o-bento__alerts p { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: var(--o-radius-s); background: var(--o-surface); box-shadow: 0 0 0 1px var(--o-line); font-size: 13.5px; }
.o-bento__alerts p + p { opacity: 0.7; }
.o-bento__alerts i { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--o-warn); box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-warn) 22%, transparent); }
.o-bento__alerts b { margin-inline-start: auto; color: var(--o-warn); font-size: 12.5px; }
.o-bento__branches p { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; align-items: center; gap: 10px; font-size: 13px; }
.o-bento__branches span { color: var(--o-quiet); }
.o-bento__branches i { height: 8px; border-radius: 999px; background: linear-gradient(90deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 70%, var(--o-brand))); }
.o-bento__branches i:dir(rtl) { background: linear-gradient(270deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 70%, var(--o-brand))); }
.o-bento__b1 { width: 100%; } .o-bento__b2 { width: 79%; } .o-bento__b3 { width: 60%; }
.o-bento__branches b { font-variant-numeric: tabular-nums; font-size: 12.5px; }
.o-bento__people p { display: flex; align-items: center; }
.o-bento__people i { display: grid; place-items: center; width: 44px; height: 44px; margin-inline-end: -10px; border: 3px solid var(--o-surface); border-radius: 50%; background: color-mix(in srgb, var(--o-text) 10%, var(--o-surface)); font-size: 15px; font-style: normal; font-weight: 700; }
.o-bento__people i:nth-child(2) { background: var(--o-soft); color: var(--o-brand); }
.o-bento__people i:nth-child(3) { background: color-mix(in srgb, var(--o-accent) 30%, var(--o-surface)); }
.o-bento__people i:nth-child(4) { background: var(--o-brand); color: var(--o-on-brand); }
.o-bento__people b { margin-inline-start: 22px; font-family: var(--o-font-head); font-size: 22px; letter-spacing: var(--o-head-track); }
@media (prefers-reduced-motion: reduce) { .o-bento__beam::before { animation: none; } .o-bento__tile { transition: none; } }
@container (max-width: 860px) {
  .o-bento { padding: 56px 16px; }
  .o-bento__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .o-bento__tile { grid-column: span 1; }
  .o-bento__big { grid-column: span 2; }
}
@container (max-width: 560px) {
  .o-bento__grid { grid-template-columns: minmax(0, 1fr); }
  .o-bento__tile, .o-bento__big { grid-column: auto; }
  .o-bento__big .o-bento__pic { min-height: 0; }
  .o-bento__chart { height: 100px; }
}
```
