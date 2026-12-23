# Chat button — زر المحادثة (`contact-bubble`)

- **Category:** Buttons / الأزرار (`buttons`)
- **About (EN):** A round chat button floating in the corner of the store, shown open: a small glass panel with a real person's name, a reply time, quick answers to tap and a message box. Use it on a store or a help page.
- **الوصف (AR):** زر محادثة دائري طاير في زاوية المتجر، معروض وهو مفتوح: لوح زجاج صغير فيه اسم شخص حقيقي، ووقت الرد، وإجابات سريعة تنضغط، ومربع رسالة. استخدمه في متجر أو صفحة مساعدة.
- **Works with:** salla, zid
- **Goes well with:** `order-tracking`, `product-grid`, `small-footer`

## Prompt (EN)
A floating chat button for a store, shown open over a soft, blurred glimpse of a product page (three product tiles drawn with soft tints).
The button: a 56px circle in the brand colour in the bottom end corner, with a light line on its top edge and a soft coloured shadow; it lifts 1px on hover and shrinks to 0.94 on press. Closed it shows a chat bubble icon and a small "1" badge; open, the icon turns into a cross with a quarter turn.
Above it, aligned to the same corner, a 320px glass panel (see-through fill, strong blur behind, one-pixel light edge, soft shadow) that rises in with a short fade:
Header: a round avatar with initials and a small green online dot, "Sara from Zawiya" and a quiet "Usually replies in 5 minutes".
One message bubble from Sara: "Hi! Need help picking headphones, or want to track an order?"
Three quick-answer chips that wrap: "Track my order", "Delivery times", "Return an item"; they lift on hover.
A message box at the bottom: a rounded field "Write a message" and a round send button with an arrow that points the other way in Arabic.
Built with details and summary, so it opens and closes with no script; the panel and button sit at the end corner in both languages. On a phone the panel fills the width less 16px on each side.

## الـ Prompt (AR)
زر محادثة طاير لمتجر، معروض وهو مفتوح فوق لمحة ناعمة مغبّشة من صفحة منتجات (ثلاث مربعات منتجات مرسومة بألوان خفيفة).
الزر: دائرة 56px بلون الهوية في الزاوية السفلية من جهة النهاية، فوقه خط ضو على الحافة العلوية وتحته ظل ملوّن ناعم؛ يرتفع 1px وقت المرور ويصغر لـ 0.94 وقت الضغط. وهو مقفل تطلع أيقونة فقاعة محادثة وشارة صغيرة «1»؛ ولما ينفتح الأيقونة تصير علامة إغلاق بربع لفّة.
فوقه، على نفس الزاوية، لوح زجاج عرضه 320px (تعبئة شفافة، ضباب قوي وراه، حافة ضو بعرض بكسل، وظل ناعم) يطلع بظهور قصير:
الرأس: صورة دائرية بالحروف الأولى ونقطة خضراء صغيرة للمتصل، و«سارة من زاوية» و«ترد عادة خلال 5 دقايق» هادية.
فقاعة رسالة وحدة من سارة: «هلا! تبي مساعدة في اختيار سماعة، أو تبي تتابع طلبك؟»
ثلاث حبوب إجابات سريعة تنكسر للسطر الثاني: «تتبّع طلبي»، «مواعيد التوصيل»، «إرجاع منتج»؛ ترتفع وقت المرور.
مربع رسالة تحت: حقل مدوّر «اكتب رسالتك» وزر إرسال دائري بسهم يأشر للجهة الثانية بالعربي.
مبني بـ details وsummary، فينفتح وينقفل بدون سكربت؛ واللوح والزر في زاوية النهاية باللغتين. على الجوال ياخذ اللوح العرض كله ناقص 16px من كل جهة.

## Why It Works (EN)
- A name, a face and "usually replies in 5 minutes" tell people a person is there and how long they will wait.
- The quick answers cover what most people ask (where is my order, when will it arrive), so many never need to type.
- The panel is glass, so the product page stays visible behind it and nobody feels they have left the shop.

