# Review card — بطاقة تقييم (`review-card`)

- **Category:** Reviews and trust / التقييمات والثقة (`trust`)
- **About (EN):** A customer review in a glass card stacked on the next one: the person and a "Verified buyer" tick, the stars, a short title and the review, what they bought, the store's reply, and a "Helpful" button that counts up when pressed. Use it on product pages, alone or in a row.
- **الوصف (AR):** تقييم عميل في بطاقة زجاج فوق اللي بعدها: الشخص وعلامة «مشتري مؤكد»، والنجوم، وعنوان قصير والتقييم، ووش اشترى، ورد المتجر، وزر «مفيد» يزيد العدد لما تضغطه. استخدمها في صفحات المنتجات، لحالها أو في صف.
- **Works with:** salla, zid
- **Goes well with:** `product-buy-box`, `trust-badges`, `product-grid`

## Prompt (EN)
A customer review card for a home tech store, in glass (see-through fill, blur, one-pixel light edge, soft shadow, large rounded corners) on a soft coloured backdrop, with the edge of a second card peeking out under it so it reads as one of many.
Top row: a round avatar with initials ("NA"), "Noura Alqahtani" with a small green tick and "Verified buyer".
Then five filled stars with the date "8 Nov" quietly beside them, a bold title "The quiet I was paying for", and the review in two short sentences that include one honest small downside. A big soft quote mark sits faintly in the top end corner.
Then a small chip with a tiny product picture: "Bought: Sada wireless headphones, Midnight".
Then the store's reply in a slightly tinted inset box with a thin line on its start side: "Zawiya replied" and one friendly line.
Bottom: a "Helpful (24)" pill built on a checkbox with a thumbs-up icon. When checked the pill fills with the brand colour, the thumb fills in with a small bounce, and the count becomes 25 (CSS :checked and :has, no script). Beside it a quiet "Report" text button.
On a phone the card fills the width.

## الـ Prompt (AR)
بطاقة تقييم عميل لمتجر أجهزة منزلية ذكية، من زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم، زوايا كبيرة مدوّرة) على خلفية ملوّنة ناعمة، وتحتها طرف بطاقة ثانية باين عشان تنقرا وحدة من كثير.
السطر الأول: صورة دائرية بالأحرف الأولى («ن ق»)، و«نورة القحطاني» وعلامة صح خضرا صغيرة و«مشتري مؤكد».
بعدها خمس نجوم معبّاة وجنبها التاريخ «8 نوفمبر» هادي، وعنوان عريض «الهدوء اللي دفعت عشانه»، والتقييم في جملتين قصيرة فيها عيب صغير صادق. علامة اقتباس كبيرة ناعمة باهتة في الزاوية العلوية من جهة النهاية.
بعدها حبّة صغيرة فيها صورة منتج صغيرة: «اشترت: سماعة صدى اللاسلكية، ليلي».
بعدها رد المتجر في مربع داخلي ملوّن شوي وعلى جهة البداية خط رفيع: «رد زاوية» وسطر ودود واحد.
تحت: حبّة «مفيد (24)» مبنية على checkbox بأيقونة إبهام. لما تنضغط تتعبّى الحبّة بلون الهوية، والإبهام يتعبّى بنطّة صغيرة، والعدد يصير 25 (CSS :checked و:has بدون سكربت). وجنبها زر نص هادي «بلّغ».
على الجوال البطاقة تاخذ العرض كله.

## Why It Works (EN)
- "Verified buyer" and the exact colour bought tell people this review is from someone who owns the product, which is what makes it count.
- A review that names one small downside reads as honest, and an honest review sells better than five perfect ones.
- The store's reply sits inside the card, so people see that someone answers before they ever need to ask.

## ليش يشتغل (AR)
- «مشتري مؤكد» واللون اللي اشتراه بالضبط يقولون للناس إن التقييم من أحد عنده المنتج، وهذا اللي يخليه يفرق.
- التقييم اللي يذكر عيب صغير ينقرا صادق، والتقييم الصادق يبيع أكثر من خمسة كاملة.
- رد المتجر داخل البطاقة، فالناس تشوف إن فيه أحد يرد قبل ما يحتاجون يسألون.

