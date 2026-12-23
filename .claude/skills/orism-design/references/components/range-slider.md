# Range slider — شريط تمرير (`range-slider`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** A slider whose filled track glows from the brand colour to the accent, with a bubble above the thumb that shows the value as you drag. Use it to pick one number from a range, like a stock alert or a budget.
- **الوصف (AR):** شريط تمرير جزؤه المعبّى يتوهّج من لون الهوية للون الثاني، وفوق المقبض فقاعة تعرض القيمة وأنت تسحب. استخدمه لاختيار رقم واحد من مدى، مثل تنبيه مخزون أو ميزانية.
- **Works with:** salla, zid
- **Goes well with:** `settings-switches`, `segmented-choice`, `stat-cards`

## Prompt (EN)
A stock alert card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. At the top a product row: a small tile with a headphones icon, "Sada wireless headphones", and a heads-up pill "3 left".
Then the heading "Low stock alert" and a range slider from 0 to 50, set to 15. The track is 8px tall and round; the part before the thumb is filled with a gradient from the brand colour to the accent colour with a soft glow, the rest is a faint tint. The thumb is a 26px white knob with a light edge, a small brand dot in its middle, a soft shadow and a faint brand ring; it grows a little on hover and while dragging. A dark pill bubble with a small tail sits above the thumb and shows the value; it follows the thumb. Under the track a scale: 0, 10, 20, 30, 40, 50.
Under it the sentence "Warn me when it's down to 15 or fewer" with the number bold and following the slider, then a row with a quiet "By text message to Noura" and a filled "Save" button.
No script: the value comes from the thumb's position with a scroll-driven view timeline and an @property integer shown with a CSS counter; browsers without it show the starting value. The input itself is the scroll container (overflow hidden); in a left-to-right page the keyframes run from 50 down to 0, in a right-to-left page from 0 up to 50. In Arabic the slider runs right to left and the fill follows. On a phone the card fills the width.

## الـ Prompt (AR)
بطاقة تنبيه مخزون من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. فوق سطر منتج: مربع صغير بأيقونة سماعة، و«سماعة صدى اللاسلكية»، وحبّة تنبيه «باقي 3».
بعدها عنوان «تنبيه المخزون» وشريط تمرير من 0 إلى 50 واقف على 15. الشريط طوله 8px ومدوّر؛ الجزء اللي قبل المقبض معبّى بتدرّج من لون الهوية للون الثاني مع توهّج ناعم، والباقي لون خفيف. المقبض كرة بيضا 26px بحافة ضو ونقطة صغيرة بلون الهوية في نصها وظل ناعم وحلقة خفيفة بلون الهوية؛ يكبر شوي وقت المرور والسحب. فوق المقبض فقاعة غامقة على شكل حبّة بذيل صغير تعرض القيمة وتمشي مع المقبض. تحت الشريط مقياس: 0، 10، 20، 30، 40، 50.
تحته جملة «نبّهني لما يوصل 15 أو أقل» والرقم عريض ويمشي مع الشريط، وبعدها سطر فيه «برسالة نصية لنورة» هادي وزر معبّى «احفظ».
بدون سكربت: القيمة تجي من مكان المقبض بـ view timeline مربوط بالتمرير ورقم @property يطلع بعدّاد CSS؛ والمتصفحات اللي ما تدعمه تعرض القيمة الأولى. الحقل نفسه هو حاوية التمرير (overflow hidden)؛ وفي صفحة من اليسار لليمين الـ keyframes تمشي من 50 لين 0، وفي صفحة من اليمين لليسار من 0 لين 50. بالعربي الشريط يمشي من اليمين لليسار والتعبئة تتبعه. على الجوال تاخذ البطاقة العرض كله.

## Why It Works (EN)
- The bubble rides on the thumb, so the number is where the eye already is, not in a label across the card.
- The filled part of the track shows "how much" at a glance; the scale under it says where the ends are.
- The same number appears in the sentence under the slider, so people read what will happen, not just a value.