## ليش يشتغل (AR)
- الاسم والصورة و«يرد عادة خلال 5 دقايق» يقولون للشخص إن فيه أحد وكم بينتظر.
- الإجابات السريعة تغطي اللي يسأل عنه أغلب الناس (وين طلبي، متى يوصل)، فكثير منهم ما يحتاج يكتب.
- اللوح زجاج، فصفحة المنتج تبقى باينة وراه وما أحد يحس إنه طلع من المتجر.

## HTML (AR — RTL)
```html
<div class="o-chat">
  <div class="o-chat__page" aria-hidden="true"><i></i><i></i><i></i></div>
  <details class="o-chat__w" open>
    <summary class="o-chat__fab" aria-label="كلّمنا">
      <svg class="o-chat__open" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.4A7.5 7.5 0 1 1 20 11.5z"/></svg>
      <svg class="o-chat__close" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      <b class="o-chat__badge" aria-hidden="true">1</b>
    </summary>
    <div class="o-chat__panel">
      <header class="o-chat__head">
        <span class="o-chat__face" aria-hidden="true">سع</span>
        <p><b>سارة من زاوية</b><span>ترد عادة خلال 5 دقايق</span></p>
      </header>
      <p class="o-chat__msg">هلا! تبي مساعدة في اختيار سماعة، أو تبي تتابع طلبك؟</p>
      <div class="o-chat__quick">
        <a href="#">تتبّع طلبي</a>
        <a href="#">مواعيد التوصيل</a>
        <a href="#">إرجاع منتج</a>
      </div>
      <form class="o-chat__send" action="#">
        <input type="text" placeholder="اكتب رسالتك" aria-label="الرسالة">
        <button type="submit" aria-label="أرسل"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
    </div>
  </details>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-chat">
  <div class="o-chat__page" aria-hidden="true"><i></i><i></i><i></i></div>
  <details class="o-chat__w" open>
    <summary class="o-chat__fab" aria-label="Chat with us">
      <svg class="o-chat__open" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.4A7.5 7.5 0 1 1 20 11.5z"/></svg>
      <svg class="o-chat__close" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      <b class="o-chat__badge" aria-hidden="true">1</b>
    </summary>
    <div class="o-chat__panel">
      <header class="o-chat__head">
        <span class="o-chat__face" aria-hidden="true">SA</span>
        <p><b>Sara from Zawiya</b><span>Usually replies in 5 minutes</span></p>
      </header>
      <p class="o-chat__msg">Hi! Need help picking headphones, or want to track an order?</p>
      <div class="o-chat__quick">
        <a href="#">Track my order</a>
        <a href="#">Delivery times</a>
        <a href="#">Return an item</a>
      </div>
      <form class="o-chat__send" action="#">
        <input type="text" placeholder="Write a message" aria-label="Message">
        <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
    </div>
  </details>
</div>
```