## HTML (AR — RTL)
```html
<div class="o-rev">
  <article class="o-rev__card">
    <svg class="o-rev__quote" viewBox="0 0 24 24" width="64" height="64" fill="currentColor" aria-hidden="true"><path d="M10 6C6.7 6.8 4 9.6 4 13.5V18h6v-6H7c0-2.3 1.4-3.6 3.4-4.2zM20 6c-3.3.8-6 3.6-6 7.5V18h6v-6h-3c0-2.3 1.4-3.6 3.4-4.2z"/></svg>
    <header class="o-rev__who">
      <span class="o-rev__face" aria-hidden="true">ن ق</span>
      <div>
        <h3>نورة القحطاني</h3>
        <p class="o-rev__ok"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>مشتري مؤكد</p>
      </div>
    </header>
    <div class="o-rev__meta"><p class="o-rev__stars" aria-label="5 من 5"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></p><time class="o-rev__date">8 نوفمبر</time></div>
    <h4>الهدوء اللي دفعت عشانه</h4>
    <p class="o-rev__body">ألبسها في المترو كل صباح وما أسمع إلا البودكاست، والبطارية تكمّل معي الأسبوع كله. بس العلبة كبيرة شوي على الشنطة الصغيرة.</p>
    <p class="o-rev__item"><i aria-hidden="true"><svg viewBox="0 0 120 120"><path class="o-rev__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="10" stroke-linecap="round"/><rect class="o-rev__d" x="12" y="58" width="29" height="46" rx="14"/><rect class="o-rev__d" x="79" y="58" width="29" height="46" rx="14"/></svg></i>اشترت: سماعة صدى اللاسلكية، ليلي</p>
    <div class="o-rev__reply">
      <p class="o-rev__from">رد زاوية</p>
      <p>شكراً يا نورة. فيه علبة سفر أنحف جاية الشهر الجاي، وبنرسل لك وحدة.</p>
    </div>
    <footer class="o-rev__foot">
      <label class="o-rev__help"><input type="checkbox" name="o-rev-help" id="o-rev-help"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10zM7 10l4-7a2.5 2.5 0 0 1 2.5 3L13 10h6a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 21H7"/></svg>مفيد <span class="o-rev__n">(24)</span><span class="o-rev__n2">(25)</span></label>
      <button class="o-rev__report" type="button">بلّغ</button>
    </footer>
  </article>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-rev">
  <article class="o-rev__card">
    <svg class="o-rev__quote" viewBox="0 0 24 24" width="64" height="64" fill="currentColor" aria-hidden="true"><path d="M10 6C6.7 6.8 4 9.6 4 13.5V18h6v-6H7c0-2.3 1.4-3.6 3.4-4.2zM20 6c-3.3.8-6 3.6-6 7.5V18h6v-6h-3c0-2.3 1.4-3.6 3.4-4.2z"/></svg>
    <header class="o-rev__who">
      <span class="o-rev__face" aria-hidden="true">NA</span>
      <div>
        <h3>Noura Alqahtani</h3>
        <p class="o-rev__ok"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Verified buyer</p>
      </div>
    </header>
    <div class="o-rev__meta"><p class="o-rev__stars" aria-label="5 out of 5"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></p><time class="o-rev__date">8 Nov</time></div>
    <h4>The quiet I was paying for</h4>
    <p class="o-rev__body">I wear them on the metro every morning and hear nothing but my podcast, and the battery lasts the whole week. The case is a little big for a small bag.</p>
    <p class="o-rev__item"><i aria-hidden="true"><svg viewBox="0 0 120 120"><path class="o-rev__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="10" stroke-linecap="round"/><rect class="o-rev__d" x="12" y="58" width="29" height="46" rx="14"/><rect class="o-rev__d" x="79" y="58" width="29" height="46" rx="14"/></svg></i>Bought: Sada wireless headphones, Midnight</p>
    <div class="o-rev__reply">
      <p class="o-rev__from">Zawiya replied</p>
      <p>Thank you, Noura. A slimmer travel case is coming next month, and we will send you one.</p>
    </div>
    <footer class="o-rev__foot">
      <label class="o-rev__help"><input type="checkbox" name="o-rev-help" id="o-rev-help"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4V10zM7 10l4-7a2.5 2.5 0 0 1 2.5 3L13 10h6a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 21H7"/></svg>Helpful <span class="o-rev__n">(24)</span><span class="o-rev__n2">(25)</span></label>
      <button class="o-rev__report" type="button">Report</button>
    </footer>
  </article>
</div>
```

