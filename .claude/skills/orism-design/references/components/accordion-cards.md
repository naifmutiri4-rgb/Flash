# FAQ cards — بطاقات الأسئلة (`accordion-cards`)

- **Category:** FAQ / الأسئلة (`faq`)
- **About (EN):** A store's delivery and returns questions as a grid of cards, each with its own icon, that open in place, and a glass strip at the end to track an order. Use it on a help page or under the product grid.
- **الوصف (AR):** أسئلة التوصيل والاسترجاع في المتجر على شكل شبكة بطاقات، لكل وحدة أيقونتها، تنفتح في مكانها، وفي الآخر شريط زجاج لتتبّع الطلب. استخدمه في صفحة المساعدة أو تحت شبكة المنتجات.
- **Works with:** salla, zid
- **Goes well with:** `big-footer`, `order-tracking`, `shipping-bar`

## Prompt (EN)
A store help section on a soft coloured backdrop: a small pill label "Delivery and returns", the heading "Before you order", one line under it, then six question cards in two columns that flow like a masonry (CSS columns), so an open card pushes down only its own column.
Each card is a details and summary pair (no script): a 40px rounded tile with a line icon (truck, tag, return arrow, card, shield, gift), the question in medium weight, and a small chevron at the end that turns over when the card opens. Closed cards are plain surfaces with a thin border and lift 1px on hover. An open card turns into glass (see-through fill, blur behind, one-pixel light edge, soft shadow), its icon tile fills with the brand colour, and the answer fades in under the question. The first card and the payment card are open.
Questions for a home tech store in Riyadh: when the order arrives (same day in Riyadh before 4 pm, two to four days elsewhere), what delivery costs (on us over 200 SAR), how returns work (14 days), how to pay (mada, Apple Pay, Visa, Mastercard), the warranty (one year), and the discount code ZAWIYA15.
Under the grid, a glass strip: a small box icon, "Waiting on an order? Track it with your order number", and a filled button "Track my order".
On a phone the cards go to one column and the strip stacks with the button full width.

## الـ Prompt (AR)
قسم مساعدة لمتجر على خلفية ملوّنة ناعمة: عنوان صغير في حبّة «التوصيل والاسترجاع»، وعنوان «قبل ما تطلب»، وسطر تحته، وبعدها ست بطاقات أسئلة في عمودين يمشون مثل الـ masonry (CSS columns)، فالبطاقة المفتوحة تنزّل عمودها بس.
كل بطاقة details وsummary (بدون سكربت): مربع مدوّر 40px فيه أيقونة خطوط (شاحنة، تاق، سهم رجوع، بطاقة، درع، هدية)، والسؤال بخط متوسط، وسهم صغير في الآخر ينقلب لما تنفتح البطاقة. البطاقات المسكّرة أسطح عادية بحد رفيع وترتفع 1px وقت المرور. البطاقة المفتوحة تصير زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم)، ومربع الأيقونة يتعبّى بلون الهوية، والجواب يظهر بتلاشي تحت السؤال. أول بطاقة وبطاقة الدفع مفتوحات.
الأسئلة لمتجر أجهزة منزلية في الرياض: متى يوصل الطلب (نفس اليوم في الرياض قبل 4 العصر، ومن يومين لأربعة في باقي المدن)، وكم التوصيل (علينا فوق 200 ر.س)، وكيف الاسترجاع (14 يوم)، وطرق الدفع (مدى، Apple Pay، Visa، Mastercard)، والضمان (سنة)، وكود الخصم ZAWIYA15.
تحت الشبكة شريط زجاج: أيقونة صندوق صغيرة، و«تنتظر طلب؟ تتبّعه برقم الطلب»، وزر معبّى «تتبّع طلبي».
على الجوال البطاقات تصير عمود واحد، والشريط ينرص والزر بعرض الشاشة.

## Why It Works (EN)
- Each card has an icon, so a buyer finds "returns" by its picture before reading the words.
- The cards open where they are, so the page doesn't jump and the other questions stay in view.
- The strip at the end answers the question behind most questions: "where is my order?".

