# Quantity stepper — عدّاد الكمية (`quantity-stepper`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** A tactile quantity stepper in a glass pill, with the price worked out beside it, plus its two edge states: at 1 the minus becomes a bin, and at the limit the plus goes quiet and says why. Use it on product pages and in the cart.
- **الوصف (AR):** عدّاد كمية ينضغط داخل حبّة زجاج، والسعر محسوب جنبه، ومعه حالتين الأطراف: عند 1 الناقص يصير سلة مهملات، وعند الحد الزائد يهدى ويقول ليش. استخدمه في صفحات المنتجات وفي السلة.
- **Works with:** salla, zid
- **Goes well with:** `cart-lines`, `product-buy-box`, `order-summary`

## Prompt (EN)
A quantity stepper for a home tech store, shown in a glass card (see-through fill, blur, one-pixel light edge, soft shadow) on a soft coloured backdrop.
Top: the product line, a small rounded picture of a power bank on a soft lit stage, "20,000 mAh Taqa power bank" and "129 SAR each".
Under it, the main stepper: a pill with a soft inner shadow holding a round minus button, the number "2" large and in tabular figures, and a round plus button. Both buttons are 44px, with a light line on their top edge and a small shadow; they drop 1px and shrink a little (scale 0.94) on press. The plus is filled with the brand colour; the minus is a plain surface. Beside the stepper, the line total "258 SAR" in bold.
Below, two smaller steppers side by side with a quiet caption each: "At 1" shows a bin icon in place of the minus (aria-label "Remove"); "At the limit" shows 5 with the plus faded and disabled, and a small line "5 per order".
Every button has an aria-label and a visible focus ring. The plus, minus and the total need a few lines of script to change. On a phone the two small steppers stack.

## الـ Prompt (AR)
عدّاد كمية لمتجر أجهزة منزلية ذكية، معروض داخل بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم) على خلفية ملوّنة ناعمة.
فوق: سطر المنتج، صورة صغيرة مدوّرة لشاحن على منصّة مضاءة ناعمة، و«شاحن طاقة 20,000 mAh» و«129 ر.س للحبة».
تحته العدّاد الرئيسي: حبّة فيها ظل داخلي ناعم، فيها زر ناقص دائري، والرقم «2» كبير بأرقام متساوية العرض، وزر زائد دائري. الزرين 44px، فوقهم خط ضو وتحتهم ظل صغير؛ وقت الضغط ينزلون 1px ويصغرون شوي (scale 0.94). الزائد معبّى بلون الهوية؛ والناقص سطح عادي. جنب العدّاد المجموع «258 ر.س» عريض.
تحت، عدّادين أصغر جنب بعض وتحت كل واحد عنوان هادي: «عند 1» يورّي أيقونة سلة مهملات مكان الناقص (aria-label «احذف»)؛ و«عند الحد» يورّي 5 والزائد باهت ومقفّل، وسطر صغير «5 لكل طلب».
كل زر له aria-label وحلقة تركيز واضحة. الزائد والناقص والمجموع يحتاجون كم سطر سكربت عشان يتغيّرون. على الجوال العدّادين الصغار ينرصون تحت بعض.

## Why It Works (EN)
- The buttons press in like real keys and the plus is the filled one, because adding is the move the store hopes for.
- At 1 the minus turns into a bin, so people know the next tap removes the product instead of being surprised by it.
- At the limit the plus fades and a short line says "5 per order", so a dead button never looks broken.

## ليش يشتغل (AR)
- الأزرار تنضغط مثل المفاتيح الحقيقية والزائد هو المعبّى، لأن الزيادة هي الحركة اللي يتمناها المتجر.
- عند 1 الناقص يصير سلة مهملات، فالناس تعرف إن الضغطة الجاية تشيل المنتج بدل ما تنصدم.
- عند الحد الزائد يبهت وسطر قصير يقول «5 لكل طلب»، فالزر الواقف ما يبان خربان.