## CSS
```css
.o-rev { display: grid; grid-template-columns: minmax(0, 480px); justify-content: center; padding: 56px 32px 72px; background: var(--o-backdrop); }
.o-rev__card { position: relative; display: grid; gap: 12px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-rev__card::after { content: ""; position: absolute; inset-inline: 18px; inset-block-end: -11px; height: 10px; border: 1px solid var(--o-edge); border-block-start: 0; border-radius: 0 0 var(--o-radius-l) var(--o-radius-l); background: color-mix(in srgb, var(--o-surface) 45%, transparent); }
.o-rev__quote { position: absolute; inset-block-start: 14px; inset-inline-end: 18px; color: color-mix(in srgb, var(--o-text) 7%, transparent); }
.o-rev__quote:dir(rtl) { transform: scaleX(-1); }
.o-rev__who { display: flex; align-items: center; gap: 12px; }
.o-rev__who div { flex: 1; min-width: 0; }
.o-rev__face { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 14px; font-weight: 700; }
.o-rev h3 { font-family: var(--o-font-body); font-size: 15.5px; font-weight: 600; letter-spacing: 0; }
.o-rev__ok { display: flex; align-items: center; gap: 5px; color: var(--o-ok); font-size: 13px; font-weight: 600; }
.o-rev__meta { display: flex; align-items: center; gap: 10px; margin-block-start: 4px; }
.o-rev__date { color: var(--o-quiet); font-size: 13px; }
.o-rev__stars { display: flex; gap: 2px; color: var(--o-text); }
.o-rev h4 { font-size: 18px; }
.o-rev__body { color: color-mix(in srgb, var(--o-text) 82%, var(--o-quiet)); font-size: 15px; line-height: 1.6; }
.o-rev__item { display: inline-flex; align-items: center; justify-self: start; gap: 8px; padding: 4px 12px 4px 4px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); color: var(--o-quiet); font-size: 13px; }
.o-rev__item:dir(rtl) { padding: 4px 4px 4px 12px; }
.o-rev__item i { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 8%, var(--o-surface))); }
.o-rev__item svg { width: 18px; height: 18px; }
.o-rev__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-rev__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-rev__reply { padding: 12px 14px; border-inline-start: 3px solid var(--o-brand); border-radius: 0 var(--o-radius-s) var(--o-radius-s) 0; background: color-mix(in srgb, var(--o-text) 5%, transparent); font-size: 14px; }
.o-rev__from { margin-block-end: 2px; font-weight: 600; }
.o-rev__reply:dir(rtl) { border-radius: var(--o-radius-s) 0 0 var(--o-radius-s); }
.o-rev__reply p:last-child { color: var(--o-quiet); }
.o-rev__foot { display: flex; align-items: center; gap: 8px; margin-block-start: 4px; }
.o-rev__help { position: relative; display: inline-flex; align-items: center; gap: 7px; min-height: 40px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); font-size: 14px; font-weight: 600; cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.15s ease; }
.o-rev__help:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-rev__help:active { transform: translateY(1px); }
.o-rev__help input { position: absolute; inset: 0; margin: 0; border-radius: inherit; appearance: none; cursor: pointer; }
.o-rev__help input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-rev__n { color: var(--o-quiet); font-weight: 500; }
.o-rev__n2 { display: none; font-weight: 500; }
.o-rev__help:has(:checked) { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-rev__help:has(:checked) svg { fill: currentColor; animation: o-rev-pop 0.3s ease; }
.o-rev__help:has(:checked) .o-rev__n { display: none; }
.o-rev__help:has(:checked) .o-rev__n2 { display: inline; }
@keyframes o-rev-pop { 50% { transform: scale(1.3) rotate(-8deg); } }
.o-rev__report { min-height: 40px; padding-inline: 12px; border: 0; border-radius: var(--o-radius-btn); background: none; color: var(--o-quiet); font: inherit; font-size: 14px; cursor: pointer; }
.o-rev__report:hover { color: var(--o-text); }
.o-rev__report:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-rev__help { transition: none; } .o-rev__help:has(:checked) svg { animation: none; } }
@container (max-width: 480px) {
  .o-rev { padding: 32px 12px 48px; }
  .o-rev__card { padding: 20px 18px; }
  .o-rev__help, .o-rev__report { min-height: 44px; }
}
```
