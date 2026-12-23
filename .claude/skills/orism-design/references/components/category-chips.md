# Category pills — حبوب التصنيفات (`category-chips`)

- **Category:** Products / المنتجات (`products`)
- **About (EN):** A glass rail of category pills, each with an icon and a count; the picked one fills and glows, and the line under it says how many products you are looking at. Use it above a product grid.
- **الوصف (AR):** شريط زجاج فيه حبوب التصنيفات، كل وحدة بأيقونة وعدد؛ المختارة تتعبّى ويطلع تحتها ضو، والسطر اللي تحتها يقول كم منتج تشوف. استخدمه فوق شبكة المنتجات.
- **Works with:** salla, zid
- **Goes well with:** `product-grid`, `product-card`, `top-bar`

## Prompt (EN)
A row of category pills for a home tech store, above a product grid, on a soft coloured backdrop.
The pills sit together in one long rounded glass rail (see-through fill, blur, one-pixel light edge, soft shadow). Six pills built on radio inputs: All 48, Audio 14, Lighting 9, Power 11, Watches 6, Air 8. Each pill has a small line icon, the name, and the count in a small round badge.
The picked pill fills with the brand colour, its text and badge turn to the on-brand colour, and a soft glow of the brand colour sits under it. Unpicked pills are quiet text that darkens on hover. Every pill is 44px tall and has a visible focus ring.
Under the rail, on one line: "14 products in Audio" (it changes with the picked pill, using :has, no script) on the start side, and a quiet "Sort: Most popular" button with a small chevron on the end side.
On a phone the rail scrolls sideways, hides its scrollbar and fades out at the end edge.

## الـ Prompt (AR)
صف حبوب تصنيفات لمتجر أجهزة منزلية ذكية، فوق شبكة المنتجات، على خلفية ملوّنة ناعمة.
الحبوب مع بعض في شريط زجاج طويل مدوّر (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم). ست حبوب مبنية على radio: الكل 48، صوتيات 14، إضاءة 9، طاقة 11، ساعات 6، الهواء 8. كل حبّة فيها أيقونة خطّية صغيرة والاسم والعدد في دائرة صغيرة.
الحبّة المختارة تتعبّى بلون الهوية، ونصها والدائرة يصيرون بلون النص اللي على الهوية، وتحتها توهّج ناعم بلون الهوية. الحبوب الثانية نص هادي يغمق وقت المرور. كل حبّة طولها 44px ولها حلقة تركيز واضحة.
تحت الشريط في سطر واحد: «14 منتج في الصوتيات» (يتغيّر مع الحبّة المختارة باستخدام :has بدون سكربت) في جهة البداية، وزر هادي «الترتيب: الأكثر طلباً» بسهم صغير في جهة النهاية.
على الجوال الشريط يتمرّر للجنب، ويخفي شريط التمرير، ويبهت عند طرف النهاية.

## Why It Works (EN)
- Each pill shows how many products it holds, so nobody taps into an empty or tiny category by surprise.
- The picked pill is the only filled thing on the rail, so "where am I?" is answered without reading.
- On a phone the rail scrolls sideways and fades at its edge, which tells people there is more without a "more" button.

## ليش يشتغل (AR)
- كل حبّة تورّي كم منتج فيها، فمحد يدخل تصنيف فاضي أو صغير وينصدم.
- الحبّة المختارة هي الشي الوحيد المعبّى في الشريط، فسؤال «وين أنا؟» ينجاوب بدون قراءة.
- على الجوال الشريط يتمرّر للجنب ويبهت عند طرفه، وهذا يقول للناس إن فيه زيادة بدون زر «المزيد».

