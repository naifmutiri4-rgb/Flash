# Order history — سجل الطلبات (`order-history`)

- **Category:** Orders / الطلبات (`orders`)
- **About (EN):** A customer's orders in one glass list: the products as small pictures, the date, a status with a live dot for the order on its way, the total and the one action that fits. Filter pills on top show only what is on the way or delivered. Use it on the "My orders" page.
- **الوصف (AR):** طلبات العميل في قائمة زجاج وحدة: المنتجات كصور صغيرة، والتاريخ، والحالة بنقطة حيّة للطلب اللي في الطريق، والإجمالي، والإجراء اللي يناسبه. حبوب الفلترة فوق تورّي اللي في الطريق أو اللي وصل بس. استخدمها في صفحة «طلباتي».
- **Works with:** salla, zid
- **Goes well with:** `order-tracking`, `top-bar`, `small-footer`

## Prompt (EN)
An order history page section for a home tech store, on a soft coloured backdrop.
Top: the heading "Your orders" and, on the end side, three filter pills in a glass rail built on radio inputs: All 4, On the way 1, Delivered 2. The picked pill becomes a raised surface with a soft shadow; picking one hides the other rows with CSS :has, no script.
Below, one glass panel (see-through fill, blur, one-pixel light edge, soft shadow) holding four order rows separated by thin lines. Each row, left to right: a stack of small rounded product pictures (soft lit stages with flat drawings of the products), the order number ("Order 1042") with the date and item count under it, the status, the total in SAR, and one action.
Rows: Order 1042, 12 Nov, 3 items, "Out for delivery" in green with a small pulsing dot, 652 SAR, a filled "Track order" button. Order 1031, 4 Nov, Waqt smart watch, "Delivered 6 Nov" with a tick, 699 SAR, an outline "Buy again" button. Order 1019, 21 Oct, two items, "Delivered 23 Oct", 518 SAR, "Buy again". Order 1007, 2 Oct, Hawa air purifier, "Returned, refunded" in a quiet amber, 549 SAR struck through, a quiet "Details" link.
Rows lighten slightly on hover. On a phone each row becomes a small card: pictures and order number on top, status and total in the middle, the action full width at the bottom.

## الـ Prompt (AR)
قسم سجل الطلبات لمتجر أجهزة منزلية ذكية، على خلفية ملوّنة ناعمة.
فوق: عنوان «طلباتك» وفي جهة النهاية ثلاث حبوب فلترة في شريط زجاج مبنية على radio: الكل 4، في الطريق 1، وصلت 2. الحبّة المختارة تصير سطح مرفوع بظل ناعم؛ واختيار وحدة يخفي باقي الأسطر بـ CSS :has بدون سكربت.
تحت، لوح زجاج واحد (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم) فيه أربع أسطر طلبات بينها خطوط رفيعة. كل سطر من البداية للنهاية: صور منتجات صغيرة مدوّرة فوق بعض (منصّات مضاءة ناعمة ورسمات مسطّحة للمنتجات)، ورقم الطلب («طلب 1042») وتحته التاريخ وعدد المنتجات، والحالة، والإجمالي بالريال، وإجراء واحد.
الأسطر: طلب 1042، 12 نوفمبر، 3 منتجات، «في الطريق لك» بالأخضر ونقطة صغيرة تنبض، 652 ر.س، زر معبّى «تتبّع الطلب». طلب 1031، 4 نوفمبر، ساعة وقت الذكية، «وصل 6 نوفمبر» بعلامة صح، 699 ر.س، زر بإطار «اطلبه مرة ثانية». طلب 1019، 21 أكتوبر، منتجين، «وصل 23 أكتوبر»، 518 ر.س، «اطلبه مرة ثانية». طلب 1007، 2 أكتوبر، منقّي هواء، «مرتجع، ورجعت فلوسك» بلون كهرماني هادي، 549 ر.س مشطوب، ورابط هادي «التفاصيل».
الأسطر تفتح شوي وقت المرور. على الجوال كل سطر يصير بطاقة صغيرة: الصور ورقم الطلب فوق، والحالة والإجمالي في النص، والإجراء بعرض البطاقة تحت.

## Why It Works (EN)
- The order on its way is the only row with a filled button and a moving dot, because "where is my order?" is why most people open this page.
- Delivered orders offer "Buy again", which turns an old receipt into the shortest way back to the store.
- The pictures say what was in an order faster than an order number ever could.

