# How it works — كيف يشتغل (`steps-row`)

- **Category:** How it works / كيف تشتغل (`steps`)
- **About (EN):** Three steps on a line that lights up from one step to the next, each with how long it takes, a short title and one line. Use it when people need to see that starting is quick before they sign up.
- **الوصف (AR):** ثلاث خطوات على خط يضوي من خطوة للثانية، كل وحدة معها كم تاخذ وقت وعنوان قصير وسطر. استخدمه لما يحتاج الناس يشوفون إن البداية سريعة قبل ما يسجّلون.
- **Works with:** salla, zid
- **Goes well with:** `hero-numbers`, `bento-features`, `faq-list`

## Prompt (EN)
A "how it works" section for a software product called Sijill, on a soft coloured backdrop.
Centred on top: a small glass pill "How it works" and a heading "From sign-up to your first invoice in ten minutes".
Then three steps in a row joined by a thin line. Each step has a round marker on the line: the first is filled with the brand colour and shows a check, the second is glass with a brand ring and a soft pulsing glow (the current step), the third is plain glass with its number. The line is lit in the brand colour from the first marker to the second and stays quiet after it; a short shimmer of light runs along the whole line every few seconds (it stops when reduced motion is on). In Arabic everything runs right to left.
Under each marker a glass card (see-through fill, blur behind, one-pixel light edge): a small time chip ("2 min", "5 min", "3 min"), a bold title ("Add your shop", "Bring in your products", "Send your first invoice") and one quiet line.
Under the steps, centred: a filled "Start now" button with a faint light line on its top edge and a soft coloured shadow (lifts 1px on hover, drops 1px on press).
On a phone the steps stack: the line runs down the start side with the markers on it and the cards beside them.

## الـ Prompt (AR)
قسم «كيف يشتغل» لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة.
فوق في النص: حبّة زجاج صغيرة «كيف يشتغل» وعنوان «من التسجيل لأول فاتورة في عشر دقايق».
بعدها ثلاث خطوات في صف يربطها خط رفيع. كل خطوة لها علامة دائرية على الخط: الأولى معبّاة بلون الهوية وفيها علامة صح، والثانية زجاج حولها حلقة بلون الهوية وضو ناعم ينبض (الخطوة الحالية)، والثالثة زجاج عادي فيها رقمها. الخط مضوي بلون الهوية من العلامة الأولى للثانية وهادي بعدها؛ وكل كم ثانية يمشي على الخط كله لمعة ضو قصيرة (توقف لما تكون الحركة مطفية). وفي العربي كل شي يمشي من اليمين لليسار.
تحت كل علامة بطاقة زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل): قطعة وقت صغيرة («دقيقتين»، «5 دقايق»، «3 دقايق»)، وعنوان عريض («ضيف متجرك»، «دخّل منتجاتك»، «أرسل أول فاتورة») وسطر هادي.
تحت الخطوات في النص: زر «ابدأ الحين» معبّى فوقه خط ضو خفيف وتحته ظل ملوّن ناعم (يرتفع 1px وقت المرور وينزل 1px وقت الضغط).
على الجوال تنرص الخطوات: الخط ينزل على جهة البداية والعلامات عليه والبطاقات جنبها.

## Why It Works (EN)
- The minutes on each step add up to the promise in the heading, so "ten minutes" is something people can check.
- The line lights up to the current step, so the row reads as progress you are already part of, not a list of chores.
- One button after the last step turns "that looks easy" into the first step straight away.

## ليش يشتغل (AR)
- الدقايق على كل خطوة مجموعها نفس الوعد اللي في العنوان، فـ«عشر دقايق» شي يقدر الواحد يتأكد منه.
- الخط يضوي لين الخطوة الحالية، فالصف ينقرأ كتقدّم أنت جزء منه، مو قائمة مهام.
- زر واحد بعد آخر خطوة يحوّل «شكلها سهلة» لأول خطوة على طول.

## HTML (AR — RTL)
```html
<section class="o-steps">
  <p class="o-steps__kicker">كيف يشتغل</p>
  <h2>من التسجيل لأول فاتورة في عشر دقايق</h2>
  <ol class="o-steps__list">
    <li class="is-done">
      <span class="o-steps__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>
      <div class="o-steps__card">
        <span class="o-steps__time">دقيقتين</span>
        <h3>ضيف متجرك</h3>
        <p>اسم المتجر والرقم الضريبي والشعار، عشان كل فاتورة تطلع باسمك من أول يوم.</p>
      </div>
    </li>
    <li class="is-now" aria-current="step">
      <span class="o-steps__dot">2</span>
      <div class="o-steps__card">
        <span class="o-steps__time">5 دقايق</span>
        <h3>دخّل منتجاتك</h3>
        <p>ارفع قائمتك من Excel أو ضيفها وحدة وحدة، بأسعارها ومخزونها.</p>
      </div>
    </li>
    <li>
      <span class="o-steps__dot">3</span>
      <div class="o-steps__card">
        <span class="o-steps__time">3 دقايق</span>
        <h3>أرسل أول فاتورة</h3>
        <p>اختر العميل، وضيف المنتجات، وأرسلها بالواتساب أو الإيميل.</p>
      </div>
    </li>
  </ol>
  <a class="o-steps__go" href="#">ابدأ الحين</a>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-steps">
  <p class="o-steps__kicker">How it works</p>
  <h2>From sign-up to your first invoice in ten minutes</h2>
  <ol class="o-steps__list">
    <li class="is-done">
      <span class="o-steps__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>
      <div class="o-steps__card">
        <span class="o-steps__time">2 min</span>
        <h3>Add your shop</h3>
        <p>Shop name, VAT number and logo, so every invoice looks like yours from day one.</p>
      </div>
    </li>
    <li class="is-now" aria-current="step">
      <span class="o-steps__dot">2</span>
      <div class="o-steps__card">
        <span class="o-steps__time">5 min</span>
        <h3>Bring in your products</h3>
        <p>Upload your list from Excel or add them one by one, with prices and stock.</p>
      </div>
    </li>
    <li>
      <span class="o-steps__dot">3</span>
      <div class="o-steps__card">
        <span class="o-steps__time">3 min</span>
        <h3>Send your first invoice</h3>
        <p>Pick a customer, add the items and send it by WhatsApp or email.</p>
      </div>
    </li>
  </ol>
  <a class="o-steps__go" href="#">Start now</a>
</section>
```

