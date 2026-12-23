# Plan comparison — مقارنة الباقات (`compare-table`)

- **Category:** Pricing / الأسعار (`pricing`)
- **About (EN):** A table that puts the plans side by side, feature by feature, with the most chosen plan lit as a column of its own and a glass header that stays in view. Use it under the pricing cards for people who want every detail.
- **الوصف (AR):** جدول يحط الباقات جنب بعض ميزة ميزة، والباقة الأكثر اختياراً مضوّية كعمود لحاله، ورأس زجاج يبقى قدامك. استخدمه تحت بطاقات الأسعار للي يبون كل التفاصيل.
- **Works with:** salla, zid
- **Goes well with:** `three-plans`, `billing-toggle`, `faq-list`

## Prompt (EN)
A plan comparison section on a soft coloured backdrop: a small pill label "Compare plans", the heading "Every plan, line by line", then a table inside a rounded card.
The table header has three plan columns (Starter 49, Growth 129, Business 299, each "SAR a month" small under the price) and a small button under each. The header row is frosted glass and sticks to the top of the screen while the table scrolls.
The rows are grouped under small labels: Invoices (invoices a month, e-invoices, payment links), Stock (branches, stock alerts, moving stock between branches) and Team (team members, accountant access, help). Each cell shows a tick in a small round chip, a short grey line for "not included", or a short bold value ("Unlimited", "3", "Chat").
The Growth column is lit from top to bottom: a soft tint, thin side lines, rounded at the top and bottom, a "Most chosen" pill above its name and a filled button; the other buttons are outlines. Rows get a faint tint on hover.
On a phone the four columns still fit: smaller text, the buttons fold away, and the feature names wrap to two lines.

## الـ Prompt (AR)
قسم مقارنة باقات على خلفية ملوّنة ناعمة: عنوان صغير في حبّة «قارن الباقات»، وعنوان «كل باقة، سطر بسطر»، وبعدها جدول داخل بطاقة مدوّرة.
رأس الجدول فيه ثلاث أعمدة للباقات (بداية 49، نمو 129، أعمال 299، وتحت كل سعر «ر.س في الشهر» صغير) وتحت كل وحدة زر صغير. صف الرأس زجاج مطفي ويثبت في أعلى الشاشة وقت ما الجدول ينزل.
الصفوف مقسومة تحت عناوين صغيرة: الفواتير (فواتير في الشهر، الفوترة الإلكترونية، روابط الدفع)، والمخزون (الفروع، تنبيهات المخزون، نقل المخزون بين الفروع)، والفريق (أعضاء الفريق، دخول المحاسب، المساعدة). كل خانة فيها علامة صح في دائرة صغيرة، أو خط رمادي قصير يعني «مو موجود»، أو قيمة قصيرة عريضة («بلا حد»، «3»، «محادثة»).
عمود نمو مضوّي من فوق لتحت: لون خفيف، وخطوط جانبية رفيعة، وزوايا مدوّرة فوق وتحت، وحبّة «الأكثر اختياراً» فوق اسمه، وزره معبّى؛ وباقي الأزرار بإطار. الصفوف ياخذها لون خفيف وقت المرور.
على الجوال الأعمدة الأربعة تبقى داخلة: الخط أصغر، والأزرار تختفي، وأسماء المزايا تنكسر على سطرين.

## Why It Works (EN)
- The features are grouped (invoices, stock, team), so people jump to the part they care about instead of reading forty rows.
- A tick, a short line or a plain number in every cell: the answer is readable at a glance, without footnotes.
- The middle column is lit from top to bottom, so even deep in the table the eye knows which plan we recommend.

## ليش يشتغل (AR)
- المزايا مقسومة مجموعات (فواتير، مخزون، فريق)، فالواحد يروح للجزء اللي يهمّه بدل ما يقرأ أربعين سطر.
- في كل خانة علامة صح أو خط قصير أو رقم واضح: الجواب يبان بنظرة، بدون حواشي.
- العمود الأوسط مضوّي من فوق لتحت، فحتى لو نزلت في الجدول العين تعرف وش الباقة اللي ننصح فيها.

