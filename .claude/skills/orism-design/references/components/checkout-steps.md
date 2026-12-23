# Checkout steps — خطوات الدفع (`checkout-steps`)

- **Category:** Cart and checkout / السلة وإتمام الطلب (`cart`)
- **About (EN):** The four steps of checkout on a line that fills with light up to the step you are on: done steps draw a tick, the current one glows, and a glass card under it shows what was already chosen. Use it at the top of every checkout page.
- **الوصف (AR):** خطوات الدفع الأربع على خط يتعبّى بالضو لين الخطوة اللي أنت فيها: الخطوات اللي خلصت ترسم علامة صح، والحالية تتوهّج، وتحتها بطاقة زجاج تورّي وش اخترت قبل. استخدمها أعلى كل صفحة دفع.
- **Works with:** salla, zid
- **Goes well with:** `cart-lines`, `order-summary`, `discount-code`

## Prompt (EN)
A checkout progress bar for a home tech store, on a soft coloured backdrop.
Four steps in a row, evenly spaced: Cart ("3 items"), Delivery ("Riyadh, today"), Payment ("mada or Apple Pay"), Done ("Order 1042"). Each step is a round marker 40px wide with the step name under it and the small detail line under that.
A thin track runs between the markers' centres. A filled part of the track, in the brand colour, runs from the first marker to the current one, with a soft glow at its leading end. When the current step changes the fill slides to it (width transition, 400ms).
Done markers are filled with the brand colour and draw a tick (the tick's stroke animates in). The current marker has a brand ring, its number, and a soft pulsing glow around it. Upcoming markers are plain with a thin border and a quiet number.
Build the steps as radio inputs (one per step) so the whole thing works with CSS :has and no script; in a real store only done steps would be pressable.
Under the steps, a glass card (see-through fill, blur, one-pixel light edge) with a truck icon: "Delivering to Noura Alqahtani, Al Olaya, Riyadh" and "Arrives today by 9 pm", with a small outlined "Change" pill on the end side.
On a phone the markers shrink to 32px, the detail lines hide, and the card stacks its link under the text.

## الـ Prompt (AR)
شريط تقدّم للدفع في متجر أجهزة منزلية ذكية، على خلفية ملوّنة ناعمة.
أربع خطوات في صف بمسافات متساوية: السلة («3 منتجات»)، التوصيل («الرياض، اليوم»)، الدفع («مدى أو Apple Pay»)، تم («طلب 1042»). كل خطوة دائرة عرضها 40px وتحتها اسم الخطوة وتحته سطر تفصيل صغير.
خط رفيع يمشي بين مراكز الدوائر. جزء معبّى من الخط بلون الهوية يمشي من أول دائرة لين الحالية، وعند طرفه توهّج ناعم. لما تتغيّر الخطوة الحالية ينزلق التعبئة لها (انتقال العرض 400ms).
الدوائر اللي خلصت معبّاة بلون الهوية وترسم علامة صح (خط العلامة يتحرك وهو ينرسم). الدائرة الحالية عليها حلقة بلون الهوية ورقمها وتوهّج ناعم ينبض حولها. الدوائر الجاية عادية بحد رفيع ورقم هادي.
ابنِ الخطوات كـ radio (وحدة لكل خطوة) عشان كله يشتغل بـ CSS :has بدون سكربت؛ في المتجر الحقيقي الخطوات اللي خلصت بس هي اللي تنضغط.
تحت الخطوات بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل) فيها أيقونة شاحنة: «التوصيل لنورة القحطاني، العليا، الرياض» و«يوصل اليوم قبل 9 بالليل»، وحبّة صغيرة بإطار «غيّر» في جهة النهاية.
على الجوال تصغر الدوائر لـ 32px، وتختفي أسطر التفصيل، والرابط ينزل تحت النص في البطاقة.

## Why It Works (EN)
- The line fills from the start, so people feel how close they are to done, which is what keeps them from leaving at payment.
- Each step says what was chosen in it ("Riyadh, today"), so nobody has to go back just to check.
- Done steps can be pressed to go back, and the next ones can't be skipped, so the path stays simple.

