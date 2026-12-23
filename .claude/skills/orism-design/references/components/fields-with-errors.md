# Input with validation — حقول مع تحقق (`fields-with-errors`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** Text fields with floating labels, a soft glow when you type, a tick when an answer is right and a clear line when it is wrong. Use it on any form people fill in once and must get right, like shop details or checkout.
- **الوصف (AR):** حقول نص بعناوين تطفو فوق، وتوهّج ناعم وقت الكتابة، وعلامة صح لما تكون الإجابة سليمة وسطر واضح لما تكون غلط. استخدمها في أي نموذج يتعبّى مرة وحدة ومهم يكون صحيح، مثل بيانات المتجر أو الدفع.
- **Works with:** salla, zid
- **Goes well with:** `sign-up-card`, `settings-switches`, `three-alerts`

## Prompt (EN)
A small form card made of glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. Heading "Your shop details", one quiet line under it: "These show on every invoice you send."
Three tall text fields (56px) with floating labels: the label sits inside the empty field like a placeholder, and when the field has focus or a value it shrinks and floats to the top edge of the box. Field one, "Shop name", holds "Zawiya Home Tech" and shows a small green tick at the end that draws itself. Field two, "Email", holds "noura@example": its border is the error colour with a faint red glow, it shakes sideways once (about 400ms), and under it a line with a warning icon says "Add the end of the address, like noura@example.com". Field three, "VAT number", is the one being typed in: its border turns the brand colour with a soft glow ring of the brand and accent colours, and under it a hint "15 digits, starts and ends with 3" with a "8/15" count at the end.
A full-width filled "Save details" button with a light line on its top edge, lifting 1px on hover and dropping on press.
Use :focus-within and :has() for the floating labels and :user-invalid for real errors. The shake and every transition stop when reduced motion is on. On a phone the card fills the width.

## الـ Prompt (AR)
بطاقة نموذج صغيرة من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «بيانات متجرك» وتحته سطر هادي: «تطلع في كل فاتورة ترسلها».
ثلاث حقول نص طويلة (56px) بعناوين تطفو: العنوان داخل الحقل الفاضي مثل نص توضيحي، ولما يصير عليه التركيز أو فيه قيمة يصغر ويطفو لحافة الخانة العلوية. الحقل الأول «اسم المتجر» فيه «زاوية للتقنية المنزلية» وفي نهايته علامة صح خضراء صغيرة ترسم نفسها. الحقل الثاني «الإيميل» فيه «noura@example»: حدّه بلون الخطأ مع توهّج أحمر خفيف، ويهتز يمين ويسار مرة وحدة (حوالي 400ms)، وتحته سطر بأيقونة تنبيه يقول «كمّل آخر الإيميل، مثل noura@example.com». الحقل الثالث «الرقم الضريبي» هو اللي يتكتب فيه الحين: حدّه بلون الهوية مع حلقة توهّج ناعمة من لون الهوية واللون الثاني، وتحته تلميح «15 رقم، يبدأ وينتهي بـ 3» وفي آخره عدّاد «8/15».
زر معبّى بعرض البطاقة «احفظ البيانات» فوقه خط ضو، يرتفع 1px وقت المرور وينزل وقت الضغط.
استخدم :focus-within و:has() للعناوين الطايفة و:user-invalid للأخطاء الحقيقية. الاهتزاز وكل الانتقالات توقف لما تكون الحركة مطفية. على الجوال تاخذ البطاقة العرض كله.

## Why It Works (EN)
- The label floats above the value instead of vanishing, so a filled form still says what each box holds.
- The error sits right under its field and says how to fix it ("add the end of the address"), not just that something is wrong.
- The wrong field shakes once and turns red, so the eye finds it; colour is never the only sign, there is an icon and words too.

## ليش يشتغل (AR)
- العنوان يطفو فوق القيمة بدل ما يختفي، فحتى النموذج المعبّى يقول وش في كل خانة.
- الخطأ تحت حقله مباشرة ويقول كيف تصلّحه («كمّل آخر الإيميل»)، مو بس إن فيه شي غلط.
- الحقل الغلط يهتز مرة وحدة ويصير أحمر، فالعين تلقاه؛ واللون مو العلامة الوحيدة، فيه أيقونة وكلام بعد.

