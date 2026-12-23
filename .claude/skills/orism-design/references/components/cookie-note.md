# Cookie banner — بانر الكوكيز (`cookie-note`)

- **Category:** Alerts and toasts / التنبيهات (`alerts`)
- **About (EN):** A small glass card in the corner of the store that asks about cookies in two plain lines and two equal buttons. Use it on any store or site that keeps more than the cart.
- **الوصف (AR):** بطاقة زجاج صغيرة في زاوية المتجر تسأل عن الكوكيز بسطرين واضحين وزرّين بنفس الحجم. استخدمها في أي متجر أو موقع يحفظ أكثر من السلة.
- **Works with:** salla, zid
- **Goes well with:** `small-footer`, `big-footer`, `toast-stack`

## Prompt (EN)
A cookie banner for an online home tech store called Zawiya, shown over the store's home page. Behind it, draw a calm piece of the page: the store's top bar (logo, three links, a cart icon) and a row of three product tiles (Sada wireless headphones 449 SAR, Noor smart lamp 189 SAR, Nagham desk speaker 329 SAR).
In the bottom start corner, 24px from the edges, floats a small rounded glass card about 340px wide (see-through fill, blur behind, one-pixel light edge, soft shadow). At the top: a cookie icon in a soft circle, the title "Cookies on Zawiya" and a small "Settings" link on the end side. Under it, two short lines: cookies keep your cart and show which pages help you shop; pick what you're fine with. At the bottom, two buttons of exactly the same size side by side: "Accept all" filled with the brand colour (light line on its top edge, soft shadow, lifts 1px on hover, drops on press) and "Only essential" in glass with a light edge.
It is a region with an aria-label, it never covers the page or blocks scrolling, and the buttons have clear focus rings. On a phone the card spans the width with 12px on each side and the buttons are 44px tall.

## الـ Prompt (AR)
بانر كوكيز لمتجر أجهزة منزلية اسمه «زاوية»، فوق الصفحة الرئيسية للمتجر. وراه ارسم جزء هادي من الصفحة: الشريط العلوي للمتجر (الشعار، ثلاث روابط، أيقونة السلة) وصف من ثلاث بطاقات منتجات (سماعة صدى 449 ر.س، مصباح نور 189 ر.س، سماعة نغم المكتبية 329 ر.س).
في زاوية البداية تحت، بعيد 24px عن الأطراف، تطفو بطاقة زجاج صغيرة مدوّرة عرضها تقريباً 340px (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم). فوق: أيقونة كوكيز في دائرة ناعمة، والعنوان «الكوكيز في زاوية»، ورابط صغير «الإعدادات» في جهة النهاية. تحته سطرين قصار: الكوكيز تحفظ سلتك وتورينا أي الصفحات تساعدك تتسوّق؛ اختر اللي يناسبك. تحت زرّين بنفس الحجم بالضبط جنب بعض: «قبول الكل» معبّى بلون الهوية (خط ضو على حافته العلوية، ظل ناعم، يرتفع 1px وقت المرور وينزل وقت الضغط) و«الضروري بس» من زجاج بحافة ضو.
البطاقة region لها aria-label، ما تغطي الصفحة ولا توقف التمرير، والأزرار لها حلقة تركيز واضحة. على الجوال البطاقة تاخذ العرض مع 12px من كل جهة والأزرار طولها 44px.

## Why It Works (EN)
- It sits in a corner instead of covering the page, so a shopper can keep browsing and answer when they like.
- "Accept all" and "Only essential" are the same size, so the choice is real and nobody is pushed into the bigger button.
- The glass lets the products show through, so the card feels like part of the store, not a wall in front of it.

## ليش يشتغل (AR)
- تجلس في زاوية بدل ما تغطي الصفحة، فالمتسوّق يكمّل تصفحه ويجاوب متى ما بغى.
- «قبول الكل» و«الضروري بس» بنفس الحجم، فالاختيار حقيقي وما أحد ينغصب على الزر الأكبر.
- الزجاج يخلّي المنتجات تبان من وراه، فالبطاقة تحس إنها من المتجر مو جدار قدّامه.

