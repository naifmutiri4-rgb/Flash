# Discount code — كود الخصم (`discount-code`)

- **Category:** Cart and checkout / السلة وإتمام الطلب (`cart`)
- **About (EN):** A discount code field with the Apply button inside it, and the code once it works: a green ticket with cut-out edges, the saving in riyals and a light that runs across it. Use it in the cart or beside the order summary.
- **الوصف (AR):** حقل كود خصم وزر «طبّق» داخله، والكود لما يشتغل: تذكرة خضرا بأطراف مقصوصة، والتوفير بالريال، وضو يمر عليها. استخدمه في السلة أو جنب ملخّص الطلب.
- **Works with:** salla, zid
- **Goes well with:** `order-summary`, `cart-lines`, `checkout-steps`

## Prompt (EN)
A discount code block for a home tech store's cart, in a glass card (see-through fill, blur, one-pixel light edge, soft shadow) on a soft coloured backdrop.
A label "Discount code" with a quiet "One code per order" on the end side. Under it, a 52px pill field with a tag icon at the start and the typed code "ZAWIYA15" in capitals with a little letter spacing. Inside the field, on the end side, a filled "Apply" pill button (light line on its top edge, soft coloured shadow, drops 1px on press). The field shows a brand-coloured ring when focused.
Under the field, the applied code as a ticket: a soft green card with a half-circle cut out of each side, a small stub with a percent icon, a dashed line, then "ZAWIYA15 applied" and "15% off: you save 115 SAR" in green, and a small round remove button with an X on the end side. A soft band of light runs across the ticket once when it appears and again on hover (CSS keyframes, off when reduced motion is on).
On a phone the card fills the width. Checking the code and showing the ticket need a few lines of script.

## الـ Prompt (AR)
مكان كود الخصم في سلة متجر أجهزة منزلية ذكية، داخل بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم) على خلفية ملوّنة ناعمة.
عنوان صغير «كود الخصم» وفي جهة النهاية سطر هادي «كود واحد لكل طلب». تحته حقل حبّة طوله 52px فيه أيقونة تاق في البداية والكود المكتوب «ZAWIYA15» بحروف كبيرة ومسافة خفيفة بينها. داخل الحقل في جهة النهاية زر حبّة معبّى «طبّق» (خط ضو فوقه، ظل ملوّن ناعم، ينزل 1px وقت الضغط). الحقل يطلع حوله حلقة بلون الهوية وقت التركيز.
تحت الحقل الكود المطبّق كتذكرة: بطاقة خضرا ناعمة في كل جنب منها نص دائرة مقصوص، وجزء صغير فيه أيقونة نسبة، وخط متقطع، وبعدها «الكود ZAWIYA15 شغّال» و«خصم 15%: توفّر 115 ر.س» بالأخضر، وزر حذف دائري صغير فيه X في جهة النهاية. شريط ضو ناعم يمر على التذكرة مرة وحدة لما تطلع ومرة ثانية وقت المرور (keyframes، ويوقف لما تكون الحركة مطفية).
على الجوال البطاقة تاخذ العرض كله. التحقق من الكود وإظهار التذكرة يحتاجون كم سطر سكربت.

## Why It Works (EN)
- The saving is shown in riyals, not only as a percent, because "115 SAR" is a reason to finish the order and "15%" is a sum to work out.
- The ticket shape and the light running across it say "this worked" without a pop-up, and the light runs once, so it never nags.
- The Apply button sits inside the field, so the field and its action read as one thing and the code can't be typed and forgotten.

## ليش يشتغل (AR)
- التوفير ينعرض بالريال مو بس بالنسبة، لأن «115 ر.س» سبب تكمّل فيه الطلب و«15%» حسبة تحتاج تسويها.
- شكل التذكرة والضو اللي يمر عليها يقولون «اشتغل» بدون نافذة منبثقة، والضو يمر مرة وحدة، فما يزعج.
- زر «طبّق» داخل الحقل، فالحقل وزره ينقرون شي واحد، وما ينكتب الكود وينسى.

## HTML (AR — RTL)
```html
<div class="o-dcode">
  <div class="o-dcode__card">
    <div class="o-dcode__top">
      <label for="o-dcode-input">كود الخصم</label>
      <span>كود واحد لكل طلب</span>
    </div>
    <div class="o-dcode__field">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>
      <input id="o-dcode-input" type="text" value="ZAWIYA15" autocomplete="off" spellcheck="false" placeholder="اكتب الكود">
      <button class="o-dcode__apply" type="button">طبّق</button>
    </div>
    <div class="o-dcode__ticket" role="status">
      <span class="o-dcode__stub" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span>
      <div class="o-dcode__text">
        <p class="o-dcode__done">الكود ZAWIYA15 شغّال</p>
        <p>خصم <span dir="ltr">15%</span>: توفّر 115 ر.س</p>
      </div>
      <button class="o-dcode__remove" type="button" aria-label="احذف الكود"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-dcode">
  <div class="o-dcode__card">
    <div class="o-dcode__top">
      <label for="o-dcode-input">Discount code</label>
      <span>One code per order</span>
    </div>
    <div class="o-dcode__field">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>
      <input id="o-dcode-input" type="text" value="ZAWIYA15" autocomplete="off" spellcheck="false" placeholder="Enter your code">
      <button class="o-dcode__apply" type="button">Apply</button>
    </div>
    <div class="o-dcode__ticket" role="status">
      <span class="o-dcode__stub" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span>
      <div class="o-dcode__text">
        <p class="o-dcode__done">ZAWIYA15 applied</p>
        <p>15% off: you save 115 SAR</p>
      </div>
      <button class="o-dcode__remove" type="button" aria-label="Remove code"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
  </div>
</div>
```