## CSS
```css
@property --o-steps-x { syntax: "<percentage>"; inherits: false; initial-value: -30%; }
.o-steps { --o-steps-dot: 48px; padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-steps__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-steps h2 { max-width: 16em; margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); letter-spacing: -0.03em; text-wrap: balance; }
.o-steps h2:dir(rtl) { letter-spacing: 0; line-height: 1.25; }
.o-steps__list { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; max-width: 980px; margin: 52px auto 0; }
.o-steps__list::before, .o-steps__list::after { content: ""; position: absolute; inset-block-start: calc(var(--o-steps-dot) / 2 - 1px); inset-inline: 16.66%; height: 2px; border-radius: 2px; }
.o-steps__list::before { background: linear-gradient(90deg, var(--o-brand) 0 50%, color-mix(in srgb, var(--o-text) 14%, transparent) 50% 100%); box-shadow: 0 0 12px color-mix(in srgb, var(--o-brand) 30%, transparent); }
.o-steps__list:dir(rtl)::before { background: linear-gradient(270deg, var(--o-brand) 0 50%, color-mix(in srgb, var(--o-text) 14%, transparent) 50% 100%); }
.o-steps__list::after { background: linear-gradient(90deg, transparent calc(var(--o-steps-x) - 12%), color-mix(in srgb, var(--o-accent) 90%, var(--o-page)) var(--o-steps-x), transparent calc(var(--o-steps-x) + 12%)); animation: o-steps-run 4.5s ease-in-out infinite; }
.o-steps__list:dir(rtl)::after { background: linear-gradient(270deg, transparent calc(var(--o-steps-x) - 12%), color-mix(in srgb, var(--o-accent) 90%, var(--o-page)) var(--o-steps-x), transparent calc(var(--o-steps-x) + 12%)); }
@keyframes o-steps-run { 0% { --o-steps-x: -30%; } 60%, 100% { --o-steps-x: 130%; } }
.o-steps__list li { position: relative; z-index: 1; display: grid; grid-template-rows: auto 1fr; justify-items: center; gap: 18px; }
.o-steps__dot { box-sizing: border-box; display: grid; place-items: center; width: var(--o-steps-dot); height: var(--o-steps-dot); border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-surface); color: var(--o-quiet); font-family: var(--o-font-head); font-size: 17px; font-weight: 700; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-steps__list .is-done .o-steps__dot { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-steps__list .is-now .o-steps__dot { border: 2px solid var(--o-brand); color: var(--o-brand); animation: o-steps-glow 2.6s ease-in-out infinite; }
@keyframes o-steps-glow { 0%, 100% { box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent), var(--o-shadow); } 50% { box-shadow: 0 0 0 9px color-mix(in srgb, var(--o-brand) 6%, transparent), 0 0 24px color-mix(in srgb, var(--o-brand) 30%, transparent); } }
.o-steps__card { box-sizing: border-box; display: grid; align-content: start; justify-items: center; gap: 8px; width: 100%; padding: 22px 22px 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-steps__list .is-now .o-steps__card { border-color: color-mix(in srgb, var(--o-brand) 35%, var(--o-edge)); }
.o-steps__time { padding: 3px 10px; border-radius: 999px; background: var(--o-soft); color: var(--o-brand); font-size: 12.5px; font-weight: 700; }
.o-steps__card h3 { font-size: 18px; }
.o-steps__card p { color: var(--o-quiet); font-size: 14.5px; line-height: 1.55; }
.o-steps__go { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; margin-block-start: 40px; padding: 0 28px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-steps__go:hover { transform: translateY(-1px); }
.o-steps__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-steps__go:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-steps__list::after { animation: none; opacity: 0; } .o-steps__list .is-now .o-steps__dot { animation: none; box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent); } .o-steps__go { transition: none; } }
@container (max-width: 720px) {
  .o-steps { --o-steps-dot: 44px; padding: 56px 16px; }
  .o-steps__list { grid-template-columns: minmax(0, 1fr); gap: 16px; margin-block-start: 36px; }
  .o-steps__list::before, .o-steps__list::after { inset-block: 22px 40px; inset-inline: calc(var(--o-steps-dot) / 2 - 1px) auto; width: 2px; height: auto; }
  .o-steps__list::before, .o-steps__list:dir(rtl)::before { background: linear-gradient(180deg, var(--o-brand) 0 46%, color-mix(in srgb, var(--o-text) 14%, transparent) 46% 100%); }
  .o-steps__list::after, .o-steps__list:dir(rtl)::after { background: linear-gradient(180deg, transparent calc(var(--o-steps-x) - 12%), color-mix(in srgb, var(--o-accent) 90%, var(--o-page)) var(--o-steps-x), transparent calc(var(--o-steps-x) + 12%)); }
  .o-steps__list li { grid-template-columns: var(--o-steps-dot) minmax(0, 1fr); grid-template-rows: auto; align-items: start; justify-items: stretch; gap: 14px; }
  .o-steps__card { justify-items: start; padding: 18px; text-align: start; }
  .o-steps__go { width: 100%; margin-block-start: 28px; }
}
```
