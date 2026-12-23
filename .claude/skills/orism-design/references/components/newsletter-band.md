# Newsletter signup — اشتراك في النشرة (`newsletter-band`)

- **Category:** Newsletter / النشرة (`newsletter`)
- **About (EN):** A glass newsletter card for a store: what arrives and when, an email field with a pressable button, a line of people who already get it, and a peek at this week's email. Use it near the end of a store's home page.
- **الوصف (AR):** بطاقة زجاج للاشتراك في نشرة متجر: وش يوصلك ومتى، وحقل إيميل بزر ينضغط، وسطر فيه الناس اللي يستلمونها، ولمحة من إيميل هالأسبوع. استخدمها قريب من آخر الصفحة الرئيسية للمتجر.
- **Works with:** salla, zid
- **Goes well with:** `product-grid`, `testimonial-trio`, `big-footer`

## Prompt (EN)
A newsletter signup for a home tech store called Zawiya, on a soft coloured backdrop.
One wide glass card (see-through fill, blur behind, one-pixel light edge, large rounded corners) in two columns.
Start column: a rounded square icon tile with an envelope, filled with the brand colour with a light line on its top edge; a heading "New gadgets, before everyone"; one quiet line: "One email every Thursday: new arrivals, the week's offers, and ZAWIYA15 for your first order" (the code in a small chip with a dashed border).
End column: a label "Your email", then the field and a "Subscribe" button side by side inside one rounded box; the field already shows "noura@example.com" typed in, and the box shows a soft ring while focused. The button is filled, with a faint light line on its top edge and a soft coloured shadow; it lifts 1px on hover and drops 1px on press. Under it, three small overlapping round initials and "18,400 people already get it", and a quiet "Leave with one click, any time."
Floating over the card's top end corner: a small glass chip that previews this week's email: "This Thursday", "Nagham desk speaker, 329 SAR".
On a phone the columns stack, the field and button stack, and the preview chip sits above the card.

## الـ Prompt (AR)
اشتراك في نشرة متجر أجهزة منزلية اسمه «زاوية»، على خلفية ملوّنة ناعمة.
بطاقة زجاج عريضة وحدة (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل، وزوايا مدوّرة كبيرة) بعمودين.
عمود البداية: مربع أيقونة مدوّر فيه ظرف، معبّى بلون الهوية وفوقه خط ضو؛ وعنوان «الأجهزة الجديدة، قبل الكل»؛ وسطر هادي: «إيميل واحد كل خميس: الواصل الجديد، وعروض الأسبوع، وكود ZAWIYA15 لأول طلب» (الكود في قطعة صغيرة بإطار متقطّع).
عمود النهاية: عنوان «إيميلك»، وبعده الحقل وزر «اشترك» جنب بعض داخل إطار مدوّر واحد؛ الحقل مكتوب فيه «noura@example.com»، والإطار يطلع حوله ضو ناعم وقت التحديد. الزر معبّى فوقه خط ضو خفيف وتحته ظل ملوّن ناعم؛ يرتفع 1px وقت المرور وينزل 1px وقت الضغط. وتحته، ثلاث دوائر حروف صغيرة فوق بعض و«18,400 شخص يستلمونها»، وسطر هادي «تطلع منها بضغطة، متى ما تبي».
وطايرة فوق زاوية البطاقة العلوية في جهة النهاية: قطعة زجاج صغيرة تورّي إيميل هالأسبوع: «هالخميس»، «سماعة نغم المكتبية، 329 ر.س».
على الجوال ينرص العمودين، والحقل والزر فوق بعض، وقطعة اللمحة تصير فوق البطاقة.

## Why It Works (EN)
- It says exactly what arrives and how often ("one email every Thursday"), which is the question that decides a sign-up.
- The peek at this week's email shows the value before anyone types, so the field feels like a door, not a toll.
- The count of people who already get it makes joining feel safe and ordinary.

## ليش يشتغل (AR)
- تقول بالضبط وش يوصلك وكل كم («إيميل واحد كل خميس»)، وهذا السؤال اللي يحسم الاشتراك.
- لمحة إيميل هالأسبوع تورّي الفايدة قبل ما أحد يكتب، فالحقل يحس إنه باب مو رسوم.
- عدد الناس اللي يستلمونها يخلّي الاشتراك شي عادي ومطمّن.

