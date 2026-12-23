# Cart drawer — درج السلة (`cart-lines`)

- **Category:** Cart and checkout / السلة وإتمام الطلب (`cart`)
- **About (EN):** A glass cart drawer: three products drawn on small stages, each with a quantity stepper and a remove button, a delivery line, the subtotal and one checkout button. Use it as the panel that slides in when someone taps the cart.
- **الوصف (AR):** درج سلة من زجاج: ثلاث منتجات مرسومة على منصّات صغيرة، لكل واحد عدّاد كمية وزر حذف، وسطر التوصيل، والمجموع، وزر دفع واحد. استخدمه كاللوح اللي يطلع لما أحد يضغط على السلة.
- **Works with:** salla, zid
- **Goes well with:** `order-summary`, `discount-code`, `checkout-steps`, `shipping-bar`

## Prompt (EN)
A cart drawer for a home tech store, shown as a tall glass panel (see-through fill, blur, one-pixel light edge, soft shadow, large rounded corners) on a soft coloured backdrop.
Top: the heading "Your cart" with "3 items" quiet beside it, and a round close button with an X on the end side.
Under it, a soft green line with a tick: "Delivery is on us for this order".
Then three product lines separated by thin dividers: Sada wireless headphones (Midnight, 449 SAR), Noor smart lamp (White, 189 SAR), Taqa power bank 20,000 mAh (Black, 129 SAR). Each line: a small rounded square picture with a soft lit stage and a flat drawing of the product, the name, the colour quietly under it, a small pill quantity stepper (minus, number, plus, each part 32px on a computer and 44px on a phone), and on the end side the price and a small trash button that turns red on hover.
Bottom: "Subtotal" with "767 SAR" big, a quiet line "VAT included. Delivery is worked out at checkout.", one full-width filled "Checkout" button with a lock icon (light line on its top edge, coloured soft shadow, lifts on hover, drops on press), and a quiet "Keep shopping" link under it.
On a phone the drawer fills the width. The stepper's plus and minus and the trash button need a few lines of script.

## الـ Prompt (AR)
درج سلة لمتجر أجهزة منزلية ذكية، معروض كلوح زجاج طويل (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم، زوايا كبيرة مدوّرة) على خلفية ملوّنة ناعمة.
فوق: عنوان «سلتك» وجنبه «3 منتجات» هادي، وزر إغلاق دائري فيه X في جهة النهاية.
تحته سطر أخضر ناعم بعلامة صح: «التوصيل علينا في هالطلب».
بعدها ثلاث أسطر منتجات بينها خطوط رفيعة: سماعة صدى اللاسلكية (ليلي، 449 ر.س)، مصباح نور الذكي (أبيض، 189 ر.س)، شاحن طاقة 20,000 mAh (أسود، 129 ر.س). كل سطر: صورة مربعة صغيرة مدوّرة عليها منصّة مضاءة ورسمة مسطّحة للمنتج، والاسم، واللون هادي تحته، وعدّاد كمية صغير في حبّة (ناقص، رقم، زائد، كل جزء 32px على الكمبيوتر و44px على الجوال)، وفي جهة النهاية السعر وزر سلة مهملات صغير يصير أحمر وقت المرور.
تحت: «المجموع» و«767 ر.س» كبير، وسطر هادي «شامل الضريبة. التوصيل يتحسب عند الدفع.»، وزر واحد معبّى بعرض الدرج «إتمام الطلب» بأيقونة قفل (خط ضو على حافته العلوية، ظل ملوّن ناعم، يرتفع وقت المرور وينزل وقت الضغط)، ورابط هادي «كمّل تسوّق» تحته.
على الجوال الدرج ياخذ العرض كله. الزائد والناقص وزر الحذف يحتاجون كم سطر سكربت.

## Why It Works (EN)
- Changing the quantity happens on the line itself, so nobody has to leave the cart to fix a number.
- The delivery line says "on us" in green before the total, which removes the most common reason people stop at the cart.
- There is one filled button at the bottom, and "Keep shopping" is plain text, so the way forward is never in doubt.

## ليش يشتغل (AR)
- تغيير الكمية يصير في نفس السطر، فمحد يضطر يطلع من السلة عشان يعدّل رقم.
- سطر التوصيل يقول «علينا» بالأخضر قبل المجموع، وهذا يشيل أكثر سبب يخلّي الناس توقف عند السلة.
- فيه زر واحد معبّى تحت، و«كمّل تسوّق» نص عادي، فالطريق للأمام واضح دايم.