## HTML (AR — RTL)
```html
<div class="o-cats">
  <fieldset class="o-cats__rail">
    <legend class="o-cats__hide">التصنيفات</legend>
    <label><input type="radio" name="o-cats-pick" id="o-cats-all" class="o-cats__in--all"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>الكل<b>48</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-audio" class="o-cats__in--audio" checked><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>صوتيات<b>14</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-light" class="o-cats__in--light"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/></svg>إضاءة<b>9</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-power" class="o-cats__in--power"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>طاقة<b>11</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-watch" class="o-cats__in--watch"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="4"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 10v2l1.5 1"/></svg>ساعات<b>6</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-air" class="o-cats__in--air"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/></svg>الهواء<b>8</b></label>
  </fieldset>
  <div class="o-cats__info">
    <p class="o-cats__count">
      <span class="o-cats__n o-cats__n--all">48 منتج في المتجر</span>
      <span class="o-cats__n o-cats__n--audio">14 منتج في الصوتيات</span>
      <span class="o-cats__n o-cats__n--light">9 منتجات في الإضاءة</span>
      <span class="o-cats__n o-cats__n--power">11 منتج في الطاقة</span>
      <span class="o-cats__n o-cats__n--watch">6 منتجات في الساعات</span>
      <span class="o-cats__n o-cats__n--air">8 منتجات في الهواء</span>
    </p>
    <button class="o-cats__sort" type="button">الترتيب: <b>الأكثر طلباً</b><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-cats">
  <fieldset class="o-cats__rail">
    <legend class="o-cats__hide">Categories</legend>
    <label><input type="radio" name="o-cats-pick" id="o-cats-all" class="o-cats__in--all"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>All<b>48</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-audio" class="o-cats__in--audio" checked><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>Audio<b>14</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-light" class="o-cats__in--light"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/></svg>Lighting<b>9</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-power" class="o-cats__in--power"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>Power<b>11</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-watch" class="o-cats__in--watch"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="4"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 10v2l1.5 1"/></svg>Watches<b>6</b></label>
    <label><input type="radio" name="o-cats-pick" id="o-cats-air" class="o-cats__in--air"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/></svg>Air<b>8</b></label>
  </fieldset>
  <div class="o-cats__info">
    <p class="o-cats__count">
      <span class="o-cats__n o-cats__n--all">48 products in the store</span>
      <span class="o-cats__n o-cats__n--audio">14 products in Audio</span>
      <span class="o-cats__n o-cats__n--light">9 products in Lighting</span>
      <span class="o-cats__n o-cats__n--power">11 products in Power</span>
      <span class="o-cats__n o-cats__n--watch">6 products in Watches</span>
      <span class="o-cats__n o-cats__n--air">8 products in Air</span>
    </p>
    <button class="o-cats__sort" type="button">Sort: <b>Most popular</b><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
  </div>
</div>
```

## CSS
```css
.o-cats { display: grid; gap: 18px; padding: 64px 48px; background: var(--o-backdrop); }
.o-cats__rail { display: flex; min-inline-size: 0; gap: 4px; justify-self: center; max-width: 100%; margin: 0; padding: 6px; overflow-x: auto; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); scrollbar-width: none; }
.o-cats__rail::-webkit-scrollbar { display: none; }
.o-cats__hide { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-cats__rail label { position: relative; display: inline-flex; flex: none; align-items: center; gap: 8px; min-height: 44px; padding-inline: 14px 8px; border-radius: 999px; color: var(--o-quiet); font-size: 14.5px; font-weight: 600; cursor: pointer; transition: color 0.2s ease, background-color 0.25s ease, box-shadow 0.25s ease; }
.o-cats__rail label:hover { color: var(--o-text); background: color-mix(in srgb, var(--o-text) 6%, transparent); }
.o-cats__rail input { position: absolute; inset: 0; margin: 0; border-radius: inherit; appearance: none; cursor: pointer; }
.o-cats__rail input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-cats__rail b { display: grid; place-items: center; min-width: 26px; height: 22px; padding-inline: 7px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 8%, transparent); font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; transition: background-color 0.25s ease; }
.o-cats__rail label:has(:checked) { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -6px color-mix(in srgb, var(--o-brand) 65%, transparent); }
.o-cats__rail label:has(:checked) b { background: color-mix(in srgb, var(--o-on-brand) 22%, transparent); }
.o-cats__info { display: flex; align-items: center; justify-content: space-between; gap: 12px; max-width: 820px; width: 100%; margin-inline: auto; padding-inline: 8px; }
.o-cats__count { color: var(--o-quiet); font-size: 14px; }
.o-cats__n { display: none; }
.o-cats:has(.o-cats__in--all:checked) .o-cats__n--all, .o-cats:has(.o-cats__in--audio:checked) .o-cats__n--audio, .o-cats:has(.o-cats__in--light:checked) .o-cats__n--light, .o-cats:has(.o-cats__in--power:checked) .o-cats__n--power, .o-cats:has(.o-cats__in--watch:checked) .o-cats__n--watch, .o-cats:has(.o-cats__in--air:checked) .o-cats__n--air { display: inline; }
.o-cats__sort { display: inline-flex; align-items: center; gap: 5px; min-height: 40px; padding-inline: 14px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font: inherit; font-size: 14px; cursor: pointer; transition: color 0.2s ease; }
.o-cats__sort b { color: var(--o-text); font-weight: 600; }
.o-cats__sort:hover { color: var(--o-text); }
.o-cats__sort:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-cats__rail label, .o-cats__rail b, .o-cats__sort { transition: none; } }
@container (max-width: 860px) {
  .o-cats { padding: 48px 16px; }
  .o-cats__rail { justify-self: stretch; -webkit-mask: linear-gradient(to right, var(--o-text) 82%, transparent); mask: linear-gradient(to right, var(--o-text) 82%, transparent); }
  .o-cats__rail:dir(rtl) { -webkit-mask: linear-gradient(to left, var(--o-text) 82%, transparent); mask: linear-gradient(to left, var(--o-text) 82%, transparent); }
  .o-cats__info { padding-inline: 4px; }
}
@container (max-width: 420px) { .o-cats__sort { font-size: 13px; padding-inline: 10px; } .o-cats__sort b { display: none; } }
```