## HTML (AR — RTL)
```html
<div class="o-qty">
  <div class="o-qty__card">
    <div class="o-qty__item">
      <span class="o-qty__pic" aria-hidden="true"><svg viewBox="0 0 120 120"><rect class="o-qty__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-qty__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></span>
      <div><h3>شاحن طاقة <span dir="ltr">20,000 mAh</span></h3><p>129 ر.س للحبة</p></div>
    </div>
    <div class="o-qty__main">
      <div class="o-qty__pill o-qty__pill--big">
        <button class="o-qty__btn" type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
        <input class="o-qty__n" type="text" inputmode="numeric" value="2" aria-label="الكمية">
        <button class="o-qty__btn o-qty__btn--add" type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-qty__total"><b>258</b> ر.س</p>
    </div>
    <div class="o-qty__edges">
      <div class="o-qty__edge">
        <div class="o-qty__pill">
          <button class="o-qty__btn o-qty__btn--bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>
          <input class="o-qty__n" type="text" inputmode="numeric" value="1" aria-label="الكمية">
          <button class="o-qty__btn o-qty__btn--add" type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        </div>
        <p>عند 1</p>
      </div>
      <div class="o-qty__edge">
        <div class="o-qty__pill">
          <button class="o-qty__btn" type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
          <input class="o-qty__n" type="text" inputmode="numeric" value="5" aria-label="الكمية">
          <button class="o-qty__btn o-qty__btn--add" type="button" disabled aria-label="زد واحد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        </div>
        <p>عند الحد: <b>5 لكل طلب</b></p>
      </div>
    </div>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-qty">
  <div class="o-qty__card">
    <div class="o-qty__item">
      <span class="o-qty__pic" aria-hidden="true"><svg viewBox="0 0 120 120"><rect class="o-qty__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-qty__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></span>
      <div><h3>20,000 mAh Taqa power bank</h3><p>129 SAR each</p></div>
    </div>
    <div class="o-qty__main">
      <div class="o-qty__pill o-qty__pill--big">
        <button class="o-qty__btn" type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
        <input class="o-qty__n" type="text" inputmode="numeric" value="2" aria-label="Quantity">
        <button class="o-qty__btn o-qty__btn--add" type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-qty__total"><b>258</b> SAR</p>
    </div>
    <div class="o-qty__edges">
      <div class="o-qty__edge">
        <div class="o-qty__pill">
          <button class="o-qty__btn o-qty__btn--bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>
          <input class="o-qty__n" type="text" inputmode="numeric" value="1" aria-label="Quantity">
          <button class="o-qty__btn o-qty__btn--add" type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        </div>
        <p>At 1</p>
      </div>
      <div class="o-qty__edge">
        <div class="o-qty__pill">
          <button class="o-qty__btn" type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
          <input class="o-qty__n" type="text" inputmode="numeric" value="5" aria-label="Quantity">
          <button class="o-qty__btn o-qty__btn--add" type="button" disabled aria-label="One more"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        </div>
        <p>At the limit: <b>5 per order</b></p>
      </div>
    </div>
  </div>
</div>
```

## CSS
```css
.o-qty { display: grid; grid-template-columns: minmax(0, 460px); justify-content: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-qty__card { display: grid; gap: 18px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-qty__item { display: flex; align-items: center; gap: 14px; }
.o-qty__pic { display: grid; place-items: center; flex: none; width: 56px; height: 56px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 7%, var(--o-surface)) 80%); }
.o-qty__pic svg { width: 38px; height: 38px; }
.o-qty__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-qty__bolt { fill: var(--o-surface); }
.o-qty h3 { font-family: var(--o-font-body); font-size: 15.5px; font-weight: 600; letter-spacing: 0; }
.o-qty__item p { color: var(--o-quiet); font-size: 13.5px; }
.o-qty__main { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-block: 18px; border-block: 1px solid var(--o-line); }
.o-qty__pill { display: inline-flex; align-items: center; gap: 4px; padding: 4px; border: 1px solid var(--o-line); border-radius: 999px; background: color-mix(in srgb, var(--o-text) 5%, var(--o-surface)); box-shadow: inset 0 2px 4px color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-qty__btn { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 1px solid var(--o-line); border-radius: 50%; background: var(--o-surface); color: var(--o-text); cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 80%, transparent), 0 2px 4px -1px color-mix(in srgb, var(--o-text) 18%, transparent); transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.2s ease, color 0.2s ease; }
.o-qty__btn:hover { background: color-mix(in srgb, var(--o-text) 4%, var(--o-surface)); }
.o-qty__btn:active { transform: translateY(1px) scale(0.94); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 60%, transparent); }
.o-qty__btn--add { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 4px 10px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-qty__btn--add:hover { background: color-mix(in srgb, var(--o-brand) 88%, var(--o-text)); }
.o-qty__btn--bin:hover { color: var(--o-bad); background: color-mix(in srgb, var(--o-bad) 8%, var(--o-surface)); }
.o-qty__btn:disabled { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-quiet); box-shadow: none; cursor: not-allowed; opacity: 0.6; transform: none; }
.o-qty__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-qty__n { width: 34px; padding: 0; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 15px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.o-qty__n:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 6px; }
.o-qty__pill--big { gap: 6px; padding: 5px; }
.o-qty__pill--big .o-qty__btn { width: 44px; height: 44px; }
.o-qty__pill--big .o-qty__n { width: 52px; font-family: var(--o-font-head); font-size: 24px; font-weight: var(--o-head-weight); }
.o-qty__total { color: var(--o-quiet); font-size: 14px; font-weight: 600; }
.o-qty__total b { color: var(--o-text); font-family: var(--o-font-head); font-size: 26px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); font-variant-numeric: tabular-nums; }
.o-qty__edges { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.o-qty__edge { display: grid; justify-items: start; gap: 8px; color: var(--o-quiet); font-size: 13px; }
.o-qty__edge b { color: var(--o-text); font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .o-qty__btn { transition: none; } }
@container (max-width: 480px) {
  .o-qty { padding: 32px 12px; }
  .o-qty__card { padding: 20px 16px; }
  .o-qty__edges { grid-template-columns: minmax(0, 1fr); }
  .o-qty__btn { width: 44px; height: 44px; }
}
```