## HTML (AR — RTL)
```html
<div class="o-cookie">
  <div class="o-cookie__page" aria-hidden="true">
    <div class="o-cookie__bar"><b><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 4h16v16z" fill="currentColor"/></svg>زاوية</b><span>الصوتيات</span><span>البيت الذكي</span><span>العروض</span><svg class="o-cookie__cart" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14l-1.5 9h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg></div>
    <div class="o-cookie__grid">
      <div class="o-cookie__tile"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg></i><b>سماعة صدى</b><span>449 ر.س</span></div>
      <div class="o-cookie__tile"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 14a6 6 0 1 1 8 0v2H8z"/><path d="M9.5 19h5M10.5 22h3"/></svg></i><b>مصباح نور</b><span>189 ر.س</span></div>
      <div class="o-cookie__tile"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="14" r="3.2"/><path d="M12 7.5h.01"/></svg></i><b>سماعة نغم</b><span>329 ر.س</span></div>
    </div>
  </div>
  <section class="o-cookie__card" aria-label="الكوكيز">
    <div class="o-cookie__top">
      <i class="o-cookie__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.6A9 9 0 1 1 11.4 3a3.4 3.4 0 0 0 4.2 4.2 3.4 3.4 0 0 0 5.4 5.4z"/><circle cx="8.5" cy="10.5" r="0.9" fill="currentColor"/><circle cx="14.5" cy="15" r="0.9" fill="currentColor"/><circle cx="9.5" cy="15.5" r="0.9" fill="currentColor"/></svg></i>
      <h3>الكوكيز في زاوية</h3>
      <a class="o-cookie__set" href="#">الإعدادات</a>
    </div>
    <p>تحفظ سلتك وتورينا أي الصفحات تساعدك تتسوّق. اختر اللي يناسبك.</p>
    <div class="o-cookie__btns">
      <button class="o-cookie__yes" type="button">قبول الكل</button>
      <button class="o-cookie__min" type="button">الضروري بس</button>
    </div>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-cookie">
  <div class="o-cookie__page" aria-hidden="true">
    <div class="o-cookie__bar"><b><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 4h16v16z" fill="currentColor"/></svg>Zawiya</b><span>Audio</span><span>Smart home</span><span>Offers</span><svg class="o-cookie__cart" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14l-1.5 9h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg></div>
    <div class="o-cookie__grid">
      <div class="o-cookie__tile"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg></i><b>Sada headphones</b><span>449 SAR</span></div>
      <div class="o-cookie__tile"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 14a6 6 0 1 1 8 0v2H8z"/><path d="M9.5 19h5M10.5 22h3"/></svg></i><b>Noor smart lamp</b><span>189 SAR</span></div>
      <div class="o-cookie__tile"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="14" r="3.2"/><path d="M12 7.5h.01"/></svg></i><b>Nagham speaker</b><span>329 SAR</span></div>
    </div>
  </div>
  <section class="o-cookie__card" aria-label="Cookies">
    <div class="o-cookie__top">
      <i class="o-cookie__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.6A9 9 0 1 1 11.4 3a3.4 3.4 0 0 0 4.2 4.2 3.4 3.4 0 0 0 5.4 5.4z"/><circle cx="8.5" cy="10.5" r="0.9" fill="currentColor"/><circle cx="14.5" cy="15" r="0.9" fill="currentColor"/><circle cx="9.5" cy="15.5" r="0.9" fill="currentColor"/></svg></i>
      <h3>Cookies on Zawiya</h3>
      <a class="o-cookie__set" href="#">Settings</a>
    </div>
    <p>They keep your cart and show us which pages help you shop. Pick what you're fine with.</p>
    <div class="o-cookie__btns">
      <button class="o-cookie__yes" type="button">Accept all</button>
      <button class="o-cookie__min" type="button">Only essential</button>
    </div>
  </section>
</div>
```

## CSS
```css
.o-cookie { position: relative; padding: 32px; background: var(--o-backdrop); }
.o-cookie__page { display: grid; gap: 22px; padding: 18px 22px 28px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); color: var(--o-quiet); font-size: 13.5px; box-shadow: var(--o-shadow); }
.o-cookie__bar { display: flex; align-items: center; gap: 22px; }
.o-cookie__bar b { display: inline-flex; align-items: center; gap: 8px; margin-inline-end: auto; color: var(--o-text); font-family: var(--o-font-head); font-size: 16px; font-weight: var(--o-head-weight); }
.o-cookie__cart { color: var(--o-text); }
.o-cookie__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.o-cookie__tile { display: grid; gap: 4px; }
.o-cookie__tile i { display: grid; place-items: center; aspect-ratio: 4 / 3; margin-block-end: 6px; border-radius: var(--o-radius-m); background: radial-gradient(80% 80% at 30% 20%, color-mix(in srgb, var(--o-accent) 22%, transparent), transparent 70%), var(--o-soft); color: color-mix(in srgb, var(--o-text) 55%, transparent); }
.o-cookie__tile b { color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-cookie__card { position: absolute; inset-block-end: 24px; inset-inline-start: 24px; display: grid; gap: 10px; width: 344px; padding: 18px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-cookie__top { display: flex; align-items: center; gap: 10px; }
.o-cookie__icon { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); box-shadow: inset 0 0 0 1px var(--o-edge); }
.o-cookie__top h3 { flex: 1; font-size: 15.5px; }
.o-cookie__set { color: var(--o-quiet); font-size: 13px; font-weight: 500; text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--o-quiet) 40%, transparent); text-underline-offset: 3px; }
.o-cookie__set:hover { color: var(--o-text); }
.o-cookie__card > p { color: var(--o-quiet); font-size: 13.5px; line-height: 1.55; }
.o-cookie__btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-block-start: 4px; }
.o-cookie__btns button { min-height: 40px; padding: 0 12px; border: 1px solid transparent; border-radius: var(--o-radius-btn); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; transition: transform 0.15s ease, background-color 0.2s ease, box-shadow 0.15s ease; }
.o-cookie__yes { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-cookie__min { border-color: color-mix(in srgb, var(--o-text) 14%, transparent); background: color-mix(in srgb, var(--o-text) 5%, transparent); color: var(--o-text); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); }
.o-cookie__min:hover { background: var(--o-surface); }
.o-cookie__btns button:hover { transform: translateY(-1px); }
.o-cookie__btns button:active { transform: translateY(1px); }
.o-cookie :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-cookie__btns button { transition: none; } }
@container (max-width: 560px) {
  .o-cookie { padding: 16px 12px 120px; }
  .o-cookie__page { padding: 16px 16px 20px; }
  .o-cookie__bar span { display: none; }
  .o-cookie__grid { grid-template-columns: 1fr 1fr; }
  .o-cookie__tile:nth-child(3) { display: none; }
  .o-cookie__card { inset-inline: 12px; inset-block-end: 16px; width: auto; }
  .o-cookie__btns button { min-height: 44px; }
}
```