## ليش يشتغل (AR)
- لكل بطاقة أيقونة، فالمشتري يلقى «الاسترجاع» من شكله قبل ما يقرأ الكلام.
- البطاقات تنفتح في مكانها، فالصفحة ما تنط والأسئلة الثانية تبقى قدامك.
- الشريط اللي في الآخر يجاوب السؤال اللي ورا أغلب الأسئلة: «وين طلبي؟».

## HTML (AR — RTL)
```html
<section class="o-qcard">
  <p class="o-qcard__kicker">التوصيل والاسترجاع</p>
  <h2>قبل ما تطلب</h2>
  <p class="o-qcard__lead">أكثر شي يسأل عنه المشترين في زاوية، في مكان واحد.</p>
  <div class="o-qcard__grid">
    <details class="o-qcard__item" open>
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></i><span>متى يوصل طلبي؟</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">اطلب قبل 4 العصر ويوصلك نفس اليوم في الرياض. باقي مدن السعودية تاخذ من يومين لأربعة أيام.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></i><span>كم سعر التوصيل؟</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">التوصيل علينا لأي طلب فوق 200 ر.س. وتحتها 25 ر.س لأي مكان في المملكة.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h11a5 5 0 0 1 0 10H9"/><path d="m8 4-4 4 4 4"/></svg></i><span>أقدر أرجّع شي؟</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">إيه، خلال 14 يوم وهو في كرتونه. نستلمه من بابك ونرجّع المبلغ لنفس البطاقة خلال 5 أيام عمل.</p>
    </details>
    <details class="o-qcard__item" open>
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h3"/></svg></i><span>وش طرق الدفع؟</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">مدى وApple Pay وVisa وMastercard. كل دفعة مشفّرة وما نحتفظ برقم بطاقتك أبد.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg></i><span>فيه ضمان؟</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">كل جهاز عليه ضمان سنة. إذا خرب شي راسلنا ونخلّص لك المطالبة.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8c2 0 6 1 6-1.5S14 4 12 8"/></svg></i><span>عندكم كود خصم؟</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">اكتب <span dir="ltr">ZAWIYA15</span> وقت الدفع وخذ خصم 15% على أول طلب.</p>
    </details>
  </div>
  <div class="o-qcard__track">
    <i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg></i>
    <p><b>تنتظر طلب؟</b> تتبّعه برقم الطلب.</p>
    <a class="o-qcard__btn" href="#">تتبّع طلبي</a>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-qcard">
  <p class="o-qcard__kicker">Delivery and returns</p>
  <h2>Before you order</h2>
  <p class="o-qcard__lead">The answers buyers ask Zawiya for most, in one place.</p>
  <div class="o-qcard__grid">
    <details class="o-qcard__item" open>
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></i><span>When will my order arrive?</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">Order before 4 pm and it reaches you the same day in Riyadh. Everywhere else in Saudi Arabia takes two to four days.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></i><span>How much is delivery?</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">Delivery is on us for any order over 200 SAR. Under that it is 25 SAR anywhere in the country.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h11a5 5 0 0 1 0 10H9"/><path d="m8 4-4 4 4 4"/></svg></i><span>Can I return something?</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">Yes, within 14 days in its box. We pick it up from your door and refund the same card within 5 working days.</p>
    </details>
    <details class="o-qcard__item" open>
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h3"/></svg></i><span>How can I pay?</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">mada, Apple Pay, Visa and Mastercard. Every payment is encrypted and we never keep your card number.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg></i><span>Is there a warranty?</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">Every device has a one year warranty. If something stops working, message us and we handle the claim for you.</p>
    </details>
    <details class="o-qcard__item">
      <summary><i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8c2 0 6 1 6-1.5S14 4 12 8"/></svg></i><span>Do you have a discount code?</span><svg class="o-qcard__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <p class="o-qcard__a">Write <span dir="ltr">ZAWIYA15</span> at checkout for 15% off your first order.</p>
    </details>
  </div>
  <div class="o-qcard__track">
    <i class="o-qcard__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg></i>
    <p><b>Waiting on an order?</b> Track it with your order number.</p>
    <a class="o-qcard__btn" href="#">Track my order</a>
  </div>
</section>
```