## HTML (AR — RTL)
```html
<section class="o-cmp">
  <p class="o-cmp__kicker">قارن الباقات</p>
  <h2>كل باقة، سطر بسطر</h2>
  <div class="o-cmp__card">
    <table class="o-cmp__table">
      <thead>
        <tr>
          <th class="o-cmp__corner" scope="col">الباقات</th>
          <th scope="col"><b>بداية</b><span class="o-cmp__price">49</span><small>ر.س في الشهر</small><a class="o-cmp__btn" href="#">اختر</a></th>
          <th scope="col"><span class="o-cmp__tag">الأكثر اختياراً</span><b>نمو</b><span class="o-cmp__price">129</span><small>ر.س في الشهر</small><a class="o-cmp__btn o-cmp__btn--go" href="#">اختر</a></th>
          <th scope="col"><b>أعمال</b><span class="o-cmp__price">299</span><small>ر.س في الشهر</small><a class="o-cmp__btn" href="#">اختر</a></th>
        </tr>
      </thead>
      <tbody>
        <tr class="o-cmp__group"><th scope="rowgroup">الفواتير</th><td></td><td></td><td></td></tr>
        <tr><th scope="row">فواتير في الشهر</th><td><strong>100</strong></td><td><strong>بلا حد</strong></td><td><strong>بلا حد</strong></td></tr>
        <tr><th scope="row">الفوترة الإلكترونية</th><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr><th scope="row">روابط الدفع</th><td><i class="o-cmp__no" role="img" aria-label="مو موجود"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr class="o-cmp__group"><th scope="rowgroup">المخزون</th><td></td><td></td><td></td></tr>
        <tr><th scope="row">الفروع</th><td><strong>1</strong></td><td><strong>3</strong></td><td><strong>بلا حد</strong></td></tr>
        <tr><th scope="row">تنبيهات المخزون</th><td><i class="o-cmp__no" role="img" aria-label="مو موجود"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr><th scope="row">نقل المخزون بين الفروع</th><td><i class="o-cmp__no" role="img" aria-label="مو موجود"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__no" role="img" aria-label="مو موجود"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr class="o-cmp__group"><th scope="rowgroup">الفريق</th><td></td><td></td><td></td></tr>
        <tr><th scope="row">أعضاء الفريق</th><td><strong>2</strong></td><td><strong>10</strong></td><td><strong>بلا حد</strong></td></tr>
        <tr><th scope="row">دخول المحاسب</th><td><i class="o-cmp__no" role="img" aria-label="مو موجود"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__no" role="img" aria-label="مو موجود"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="موجود"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr class="o-cmp__last"><th scope="row">المساعدة</th><td><strong>إيميل</strong></td><td><strong>محادثة</strong></td><td><strong>شخص لك</strong></td></tr>
      </tbody>
    </table>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-cmp">
  <p class="o-cmp__kicker">Compare plans</p>
  <h2>Every plan, line by line</h2>
  <div class="o-cmp__card">
    <table class="o-cmp__table">
      <thead>
        <tr>
          <th class="o-cmp__corner" scope="col">Plans</th>
          <th scope="col"><b>Starter</b><span class="o-cmp__price">49</span><small>SAR a month</small><a class="o-cmp__btn" href="#">Choose</a></th>
          <th scope="col"><span class="o-cmp__tag">Most chosen</span><b>Growth</b><span class="o-cmp__price">129</span><small>SAR a month</small><a class="o-cmp__btn o-cmp__btn--go" href="#">Choose</a></th>
          <th scope="col"><b>Business</b><span class="o-cmp__price">299</span><small>SAR a month</small><a class="o-cmp__btn" href="#">Choose</a></th>
        </tr>
      </thead>
      <tbody>
        <tr class="o-cmp__group"><th scope="rowgroup">Invoices</th><td></td><td></td><td></td></tr>
        <tr><th scope="row">Invoices a month</th><td><strong>100</strong></td><td><strong>Unlimited</strong></td><td><strong>Unlimited</strong></td></tr>
        <tr><th scope="row">E-invoices</th><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr><th scope="row">Payment links</th><td><i class="o-cmp__no" role="img" aria-label="Not included"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr class="o-cmp__group"><th scope="rowgroup">Stock</th><td></td><td></td><td></td></tr>
        <tr><th scope="row">Branches</th><td><strong>1</strong></td><td><strong>3</strong></td><td><strong>Unlimited</strong></td></tr>
        <tr><th scope="row">Stock alerts</th><td><i class="o-cmp__no" role="img" aria-label="Not included"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr><th scope="row">Move stock between branches</th><td><i class="o-cmp__no" role="img" aria-label="Not included"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__no" role="img" aria-label="Not included"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr class="o-cmp__group"><th scope="rowgroup">Team</th><td></td><td></td><td></td></tr>
        <tr><th scope="row">Team members</th><td><strong>2</strong></td><td><strong>10</strong></td><td><strong>Unlimited</strong></td></tr>
        <tr><th scope="row">Accountant access</th><td><i class="o-cmp__no" role="img" aria-label="Not included"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__no" role="img" aria-label="Not included"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 12h10"/></svg></i></td><td><i class="o-cmp__yes" role="img" aria-label="Included"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i></td></tr>
        <tr class="o-cmp__last"><th scope="row">Help</th><td><strong>Email</strong></td><td><strong>Chat</strong></td><td><strong>Your own contact</strong></td></tr>
      </tbody>
    </table>
  </div>
</section>
```

