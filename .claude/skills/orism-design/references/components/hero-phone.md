# Hero with phone — Hero مع جوال (`hero-phone`)

- **Category:** Heroes / واجهات البداية (`heroes`)
- **About (EN):** A store hero with a phone beside the headline, showing a live order on its way, and a glass notification floating off its edge. Use it when your promise is about the order after the sale: speed, tracking, delivery.
- **الوصف (AR):** Hero لمتجر فيه جوال جنب العنوان يعرض طلب في الطريق، وإشعار زجاج طاير على طرفه. استخدمه لما يكون وعدك عن الطلب بعد البيع: السرعة والتتبّع والتوصيل.
- **Works with:** salla, zid
- **Goes well with:** `centered-nav`, `order-tracking`, `mobile-tab-bar`

## Prompt (EN)
A two-column store hero for a home tech shop called Zawiya, on a soft coloured backdrop.
Start column: a small glass pill "Same-day delivery in Riyadh", a big tight headline "Order before 4. It's at your door tonight.", one quiet line (track every order from the store to your door, with a message the moment the driver leaves), two buttons (a filled "Shop now" with a faint light line on its top edge and a soft coloured shadow, lifting 1px on hover and dropping 1px on press; and a glass "Track an order"), and two small lines with check icons: "Delivery on us over 200 SAR" and "Returns within 14 days".
End column: a phone drawn in HTML and CSS standing in a soft spotlight of the accent colour. Its frame is a thin metal ring (a conic gradient of light and dark that turns slowly with an animated @property angle, stopped when reduced motion is on) with a small island at the top. On its screen, the order page: the time and status icons; a back arrow and "Order 1042"; a small map with a route line from the store to a home pin and the driver's dot on it; "On its way" big with "Arrives today, 7 to 9 pm"; a three-step tracker (Packed, On the way, Delivered) with the first done and the third glowing; the item row "Sada wireless headphones, 449 SAR"; and a filled "Track the driver" button.
Half off the phone's edge floats a glass notification (see-through fill, blur behind, one-pixel light edge): a bell icon, "Zawiya", "Your order is on its way" and "now".
On a phone the columns stack, the buttons fill the width, and the notification sits over the top of the phone.

## الـ Prompt (AR)
Hero لمتجر أجهزة منزلية اسمه «زاوية»، بعمودين على خلفية ملوّنة ناعمة.
عمود البداية: حبّة زجاج صغيرة «توصيل نفس اليوم في الرياض»، وعنوان كبير مشدود «اطلب قبل 4 العصر، ويوصلك الليلة.»، وسطر هادي (تتابع كل طلب من المتجر لين باب بيتك، وتوصلك رسالة أول ما يطلع المندوب)، وزرّين («تسوّق الحين» معبّى فوقه خط ضو خفيف وتحته ظل ملوّن ناعم، يرتفع 1px وقت المرور وينزل 1px وقت الضغط؛ و«تتبّع طلبك» زجاج)، وسطرين صغار بعلامة صح: «التوصيل علينا فوق 200 ر.س» و«إرجاع خلال 14 يوم».
عمود النهاية: جوال مرسوم بـ HTML وCSS واقف تحت ضو ناعم بلون الـ accent. إطاره حلقة معدن رفيعة (تدرّج دائري conic بين فاتح وغامق يدور على مهل بزاوية @property متحركة، ويوقف لما تكون الحركة مطفية) وفوقه جزيرة صغيرة. على شاشته صفحة الطلب: الوقت وأيقونات الحالة؛ سهم رجوع و«طلب 1042»؛ خريطة صغيرة فيها خط الطريق من المتجر لدبوس البيت ونقطة المندوب عليه؛ «في الطريق» كبيرة ومعها «يوصلك اليوم، من 7 لين 9 الليل»؛ متتبّع بثلاث خطوات (تجهّز، في الطريق، وصل) الأولى خلصت والثالثة تضوي؛ سطر المنتج «سماعة صدى اللاسلكية، 449 ر.س»؛ وزر معبّى «تتبّع المندوب».
وطالع نصّه برّا طرف الجوال إشعار زجاج (تعبئة شفافة، ضباب وراه، وحافة ضو بعرض بكسل): أيقونة جرس، و«زاوية»، و«طلبك في الطريق»، و«الحين».
على الجوال ينرص العمودين، والأزرار تصير بعرض الشاشة، والإشعار يجلس فوق أعلى الجوال.

