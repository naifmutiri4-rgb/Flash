# Order summary — ملخّص الطلب (`order-summary`)

- **Category:** Cart and checkout / السلة وإتمام الطلب (`cart`)
- **About (EN):** A glass order summary for checkout: the products as small stacked pictures, the subtotal, the code's discount, delivery on us, the total, and a metal-ringed "Pay" button with the ways to pay under it. Use it beside the checkout form.
- **الوصف (AR):** ملخّص طلب من زجاج لصفحة الدفع: المنتجات كصور صغيرة فوق بعض، والمجموع، وخصم الكود، والتوصيل علينا، والإجمالي، وزر «ادفع» بحلقة معدن وتحته طرق الدفع. استخدمه جنب نموذج الدفع.
- **Works with:** salla, zid
- **Goes well with:** `cart-lines`, `discount-code`, `checkout-steps`, `trust-badges`

## Prompt (EN)
An order summary card for a home tech store's checkout, in glass (see-through fill, blur, one-pixel light edge, soft shadow, large rounded corners) on a soft coloured backdrop.
Top: the heading "Order summary" and a quiet "Edit cart" link on the end side. Under it, three small rounded product pictures overlapping like a stack (each a soft lit stage with a flat drawing: headphones, a lamp, a power bank), and beside them "3 items" with the names in one quiet line.
Then the money lines, each with the label on the start side and the amount on the end side: Subtotal 767 SAR; Discount with a small chip showing the code "ZAWIYA15" and the amount "−115" in green; Delivery "On us" in green; a quiet line "Includes 85 SAR VAT".
A divider, then "Total" with "652 SAR" big and heavy, and a small green line "You save 115 SAR on this order".
Then one full-width button "Pay 652 SAR" with a lock icon: filled with the brand colour, a light line on its top edge, a soft coloured shadow, and a 2px chrome ring that turns slowly (conic gradient, animated @property angle, stopped when reduced motion is on). It lifts 1px on hover and drops 1px on press.
Under it, small pills for the ways to pay: mada, Apple Pay, Visa, Mastercard. On a phone the card fills the width.

## الـ Prompt (AR)
بطاقة ملخّص طلب لصفحة الدفع في متجر أجهزة منزلية ذكية، من زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم، زوايا كبيرة مدوّرة) على خلفية ملوّنة ناعمة.
فوق: عنوان «ملخّص الطلب» ورابط هادي «عدّل السلة» في جهة النهاية. تحته ثلاث صور منتجات صغيرة مدوّرة فوق بعض شوي (كل وحدة منصّة مضاءة ناعمة ورسمة مسطّحة: سماعة، مصباح، شاحن)، وجنبها «3 منتجات» والأسماء في سطر هادي.
بعدها أسطر المبالغ، الاسم في جهة البداية والمبلغ في جهة النهاية: المجموع 767 ر.س؛ الخصم مع حبّة صغيرة فيها الكود «ZAWIYA15» والمبلغ «−115» بالأخضر؛ التوصيل «علينا» بالأخضر؛ وسطر هادي «شامل ضريبة 85 ر.س».
خط فاصل، وبعده «الإجمالي» و«652 ر.س» كبير وثقيل، وسطر أخضر صغير «وفّرت 115 ر.س في هالطلب».
بعدها زر واحد بعرض البطاقة «ادفع 652 ر.س» بأيقونة قفل: معبّى بلون الهوية، فوقه خط ضو، وتحته ظل ملوّن ناعم، وحوله حلقة كروم عرضها 2px تدور على مهل (تدرّج conic بزاوية @property متحركة، توقف لما تكون الحركة مطفية). يرتفع 1px وقت المرور وينزل 1px وقت الضغط.
تحته حبوب صغيرة لطرق الدفع: مدى، Apple Pay، Visa، Mastercard. على الجوال البطاقة تاخذ العرض كله.

## Why It Works (EN)
- Every saving is green and sits on its own line, so people see the code worked before they see the total.
- The pay button repeats the exact amount, so nobody wonders what they are about to be charged.
- The ways to pay sit right under the button, which answers "can I use mada?" at the moment it matters.

## ليش يشتغل (AR)
- كل توفير بالأخضر وفي سطر لحاله، فالناس تشوف إن الكود اشتغل قبل ما تشوف الإجمالي.
- زر الدفع يكرر المبلغ بالضبط، فمحد يتساءل كم بينخصم منه.
- طرق الدفع تحت الزر مباشرة، وهذا يجاوب «أقدر أدفع بمدى؟» في اللحظة اللي تفرق.