## CSS
```css
.o-cmp { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-cmp__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-cmp h2 { margin: 16px auto 0; font-size: clamp(28px, 4.2cqw, 44px); text-wrap: balance; }
.o-cmp__card { max-width: 940px; margin: 44px auto 0; padding: 8px 20px 20px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); }
.o-cmp__table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 15px; }
.o-cmp__table :is(th, td) { padding: 14px 12px; text-align: center; vertical-align: middle; }
.o-cmp__table :is(th, td):first-child { width: 34%; text-align: start; padding-inline-start: 4px; }
.o-cmp thead th { position: sticky; inset-block-start: 0; z-index: 1; padding-block: 34px 18px; border-block-end: 1px solid var(--o-line); background: color-mix(in srgb, var(--o-surface) 82%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); font-weight: 400; }
.o-cmp thead th b { display: block; font-size: 15px; font-weight: 600; }
.o-cmp__corner { color: var(--o-quiet); font-size: 13px; vertical-align: bottom !important; }
.o-cmp__price { display: block; margin-block-start: 6px; font-family: var(--o-font-head); font-size: 34px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-cmp thead small { display: block; margin-block-start: 4px; color: var(--o-quiet); font-size: 13px; }
.o-cmp__btn { display: flex; align-items: center; justify-content: center; max-width: 148px; min-height: 38px; margin: 14px auto 0; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); font-size: 14px; font-weight: 600; transition: border-color 0.2s ease, transform 0.15s ease; }
.o-cmp__btn:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); transform: translateY(-1px); }
.o-cmp__btn:active { transform: translateY(1px); }
.o-cmp__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-cmp__btn--go { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-cmp__btn--go:hover { border-color: transparent; }
.o-cmp__tag { position: absolute; inset-block-start: 9px; inset-inline-start: 50%; translate: -50% 0; padding: 3px 10px; border-radius: 999px; background: var(--o-text); color: var(--o-page); font-size: 13px; font-weight: 600; white-space: nowrap; }
.o-cmp__tag:dir(rtl) { translate: 50% 0; }
.o-cmp tbody :is(th, td) { border-block-end: 1px solid color-mix(in srgb, var(--o-line) 70%, transparent); }
.o-cmp tbody th { font-weight: 500; }
.o-cmp tbody tr:not(.o-cmp__group):hover > * { background-color: color-mix(in srgb, var(--o-text) 3%, transparent); }
.o-cmp__group > * { padding-block: 22px 8px !important; border-block-end-color: transparent !important; }
.o-cmp__group th { color: var(--o-quiet); font-size: 13px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
.o-cmp__last > * { border-block-end: 0 !important; }
.o-cmp strong { font-weight: 600; }
.o-cmp__yes, .o-cmp__no { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; vertical-align: middle; }
.o-cmp__yes { background: var(--o-soft); color: var(--o-brand); }
.o-cmp__no { color: color-mix(in srgb, var(--o-quiet) 70%, transparent); }
.o-cmp__table :is(th, td):nth-child(3) { position: relative; background-color: color-mix(in srgb, var(--o-text) 6%, var(--o-surface)); box-shadow: inset 1px 0 0 var(--o-line), inset -1px 0 0 var(--o-line); }
.o-cmp thead th:nth-child(3) { border-start-start-radius: var(--o-radius-m); border-start-end-radius: var(--o-radius-m); box-shadow: inset 1px 0 0 var(--o-line), inset -1px 0 0 var(--o-line), inset 0 1px 0 var(--o-line); background: color-mix(in srgb, var(--o-text) 6%, var(--o-surface)); }
.o-cmp thead th:nth-child(3)::after { content: ""; position: absolute; inset-block-start: 0; inset-inline: 32%; height: 3px; border-radius: 0 0 4px 4px; background: var(--o-brand); box-shadow: 0 0 12px 2px color-mix(in srgb, var(--o-brand) 45%, transparent); }
.o-cmp__last td:nth-child(3) { border-end-start-radius: var(--o-radius-m); border-end-end-radius: var(--o-radius-m); box-shadow: inset 1px 0 0 var(--o-line), inset -1px 0 0 var(--o-line), inset 0 -1px 0 var(--o-line); }
@media (prefers-reduced-motion: reduce) { .o-cmp__btn { transition: none; } }
@container (max-width: 640px) {
  .o-cmp { padding: 56px 12px; }
  .o-cmp__card { margin-block-start: 28px; padding: 4px 8px 10px; }
  .o-cmp__table { font-size: 13px; }
  .o-cmp__table :is(th, td) { padding: 12px 4px; }
  .o-cmp__table :is(th, td):first-child { width: 31%; }
  .o-cmp thead th b { font-size: 13.5px; }
  .o-cmp__price { font-size: 24px; }
  .o-cmp thead small { font-size: 13px; }
  .o-cmp__btn { display: none; }
  .o-cmp__tag { display: none; }
  .o-cmp thead th { padding-block: 24px 14px; }
  .o-cmp__group th { font-size: 13px; letter-spacing: 0.03em; }
}
```