## Why It Works (EN)
- The phone shows the promise being kept (an order on the map, arriving tonight) instead of saying "fast delivery" in words.
- The notification sits half off the phone, so it reads as something arriving right now and pulls the eye from the words to the screen.
- The headline gives a time and a deadline, "before 4" and "tonight", which people believe more than "fast".

## ليش يشتغل (AR)
- الجوال يورّي الوعد وهو يتحقق (طلب على الخريطة يوصل الليلة) بدل ما يقول «توصيل سريع» بالكلام.
- الإشعار طالع نصّه برّا الجوال، فينقرأ كأنه واصل الحين ويسحب العين من الكلام للشاشة.
- العنوان فيه وقت وموعد، «قبل 4» و«الليلة»، والناس تصدّقها أكثر من «سريع».

## HTML (AR — RTL)
```html
<section class="o-hp">
  <div class="o-hp__copy">
    <p class="o-hp__kicker">توصيل نفس اليوم في الرياض</p>
    <h1>اطلب قبل 4 العصر، ويوصلك الليلة.</h1>
    <p class="o-hp__lead">تابع طلبك من رفّنا لين باب بيتك، وتوصلك رسالة أول ما يطلع المندوب.</p>
    <div class="o-hp__acts">
      <a class="o-hp__shop" href="#">تسوّق الحين</a>
      <a class="o-hp__track" href="#">تتبّع طلبك</a>
    </div>
    <ul class="o-hp__notes">
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>التوصيل علينا فوق 200 ر.س</li>
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>إرجاع خلال 14 يوم</li>
    </ul>
  </div>
  <div class="o-hp__stage">
    <div class="o-hp__phone" role="img" aria-label="طلب 1042 في الطريق ويوصل اليوم">
      <div class="o-hp__screen">
        <p class="o-hp__status"><b>9:41</b><i></i><svg viewBox="0 0 34 12" width="34" height="12" fill="currentColor" aria-hidden="true"><rect x="0" y="7" width="3" height="5" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="18" y="1" width="16" height="10" rx="3" fill="none" stroke="currentColor"/><rect x="20" y="3" width="10" height="6" rx="1.5"/></svg></p>
        <p class="o-hp__bar"><svg class="o-hp__back" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><b>طلب 1042</b></p>
        <div class="o-hp__map">
          <svg viewBox="0 0 240 110" preserveAspectRatio="none" aria-hidden="true">
            <path class="o-hp__road" d="M0 30h240M0 78h240M60 0v110M168 0v110" stroke-width="7" fill="none"/>
            <path class="o-hp__route" d="M30 92H60V30h108V58h44" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <circle class="o-hp__route-done" cx="30" cy="92" r="5"/>
            <circle class="o-hp__driver" cx="120" cy="30" r="7"/>
            <circle class="o-hp__home" cx="212" cy="58" r="6"/>
          </svg>
        </div>
        <p class="o-hp__state">في الطريق</p>
        <p class="o-hp__eta">يوصلك اليوم، من 7 لين 9 الليل</p>
        <ol class="o-hp__steps">
          <li class="is-done"><i></i>تجهّز</li>
          <li class="is-now"><i></i>في الطريق</li>
          <li><i></i>وصل</li>
        </ol>
        <div class="o-hp__item">
          <span class="o-hp__thumb"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor"/><rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor"/></svg></span>
          <p><b>سماعة صدى اللاسلكية</b><span>449 ر.س</span></p>
        </div>
        <span class="o-hp__cta">تتبّع المندوب</span>
      </div>
    </div>
    <div class="o-hp__toast">
      <span class="o-hp__bell"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg></span>
      <p><b>زاوية</b>طلبك في الطريق</p>
      <small>الحين</small>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-hp">
  <div class="o-hp__copy">
    <p class="o-hp__kicker">Same-day delivery in Riyadh</p>
    <h1>Order before 4. It's at your door tonight.</h1>
    <p class="o-hp__lead">Track every order from our shelf to your door, with a message the moment the driver leaves.</p>
    <div class="o-hp__acts">
      <a class="o-hp__shop" href="#">Shop now</a>
      <a class="o-hp__track" href="#">Track an order</a>
    </div>
    <ul class="o-hp__notes">
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Delivery on us over 200 SAR</li>
      <li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Returns within 14 days</li>
    </ul>
  </div>
  <div class="o-hp__stage">
    <div class="o-hp__phone" role="img" aria-label="Order 1042 on its way, arriving today">
      <div class="o-hp__screen">
        <p class="o-hp__status"><b>9:41</b><i></i><svg viewBox="0 0 34 12" width="34" height="12" fill="currentColor" aria-hidden="true"><rect x="0" y="7" width="3" height="5" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="18" y="1" width="16" height="10" rx="3" fill="none" stroke="currentColor"/><rect x="20" y="3" width="10" height="6" rx="1.5"/></svg></p>
        <p class="o-hp__bar"><svg class="o-hp__back" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><b>Order 1042</b></p>
        <div class="o-hp__map">
          <svg viewBox="0 0 240 110" preserveAspectRatio="none" aria-hidden="true">
            <path class="o-hp__road" d="M0 30h240M0 78h240M60 0v110M168 0v110" stroke-width="7" fill="none"/>
            <path class="o-hp__route" d="M30 92H60V30h108V58h44" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <circle class="o-hp__route-done" cx="30" cy="92" r="5"/>
            <circle class="o-hp__driver" cx="120" cy="30" r="7"/>
            <circle class="o-hp__home" cx="212" cy="58" r="6"/>
          </svg>
        </div>
        <p class="o-hp__state">On its way</p>
        <p class="o-hp__eta">Arrives today, 7 to 9 pm</p>
        <ol class="o-hp__steps">
          <li class="is-done"><i></i>Packed</li>
          <li class="is-now"><i></i>On the way</li>
          <li><i></i>Delivered</li>
        </ol>
        <div class="o-hp__item">
          <span class="o-hp__thumb"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor"/><rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor"/></svg></span>
          <p><b>Sada wireless headphones</b><span>449 SAR</span></p>
        </div>
        <span class="o-hp__cta">Track the driver</span>
      </div>
    </div>
    <div class="o-hp__toast">
      <span class="o-hp__bell"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg></span>
      <p><b>Zawiya</b>Your order is on its way</p>
      <small>now</small>
    </div>
  </div>
</section>
```