## HTML (AR — RTL)
```html
<div class="o-cart">
  <aside class="o-cart__panel" aria-label="السلة">
    <header class="o-cart__head">
      <h2>سلتك <span>3 منتجات</span></h2>
      <button class="o-cart__close" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </header>
    <p class="o-cart__free"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>التوصيل علينا في هالطلب</p>
    <ul class="o-cart__lines">
      <li class="o-cart__line">
        <span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="8" stroke-linecap="round"/><rect class="o-cart__d" x="15" y="60" width="25" height="42" rx="12"/><rect class="o-cart__d" x="80" y="60" width="25" height="42" rx="12"/></svg></span>
        <div class="o-cart__text"><h3>سماعة صدى اللاسلكية</h3><p>ليلي</p>
          <div class="o-cart__qty"><button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="الكمية"><button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
        </div>
        <div class="o-cart__end"><b>449 <small>ر.س</small></b><button class="o-cart__bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
      </li>
      <li class="o-cart__line">
        <span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__glow" d="M40 64h40l16 38H24z"/><rect class="o-cart__d" x="38" y="98" width="44" height="9" rx="4.5"/><path class="o-cart__band" d="M60 98V62" stroke-width="5" stroke-linecap="round"/><path class="o-cart__d" d="M34 64h52L74 26H46z"/></svg></span>
        <div class="o-cart__text"><h3>مصباح نور الذكي</h3><p>أبيض</p>
          <div class="o-cart__qty"><button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="الكمية"><button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
        </div>
        <div class="o-cart__end"><b>189 <small>ر.س</small></b><button class="o-cart__bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
      </li>
      <li class="o-cart__line">
        <span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><rect class="o-cart__d" x="36" y="14" width="48" height="92" rx="13"/><path class="o-cart__bolt" d="M66 36 51 62h11l-5 22 16-28H62z"/></svg></span>
        <div class="o-cart__text"><h3>شاحن طاقة <span dir="ltr">20,000 mAh</span></h3><p>أسود</p>
          <div class="o-cart__qty"><button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="الكمية"><button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
        </div>
        <div class="o-cart__end"><b>129 <small>ر.س</small></b><button class="o-cart__bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
      </li>
    </ul>
    <footer class="o-cart__foot">
      <p class="o-cart__sum"><span>المجموع</span><b>767 <small>ر.س</small></b></p>
      <p class="o-cart__note">شامل الضريبة. التوصيل يتحسب عند الدفع.</p>
      <a class="o-cart__go" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>إتمام الطلب</a>
      <a class="o-cart__more" href="#">كمّل تسوّق</a>
    </footer>
  </aside>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-cart">
  <aside class="o-cart__panel" aria-label="Cart">
    <header class="o-cart__head">
      <h2>Your cart <span>3 items</span></h2>
      <button class="o-cart__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </header>
    <p class="o-cart__free"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Delivery is on us for this order</p>
    <ul class="o-cart__lines">
      <li class="o-cart__line">
        <span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="8" stroke-linecap="round"/><rect class="o-cart__d" x="15" y="60" width="25" height="42" rx="12"/><rect class="o-cart__d" x="80" y="60" width="25" height="42" rx="12"/></svg></span>
        <div class="o-cart__text"><h3>Sada wireless headphones</h3><p>Midnight</p>
          <div class="o-cart__qty"><button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
        </div>
        <div class="o-cart__end"><b>449 <small>SAR</small></b><button class="o-cart__bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
      </li>
      <li class="o-cart__line">
        <span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__glow" d="M40 64h40l16 38H24z"/><rect class="o-cart__d" x="38" y="98" width="44" height="9" rx="4.5"/><path class="o-cart__band" d="M60 98V62" stroke-width="5" stroke-linecap="round"/><path class="o-cart__d" d="M34 64h52L74 26H46z"/></svg></span>
        <div class="o-cart__text"><h3>Noor smart lamp</h3><p>White</p>
          <div class="o-cart__qty"><button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
        </div>
        <div class="o-cart__end"><b>189 <small>SAR</small></b><button class="o-cart__bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
      </li>
      <li class="o-cart__line">
        <span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><rect class="o-cart__d" x="36" y="14" width="48" height="92" rx="13"/><path class="o-cart__bolt" d="M66 36 51 62h11l-5 22 16-28H62z"/></svg></span>
        <div class="o-cart__text"><h3>20,000 mAh Taqa power bank</h3><p>Black</p>
          <div class="o-cart__qty"><button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
        </div>
        <div class="o-cart__end"><b>129 <small>SAR</small></b><button class="o-cart__bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
      </li>
    </ul>
    <footer class="o-cart__foot">
      <p class="o-cart__sum"><span>Subtotal</span><b>767 <small>SAR</small></b></p>
      <p class="o-cart__note">VAT included. Delivery is worked out at checkout.</p>
      <a class="o-cart__go" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Checkout</a>
      <a class="o-cart__more" href="#">Keep shopping</a>
    </footer>
  </aside>
</div>
```