## ليش يشتغل (AR)
- الطلب اللي في الطريق هو السطر الوحيد اللي فيه زر معبّى ونقطة تتحرك، لأن «وين طلبي؟» هو سبب فتح أغلب الناس لهالصفحة.
- الطلبات اللي وصلت فيها «اطلبه مرة ثانية»، فالفاتورة القديمة تصير أقصر طريق للرجوع للمتجر.
- الصور تقول وش كان في الطلب أسرع من أي رقم طلب.

## HTML (AR — RTL)
```html
<section class="o-ohist">
  <div class="o-ohist__head">
    <h2>طلباتك</h2>
    <fieldset class="o-ohist__filter">
      <legend class="o-ohist__hide">اعرض</legend>
      <label><input type="radio" name="o-ohist-show" id="o-ohist-all" class="o-ohist__f--all" checked>الكل <b>4</b></label>
      <label><input type="radio" name="o-ohist-show" id="o-ohist-live" class="o-ohist__f--live">في الطريق <b>1</b></label>
      <label><input type="radio" name="o-ohist-show" id="o-ohist-done" class="o-ohist__f--done">وصلت <b>2</b></label>
    </fieldset>
  </div>
  <ul class="o-ohist__list">
    <li class="o-ohist__row is-live">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><path class="o-ohist__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-ohist__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-ohist__d" x="79" y="60" width="27" height="44" rx="13"/></svg></i>
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-ohist__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-ohist__d" d="M32 64h56L75 24H45z"/></svg></i>
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-ohist__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>طلب 1042</h3><p>12 نوفمبر، 3 منتجات</p></div>
      <p class="o-ohist__state o-ohist__state--live"><span class="o-ohist__dot" aria-hidden="true"></span>في الطريق لك</p>
      <p class="o-ohist__sum"><b>652</b> ر.س</p>
      <a class="o-ohist__go" href="#">تتبّع الطلب</a>
    </li>
    <li class="o-ohist__row is-done">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__m" x="46" y="6" width="28" height="108" rx="10"/><rect class="o-ohist__d" x="32" y="32" width="56" height="56" rx="18"/><rect class="o-ohist__f" x="39" y="39" width="42" height="42" rx="12"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>طلب 1031</h3><p>4 نوفمبر، ساعة وقت الذكية</p></div>
      <p class="o-ohist__state o-ohist__state--done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>وصل 6 نوفمبر</p>
      <p class="o-ohist__sum"><b>699</b> ر.س</p>
      <a class="o-ohist__again" href="#">اطلبه مرة ثانية</a>
    </li>
    <li class="o-ohist__row is-done">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="34" y="14" width="52" height="94" rx="15"/><circle class="o-ohist__f" cx="60" cy="76" r="17"/><circle class="o-ohist__f" cx="60" cy="40" r="8"/></svg></i>
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-ohist__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-ohist__d" d="M32 64h56L75 24H45z"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>طلب 1019</h3><p>21 أكتوبر، منتجين</p></div>
      <p class="o-ohist__state o-ohist__state--done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>وصل 23 أكتوبر</p>
      <p class="o-ohist__sum"><b>518</b> ر.س</p>
      <a class="o-ohist__again" href="#">اطلبه مرة ثانية</a>
    </li>
    <li class="o-ohist__row is-back">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="36" y="10" width="48" height="100" rx="24"/><path class="o-ohist__grille" d="M48 36h24M48 46h24M48 56h24M48 66h24" stroke-width="5" stroke-linecap="round"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>طلب 1007</h3><p>2 أكتوبر، منقّي هواء</p></div>
      <p class="o-ohist__state o-ohist__state--back"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>مرتجع، ورجعت فلوسك</p>
      <p class="o-ohist__sum"><s><b>549</b> ر.س</s></p>
      <a class="o-ohist__more" href="#">التفاصيل</a>
    </li>
  </ul>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-ohist">
  <div class="o-ohist__head">
    <h2>Your orders</h2>
    <fieldset class="o-ohist__filter">
      <legend class="o-ohist__hide">Show</legend>
      <label><input type="radio" name="o-ohist-show" id="o-ohist-all" class="o-ohist__f--all" checked>All <b>4</b></label>
      <label><input type="radio" name="o-ohist-show" id="o-ohist-live" class="o-ohist__f--live">On the way <b>1</b></label>
      <label><input type="radio" name="o-ohist-show" id="o-ohist-done" class="o-ohist__f--done">Delivered <b>2</b></label>
    </fieldset>
  </div>
  <ul class="o-ohist__list">
    <li class="o-ohist__row is-live">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><path class="o-ohist__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-ohist__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-ohist__d" x="79" y="60" width="27" height="44" rx="13"/></svg></i>
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-ohist__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-ohist__d" d="M32 64h56L75 24H45z"/></svg></i>
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-ohist__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>Order 1042</h3><p>12 Nov, 3 items</p></div>
      <p class="o-ohist__state o-ohist__state--live"><span class="o-ohist__dot" aria-hidden="true"></span>Out for delivery</p>
      <p class="o-ohist__sum"><b>652</b> SAR</p>
      <a class="o-ohist__go" href="#">Track order</a>
    </li>
    <li class="o-ohist__row is-done">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__m" x="46" y="6" width="28" height="108" rx="10"/><rect class="o-ohist__d" x="32" y="32" width="56" height="56" rx="18"/><rect class="o-ohist__f" x="39" y="39" width="42" height="42" rx="12"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>Order 1031</h3><p>4 Nov, Waqt smart watch</p></div>
      <p class="o-ohist__state o-ohist__state--done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Delivered 6 Nov</p>
      <p class="o-ohist__sum"><b>699</b> SAR</p>
      <a class="o-ohist__again" href="#">Buy again</a>
    </li>
    <li class="o-ohist__row is-done">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="34" y="14" width="52" height="94" rx="15"/><circle class="o-ohist__f" cx="60" cy="76" r="17"/><circle class="o-ohist__f" cx="60" cy="40" r="8"/></svg></i>
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-ohist__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-ohist__d" d="M32 64h56L75 24H45z"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>Order 1019</h3><p>21 Oct, 2 items</p></div>
      <p class="o-ohist__state o-ohist__state--done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Delivered 23 Oct</p>
      <p class="o-ohist__sum"><b>518</b> SAR</p>
      <a class="o-ohist__again" href="#">Buy again</a>
    </li>
    <li class="o-ohist__row is-back">
      <span class="o-ohist__pics" aria-hidden="true">
        <i><svg viewBox="0 0 120 120"><rect class="o-ohist__d" x="36" y="10" width="48" height="100" rx="24"/><path class="o-ohist__grille" d="M48 36h24M48 46h24M48 56h24M48 66h24" stroke-width="5" stroke-linecap="round"/></svg></i>
      </span>
      <div class="o-ohist__id"><h3>Order 1007</h3><p>2 Oct, Hawa air purifier</p></div>
      <p class="o-ohist__state o-ohist__state--back"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>Returned, refunded</p>
      <p class="o-ohist__sum"><s><b>549</b> SAR</s></p>
      <a class="o-ohist__more" href="#">Details</a>
    </li>
  </ul>
</section>
```