## ليش يشتغل (AR)
- الفقاعة راكبة فوق المقبض، فالرقم في المكان اللي العين فيه أصلاً، مو في عنوان بعيد بالبطاقة.
- الجزء المعبّى من الشريط يوضّح «كم» بنظرة؛ والمقياس تحته يقول وين الأطراف.
- نفس الرقم يطلع في الجملة تحت الشريط، فالشخص يقرأ وش بيصير مو بس قيمة.

## HTML (AR — RTL)
```html
<div class="o-range">
  <form class="o-range__card" action="#">
    <div class="o-range__item">
      <span class="o-range__pic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="2"/><rect x="16" y="14" width="4.5" height="6.5" rx="2"/></svg></span>
      <p><b>سماعة صدى اللاسلكية</b><span>الفرع الرئيسي، الرياض</span></p>
      <em class="o-range__left">باقي 3</em>
    </div>
    <label class="o-range__label" for="o-range-stock">تنبيه المخزون</label>
    <div class="o-range__ctl">
      <output class="o-range__tip" for="o-range-stock" aria-hidden="true"></output>
      <input id="o-range-stock" type="range" min="0" max="50" step="1" value="15">
      <div class="o-range__scale" aria-hidden="true"><span>0</span><span>10</span><span>20</span><span>30</span><span>40</span><span>50</span></div>
    </div>
    <p class="o-range__say">نبّهني لما يوصل <b class="o-range__n"></b> أو أقل</p>
    <div class="o-range__foot">
      <span>برسالة نصية لنورة</span>
      <button class="o-range__save" type="submit">احفظ</button>
    </div>
  </form>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-range">
  <form class="o-range__card" action="#">
    <div class="o-range__item">
      <span class="o-range__pic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="2"/><rect x="16" y="14" width="4.5" height="6.5" rx="2"/></svg></span>
      <p><b>Sada wireless headphones</b><span>Main branch, Riyadh</span></p>
      <em class="o-range__left">3 left</em>
    </div>
    <label class="o-range__label" for="o-range-stock">Low stock alert</label>
    <div class="o-range__ctl">
      <output class="o-range__tip" for="o-range-stock" aria-hidden="true"></output>
      <input id="o-range-stock" type="range" min="0" max="50" step="1" value="15">
      <div class="o-range__scale" aria-hidden="true"><span>0</span><span>10</span><span>20</span><span>30</span><span>40</span><span>50</span></div>
    </div>
    <p class="o-range__say">Warn me when it's down to <b class="o-range__n"></b> or fewer</p>
    <div class="o-range__foot">
      <span>By text message to Noura</span>
      <button class="o-range__save" type="submit">Save</button>
    </div>
  </form>
</div>
```