## CSS
```css
.o-dcode { display: grid; grid-template-columns: minmax(0, 440px); justify-content: center; align-items: center; padding: 64px 32px; background: var(--o-backdrop); }
.o-dcode__card { display: grid; gap: 14px; width: 100%; max-width: 440px; padding: 22px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-dcode__top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.o-dcode__top label { font-size: 15px; font-weight: 600; }
.o-dcode__top span { color: var(--o-quiet); font-size: 13px; }
.o-dcode__field { display: flex; align-items: center; gap: 10px; min-height: 52px; padding-block: 5px; padding-inline: 16px 5px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); color: var(--o-quiet); transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-dcode__field:focus-within { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 16%, transparent); }
.o-dcode__field input { flex: 1; width: 0; min-width: 0; border: 0; outline: 0; background: none; color: var(--o-text); font: inherit; font-size: 16px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
.o-dcode__field input::placeholder { color: var(--o-quiet); font-weight: 400; letter-spacing: 0; text-transform: none; }
.o-dcode__apply { flex: none; min-height: 42px; padding-inline: 20px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-dcode__apply:hover { transform: translateY(-1px); }
.o-dcode__apply:active { transform: translateY(1px); }
.o-dcode__ticket { position: relative; display: flex; align-items: center; gap: 14px; overflow: hidden; padding: 14px 16px; border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-ok) 13%, var(--o-surface)); color: var(--o-ok); -webkit-mask: radial-gradient(circle 9px at 0 50%, transparent 96%, var(--o-text) 100%) 0 0 / 51% 100% no-repeat, radial-gradient(circle 9px at 100% 50%, transparent 96%, var(--o-text) 100%) 100% 0 / 51% 100% no-repeat; mask: radial-gradient(circle 9px at 0 50%, transparent 96%, var(--o-text) 100%) 0 0 / 51% 100% no-repeat, radial-gradient(circle 9px at 100% 50%, transparent 96%, var(--o-text) 100%) 100% 0 / 51% 100% no-repeat; }
.o-dcode__ticket::after { content: ""; position: absolute; inset-block: 0; inset-inline-start: -40%; width: 40%; background: linear-gradient(100deg, transparent, color-mix(in srgb, var(--o-surface) 65%, transparent), transparent); pointer-events: none; animation: o-dcode-shine 1.4s 0.3s ease-out both; }
.o-dcode__ticket:hover::after { animation: o-dcode-shine2 1.2s ease-out both; }
@keyframes o-dcode-shine { from { translate: 0 0; } to { translate: 360% 0; } }
@keyframes o-dcode-shine2 { from { translate: 0 0; } to { translate: 360% 0; } }
.o-dcode__ticket:dir(rtl)::after { animation-name: o-dcode-shine-r; }
.o-dcode__ticket:dir(rtl):hover::after { animation-name: o-dcode-shine-r2; }
@keyframes o-dcode-shine-r { from { translate: 0 0; } to { translate: -360% 0; } }
@keyframes o-dcode-shine-r2 { from { translate: 0 0; } to { translate: -360% 0; } }
.o-dcode__stub { display: grid; place-items: center; flex: none; width: 40px; height: 40px; margin-inline-start: 4px; padding-inline-end: 14px; box-sizing: content-box; border-inline-end: 2px dashed color-mix(in srgb, var(--o-ok) 40%, transparent); }
.o-dcode__text { flex: 1; min-width: 0; font-size: 13.5px; }
.o-dcode__done { color: var(--o-text); font-size: 15px; font-weight: 600; }
.o-dcode__remove { display: grid; place-items: center; flex: none; width: 36px; height: 36px; margin-inline-end: 4px; padding: 0; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--o-ok) 14%, transparent); color: var(--o-ok); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-dcode__remove:hover { background: color-mix(in srgb, var(--o-ok) 24%, transparent); }
.o-dcode__remove:active { transform: scale(0.94); }
.o-dcode :where(button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-dcode__ticket::after { display: none; } .o-dcode__field, .o-dcode__apply, .o-dcode__remove { transition: none; } }
@container (max-width: 480px) { .o-dcode { padding: 40px 12px; } .o-dcode__card { padding: 18px 16px; } .o-dcode__remove { width: 44px; height: 44px; } }
```