## CSS
```css
.o-ohist { padding: 64px 40px; background: var(--o-backdrop); }
.o-ohist__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; max-width: 960px; margin: 0 auto 24px; }
.o-ohist h2 { font-size: clamp(28px, 3.6cqw, 38px); }
.o-ohist__hide { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-ohist__filter { display: flex; gap: 2px; min-inline-size: 0; margin: 0; padding: 4px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); }
.o-ohist__filter label { position: relative; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding-inline: 14px; border-radius: 999px; color: var(--o-quiet); font-size: 14px; font-weight: 600; cursor: pointer; transition: color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease; }
.o-ohist__filter label:hover { color: var(--o-text); }
.o-ohist__filter b { color: var(--o-quiet); font-weight: 500; font-variant-numeric: tabular-nums; }
.o-ohist__filter input { position: absolute; inset: 0; margin: 0; border-radius: inherit; appearance: none; cursor: pointer; }
.o-ohist__filter input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-ohist__filter label:has(:checked) { background: var(--o-surface); color: var(--o-text); box-shadow: 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent), 0 4px 12px -6px color-mix(in srgb, var(--o-text) 25%, transparent); }
.o-ohist__list { max-width: 960px; margin-inline: auto; padding: 6px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-ohist:has(.o-ohist__f--live:checked) .o-ohist__row:not(.is-live), .o-ohist:has(.o-ohist__f--done:checked) .o-ohist__row:not(.is-done) { display: none; }
.o-ohist__row { display: grid; grid-template-columns: 120px minmax(0, 1.2fr) minmax(0, 1fr) 96px 156px; align-items: center; gap: 16px; padding: 14px 16px; border-radius: var(--o-radius-m); transition: background-color 0.2s ease; }
.o-ohist__row + .o-ohist__row { box-shadow: 0 -1px 0 var(--o-line); }
.o-ohist__row:hover { background: color-mix(in srgb, var(--o-surface) 60%, transparent); }
.o-ohist__pics { display: flex; }
.o-ohist__pics i { display: grid; place-items: center; width: 52px; height: 52px; border: 2px solid var(--o-surface); border-radius: var(--o-radius-s); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 7%, var(--o-surface)) 80%); box-shadow: 0 4px 10px -6px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-ohist__pics i + i { margin-inline-start: -18px; }
.o-ohist__pics svg { width: 32px; height: 32px; }
.o-ohist__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-ohist__m { fill: color-mix(in srgb, var(--o-text) 50%, var(--o-surface)); }
.o-ohist__f { fill: color-mix(in srgb, var(--o-text) 35%, var(--o-surface)); }
.o-ohist__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-ohist__grille { fill: none; stroke: color-mix(in srgb, var(--o-text) 40%, var(--o-surface)); }
.o-ohist__bolt { fill: var(--o-surface); }
.o-ohist h3 { font-family: var(--o-font-body); font-size: 15.5px; font-weight: 600; letter-spacing: 0; }
.o-ohist__id p { overflow: hidden; color: var(--o-quiet); font-size: 13.5px; text-overflow: ellipsis; white-space: nowrap; }
.o-ohist__state { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }
.o-ohist__state--live { color: var(--o-ok); }
.o-ohist__state--done { color: var(--o-text); }
.o-ohist__state--done svg { color: var(--o-ok); }
.o-ohist__state--back { color: var(--o-warn); }
.o-ohist__dot { position: relative; flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--o-ok); }
.o-ohist__dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-ohist-pulse 2s ease-out infinite; }
@keyframes o-ohist-pulse { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(2.8); } }
.o-ohist__sum { color: var(--o-quiet); font-size: 13px; font-weight: 600; text-align: end; white-space: nowrap; }
.o-ohist__sum b { color: var(--o-text); font-size: 16px; font-variant-numeric: tabular-nums; }
.o-ohist__go, .o-ohist__again, .o-ohist__more { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding-inline: 16px; border-radius: var(--o-radius-btn); font-size: 14px; font-weight: 600; white-space: nowrap; transition: transform 0.15s ease, border-color 0.2s ease, box-shadow 0.15s ease; }
.o-ohist__go { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-ohist__go:hover { transform: translateY(-1px); }
.o-ohist__go:active, .o-ohist__again:active { transform: translateY(1px); }
.o-ohist__again { border: 1px solid var(--o-line); background: var(--o-surface); }
.o-ohist__again:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-ohist__more { color: var(--o-quiet); }
.o-ohist__more:hover { color: var(--o-text); }
.o-ohist a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-ohist__dot::after { animation: none; } .o-ohist__row, .o-ohist__filter label, .o-ohist__go, .o-ohist__again { transition: none; } }
@container (max-width: 760px) {
  .o-ohist { padding: 44px 14px; }
  .o-ohist__head { flex-direction: column; align-items: stretch; }
  .o-ohist__filter label { flex: 1; justify-content: center; padding-inline: 8px; }
  .o-ohist__list { display: grid; gap: 10px; padding: 0; border: 0; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; }
  .o-ohist__row { grid-template-columns: auto minmax(0, 1fr) auto; gap: 12px 14px; padding: 16px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: var(--o-shadow); }
  .o-ohist__row + .o-ohist__row { box-shadow: var(--o-shadow); }
  .o-ohist__pics i { width: 46px; height: 46px; }
  .o-ohist__pics i + i { margin-inline-start: -16px; }
  .o-ohist__id { grid-column: 2 / -1; }
  .o-ohist__state { grid-column: 1 / 3; }
  .o-ohist__sum { grid-column: 3; }
  .o-ohist__go, .o-ohist__again, .o-ohist__more { grid-column: 1 / -1; min-height: 44px; }
  .o-ohist__more { border: 1px solid var(--o-line); }
}
```