## ليش يشتغل (AR)
- الخط يتعبّى من البداية، فالناس تحس قد إيش قرّبوا يخلصون، وهذا اللي يخليهم ما يطلعون عند الدفع.
- كل خطوة تقول وش انختار فيها («الرياض، اليوم»)، فمحد يضطر يرجع بس عشان يتأكد.
- الخطوات اللي خلصت تنضغط للرجوع، واللي بعدها ما تنتخطى، فالطريق يبقى بسيط.

## HTML (AR — RTL)
```html
<div class="o-cks">
  <fieldset class="o-cks__steps">
    <legend class="o-cks__hide">خطوات الدفع</legend>
    <span class="o-cks__track" aria-hidden="true"><span class="o-cks__fill"></span></span>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-1" class="o-cks__in--1"><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>1</em></span><b>السلة</b><small>3 منتجات</small></label>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-2" class="o-cks__in--2"><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>2</em></span><b>التوصيل</b><small>الرياض، اليوم</small></label>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-3" class="o-cks__in--3" checked><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>3</em></span><b>الدفع</b><small>مدى أو Apple Pay</small></label>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-4" class="o-cks__in--4"><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>4</em></span><b>تم</b><small>طلب 1042</small></label>
  </fieldset>
  <div class="o-cks__card">
    <i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg></i>
    <div>
      <p class="o-cks__to">التوصيل لنورة القحطاني، العليا، الرياض</p>
      <p class="o-cks__when">يوصل اليوم قبل 9 بالليل</p>
    </div>
    <a href="#">غيّر</a>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-cks">
  <fieldset class="o-cks__steps">
    <legend class="o-cks__hide">Checkout steps</legend>
    <span class="o-cks__track" aria-hidden="true"><span class="o-cks__fill"></span></span>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-1" class="o-cks__in--1"><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>1</em></span><b>Cart</b><small>3 items</small></label>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-2" class="o-cks__in--2"><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>2</em></span><b>Delivery</b><small>Riyadh, today</small></label>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-3" class="o-cks__in--3" checked><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>3</em></span><b>Payment</b><small>mada or Apple Pay</small></label>
    <label class="o-cks__step"><input type="radio" name="o-cks-at" id="o-cks-4" class="o-cks__in--4"><span class="o-cks__dot"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg><em>4</em></span><b>Done</b><small>Order 1042</small></label>
  </fieldset>
  <div class="o-cks__card">
    <i aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg></i>
    <div>
      <p class="o-cks__to">Delivering to Noura Alqahtani, Al Olaya, Riyadh</p>
      <p class="o-cks__when">Arrives today by 9 pm</p>
    </div>
    <a href="#">Change</a>
  </div>
</div>
```

