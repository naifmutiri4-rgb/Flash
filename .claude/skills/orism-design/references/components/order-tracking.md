# Order tracking — تتبّع الطلب (`order-tracking`)

- **Category:** Orders / الطلبات (`orders`)
- **About (EN):** A glass tracking card: when the order arrives in big type, a timeline lit up to the step it is on with the current step glowing, and the driver with a call button. Use it on the order page and in the "on its way" message link.
- **الوصف (AR):** بطاقة تتبّع من زجاج: متى يوصل الطلب بخط كبير، وخط زمني مضاء لين الخطوة اللي هو فيها والخطوة الحالية تتوهّج، والمندوب مع زر اتصال. استخدمها في صفحة الطلب وفي رابط رسالة «طلبك في الطريق».
- **Works with:** salla, zid
- **Goes well with:** `order-history`, `order-summary`, `three-alerts`

## Prompt (EN)
An order tracking card for a home tech store, in glass (see-through fill, blur, one-pixel light edge, soft shadow, large rounded corners) on a soft coloured backdrop.
Top: a small line "Order 1042" with a green pill "Out for delivery" that has a pulsing dot, then a big heading "Arriving today by 9 pm" and a quiet line "To Al Olaya, Riyadh".
Then a vertical timeline of four steps. Each step has a round marker on the start side and its name with a quiet time or detail under it: Order placed (12 Nov, 10:14 am), Packed in Riyadh (12 Nov, 1:40 pm), Out for delivery (Khalid has it, 4 stops before you), Delivered (expected by 9 pm).
A thin line joins the markers; it is lit in the brand colour from the first marker down to the current one and grey after. Done markers are filled with a tick. The current marker has a brand ring, a soft glow that breathes slowly, and its name in bold; its detail line is in normal text colour. The last marker is hollow and quiet.
Bottom, separated by a thin line: the driver as a round avatar with initials ("KA"), "Khalid Alshehri" and "Your driver" under it, and on the end side two round glass icon buttons: message and call (call filled with the brand colour). Both have aria-labels and a visible focus ring.
On a phone the card fills the width. The breathing glow and the pulse stop when reduced motion is on.

## الـ Prompt (AR)
بطاقة تتبّع طلب لمتجر أجهزة منزلية ذكية، من زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم، زوايا كبيرة مدوّرة) على خلفية ملوّنة ناعمة.
فوق: سطر صغير «طلب 1042» وجنبه حبّة خضرا «في الطريق لك» فيها نقطة تنبض، وبعدها عنوان كبير «يوصلك اليوم قبل 9 بالليل» وسطر هادي «إلى العليا، الرياض».
بعدها خط زمني عمودي من أربع خطوات. كل خطوة لها دائرة في جهة البداية واسمها وتحته وقت أو تفصيل هادي: انطلب (12 نوفمبر، 10:14 الصبح)، تجهّز في الرياض (12 نوفمبر، 1:40 الظهر)، في الطريق لك (مع خالد، وقبلك 4 توصيلات)، وصل (متوقع قبل 9 بالليل).
خط رفيع يربط الدوائر؛ مضاء بلون الهوية من أول دائرة لين الحالية ورمادي بعدها. الدوائر اللي خلصت معبّاة بعلامة صح. الدائرة الحالية عليها حلقة بلون الهوية وتوهّج ناعم يتنفّس على مهل، واسمها عريض؛ وسطر تفصيلها بلون النص العادي. آخر دائرة فاضية وهادية.
تحت، بعد خط رفيع: المندوب كصورة دائرية بالأحرف الأولى («خ ش»)، و«خالد الشهري» وتحته «مندوبك»، وفي جهة النهاية زرين أيقونات دائريين من زجاج: رسالة واتصال (الاتصال معبّى بلون الهوية). الاثنين لهم aria-label وحلقة تركيز واضحة.
على الجوال البطاقة تاخذ العرض كله. التوهّج والنبض يوقفون لما تكون الحركة مطفية.

## Why It Works (EN)
- The arrival time is the biggest text on the card, because it is the one question people open tracking to answer.
- The line is lit only up to where the order is, and the current step glows, so progress is read from across the room.
- The driver's name and a call button sit at the bottom, ready for the moment someone is standing at the door.

## ليش يشتغل (AR)
- وقت الوصول أكبر نص في البطاقة، لأنه السؤال الوحيد اللي يفتح الناس التتبّع عشانه.
- الخط مضاء لين وين وصل الطلب بس، والخطوة الحالية تتوهّج، فالتقدّم ينقرا من بعيد.
- اسم المندوب وزر الاتصال تحت، جاهزين للحظة اللي يكون فيها أحد واقف عند الباب.