## CSS
```css
.o-cart { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-cart__panel { display: grid; gap: 16px; width: 100%; max-width: 460px; padding: 22px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-cart__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.o-cart h2 { font-size: 22px; }
.o-cart h2 span { margin-inline-start: 6px; color: var(--o-quiet); font-family: var(--o-font-body); font-size: 14px; font-weight: 500; letter-spacing: 0; }
.o-cart__close { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 1px solid var(--o-edge); border-radius: 50%; background: color-mix(in srgb, var(--o-surface) 60%, transparent); color: var(--o-text); cursor: pointer; transition: transform 0.15s ease, background-color 0.2s ease; }
.o-cart__close:hover { background: var(--o-surface); }
.o-cart__close:active { transform: scale(0.94); }
.o-cart__free { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-ok) 12%, transparent); color: var(--o-ok); font-size: 14px; font-weight: 600; }
.o-cart__lines { display: grid; }
.o-cart__line { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: start; padding-block: 14px; border-block-start: 1px solid var(--o-line); }
.o-cart__line:first-child { border-block-start: 0; padding-block-start: 4px; }
.o-cart__pic { display: grid; place-items: center; width: 76px; height: 76px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 6%, var(--o-surface)) 80%); }
.o-cart__pic svg { width: 54px; height: 54px; }
.o-cart__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-cart__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-cart__glow { fill: color-mix(in srgb, var(--o-accent) 28%, transparent); }
.o-cart__bolt { fill: var(--o-surface); }
.o-cart__text { display: grid; justify-items: start; gap: 2px; }
.o-cart h3 { font-family: var(--o-font-body); font-size: 15px; font-weight: 600; letter-spacing: 0; line-height: 1.35; }
.o-cart__text p { color: var(--o-quiet); font-size: 13px; }
.o-cart__qty { display: flex; align-items: center; margin-block-start: 8px; padding: 2px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); }
.o-cart__qty button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-text); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-cart__qty button:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-cart__qty button:active { transform: scale(0.94); }
.o-cart__qty input { width: 26px; padding: 0; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 14px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.o-cart__end { display: grid; justify-items: end; align-content: space-between; height: 100%; gap: 8px; }
.o-cart__end b { font-size: 15px; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
.o-cart__end small, .o-cart__sum small { color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-cart__bin { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: color 0.2s ease, background-color 0.2s ease; }
.o-cart__bin:hover { background: color-mix(in srgb, var(--o-bad) 10%, transparent); color: var(--o-bad); }
.o-cart__foot { display: grid; gap: 8px; padding-block-start: 16px; border-block-start: 1px solid var(--o-line); }
.o-cart__sum { display: flex; align-items: baseline; justify-content: space-between; font-size: 15px; font-weight: 600; }
.o-cart__sum b { font-family: var(--o-font-head); font-size: 26px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); font-variant-numeric: tabular-nums; }
.o-cart__note { color: var(--o-quiet); font-size: 13px; }
.o-cart__go { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; margin-block-start: 8px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 16px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-cart__go:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-cart__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-cart__more { justify-self: center; padding: 8px 12px; color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-cart__more:hover { color: var(--o-text); }
.o-cart :where(a, button, input):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-cart__close, .o-cart__qty button, .o-cart__bin, .o-cart__go { transition: none; } }
@container (max-width: 480px) {
  .o-cart { padding: 24px 12px; }
  .o-cart__panel { padding: 18px 16px; }
  .o-cart__line { gap: 12px; }
  .o-cart__pic { width: 64px; height: 64px; }
  .o-cart__pic svg { width: 46px; height: 46px; }
  .o-cart__qty button { width: 44px; height: 44px; }
  .o-cart__bin { width: 44px; height: 44px; margin-inline-end: -10px; }
}
```