## CSS
```css
.o-qcard { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-qcard__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-qcard h2 { margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); text-wrap: balance; }
.o-qcard__lead { max-width: 32em; margin: 12px auto 0; color: var(--o-quiet); font-size: 17px; }
.o-qcard__grid { columns: 2; column-gap: 14px; max-width: 940px; margin: 44px auto 0; text-align: start; }
.o-qcard__item { break-inside: avoid; margin-block-end: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); transition: transform 0.2s ease, box-shadow 0.25s ease, background-color 0.25s ease, border-color 0.25s ease; }
.o-qcard__item:not([open]):hover { transform: translateY(-1px); box-shadow: 0 8px 20px -14px color-mix(in srgb, var(--o-text) 45%, transparent); }
.o-qcard__item summary { display: flex; align-items: center; gap: 14px; min-height: 72px; padding: 14px 18px; border-radius: inherit; font-size: 16px; font-weight: 600; cursor: pointer; list-style: none; }
.o-qcard__item summary::-webkit-details-marker { display: none; }
.o-qcard__item summary:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-qcard__item summary span { flex: 1; }
.o-qcard__icon { display: grid; flex: none; place-items: center; width: 40px; height: 40px; border-radius: var(--o-radius-m); background: var(--o-soft); color: var(--o-brand); transition: background-color 0.25s ease, color 0.25s ease; }
.o-qcard__chev { flex: none; color: var(--o-quiet); transition: transform 0.3s cubic-bezier(0.3, 1.3, 0.5, 1); }
.o-qcard__item[open] { border-color: var(--o-edge); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-qcard__item[open] .o-qcard__icon { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-qcard__item[open] .o-qcard__chev { transform: rotate(180deg); color: var(--o-text); }
.o-qcard__a { padding: 0 18px 20px; padding-inline-start: 72px; color: var(--o-quiet); font-size: 15px; line-height: 1.6; text-wrap: pretty; }
.o-qcard__a span { color: var(--o-text); font-weight: 600; }
.o-qcard__item[open] .o-qcard__a { animation: o-qcard-in 0.3s ease both; }
@keyframes o-qcard-in { from { opacity: 0; transform: translateY(-4px); } }
.o-qcard__track { display: flex; align-items: center; gap: 14px; max-width: 940px; margin: 6px auto 0; padding: 12px 12px 12px 16px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); text-align: start; }
.o-qcard__track:dir(rtl) { padding: 12px 16px 12px 12px; }
.o-qcard__track p { flex: 1; color: var(--o-quiet); font-size: 15px; }
.o-qcard__track b { color: var(--o-text); font-weight: 600; }
.o-qcard__btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding-inline: 20px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; white-space: nowrap; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-qcard__btn:hover { transform: translateY(-1px); }
.o-qcard__btn:active { transform: translateY(1px); }
.o-qcard__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-qcard__item, .o-qcard__icon, .o-qcard__chev, .o-qcard__btn { transition: none; } .o-qcard__item[open] .o-qcard__a { animation: none; } }
@container (max-width: 720px) {
  .o-qcard { padding: 56px 16px; }
  .o-qcard__grid { columns: 1; margin-block-start: 32px; }
  .o-qcard__item { margin-block-end: 10px; }
  .o-qcard__item summary { min-height: 64px; padding-inline: 14px; font-size: 15.5px; }
  .o-qcard__a { padding-inline: 14px; }
  .o-qcard__track, .o-qcard__track:dir(rtl) { flex-wrap: wrap; padding: 16px; }
  .o-qcard__track p { flex-basis: calc(100% - 60px); }
  .o-qcard__btn { flex-basis: 100%; }
}
```
