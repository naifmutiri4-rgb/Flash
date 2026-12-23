# Product details — تفاصيل المنتج (`product-buy-box`)

- **Category:** Products / المنتجات (`products`)
- **About (EN):** The top of a product page: a big lit stage with glass spec chips, then the name, rating, price, colour swatches that recolour the product, a quantity stepper, a metal-ringed "Add to cart" and a delivery promise. Use it as the first screen of every product page.
- **الوصف (AR):** أعلى صفحة المنتج: منصّة كبيرة مضاءة عليها حبوب مواصفات من زجاج، وبعدها الاسم والتقييم والسعر، وألوان تغيّر لون المنتج، وعدّاد كمية، و«أضف للسلة» بحلقة معدن، ووعد التوصيل. استخدمه كأول شاشة في كل صفحة منتج.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `product-grid`, `review-card`, `trust-badges`

## Prompt (EN)
The top of a product page for a home tech store, two columns on a soft coloured backdrop.
Start column: a big rounded square stage with a soft radial glow and a simple flat drawing of wireless headphones, a soft shadow under them. Two small glass chips float on the stage ("Noise cancelling", "40 h battery"), each with a tiny icon.
End column: a small category line ("Audio"), a big heading "Sada wireless headphones", a row of five stars with "4.8" and a "212 reviews" link, then the price big and heavy (449 SAR) with the old price (549) struck through and a soft green chip "You save 100 SAR".
Then "Colour: Midnight" and three round swatches built on radio inputs (Midnight, Sand, Silver). The picked swatch gets a ring with a gap; picking one recolours the headphones on the stage straight away (CSS :has, no script) and changes the colour name.
Then one row: a quantity stepper (minus, 1, plus) in a pill, a big "Add to cart" button filled with the brand colour wearing a 2px chrome ring that turns slowly (conic gradient on an animated @property angle, stopped when reduced motion is on), lifting 1px on hover and dropping 1px on press, and a round glass heart button.
Under it, a glass panel with a truck icon: "Get it today in Riyadh" with a small pulsing green dot, and "Order in the next 3 h 20 min. Two to four days to other cities." Under that, two quiet lines with icons: "Delivery on us over 200 SAR" and "Returns within 14 days".
On a phone the stage comes first and everything stacks. The plus and minus of the stepper need a few lines of script to change the number.

## الـ Prompt (AR)
أعلى صفحة منتج لمتجر أجهزة منزلية ذكية، عمودين على خلفية ملوّنة ناعمة.
عمود البداية: منصّة مربعة كبيرة مدوّرة فيها توهّج دائري ناعم ورسمة بسيطة مسطّحة لسماعة لاسلكية وتحتها ظل ناعم. فوق المنصّة حبتين زجاج صغار («عزل الضوضاء»، «بطارية 40 ساعة») كل وحدة بأيقونة صغيرة.
عمود النهاية: سطر صغير للتصنيف («صوتيات»)، وعنوان كبير «سماعة صدى اللاسلكية»، وصف خمس نجوم مع «4.8» ورابط «212 تقييم»، وبعدها السعر كبير وثقيل (449 ر.س) والسعر القديم (549) مشطوب، وحبّة خضرا ناعمة «توفّر 100 ر.س».
بعدها «اللون: ليلي» وثلاث دوائر ألوان مبنية على radio (ليلي، رملي، فضي). اللون المختار عليه حلقة بينها وبينه فراغ؛ واختيار لون يغيّر لون السماعة على المنصّة على طول (CSS :has بدون سكربت) ويغيّر اسم اللون.
بعدها صف واحد: عدّاد كمية (ناقص، 1، زائد) في حبّة، وزر كبير «أضف للسلة» معبّى بلون الهوية حوله حلقة كروم عرضها 2px تدور على مهل (تدرّج conic بزاوية @property متحركة، توقف لما تكون الحركة مطفية)، يرتفع 1px وقت المرور وينزل 1px وقت الضغط، وزر قلب دائري من زجاج.
تحته لوح زجاج فيه أيقونة شاحنة: «يوصلك اليوم في الرياض» ونقطة خضرا صغيرة تنبض، و«اطلب خلال 3 ساعات و20 دقيقة. ومن يومين لأربعة أيام لباقي المدن.» وتحته سطرين هاديين بأيقونات: «التوصيل علينا فوق 200 ر.س» و«الإرجاع خلال 14 يوم».
على الجوال المنصّة تجي أول وكل شي ينرص تحت بعض. الزائد والناقص في العدّاد يحتاجون كم سطر سكربت عشان يغيّرون الرقم.