## CSS
```css
@property --o-hp-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-hp { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 40px; padding: 64px 48px; background: var(--o-backdrop); overflow: hidden; }
.o-hp__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-hp h1 { margin-block-start: 18px; font-size: clamp(36px, 5.2cqw, 58px); letter-spacing: -0.035em; line-height: 1.04; text-wrap: balance; }
.o-hp h1:dir(rtl) { letter-spacing: 0; line-height: 1.2; }
.o-hp__lead { max-width: 27em; margin-block-start: 18px; color: var(--o-quiet); font-size: 17px; line-height: 1.55; }
.o-hp__acts { display: flex; flex-wrap: wrap; gap: 10px; margin-block-start: 30px; }
.o-hp__acts a { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 24px; border-radius: var(--o-radius-btn); font-size: 15px; font-weight: 600; transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.2s ease; }
.o-hp__acts a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-hp__shop { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hp__shop:hover { transform: translateY(-1px); }
.o-hp__shop:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-hp__track { border: 1px solid var(--o-edge); background: var(--o-glass); color: var(--o-text); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 60%, transparent); }
.o-hp__track:hover { background: color-mix(in srgb, var(--o-surface) 85%, transparent); }
.o-hp__track:active { transform: translateY(1px); }
.o-hp__notes { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-block-start: 24px; color: var(--o-quiet); font-size: 14px; }
.o-hp__notes li { display: flex; align-items: center; gap: 7px; }
.o-hp__notes svg { color: var(--o-ok); }
.o-hp__stage { position: relative; display: grid; place-items: center; padding-block: 8px; }
.o-hp__stage::before { content: ""; position: absolute; inset: 6% 8%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--o-accent) 42%, transparent), transparent); filter: blur(8px); }
.o-hp__phone { position: relative; width: 272px; padding: 9px; border: 2px solid transparent; border-radius: 46px; background: linear-gradient(var(--o-text), var(--o-text)) padding-box, conic-gradient(from var(--o-hp-a), color-mix(in srgb, var(--o-text) 60%, var(--o-page)), var(--o-page), color-mix(in srgb, var(--o-text) 85%, var(--o-page)), color-mix(in srgb, var(--o-page) 75%, var(--o-text)), color-mix(in srgb, var(--o-text) 60%, var(--o-page))) border-box; box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 20%, transparent), 0 40px 70px -30px color-mix(in srgb, var(--o-text) 55%, transparent); animation: o-hp-turn 8s linear infinite; }
@keyframes o-hp-turn { to { --o-hp-a: 360deg; } }
.o-hp__screen { position: relative; display: grid; gap: 10px; padding: 12px 16px 18px; border-radius: 37px; background: var(--o-page); color: var(--o-text); }
.o-hp__screen::before { content: ""; position: absolute; inset-block-start: 9px; inset-inline-start: 50%; width: 78px; height: 22px; margin-inline-start: -39px; border-radius: 999px; background: var(--o-text); }
.o-hp__status { display: flex; align-items: center; justify-content: space-between; padding-inline: 10px; height: 24px; font-size: 12.5px; direction: ltr; }
.o-hp__status i { flex: 1; }
.o-hp__bar { display: flex; align-items: center; gap: 8px; margin-block-start: 4px; font-size: 15px; }
.o-hp__back:dir(rtl) { transform: scaleX(-1); }
.o-hp__map { overflow: hidden; height: 104px; border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-text) 5%, var(--o-page)); }
.o-hp__map svg { display: block; width: 100%; height: 100%; }
.o-hp__road { stroke: var(--o-page); }
.o-hp__route { stroke: var(--o-brand); }
.o-hp__route-done { fill: var(--o-brand); }
.o-hp__driver { fill: var(--o-brand); stroke: var(--o-page); stroke-width: 3; }
.o-hp__home { fill: var(--o-page); stroke: var(--o-brand); stroke-width: 3; }
.o-hp__state { margin-block-start: 4px; font-family: var(--o-font-head); font-size: 22px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.1; }
.o-hp__eta { margin-block-start: -6px; color: var(--o-quiet); font-size: 13px; }
.o-hp__steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; margin-block-start: 4px; color: var(--o-quiet); font-size: 11.5px; text-align: center; }
.o-hp__steps li { display: grid; justify-items: center; gap: 6px; }
.o-hp__steps i { width: 100%; height: 4px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 12%, transparent); }
.o-hp__steps .is-done { color: var(--o-text); }
.o-hp__steps .is-done i { background: var(--o-brand); }
.o-hp__steps .is-now { color: var(--o-text); font-weight: 600; }
.o-hp__steps .is-now i { background: linear-gradient(90deg, var(--o-brand) 55%, color-mix(in srgb, var(--o-text) 12%, transparent) 55%); box-shadow: 0 0 10px color-mix(in srgb, var(--o-brand) 45%, transparent); }
.o-hp__steps .is-now:dir(rtl) i { background: linear-gradient(270deg, var(--o-brand) 55%, color-mix(in srgb, var(--o-text) 12%, transparent) 55%); }
.o-hp__item { display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); }
.o-hp__thumb { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: var(--o-radius-s); background: var(--o-soft); color: var(--o-brand); }
.o-hp__item p { display: grid; gap: 1px; font-size: 12.5px; }
.o-hp__item span { color: var(--o-quiet); }
.o-hp__cta { display: grid; place-items: center; min-height: 42px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 14px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.o-hp__toast { position: absolute; inset-block-start: 7%; inset-inline-end: calc(50% - 258px); display: flex; align-items: center; gap: 10px; width: 224px; padding: 10px 12px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: color-mix(in srgb, var(--o-surface) 78%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 0 0 1px color-mix(in srgb, var(--o-text) 6%, transparent), var(--o-shadow); animation: o-hp-in 0.6s ease-out both 0.3s; }
@keyframes o-hp-in { from { opacity: 0; transform: translateY(8px); } }
.o-hp__bell { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: var(--o-radius-s); background: var(--o-brand); color: var(--o-on-brand); }
.o-hp__toast p { display: grid; flex: 1; font-size: 13px; line-height: 1.35; }
.o-hp__toast small { align-self: start; color: var(--o-quiet); font-size: 11.5px; }
@media (prefers-reduced-motion: reduce) { .o-hp__phone, .o-hp__toast { animation: none; } .o-hp__acts a { transition: none; } }
@container (max-width: 760px) {
  .o-hp { grid-template-columns: minmax(0, 1fr); gap: 40px; padding: 48px 16px; }
  .o-hp h1 { font-size: clamp(32px, 10cqw, 44px); }
  .o-hp__lead { font-size: 16px; }
  .o-hp__acts a { flex: 1 1 100%; }
  .o-hp__stage { padding-block-start: 60px; }
  .o-hp__toast { inset-block: 0 auto; inset-inline: 50% auto; margin-inline-start: -118px; }
  .o-hp__toast:dir(rtl) { margin-inline-start: 0; margin-inline-end: -118px; inset-inline: auto 50%; }
}
```