## HTML (AR — RTL)
```html
<div class="o-track">
  <section class="o-track__card" aria-label="تتبّع الطلب">
    <div class="o-track__top">
      <p class="o-track__no">طلب 1042</p>
      <p class="o-track__live"><span class="o-track__ping" aria-hidden="true"></span>في الطريق لك</p>
    </div>
    <h2>يوصلك اليوم قبل 9 بالليل</h2>
    <p class="o-track__to">إلى العليا، الرياض</p>
    <ol class="o-track__line">
      <li class="is-done"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><div><b>انطلب</b><p>12 نوفمبر، 10:14 الصبح</p></div></li>
      <li class="is-done"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><div><b>تجهّز في الرياض</b><p>12 نوفمبر، 1:40 الظهر</p></div></li>
      <li class="is-now" aria-current="step"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg></span><div><b>في الطريق لك</b><p>مع خالد، وقبلك 4 توصيلات</p></div></li>
      <li><span class="o-track__dot"></span><div><b>وصل</b><p>متوقع قبل 9 بالليل</p></div></li>
    </ol>
    <div class="o-track__driver">
      <span class="o-track__face" aria-hidden="true">خ ش</span>
      <div><b>خالد الشهري</b><p>مندوبك</p></div>
      <a class="o-track__btn" href="#" aria-label="راسل خالد"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></a>
      <a class="o-track__btn o-track__btn--call" href="#" aria-label="اتصل بخالد"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></a>
    </div>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-track">
  <section class="o-track__card" aria-label="Order tracking">
    <div class="o-track__top">
      <p class="o-track__no">Order 1042</p>
      <p class="o-track__live"><span class="o-track__ping" aria-hidden="true"></span>Out for delivery</p>
    </div>
    <h2>Arriving today by 9 pm</h2>
    <p class="o-track__to">To Al Olaya, Riyadh</p>
    <ol class="o-track__line">
      <li class="is-done"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><div><b>Order placed</b><p>12 Nov, 10:14 am</p></div></li>
      <li class="is-done"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><div><b>Packed in Riyadh</b><p>12 Nov, 1:40 pm</p></div></li>
      <li class="is-now" aria-current="step"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg></span><div><b>Out for delivery</b><p>Khalid has it, 4 stops before you</p></div></li>
      <li><span class="o-track__dot"></span><div><b>Delivered</b><p>Expected by 9 pm</p></div></li>
    </ol>
    <div class="o-track__driver">
      <span class="o-track__face" aria-hidden="true">KA</span>
      <div><b>Khalid Alshehri</b><p>Your driver</p></div>
      <a class="o-track__btn" href="#" aria-label="Message Khalid"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></a>
      <a class="o-track__btn o-track__btn--call" href="#" aria-label="Call Khalid"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></a>
    </div>
  </section>
</div>
```

## CSS
```css
.o-track { display: grid; grid-template-columns: minmax(0, 460px); justify-content: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-track__card { display: grid; padding: 26px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-track__top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.o-track__no { color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-track__live { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 13%, transparent); color: var(--o-ok); font-size: 13px; font-weight: 600; }
.o-track__ping { position: relative; width: 7px; height: 7px; border-radius: 50%; background: var(--o-ok); }
.o-track__ping::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-track-ping 2s ease-out infinite; }
@keyframes o-track-ping { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(3); } }
.o-track h2 { margin-block-start: 14px; font-size: 28px; text-wrap: balance; }
.o-track__to { margin-block-start: 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-track__line { display: grid; margin-block: 24px 6px; }
.o-track__line li { position: relative; display: flex; gap: 16px; padding-block-end: 22px; }
.o-track__line li:last-child { padding-block-end: 4px; }
.o-track__line li::before { content: ""; position: absolute; inset-block: 32px -2px; inset-inline-start: 15px; width: 2px; border-radius: 2px; background: color-mix(in srgb, var(--o-text) 14%, transparent); }
.o-track__line li:last-child::before { display: none; }
.o-track__line li.is-done::before { background: var(--o-brand); box-shadow: 0 0 8px color-mix(in srgb, var(--o-brand) 40%, transparent); }
.o-track__dot { position: relative; z-index: 1; display: grid; place-items: center; flex: none; width: 32px; height: 32px; border: 2px solid color-mix(in srgb, var(--o-text) 18%, transparent); border-radius: 50%; background: var(--o-surface); color: var(--o-quiet); }
.is-done .o-track__dot { border-color: var(--o-brand); background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.is-now .o-track__dot { border-color: var(--o-brand); color: var(--o-brand); box-shadow: 0 0 0 5px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 0 22px 3px color-mix(in srgb, var(--o-brand) 35%, transparent); animation: o-track-breathe 3s ease-in-out infinite; }
@keyframes o-track-breathe { 50% { box-shadow: 0 0 0 9px color-mix(in srgb, var(--o-brand) 7%, transparent), 0 0 30px 6px color-mix(in srgb, var(--o-brand) 22%, transparent); } }
.o-track__line div { padding-block-start: 4px; }
.o-track__line b { display: block; color: var(--o-quiet); font-size: 15px; font-weight: 600; }
.o-track__line p { color: var(--o-quiet); font-size: 13.5px; }
.is-done b { color: var(--o-text); }
.is-now b { color: var(--o-text); font-size: 16.5px; font-weight: 700; }
.is-now p { color: var(--o-text); }
.o-track__driver { display: flex; align-items: center; gap: 12px; margin-block-start: 14px; padding-block-start: 18px; border-block-start: 1px solid var(--o-line); }
.o-track__face { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 14px; font-weight: 700; }
.o-track__driver div { flex: 1; min-width: 0; }
.o-track__driver b { font-size: 15px; font-weight: 600; }
.o-track__driver p { color: var(--o-quiet); font-size: 13px; }
.o-track__btn { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border: 1px solid var(--o-edge); border-radius: 50%; background: color-mix(in srgb, var(--o-surface) 60%, transparent); color: var(--o-text); transition: transform 0.15s ease, background-color 0.2s ease; }
.o-track__btn:hover { background: var(--o-surface); }
.o-track__btn:active { transform: scale(0.94); }
.o-track__btn--call { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-track__btn--call:hover { background: var(--o-brand); }
.o-track a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-track__ping::after, .is-now .o-track__dot { animation: none; } .o-track__btn { transition: none; } }
@container (max-width: 480px) { .o-track { padding: 28px 12px; } .o-track__card { padding: 20px 18px; } .o-track h2 { font-size: 24px; } }
```