## HTML (AR — RTL)
```html
<div class="o-osum">
  <section class="o-osum__card" aria-label="ملخّص الطلب">
    <header class="o-osum__head">
      <h2>ملخّص الطلب</h2>
      <a href="#">عدّل السلة</a>
    </header>
    <div class="o-osum__items">
      <div class="o-osum__stack" aria-hidden="true">
        <span><svg viewBox="0 0 120 120"><path class="o-osum__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-osum__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-osum__d" x="79" y="60" width="27" height="44" rx="13"/></svg></span>
        <span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-osum__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-osum__d" d="M32 64h56L75 24H45z"/></svg></span>
        <span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-osum__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></span>
      </div>
      <div>
        <p class="o-osum__count">3 منتجات</p>
        <p class="o-osum__names">سماعة صدى، مصباح نور، شاحن طاقة</p>
      </div>
    </div>
    <dl class="o-osum__lines">
      <div><dt>المجموع</dt><dd>767 ر.س</dd></div>
      <div class="o-osum__save"><dt>الخصم <span class="o-osum__code">ZAWIYA15</span></dt><dd><span dir="ltr">−115</span> ر.س</dd></div>
      <div class="o-osum__save"><dt>التوصيل</dt><dd>علينا</dd></div>
      <div class="o-osum__vat"><dt>شامل الضريبة</dt><dd>85 ر.س</dd></div>
    </dl>
    <div class="o-osum__total">
      <p>الإجمالي</p>
      <p><b>652</b> ر.س</p>
    </div>
    <p class="o-osum__saved"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>وفّرت 115 ر.س في هالطلب</p>
    <a class="o-osum__pay" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>ادفع 652 ر.س</a>
    <ul class="o-osum__ways" aria-label="طرق الدفع">
      <li>مدى</li>
      <li>Apple Pay</li>
      <li>Visa</li>
      <li>Mastercard</li>
    </ul>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-osum">
  <section class="o-osum__card" aria-label="Order summary">
    <header class="o-osum__head">
      <h2>Order summary</h2>
      <a href="#">Edit cart</a>
    </header>
    <div class="o-osum__items">
      <div class="o-osum__stack" aria-hidden="true">
        <span><svg viewBox="0 0 120 120"><path class="o-osum__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-osum__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-osum__d" x="79" y="60" width="27" height="44" rx="13"/></svg></span>
        <span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-osum__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-osum__d" d="M32 64h56L75 24H45z"/></svg></span>
        <span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-osum__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></span>
      </div>
      <div>
        <p class="o-osum__count">3 items</p>
        <p class="o-osum__names">Sada headphones, Noor lamp, Taqa power bank</p>
      </div>
    </div>
    <dl class="o-osum__lines">
      <div><dt>Subtotal</dt><dd>767 SAR</dd></div>
      <div class="o-osum__save"><dt>Discount <span class="o-osum__code">ZAWIYA15</span></dt><dd><span dir="ltr">−115</span> SAR</dd></div>
      <div class="o-osum__save"><dt>Delivery</dt><dd>On us</dd></div>
      <div class="o-osum__vat"><dt>Includes VAT</dt><dd>85 SAR</dd></div>
    </dl>
    <div class="o-osum__total">
      <p>Total</p>
      <p><b>652</b> SAR</p>
    </div>
    <p class="o-osum__saved"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>You save 115 SAR on this order</p>
    <a class="o-osum__pay" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Pay 652 SAR</a>
    <ul class="o-osum__ways" aria-label="Ways to pay">
      <li>mada</li>
      <li>Apple Pay</li>
      <li>Visa</li>
      <li>Mastercard</li>
    </ul>
  </section>
</div>
```

## CSS
```css
@property --o-osum-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-osum { display: grid; grid-template-columns: minmax(0, 440px); justify-content: center; align-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-osum__card { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; width: 100%; max-width: 440px; padding: 26px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-osum__head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.o-osum h2 { font-size: 21px; }
.o-osum__head a { color: var(--o-quiet); font-size: 14px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.o-osum__head a:hover { color: var(--o-text); }
.o-osum__items { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 55%, transparent); }
.o-osum__stack { display: flex; flex: none; }
.o-osum__stack span { display: grid; place-items: center; width: 46px; height: 46px; border: 2px solid var(--o-surface); border-radius: var(--o-radius-s); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 7%, var(--o-surface)) 80%); box-shadow: 0 4px 10px -6px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-osum__stack span + span { margin-inline-start: -12px; }
.o-osum__stack svg { width: 30px; height: 30px; }
.o-osum__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-osum__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-osum__bolt { fill: var(--o-surface); }
.o-osum__count { font-size: 14.5px; font-weight: 600; }
.o-osum__items > div:last-child { min-width: 0; }
.o-osum__names { overflow: hidden; color: var(--o-quiet); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.o-osum__lines { display: grid; gap: 12px; margin: 0; font-size: 15px; }
.o-osum__lines div { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.o-osum__lines dt { display: flex; align-items: center; gap: 8px; color: var(--o-quiet); }
.o-osum__lines dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-osum__save dd { color: var(--o-ok); }
.o-osum__code { padding: 3px 8px; border: 1px dashed color-mix(in srgb, var(--o-ok) 60%, transparent); border-radius: 6px; background: color-mix(in srgb, var(--o-ok) 10%, transparent); color: var(--o-ok); font-size: 12.5px; font-weight: 600; letter-spacing: 0.04em; }
.o-osum__vat { font-size: 13.5px; }
.o-osum__vat dd { color: var(--o-quiet); font-weight: 500; }
.o-osum__total { display: flex; align-items: baseline; justify-content: space-between; padding-block-start: 16px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 15px; font-weight: 600; }
.o-osum__total p:first-child { color: var(--o-text); font-size: 17px; }
.o-osum__total b { color: var(--o-text); font-family: var(--o-font-head); font-size: 34px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-osum__saved { display: flex; align-items: center; gap: 7px; margin-block-start: -8px; color: var(--o-ok); font-size: 13.5px; font-weight: 600; }
.o-osum__pay { display: flex; align-items: center; justify-content: center; gap: 9px; min-height: 54px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(var(--o-brand), var(--o-brand)) padding-box, conic-gradient(from var(--o-osum-a), var(--o-page), color-mix(in srgb, var(--o-text) 70%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-on-brand); font-size: 16px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); animation: o-osum-turn 6s linear infinite; transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-osum__pay:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-osum__pay:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
@keyframes o-osum-turn { to { --o-osum-a: 360deg; } }
.o-osum__ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.o-osum__ways li { padding: 4px 10px; border: 1px solid var(--o-line); border-radius: 6px; background: var(--o-surface); color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-osum :where(a):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-osum__pay { animation: none; transition: none; } }
@container (max-width: 480px) { .o-osum { padding: 28px 12px; } .o-osum__card { padding: 20px 16px; } }
```