## HTML (AR — RTL)
```html
<div class="o-vf">
  <form class="o-vf__card" action="#">
    <h3>بيانات متجرك</h3>
    <p class="o-vf__lead">تطلع في كل فاتورة ترسلها.</p>
    <div class="o-vf__f is-good">
      <input id="o-vf-shop" type="text" placeholder=" " value="زاوية للتقنية المنزلية" autocomplete="organization">
      <label for="o-vf-shop">اسم المتجر</label>
      <svg class="o-vf__ok" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
    </div>
    <div class="o-vf__f">
      <input id="o-vf-email" type="email" placeholder=" " value="noura@example" aria-invalid="true" aria-describedby="o-vf-email-msg" autocomplete="email">
      <label for="o-vf-email">الإيميل</label>
      <p class="o-vf__msg" id="o-vf-email-msg"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg><span>كمّل آخر الإيميل، مثل <bdi>noura@example.com</bdi></span></p>
    </div>
    <div class="o-vf__f is-focus">
      <input id="o-vf-vat" type="text" inputmode="numeric" placeholder=" " value="31012345" maxlength="15" aria-describedby="o-vf-vat-hint">
      <label for="o-vf-vat">الرقم الضريبي</label>
      <p class="o-vf__hint" id="o-vf-vat-hint"><span>15 رقم، يبدأ وينتهي بـ 3</span><span class="o-vf__count">8/15</span></p>
    </div>
    <button class="o-vf__save" type="submit">احفظ البيانات</button>
  </form>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-vf">
  <form class="o-vf__card" action="#">
    <h3>Your shop details</h3>
    <p class="o-vf__lead">These show on every invoice you send.</p>
    <div class="o-vf__f is-good">
      <input id="o-vf-shop" type="text" placeholder=" " value="Zawiya Home Tech" autocomplete="organization">
      <label for="o-vf-shop">Shop name</label>
      <svg class="o-vf__ok" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
    </div>
    <div class="o-vf__f">
      <input id="o-vf-email" type="email" placeholder=" " value="noura@example" aria-invalid="true" aria-describedby="o-vf-email-msg" autocomplete="email">
      <label for="o-vf-email">Email</label>
      <p class="o-vf__msg" id="o-vf-email-msg"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg><span>Add the end of the address, like <bdi>noura@example.com</bdi></span></p>
    </div>
    <div class="o-vf__f is-focus">
      <input id="o-vf-vat" type="text" inputmode="numeric" placeholder=" " value="31012345" maxlength="15" aria-describedby="o-vf-vat-hint">
      <label for="o-vf-vat">VAT number</label>
      <p class="o-vf__hint" id="o-vf-vat-hint"><span>15 digits, starts and ends with 3</span><span class="o-vf__count">8/15</span></p>
    </div>
    <button class="o-vf__save" type="submit">Save details</button>
  </form>
</div>
```

## CSS
```css
.o-vf { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-vf__card { display: grid; gap: 16px; width: 100%; max-width: 440px; padding: 28px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-vf__card h3 { font-size: 21px; }
.o-vf__lead { margin-block: -10px 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-vf__f { position: relative; }
.o-vf__f input { width: 100%; height: 56px; padding: 22px 16px 6px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); font-size: 16px; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-vf__f input:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-vf__f label { position: absolute; inset-inline-start: 17px; inset-block-start: 17px; color: var(--o-quiet); font-size: 16px; line-height: 1.4; pointer-events: none; transition: inset-block-start 0.2s ease, font-size 0.2s ease, color 0.2s ease; }
.o-vf__f:has(input:focus, input:not(:placeholder-shown)) label { inset-block-start: 8px; font-size: 12px; font-weight: 500; }
.o-vf__f input:focus, .o-vf:not(:focus-within) .is-focus input { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 8px 28px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-vf__f:has(input:focus) label, .o-vf:not(:focus-within) .is-focus label { color: var(--o-text); }
.o-vf__f.is-good input { padding-inline-end: 44px; }
.o-vf__ok { position: absolute; inset-inline-end: 16px; inset-block-start: 18px; stroke: var(--o-ok); stroke-dasharray: 24; stroke-dashoffset: 24; animation: o-vf-draw 0.5s 0.3s ease-out forwards; }
.o-vf__f:has(input[aria-invalid="true"], input:user-invalid) input { border-color: var(--o-bad); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-bad) 14%, transparent); animation: o-vf-shake 0.42s ease-in-out 1; }
.o-vf__f:has(input[aria-invalid="true"], input:user-invalid) label { color: var(--o-bad); }
.o-vf__msg, .o-vf__hint { display: flex; align-items: flex-start; gap: 6px; margin-block-start: 8px; padding-inline: 4px; font-size: 13.5px; line-height: 1.45; }
.o-vf__msg { color: var(--o-bad); font-weight: 500; }
.o-vf__msg svg { margin-block-start: 1px; }
.o-vf__msg bdi { font-weight: 600; }
.o-vf__hint { justify-content: space-between; color: var(--o-quiet); }
.o-vf__count { font-variant-numeric: tabular-nums; }
.o-vf__save { min-height: 48px; margin-block-start: 6px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-vf__save:hover { transform: translateY(-1px); }
.o-vf__save:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-vf__save:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-vf-shake { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }
@keyframes o-vf-draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .o-vf__f input, .o-vf__f label, .o-vf__save { transition: none; } .o-vf__f input { animation: none !important; } .o-vf__ok { animation: none; stroke-dashoffset: 0; } }
@container (max-width: 480px) { .o-vf { padding: 40px 16px; } .o-vf__card { padding: 22px 18px; } }
```