## CSS
```css
@property --o-range-v { syntax: "<integer>"; inherits: true; initial-value: 15; }
.o-range { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-range__card { --o-range-k: 26px; display: grid; gap: 14px; width: 100%; max-width: 460px; padding: 24px 28px 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); timeline-scope: --o-range-t; animation: o-range-read linear both; animation-timeline: --o-range-t; animation-range: contain; }
@keyframes o-range-read { from { --o-range-v: 50; } to { --o-range-v: 0; } }
@keyframes o-range-read-rtl { from { --o-range-v: 0; } to { --o-range-v: 50; } }
.o-range__card:dir(rtl) { animation-name: o-range-read-rtl; }
.o-range__item { display: flex; align-items: center; gap: 12px; padding-block-end: 16px; border-block-end: 1px solid var(--o-line); }
.o-range__pic { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: var(--o-radius-s); background: var(--o-soft); color: var(--o-brand); }
.o-range__item p { display: grid; flex: 1; min-width: 0; }
.o-range__item b { font-size: 15px; font-weight: 600; }
.o-range__item p span { color: var(--o-quiet); font-size: 13px; }
.o-range__left { flex: none; padding: 4px 10px; border-radius: 999px; background: color-mix(in srgb, var(--o-warn) 14%, transparent); color: var(--o-warn); font-size: 13px; font-style: normal; font-weight: 600; }
.o-range__label { margin-block-start: 4px; font-family: var(--o-font-head); font-size: 18px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-range__ctl { position: relative; padding-block-start: 34px; }
.o-range__ctl input { display: block; width: 100%; height: 40px; margin: 0; overflow: hidden; background: transparent; cursor: pointer; -webkit-appearance: none; appearance: none; }
.o-range__ctl input::-webkit-slider-runnable-track { height: 8px; border-radius: 999px; background: linear-gradient(90deg, var(--o-brand), var(--o-accent)) 0 0 / calc(var(--o-range-k) / 2 + (100% - var(--o-range-k)) * var(--o-range-v) / 50) 100% no-repeat, color-mix(in srgb, var(--o-text) 11%, transparent); box-shadow: 0 0 14px -2px color-mix(in srgb, var(--o-accent) 55%, transparent); }
.o-range__ctl input:dir(rtl)::-webkit-slider-runnable-track { background: linear-gradient(270deg, var(--o-brand), var(--o-accent)) 100% 0 / calc(var(--o-range-k) / 2 + (100% - var(--o-range-k)) * var(--o-range-v) / 50) 100% no-repeat, color-mix(in srgb, var(--o-text) 11%, transparent); }
.o-range__ctl input::-webkit-slider-thumb { width: var(--o-range-k); height: var(--o-range-k); margin-block-start: -9px; border: 1px solid var(--o-edge); border-radius: 50%; background: radial-gradient(circle, var(--o-brand) 0 4px, transparent 4.5px), var(--o-surface); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 80%, transparent), 0 0 0 5px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 4px 12px -2px color-mix(in srgb, var(--o-text) 40%, transparent); transition: scale 0.15s ease, box-shadow 0.2s ease; view-timeline: --o-range-t inline; -webkit-appearance: none; appearance: none; }
.o-range__ctl input:hover::-webkit-slider-thumb, .o-range__ctl input:active::-webkit-slider-thumb { scale: 1.08; }
.o-range__ctl input:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 3px var(--o-page), 0 0 0 5px var(--o-brand), 0 4px 12px -2px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-range__ctl input::-moz-range-track { height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 11%, transparent); }
.o-range__ctl input::-moz-range-progress { height: 8px; border-radius: 999px; background: linear-gradient(90deg, var(--o-brand), var(--o-accent)); }
.o-range__ctl input::-moz-range-thumb { width: var(--o-range-k); height: var(--o-range-k); border: 1px solid var(--o-edge); border-radius: 50%; background: radial-gradient(circle, var(--o-brand) 0 4px, transparent 4.5px), var(--o-surface); box-shadow: 0 0 0 5px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 4px 12px -2px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-range__ctl input:focus-visible { outline: none; }
.o-range__tip { position: absolute; inset-block-start: 0; inset-inline-start: calc(var(--o-range-k) / 2 + (100% - var(--o-range-k)) * var(--o-range-v) / 50); translate: -50% 0; min-width: 38px; padding: 5px 10px; border-radius: 999px; background: var(--o-text); color: var(--o-page); font-size: 13.5px; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--o-text) 60%, transparent); }
.o-range__tip:dir(rtl) { translate: 50% 0; }
.o-range__tip::before, .o-range__n::before { counter-reset: o-range-n var(--o-range-v); content: counter(o-range-n); }
.o-range__tip::after { content: ""; position: absolute; inset-block-start: 100%; inset-inline-start: calc(50% - 5px); border: 5px solid transparent; border-block-start-color: var(--o-text); }
.o-range__scale { display: flex; justify-content: space-between; margin-block-start: 6px; padding-inline: calc(var(--o-range-k) / 2); color: var(--o-quiet); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.o-range__scale span { display: flex; justify-content: center; width: 0; }
.o-range__say { color: var(--o-quiet); font-size: 14.5px; }
.o-range__n { color: var(--o-text); font-variant-numeric: tabular-nums; }
.o-range__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-block-start: 14px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 13.5px; }
.o-range__save { min-height: 40px; padding: 0 22px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 14.5px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-range__save:hover { transform: translateY(-1px); }
.o-range__save:active { transform: translateY(1px); }
.o-range__save:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-range__ctl input::-webkit-slider-thumb, .o-range__save { transition: none; } }
@container (max-width: 480px) { .o-range { padding: 40px 16px; } .o-range__card { padding: 22px 18px; } .o-range__save { min-height: 44px; } }
```