## Why It Works (EN)
- Picking a colour recolours the drawing at once, so people see what they are buying before they press anything.
- The metal ring sits on "Add to cart" and nowhere else, so the one step that makes money is the brightest thing on the page.
- The delivery line answers "when will it get to me?" right under the button, which is the last doubt before someone adds.

## ليش يشتغل (AR)
- لما تختار لون يتغيّر لون الرسمة على طول، فالناس تشوف وش بتشتري قبل ما تضغط أي شي.
- حلقة المعدن على «أضف للسلة» وبس، فالخطوة الوحيدة اللي تجيب فلوس هي ألمع شي في الصفحة.
- سطر التوصيل يجاوب «متى يوصلني؟» تحت الزر مباشرة، وهذا آخر تردد قبل ما أحد يضيف.

## HTML (AR — RTL)
```html
<section class="o-buy">
  <div class="o-buy__stage">
    <span class="o-buy__spec o-buy__spec--a"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/></svg>عزل الضوضاء</span>
    <span class="o-buy__spec o-buy__spec--b"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="16" height="10" rx="3"/><path d="M22 11v2M7 10v4M11 10v4"/></svg>بطارية 40 ساعة</span>
    <svg class="o-buy__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-buy__sh" cx="60" cy="108" rx="36" ry="5"/><path class="o-buy__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-buy__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-buy__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-buy__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-buy__f" x="87" y="67" width="9" height="26" rx="4.5"/></svg>
  </div>
  <div class="o-buy__info">
    <a class="o-buy__cat" href="#">صوتيات</a>
    <h1>سماعة صدى اللاسلكية</h1>
    <p class="o-buy__rate"><span class="o-buy__stars" aria-label="4.8 من 5"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></span><b>4.8</b><a href="#">212 تقييم</a></p>
    <p class="o-buy__price"><b>449</b><small>ر.س</small><s>549</s><span>توفّر 100 ر.س</span></p>
    <fieldset class="o-buy__colours">
      <legend>اللون: <b class="o-buy__name o-buy__name--1">ليلي</b><b class="o-buy__name o-buy__name--2">رملي</b><b class="o-buy__name o-buy__name--3">فضي</b></legend>
      <label class="o-buy__sw o-buy__sw--1"><input type="radio" name="o-buy-colour" id="o-buy-c1" class="o-buy__c1" checked><span class="o-buy__hide">ليلي</span></label>
      <label class="o-buy__sw o-buy__sw--2"><input type="radio" name="o-buy-colour" id="o-buy-c2" class="o-buy__c2"><span class="o-buy__hide">رملي</span></label>
      <label class="o-buy__sw o-buy__sw--3"><input type="radio" name="o-buy-colour" id="o-buy-c3" class="o-buy__c3"><span class="o-buy__hide">فضي</span></label>
    </fieldset>
    <div class="o-buy__row">
      <div class="o-buy__qty">
        <button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
        <input type="text" inputmode="numeric" value="1" aria-label="الكمية">
        <button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <a class="o-buy__add" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h15l-1.5 8H7.5zM6 7 5 3H2M9 20h.01M18 20h.01"/></svg>أضف للسلة</a>
      <button class="o-buy__fav" type="button" aria-label="أضف للمفضلة"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
    </div>
    <div class="o-buy__ship">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg></i>
      <div>
        <p class="o-buy__when"><span class="o-buy__dot" aria-hidden="true"></span>يوصلك اليوم في الرياض</p>
        <p>اطلب خلال 3 ساعات و20 دقيقة. ومن يومين لأربعة أيام لباقي المدن.</p>
      </div>
    </div>
    <ul class="o-buy__notes">
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4"/></svg>التوصيل علينا فوق 200 ر.س</li>
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>الإرجاع خلال 14 يوم</li>
    </ul>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-buy">
  <div class="o-buy__stage">
    <span class="o-buy__spec o-buy__spec--a"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/></svg>Noise cancelling</span>
    <span class="o-buy__spec o-buy__spec--b"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="16" height="10" rx="3"/><path d="M22 11v2M7 10v4M11 10v4"/></svg>40 h battery</span>
    <svg class="o-buy__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-buy__sh" cx="60" cy="108" rx="36" ry="5"/><path class="o-buy__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-buy__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-buy__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-buy__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-buy__f" x="87" y="67" width="9" height="26" rx="4.5"/></svg>
  </div>
  <div class="o-buy__info">
    <a class="o-buy__cat" href="#">Audio</a>
    <h1>Sada wireless headphones</h1>
    <p class="o-buy__rate"><span class="o-buy__stars" aria-label="4.8 out of 5"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></span><b>4.8</b><a href="#">212 reviews</a></p>
    <p class="o-buy__price"><b>449</b><small>SAR</small><s>549</s><span>You save 100 SAR</span></p>
    <fieldset class="o-buy__colours">
      <legend>Colour: <b class="o-buy__name o-buy__name--1">Midnight</b><b class="o-buy__name o-buy__name--2">Sand</b><b class="o-buy__name o-buy__name--3">Silver</b></legend>
      <label class="o-buy__sw o-buy__sw--1"><input type="radio" name="o-buy-colour" id="o-buy-c1" class="o-buy__c1" checked><span class="o-buy__hide">Midnight</span></label>
      <label class="o-buy__sw o-buy__sw--2"><input type="radio" name="o-buy-colour" id="o-buy-c2" class="o-buy__c2"><span class="o-buy__hide">Sand</span></label>
      <label class="o-buy__sw o-buy__sw--3"><input type="radio" name="o-buy-colour" id="o-buy-c3" class="o-buy__c3"><span class="o-buy__hide">Silver</span></label>
    </fieldset>
    <div class="o-buy__row">
      <div class="o-buy__qty">
        <button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
        <input type="text" inputmode="numeric" value="1" aria-label="Quantity">
        <button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <a class="o-buy__add" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h15l-1.5 8H7.5zM6 7 5 3H2M9 20h.01M18 20h.01"/></svg>Add to cart</a>
      <button class="o-buy__fav" type="button" aria-label="Add to wishlist"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
    </div>
    <div class="o-buy__ship">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg></i>
      <div>
        <p class="o-buy__when"><span class="o-buy__dot" aria-hidden="true"></span>Get it today in Riyadh</p>
        <p>Order in the next 3 h 20 min. Two to four days to other cities.</p>
      </div>
    </div>
    <ul class="o-buy__notes">
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4"/></svg>Delivery on us over 200 SAR</li>
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>Returns within 14 days</li>
    </ul>
  </div>
</section>
```

