# Featured testimonial — رأي عميل مميّز (`big-quote`)

- **Category:** Testimonials / آراء العملاء (`testimonials`)
- **About (EN):** One customer's words set large in the middle of the page, the key phrase lit, a metal ring round their avatar and three numbers from their shop under it. Use it when one story says more than a row of reviews.
- **الوصف (AR):** كلام عميل واحد بخط كبير في نص الصفحة، والجملة المهمة مضوّية، وحلقة معدن حول صورته، وتحتها ثلاث أرقام من متجره. استخدمه لما تكون قصة وحدة تقول أكثر من صف آراء.
- **Works with:** salla, zid
- **Goes well with:** `testimonial-trio`, `stats-band`, `closing-band`

## Prompt (EN)
A featured testimonial section on a soft coloured backdrop, everything centred. At the top a large quotation mark drawn as an SVG in a quiet tone. Then the quote in the headline font at about 34px, balanced over three lines: "I used to close the day with a calculator and three WhatsApp groups. Now the report is waiting on my phone before I leave the shop." The words "the report is waiting on my phone" sit on a soft highlighter band in the brand tint.
Under it, the person: a 64px round avatar with her initials in white on a gradient, wrapped in a 2px metal ring (a conic gradient of light and dark that turns slowly with an animated @property angle, stopped under reduced motion), her name "Noura Alqahtani" and "Owner of three gift shops in Riyadh".
Under that, a glass bar (see-through fill, blur behind, one-pixel light edge) with three numbers split by thin lines: "2 min" to close the day, "3 branches" in one report, "1,200" invoices a month.
On a phone the quote drops to about 24px and the three numbers stack.

## الـ Prompt (AR)
قسم رأي عميل مميّز على خلفية ملوّنة ناعمة، وكل شي في الوسط. فوق علامة اقتباس كبيرة مرسومة SVG بلون هادي. بعدها الرأي بخط العناوين تقريباً 34px، موزّع على ثلاث سطور: «كنت أقفل اليوم بآلة حاسبة وثلاث قروبات واتساب. الحين التقرير ينتظرني في جوالي قبل ما أطلع من المحل.» والكلمات «التقرير ينتظرني في جوالي» فوق شريط تظليل ناعم بلون الهوية الفاتح.
تحته صاحبة الرأي: صورة دائرية 64px فيها حروفها الأولى بالأبيض على تدرّج، وحولها حلقة معدن عرضها 2px (تدرّج دائري conic بين فاتح وغامق يدور على مهل بزاوية @property متحركة، ويوقف لما تكون الحركة مطفية)، واسمها «نورة القحطاني» و«صاحبة ثلاث محلات هدايا في الرياض».
تحتها شريط زجاج (تعبئة شفافة، ضباب وراه، حافة ضو بعرض بكسل) فيه ثلاث أرقام بينها خطوط رفيعة: «دقيقتين» لقفل اليوم، و«3 فروع» في تقرير واحد، و«1,200» فاتورة في الشهر.
على الجوال يصغر الرأي لحوالي 24px والأرقام الثلاثة تنرص فوق بعض.

## Why It Works (EN)
- One quote, large, gets read in full; five small ones get skimmed.
- The phrase that sells is lit like a highlighter, so a person who only glances still takes it away.
- The numbers under the quote turn a nice sentence into a result someone can measure against their own shop.

## ليش يشتغل (AR)
- رأي واحد بخط كبير ينقرأ كامل؛ خمسة صغار يتصفّحهم الواحد بسرعة.
- الجملة اللي تبيع مضوّية مثل قلم التظليل، فحتى اللي يطالع بسرعة ياخذها معه.
- الأرقام اللي تحت الرأي تحوّل جملة حلوة لنتيجة يقيسها الواحد على متجره.