## HTML (AR — RTL)
```html
<section class="o-nl">
  <div class="o-nl__card">
    <div class="o-nl__peek" aria-hidden="true">
      <span class="o-nl__peek-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7.5" r="1"/></svg></span>
      <p><small>هالخميس</small><b>سماعة نغم المكتبية، 329 ر.س</b></p>
    </div>
    <div class="o-nl__copy">
      <span class="o-nl__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg></span>
      <h2>الأجهزة الجديدة، قبل الكل</h2>
      <p>إيميل واحد كل خميس: الواصل الجديد، وعروض الأسبوع، وكود <code dir="ltr">ZAWIYA15</code> لأول طلب.</p>
    </div>
    <form class="o-nl__form">
      <label for="o-nl-email">إيميلك</label>
      <div class="o-nl__field">
        <input id="o-nl-email" name="o-nl-email" type="email" autocomplete="email" value="noura@example.com" dir="ltr">
        <button class="o-nl__go" type="button">اشترك</button>
      </div>
      <div class="o-nl__social">
        <span class="o-nl__faces" aria-hidden="true"><i>ر</i><i>ع</i><i>س</i></span>
        <p><b>18,400</b> شخص يستلمونها</p>
      </div>
      <p class="o-nl__leave">تطلع منها بضغطة، متى ما تبي.</p>
    </form>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-nl">
  <div class="o-nl__card">
    <div class="o-nl__peek" aria-hidden="true">
      <span class="o-nl__peek-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7.5" r="1"/></svg></span>
      <p><small>This Thursday</small><b>Nagham desk speaker, 329 SAR</b></p>
    </div>
    <div class="o-nl__copy">
      <span class="o-nl__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg></span>
      <h2>New gadgets, before everyone</h2>
      <p>One email every Thursday: new arrivals, the week's offers, and <code dir="ltr">ZAWIYA15</code> for your first order.</p>
    </div>
    <form class="o-nl__form">
      <label for="o-nl-email">Your email</label>
      <div class="o-nl__field">
        <input id="o-nl-email" name="o-nl-email" type="email" autocomplete="email" value="noura@example.com" dir="ltr">
        <button class="o-nl__go" type="button">Subscribe</button>
      </div>
      <div class="o-nl__social">
        <span class="o-nl__faces" aria-hidden="true"><i>R</i><i>O</i><i>S</i></span>
        <p><b>18,400</b> people already get it</p>
      </div>
      <p class="o-nl__leave">Leave with one click, any time.</p>
    </form>
  </div>
</section>
```

## CSS
```css
.o-nl { padding: 72px 40px 64px; background: var(--o-backdrop); }
.o-nl__card { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 48px; max-width: 920px; margin-inline: auto; padding: 44px; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 6px); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-nl__icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(150deg, var(--o-brand) 30%, color-mix(in srgb, var(--o-accent) 65%, var(--o-brand))); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 10px 24px -8px color-mix(in srgb, var(--o-brand) 60%, transparent); }
.o-nl h2 { margin-block-start: 20px; font-size: clamp(26px, 3.6cqw, 36px); letter-spacing: -0.03em; text-wrap: balance; }
.o-nl h2:dir(rtl) { letter-spacing: 0; line-height: 1.25; }
.o-nl__copy > p { margin-block-start: 12px; color: var(--o-quiet); font-size: 16px; line-height: 1.6; }
.o-nl code { padding: 2px 8px; border: 1px dashed color-mix(in srgb, var(--o-text) 30%, transparent); border-radius: 6px; background: var(--o-surface); color: var(--o-text); font-size: 13.5px; font-weight: 700; letter-spacing: 0.06em; }
.o-nl__form { display: grid; gap: 10px; }
.o-nl__form label { font-size: 14px; font-weight: 600; }
.o-nl__field { display: flex; gap: 6px; padding: 6px; border: 1px solid var(--o-line); border-radius: calc(var(--o-radius-btn) + 6px); background: var(--o-surface); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent); transition: box-shadow 0.2s ease, border-color 0.2s ease; }
.o-nl__field:focus-within { border-color: color-mix(in srgb, var(--o-brand) 50%, var(--o-line)); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 18%, transparent); }
.o-nl__field input { flex: 1; min-width: 0; padding-inline: 14px; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 15px; outline: none; }
.o-nl__field:dir(rtl) input { text-align: end; }
.o-nl__go { flex: none; min-height: 44px; padding: 0 22px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-nl__go:hover { transform: translateY(-1px); }
.o-nl__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-nl__go:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-nl__social { display: flex; align-items: center; gap: 12px; margin-block-start: 8px; }
.o-nl__faces { display: flex; }
.o-nl__faces i { display: grid; place-items: center; width: 30px; height: 30px; margin-inline-end: -8px; border: 2px solid var(--o-surface); border-radius: 50%; background: color-mix(in srgb, var(--o-text) 10%, var(--o-surface)); font-size: 12px; font-style: normal; font-weight: 700; }
.o-nl__faces i:nth-child(2) { background: var(--o-soft); color: var(--o-brand); }
.o-nl__faces i:nth-child(3) { background: color-mix(in srgb, var(--o-accent) 30%, var(--o-surface)); }
.o-nl__social p { margin-inline-start: 6px; color: var(--o-quiet); font-size: 14px; }
.o-nl__social b { color: var(--o-text); }
.o-nl__leave { color: var(--o-quiet); font-size: 13px; }
.o-nl__peek { position: absolute; inset-block-start: -22px; inset-inline-end: 32px; display: flex; align-items: center; gap: 10px; padding: 8px 14px 8px 8px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); rotate: 2deg; }
.o-nl__peek:dir(rtl) { padding: 8px 8px 8px 14px; rotate: -2deg; }
.o-nl__peek-icon { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); }
.o-nl__peek p { display: grid; line-height: 1.25; }
.o-nl__peek small { color: var(--o-quiet); font-size: 12px; }
.o-nl__peek b { font-size: 13.5px; }
@media (prefers-reduced-motion: reduce) { .o-nl__go, .o-nl__field { transition: none; } }
@container (max-width: 760px) {
  .o-nl { padding: 56px 16px 40px; }
  .o-nl__card { grid-template-columns: minmax(0, 1fr); gap: 28px; padding: 40px 20px 24px; }
  .o-nl__field { flex-direction: column; border-radius: var(--o-radius-l); }
  .o-nl__field input { min-height: 44px; }
  .o-nl__peek { inset-inline-end: 16px; }
}
```
