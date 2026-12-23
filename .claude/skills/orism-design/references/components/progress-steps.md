# Progress steps — خطوات التقدّم (`progress-steps`)

- **Category:** Loading and progress / التحميل والتقدّم (`loaders`)
- **About (EN):** A setup card with four steps joined by a line that fills as you go, and a progress bar for the import running now. Use it for onboarding, a long setup or any job done in stages.
- **الوصف (AR):** بطاقة إعداد فيها أربع خطوات يربطها خط يتعبّى كل ما تقدّمت، وشريط تقدّم للاستيراد اللي شغّال الحين. استخدمها للبداية، أو إعداد طويل، أو أي شغل يصير على مراحل.
- **Works with:** salla, zid
- **Goes well with:** `checkout-steps`, `spinners`, `file-drop`

## Prompt (EN)
A setup card for a sales and invoicing tool, in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. A heading "Set up your shop" with "2 of 4 done" quietly on the end side.
Under it, four steps in a row, each a 32px circle with a label under it: "Shop details", "VAT and e-invoices", "Add products", "Invite your team". Done steps are filled with the brand colour and show a tick that draws itself (stroke-dashoffset). The current step ("Add products") has a brand-coloured ring with a soft halo that breathes slowly, and its label is bold. The last step is a quiet outlined circle. A line joins the circles behind them; its filled part (brand colour) grows from the start to the current step when the card appears (about 700ms, ease-out).
Under the steps, a soft inset box for the job running now: "Importing products from Excel", "312 of 520" on the end side, and a 8px rounded bar filled to 60% with a band of light sliding across the filled part every 2 seconds. Use role progressbar with aria-valuenow, and an ordered list with aria-current step for the steps.
In Arabic everything runs from the right. All motion stops under reduced motion. On a phone the labels get smaller and wrap onto two lines under their circles.

## الـ Prompt (AR)
بطاقة إعداد لبرنامج مبيعات وفواتير، من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «جهّز متجرك» وفي جهة النهاية بهدوء «خلّصت 2 من 4».
تحته أربع خطوات في صف، كل وحدة دائرة 32px وتحتها اسمها: «بيانات المتجر»، «الضريبة والفواتير»، «أضف منتجاتك»، «ادعُ فريقك». الخطوات المخلّصة معبّاة بلون الهوية وفيها علامة صح تنرسم بنفسها (stroke-dashoffset). الخطوة الحالية («أضف منتجاتك») حولها حلقة بلون الهوية وهالة ناعمة تتنفّس على مهل، واسمها عريض. آخر خطوة دائرة هادية بإطار. خط يربط الدوائر من وراها؛ الجزء المعبّى منه (بلون الهوية) يكبر من البداية لين الخطوة الحالية لما تظهر البطاقة (تقريباً 700ms، ease-out).
تحت الخطوات صندوق ناعم للشغل اللي شغّال الحين: «نستورد المنتجات من Excel»، و«312 من 520» في جهة النهاية، وشريط مدوّر سماكته 8px معبّى 60% ويمر على الجزء المعبّى شريط ضو كل ثانيتين. استخدم role progressbar مع aria-valuenow، وقائمة مرتبة مع aria-current step للخطوات.
بالعربي كل شي يمشي من اليمين. كل الحركة توقف لما تكون الحركة مطفية. على الجوال الأسماء تصغر وتنكسر على سطرين تحت دوايرها.

## Why It Works (EN)
- Done steps get a drawn tick and the line fills up to where you are, so progress is visible before any word is read.
- The current step has a soft ring that breathes, so the eye knows where to look next without a second colour.
- The bar says the real numbers ("312 of 520 products"), so the wait has an end in sight instead of a guess.

## ليش يشتغل (AR)
- الخطوات المخلّصة تنرسم عليها علامة صح والخط يتعبّى لين مكانك، فالتقدّم يبان قبل ما تقرأ أي كلمة.
- الخطوة الحالية حولها حلقة ناعمة تتنفّس، فالعين تعرف وين تروح بعدها بدون لون ثاني.
- الشريط يقول الأرقام الحقيقية («312 من 520 منتج»)، فالانتظار له نهاية واضحة مو تخمين.

## HTML (AR — RTL)
```html
<div class="o-prog">
  <section class="o-prog__card">
    <div class="o-prog__head"><h3>جهّز متجرك</h3><span>خلّصت 2 من 4</span></div>
    <ol class="o-prog__steps">
      <li class="is-done"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>بيانات المتجر</span></li>
      <li class="is-done"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>الضريبة والفواتير</span></li>
      <li class="is-now" aria-current="step"><i>3</i><span>أضف منتجاتك</span></li>
      <li><i>4</i><span>ادعُ فريقك</span></li>
    </ol>
    <div class="o-prog__job">
      <div class="o-prog__row"><span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9.5 12l5 5M14.5 12l-5 5"/></svg>نستورد المنتجات من Excel</span><b>312 من 520</b></div>
      <div class="o-prog__bar" role="progressbar" aria-valuemin="0" aria-valuemax="520" aria-valuenow="312" aria-label="المنتجات المستوردة"><span></span></div>
    </div>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-prog">
  <section class="o-prog__card">
    <div class="o-prog__head"><h3>Set up your shop</h3><span>2 of 4 done</span></div>
    <ol class="o-prog__steps">
      <li class="is-done"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>Shop details</span></li>
      <li class="is-done"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>VAT and e-invoices</span></li>
      <li class="is-now" aria-current="step"><i>3</i><span>Add products</span></li>
      <li><i>4</i><span>Invite your team</span></li>
    </ol>
    <div class="o-prog__job">
      <div class="o-prog__row"><span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9.5 12l5 5M14.5 12l-5 5"/></svg>Importing products from Excel</span><b>312 of 520</b></div>
      <div class="o-prog__bar" role="progressbar" aria-valuemin="0" aria-valuemax="520" aria-valuenow="312" aria-label="Products imported"><span></span></div>
    </div>
  </section>
</div>
```