## CSS
```css
.o-cks { --o-cks-dot: 40px; --o-cks-at: 0.6667; display: grid; justify-items: center; gap: 36px; padding: 64px 40px; background: var(--o-backdrop); }
.o-cks:has(.o-cks__in--1:checked) { --o-cks-at: 0; }
.o-cks:has(.o-cks__in--2:checked) { --o-cks-at: 0.3333; }
.o-cks:has(.o-cks__in--4:checked) { --o-cks-at: 1; }
.o-cks__hide { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-cks__steps { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; max-width: 820px; min-inline-size: 0; margin: 0; padding: 0; border: 0; }
.o-cks__track { position: absolute; inset-block-start: calc(var(--o-cks-dot) / 2 - 2px); inset-inline: 12.5%; height: 4px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 12%, transparent); }
.o-cks__fill { position: absolute; inset-block: 0; inset-inline-start: 0; width: calc(var(--o-cks-at) * 100%); border-radius: inherit; background: linear-gradient(to right, color-mix(in srgb, var(--o-brand) 55%, transparent), var(--o-brand)); box-shadow: 0 0 12px color-mix(in srgb, var(--o-brand) 45%, transparent); transition: width 0.4s ease; }
.o-cks__fill:dir(rtl) { background: linear-gradient(to left, color-mix(in srgb, var(--o-brand) 55%, transparent), var(--o-brand)); }
.o-cks__fill::after { content: ""; position: absolute; inset-block-start: 50%; inset-inline-end: -4px; width: 12px; height: 12px; border-radius: 50%; background: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 18%, transparent), 0 0 18px 4px color-mix(in srgb, var(--o-brand) 45%, transparent); translate: 0 -50%; }
.o-cks__step { position: relative; display: grid; justify-items: center; gap: 4px; text-align: center; cursor: pointer; }
.o-cks__step input { position: absolute; inset-block-start: 0; inset-inline-start: 50%; width: var(--o-cks-dot); height: var(--o-cks-dot); margin: 0; margin-inline-start: calc(var(--o-cks-dot) / -2); border-radius: 50%; appearance: none; cursor: pointer; z-index: 1; }
.o-cks__step input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 4px; }
.o-cks__dot { position: relative; display: grid; place-items: center; width: var(--o-cks-dot); height: var(--o-cks-dot); margin-block-end: 8px; border: 1.5px solid var(--o-line); border-radius: 50%; background: var(--o-surface); color: var(--o-quiet); transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease, box-shadow 0.3s ease; }
.o-cks__dot em { font-size: 15px; font-style: normal; font-weight: 600; }
.o-cks__dot svg { position: absolute; display: none; stroke-dasharray: 24; stroke-dashoffset: 24; }
.o-cks__step b { font-size: 15px; font-weight: 600; color: var(--o-quiet); transition: color 0.3s ease; }
.o-cks__step small { color: var(--o-quiet); font-size: 13px; }
.o-cks__step:has(~ .o-cks__step input:checked) .o-cks__dot { border-color: var(--o-brand); background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.o-cks__step:has(~ .o-cks__step input:checked) .o-cks__dot em { display: none; }
.o-cks__step:has(~ .o-cks__step input:checked) .o-cks__dot svg { display: block; animation: o-cks-tick 0.4s ease forwards; }
.o-cks__step:has(~ .o-cks__step input:checked) b { color: var(--o-text); }
@keyframes o-cks-tick { to { stroke-dashoffset: 0; } }
.o-cks__step:has(input:checked) .o-cks__dot { border: 2px solid var(--o-brand); color: var(--o-brand); box-shadow: 0 0 0 5px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 0 24px 2px color-mix(in srgb, var(--o-brand) 35%, transparent); animation: o-cks-glow 2.4s ease-in-out infinite; }
.o-cks__step:has(input:checked) b { color: var(--o-text); }
@keyframes o-cks-glow { 50% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--o-brand) 8%, transparent), 0 0 30px 4px color-mix(in srgb, var(--o-brand) 25%, transparent); } }
.o-cks__step:hover .o-cks__dot { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-cks__card { display: flex; align-items: center; gap: 14px; width: 100%; max-width: 620px; padding: 16px 18px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-cks__card i { display: grid; place-items: center; flex: none; width: 42px; height: 42px; border-radius: var(--o-radius-s); background: var(--o-soft); color: var(--o-brand); }
.o-cks__card div { flex: 1; }
.o-cks__to { font-size: 15px; font-weight: 600; }
.o-cks__when { color: var(--o-quiet); font-size: 14px; }
.o-cks__card a { display: inline-flex; align-items: center; justify-content: center; min-width: 72px; min-height: 36px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-cks__card a:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-cks__card a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-cks__fill, .o-cks__dot, .o-cks__step b { transition: none; } .o-cks__step:has(input:checked) .o-cks__dot { animation: none; } .o-cks__step:has(~ .o-cks__step input:checked) .o-cks__dot svg { animation: none; stroke-dashoffset: 0; } }
@container (max-width: 560px) {
  .o-cks { --o-cks-dot: 32px; gap: 28px; padding: 44px 14px; }
  .o-cks__dot em { font-size: 13.5px; }
  .o-cks__dot svg { width: 15px; height: 15px; }
  .o-cks__step b { font-size: 13.5px; }
  .o-cks__step small { display: none; }
  .o-cks__card { flex-wrap: wrap; align-items: start; padding: 14px; }
  .o-cks__card div { flex-basis: calc(100% - 56px); }
  .o-cks__card a { min-height: 44px; margin-inline-start: 56px; }
}
```