## CSS
```css
.o-chat { position: relative; min-height: 540px; overflow: hidden; padding: 32px; background: var(--o-backdrop); }
.o-chat__page { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; opacity: 0.7; filter: blur(1px); }
.o-chat__page i { aspect-ratio: 3 / 4; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: linear-gradient(160deg, var(--o-soft), color-mix(in srgb, var(--o-accent) 18%, var(--o-surface))); }
.o-chat__page i:nth-child(2) { background: linear-gradient(200deg, color-mix(in srgb, var(--o-brand) 10%, var(--o-surface)), var(--o-soft)); }
.o-chat__w { position: absolute; inset-inline-end: 24px; inset-block-end: 24px; }
.o-chat__fab { position: relative; display: grid; place-items: center; width: 56px; height: 56px; margin-inline-start: auto; border-radius: 50%; background: var(--o-brand); color: var(--o-on-brand); cursor: pointer; list-style: none; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 12px 28px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-chat__fab::-webkit-details-marker { display: none; }
.o-chat__fab:hover { transform: translateY(-1px); }
.o-chat__fab:active { transform: scale(0.94); }
.o-chat__fab:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-chat__fab svg { grid-area: 1 / 1; transition: rotate 0.25s ease, opacity 0.2s ease; }
.o-chat__close { opacity: 0; rotate: -90deg; }
.o-chat__w[open] .o-chat__open { opacity: 0; rotate: 90deg; }
.o-chat__w[open] .o-chat__close { opacity: 1; rotate: 0deg; }
.o-chat__badge { position: absolute; inset-block-start: -2px; inset-inline-end: -2px; display: grid; place-items: center; min-width: 20px; height: 20px; border: 2px solid var(--o-page); border-radius: 999px; background: var(--o-bad); color: var(--o-page); font-size: 11px; transition: scale 0.2s ease; }
.o-chat__w[open] .o-chat__badge { scale: 0; }
.o-chat__panel { position: absolute; inset-inline-end: 0; inset-block-end: calc(100% + 14px); display: grid; gap: 14px; width: 320px; padding: 16px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: color-mix(in srgb, var(--o-surface) 78%, transparent); -webkit-backdrop-filter: blur(calc(var(--o-blur) * 1.4)) saturate(160%); backdrop-filter: blur(calc(var(--o-blur) * 1.4)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 24px 48px -20px color-mix(in srgb, var(--o-text) 45%, transparent), var(--o-shadow); animation: o-chat-in 0.22s ease-out; }
.o-chat__head { display: flex; align-items: center; gap: 12px; padding-block-end: 14px; border-block-end: 1px solid var(--o-line); }
.o-chat__face { position: relative; display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 13px; font-weight: 700; }
.o-chat__face::after { content: ""; position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 11px; height: 11px; border: 2px solid var(--o-surface); border-radius: 50%; background: var(--o-ok); }
.o-chat__head p { display: grid; }
.o-chat__head b { font-size: 15px; font-weight: 600; }
.o-chat__head span { color: var(--o-quiet); font-size: 13px; }
.o-chat__msg { justify-self: start; max-width: 92%; padding: 10px 14px; border-radius: 16px 16px 16px 4px; background: color-mix(in srgb, var(--o-text) 7%, transparent); font-size: 14.5px; line-height: 1.5; }
.o-chat__msg:dir(rtl) { border-radius: 16px 16px 4px 16px; }
.o-chat__quick { display: flex; flex-wrap: wrap; gap: 6px; }
.o-chat__quick a { display: inline-flex; align-items: center; min-height: 36px; padding: 0 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-surface); font-size: 13.5px; font-weight: 500; box-shadow: 0 1px 2px color-mix(in srgb, var(--o-text) 8%, transparent); transition: transform 0.15s ease, border-color 0.2s ease; }
.o-chat__quick a:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--o-text) 30%, transparent); }
.o-chat__quick a:focus-visible, .o-chat__send button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-chat__send { display: flex; gap: 8px; }
.o-chat__send input { flex: 1; min-width: 0; height: 44px; padding-inline: 16px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); font-size: 14.5px; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-chat__send input::placeholder { color: var(--o-quiet); }
.o-chat__send input:focus { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent); }
.o-chat__send button { display: grid; place-items: center; flex: none; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: var(--o-text); color: var(--o-page); cursor: pointer; transition: transform 0.15s ease; }
.o-chat__send button:active { transform: scale(0.94); }
.o-chat__send button:dir(rtl) svg { transform: scaleX(-1); }
@keyframes o-chat-in { from { opacity: 0; translate: 0 8px; } }
@media (prefers-reduced-motion: reduce) { .o-chat__panel { animation: none; } .o-chat__fab, .o-chat__fab svg, .o-chat__badge, .o-chat__quick a, .o-chat__send input, .o-chat__send button { transition: none; } }
@container (max-width: 480px) { .o-chat { min-height: 520px; padding: 16px; } .o-chat__w { inset-inline-end: 16px; inset-block-end: 16px; } .o-chat__panel { width: calc(100cqw - 32px); } }
```