## CSS
```css
.o-prog { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-prog__card { display: grid; gap: 28px; width: 100%; max-width: 580px; padding: 26px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-prog__head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.o-prog__head h3 { font-size: 19px; }
.o-prog__head span { color: var(--o-quiet); font-size: 13.5px; font-weight: 500; }
.o-prog__steps { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.o-prog__steps::before, .o-prog__steps::after { content: ""; position: absolute; inset-block-start: 15px; inset-inline-start: 12.5%; height: 2px; border-radius: 2px; }
.o-prog__steps::before { inset-inline-end: 12.5%; background: var(--o-line); }
.o-prog__steps::after { width: 50%; background: var(--o-brand); box-shadow: 0 0 10px color-mix(in srgb, var(--o-brand) 45%, transparent); animation: o-prog-fill 0.7s 0.1s ease-out both; }
@keyframes o-prog-fill { from { width: 0; } }
.o-prog__steps li { position: relative; z-index: 1; display: grid; justify-items: center; gap: 10px; padding-inline: 4px; color: var(--o-quiet); font-size: 13.5px; text-align: center; }
.o-prog__steps i { display: grid; place-items: center; width: 32px; height: 32px; border: 2px solid var(--o-line); border-radius: 50%; background: var(--o-surface); color: var(--o-quiet); font-size: 13px; font-style: normal; font-weight: 700; }
.o-prog__steps .is-done { color: var(--o-text); }
.o-prog__steps .is-done i { border-color: var(--o-brand); background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.o-prog__steps .is-done path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: o-prog-tick 0.4s ease-out forwards; }
.o-prog__steps .is-done:nth-child(1) path { animation-delay: 0.15s; }
.o-prog__steps .is-done:nth-child(2) path { animation-delay: 0.4s; }
@keyframes o-prog-tick { to { stroke-dashoffset: 0; } }
.o-prog__steps .is-now { color: var(--o-text); font-weight: 650; }
.o-prog__steps .is-now i { border-color: var(--o-brand); color: var(--o-text); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent); animation: o-prog-breathe 2.4s ease-in-out infinite; }
@keyframes o-prog-breathe { 50% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--o-brand) 6%, transparent); } }
.o-prog__job { display: grid; gap: 12px; padding: 16px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-page) 55%, transparent); }
.o-prog__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
.o-prog__row span { display: inline-flex; align-items: center; gap: 8px; color: var(--o-text); font-weight: 500; }
.o-prog__row span svg { color: var(--o-quiet); }
.o-prog__row b { color: var(--o-quiet); font-size: 13.5px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.o-prog__bar { height: 8px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 9%, transparent); }
.o-prog__bar span { position: relative; display: block; width: 60%; height: 100%; overflow: hidden; border-radius: inherit; background: linear-gradient(90deg, color-mix(in srgb, var(--o-brand) 70%, var(--o-accent)), var(--o-brand)); animation: o-prog-grow 0.9s ease-out both; }
.o-prog__bar:dir(rtl) span { background: linear-gradient(270deg, color-mix(in srgb, var(--o-brand) 70%, var(--o-accent)), var(--o-brand)); }
.o-prog__bar span::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--o-on-brand) 45%, transparent), transparent); translate: -100% 0; animation: o-prog-sheen 2s 0.9s ease-in-out infinite; }
.o-prog__bar:dir(rtl) span::after { animation-name: o-prog-sheen-rtl; translate: 100% 0; }
@keyframes o-prog-grow { from { width: 0; } }
@keyframes o-prog-sheen { to { translate: 100% 0; } }
@keyframes o-prog-sheen-rtl { to { translate: -100% 0; } }
@media (prefers-reduced-motion: reduce) {
  .o-prog__steps::after, .o-prog__steps .is-now i, .o-prog__bar span, .o-prog__bar span::after { animation: none; }
  .o-prog__steps .is-done path { animation: none; stroke-dashoffset: 0; }
}
@container (max-width: 480px) {
  .o-prog { padding: 40px 12px; }
  .o-prog__card { padding: 20px 16px; gap: 24px; }
  .o-prog__steps li { font-size: 12.5px; padding-inline: 2px; }
  .o-prog__row { font-size: 13.5px; }
}
```