## HTML (AR — RTL)
```html
<section class="o-quote">
  <figure class="o-quote__fig">
    <svg class="o-quote__mark" viewBox="0 0 48 36" width="48" height="36" fill="currentColor" aria-hidden="true"><path d="M0 36V22C0 9.5 6.5 2 19 0l2 5.5C13.5 7.5 10 12 10 18h9v18zm27 0V22C27 9.5 33.5 2 46 0l2 5.5C40.5 7.5 37 12 37 18h9v18z"/></svg>
    <blockquote>كنت أقفل اليوم بآلة حاسبة وثلاث قروبات واتساب. الحين <mark>التقرير ينتظرني في جوالي</mark> قبل ما أطلع من المحل.</blockquote>
    <figcaption>
      <span class="o-quote__av" aria-hidden="true"><span>ن ق</span></span>
      <b>نورة القحطاني</b>
      <small>صاحبة ثلاث محلات هدايا في الرياض</small>
    </figcaption>
  </figure>
  <dl class="o-quote__stats">
    <div><dt>دقيقتين</dt><dd>لقفل اليوم، بعد ما كانت 40</dd></div>
    <div><dt>3 فروع</dt><dd>في تقرير يومي واحد</dd></div>
    <div><dt>1,200</dt><dd>فاتورة تنرسل في الشهر</dd></div>
  </dl>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-quote">
  <figure class="o-quote__fig">
    <svg class="o-quote__mark" viewBox="0 0 48 36" width="48" height="36" fill="currentColor" aria-hidden="true"><path d="M0 36V22C0 9.5 6.5 2 19 0l2 5.5C13.5 7.5 10 12 10 18h9v18zm27 0V22C27 9.5 33.5 2 46 0l2 5.5C40.5 7.5 37 12 37 18h9v18z"/></svg>
    <blockquote>I used to close the day with a calculator and three WhatsApp groups. Now <mark>the report is waiting on my phone</mark> before I leave the shop.</blockquote>
    <figcaption>
      <span class="o-quote__av" aria-hidden="true"><span>NA</span></span>
      <b>Noura Alqahtani</b>
      <small>Owner of three gift shops in Riyadh</small>
    </figcaption>
  </figure>
  <dl class="o-quote__stats">
    <div><dt>2 min</dt><dd>to close the day, down from 40</dd></div>
    <div><dt>3 branches</dt><dd>in one daily report</dd></div>
    <div><dt>1,200</dt><dd>invoices sent a month</dd></div>
  </dl>
</section>
```

## CSS
```css
@property --o-quote-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-quote { display: grid; justify-items: center; gap: 44px; padding: 88px 40px; background: var(--o-backdrop); text-align: center; }
.o-quote__fig { display: grid; justify-items: center; gap: 28px; max-width: 760px; margin: 0; }
.o-quote__mark { color: color-mix(in srgb, var(--o-text) 22%, transparent); }
.o-quote blockquote { margin: 0; font-family: var(--o-font-head); font-size: clamp(24px, 3.6cqw, 34px); font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.3; text-wrap: balance; }
.o-quote mark { padding-inline: 4px; border-radius: 6px; background: linear-gradient(transparent 60%, color-mix(in srgb, var(--o-brand) 16%, transparent) 60%); color: inherit; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.o-quote figcaption { display: grid; justify-items: center; gap: 4px; }
.o-quote figcaption b { margin-block-start: 10px; font-size: 16px; font-weight: 600; }
.o-quote figcaption small { color: var(--o-quiet); font-size: 14.5px; }
.o-quote__av { position: relative; display: grid; place-items: center; width: 72px; height: 72px; border-radius: 50%; }
.o-quote__av span { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); color: var(--o-on-brand); font-size: 20px; font-weight: 700; box-shadow: 0 10px 24px -10px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-quote__av::before { content: ""; position: absolute; inset: 0; padding: 2px; border-radius: 50%; background: conic-gradient(from var(--o-quote-a), var(--o-page), color-mix(in srgb, var(--o-text) 80%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)); -webkit-mask: linear-gradient(var(--o-text) 0 0) content-box, linear-gradient(var(--o-text) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--o-text) 0 0) content-box exclude, linear-gradient(var(--o-text) 0 0); animation: o-quote-turn 7s linear infinite; }
@keyframes o-quote-turn { to { --o-quote-a: 360deg; } }
.o-quote__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; max-width: 720px; margin: 0; padding: 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-quote__stats div { display: grid; gap: 4px; padding: 16px 12px; }
.o-quote__stats div + div { border-inline-start: 1px solid var(--o-line); }
.o-quote__stats dt { font-family: var(--o-font-head); font-size: 26px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); font-variant-numeric: tabular-nums; }
.o-quote__stats dd { margin: 0; color: var(--o-quiet); font-size: 13.5px; }
@media (prefers-reduced-motion: reduce) { .o-quote__av::before { animation: none; } }
@container (max-width: 640px) {
  .o-quote { gap: 32px; padding: 64px 18px; }
  .o-quote__fig { gap: 22px; }
  .o-quote__mark { width: 36px; height: 27px; }
  .o-quote__stats { grid-template-columns: minmax(0, 1fr); max-width: 360px; padding: 4px 16px; }
  .o-quote__stats div { grid-template-columns: auto 1fr; align-items: baseline; gap: 12px; padding: 14px 4px; text-align: start; }
  .o-quote__stats div + div { border-inline-start: 0; border-block-start: 1px solid var(--o-line); }
  .o-quote__stats dt { font-size: 22px; }
}
```