## CSS
```css
@property --o-buy-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-buy { --o-buy-body: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 48px; align-items: center; padding: 64px 48px; background: var(--o-backdrop); }
.o-buy:has(.o-buy__c2:checked) { --o-buy-body: color-mix(in srgb, var(--o-accent) 50%, color-mix(in srgb, var(--o-text) 30%, var(--o-surface))); }
.o-buy:has(.o-buy__c3:checked) { --o-buy-body: color-mix(in srgb, var(--o-text) 22%, var(--o-surface)); }
.o-buy__stage { position: relative; display: grid; place-items: center; aspect-ratio: 1; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: radial-gradient(58% 52% at 50% 46%, color-mix(in srgb, var(--o-accent) 30%, var(--o-surface)), color-mix(in srgb, var(--o-text) 6%, var(--o-surface)) 75%); box-shadow: var(--o-shadow); }
.o-buy__art { width: 62%; height: auto; }
.o-buy__sh { fill: color-mix(in srgb, var(--o-text) 14%, transparent); }
.o-buy__d { fill: var(--o-buy-body); transition: fill 0.3s ease; }
.o-buy__f { fill: color-mix(in srgb, var(--o-buy-body) 55%, var(--o-text)); transition: fill 0.3s ease; }
.o-buy__band { fill: none; stroke: color-mix(in srgb, var(--o-buy-body) 80%, var(--o-text)); transition: stroke 0.3s ease; }
.o-buy__spec { position: absolute; display: inline-flex; align-items: center; gap: 7px; padding: 8px 13px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); font-size: 13px; font-weight: 600; white-space: nowrap; }
.o-buy__spec--a { inset-block-start: 22px; inset-inline-start: 22px; }
.o-buy__spec--b { inset-block-end: 24px; inset-inline-end: 22px; }
.o-buy__info { display: grid; justify-items: start; gap: 14px; }
.o-buy__cat { color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-buy__cat:hover { color: var(--o-text); }
.o-buy h1 { margin-block-start: -6px; font-size: clamp(28px, 3.6cqw, 40px); text-wrap: balance; }
.o-buy__rate { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; }
.o-buy__stars { display: flex; gap: 1px; color: var(--o-text); }
.o-buy__rate a { color: var(--o-quiet); text-decoration: underline; text-underline-offset: 3px; }
.o-buy__price { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }
.o-buy__price b { font-family: var(--o-font-head); font-size: 36px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-buy__price small { color: var(--o-quiet); font-size: 15px; font-weight: 600; }
.o-buy__price s { margin-inline-start: 6px; color: var(--o-quiet); font-size: 16px; }
.o-buy__price span { align-self: center; margin-inline-start: 6px; padding: 4px 10px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 14%, var(--o-surface)); color: var(--o-ok); font-size: 13px; font-weight: 600; }
.o-buy__colours { display: flex; flex-wrap: wrap; gap: 10px; margin: 0; padding: 0; border: 0; }
.o-buy__colours legend { margin-block-end: 10px; padding: 0; color: var(--o-quiet); font-size: 14px; }
.o-buy__colours legend b { color: var(--o-text); font-weight: 600; }
.o-buy__name--2, .o-buy__name--3 { display: none; }
.o-buy:has(.o-buy__c2:checked) .o-buy__name--1, .o-buy:has(.o-buy__c3:checked) .o-buy__name--1 { display: none; }
.o-buy:has(.o-buy__c2:checked) .o-buy__name--2, .o-buy:has(.o-buy__c3:checked) .o-buy__name--3 { display: inline; }
.o-buy__sw { position: relative; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; cursor: pointer; }
.o-buy__sw::before { content: ""; width: 32px; height: 32px; border-radius: 50%; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-text) 18%, transparent), inset 0 6px 10px -4px color-mix(in srgb, var(--o-surface) 50%, transparent); transition: transform 0.2s ease; }
.o-buy__sw--1::before { background: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-buy__sw--2::before { background: color-mix(in srgb, var(--o-accent) 50%, color-mix(in srgb, var(--o-text) 30%, var(--o-surface))); }
.o-buy__sw--3::before { background: color-mix(in srgb, var(--o-text) 22%, var(--o-surface)); }
.o-buy__sw:hover::before { transform: scale(1.08); }
.o-buy__sw input { position: absolute; inset: 0; margin: 0; border-radius: 50%; appearance: none; cursor: pointer; }
.o-buy__sw input:checked { box-shadow: inset 0 0 0 2px var(--o-text); }
.o-buy__sw input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-buy__hide { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-buy__row { display: flex; align-items: center; gap: 10px; width: 100%; margin-block-start: 6px; }
.o-buy__qty { display: flex; align-items: center; flex: none; height: 52px; padding: 4px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); }
.o-buy__qty button { display: grid; place-items: center; width: 42px; height: 42px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-text); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-buy__qty button:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-buy__qty button:active { transform: scale(0.94); }
.o-buy__qty input { width: 32px; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 16px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.o-buy__add { display: inline-flex; flex: 1; align-items: center; justify-content: center; gap: 9px; min-height: 52px; padding-inline: 22px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(var(--o-brand), var(--o-brand)) padding-box, conic-gradient(from var(--o-buy-a), var(--o-page), color-mix(in srgb, var(--o-text) 70%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-on-brand); font-size: 16px; font-weight: 600; white-space: nowrap; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); animation: o-buy-turn 6s linear infinite; transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-buy__add:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-buy__add:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
@keyframes o-buy-turn { to { --o-buy-a: 360deg; } }
.o-buy__fav { display: grid; place-items: center; flex: none; width: 52px; height: 52px; padding: 0; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); color: var(--o-text); cursor: pointer; transition: transform 0.15s ease, color 0.2s ease; }
.o-buy__fav:hover { color: var(--o-bad); }
.o-buy__fav:active { transform: scale(0.94); }
.o-buy__ship { display: flex; gap: 14px; width: 100%; padding: 16px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); color: var(--o-quiet); font-size: 14px; }
.o-buy__ship i { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: var(--o-radius-s); background: var(--o-soft); color: var(--o-brand); }
.o-buy__when { display: flex; align-items: center; gap: 8px; margin-block-end: 2px; color: var(--o-text); font-size: 15px; font-weight: 600; }
.o-buy__dot { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--o-ok); }
.o-buy__dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-buy-pulse 2s ease-out infinite; }
@keyframes o-buy-pulse { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(2.8); } }
.o-buy__notes { display: flex; flex-wrap: wrap; gap: 8px 20px; color: var(--o-quiet); font-size: 14px; }
.o-buy__notes li { display: flex; align-items: center; gap: 7px; }
.o-buy :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-buy__add, .o-buy__dot::after { animation: none; } .o-buy__d, .o-buy__f, .o-buy__band, .o-buy__sw::before, .o-buy__add, .o-buy__qty button, .o-buy__fav { transition: none; } }
@container (max-width: 760px) {
  .o-buy { grid-template-columns: minmax(0, 1fr); gap: 28px; padding: 32px 16px 48px; }
  .o-buy__stage { aspect-ratio: 5 / 4; }
  .o-buy__art { width: 50%; }
  .o-buy__spec { font-size: 12.5px; padding: 7px 11px; }
  .o-buy__spec--a { inset-block-start: 14px; inset-inline-start: 14px; }
  .o-buy__spec--b { inset-block-end: 14px; inset-inline-end: 14px; }
  .o-buy__price b { font-size: 32px; }
}
@container (max-width: 400px) { .o-buy__fav { display: none; } .o-buy__add { padding-inline: 14px; } }
```
