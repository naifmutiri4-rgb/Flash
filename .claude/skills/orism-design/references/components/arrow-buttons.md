# Button set — مجموعة أزرار (`arrow-buttons`)

- **Category:** Buttons / الأزرار (`buttons`)
- **About (EN):** Every button a site needs, in one family: a pressable main button, a metal one with a ring of light, a glass one, an outline, a quiet one with a sliding arrow, and icon buttons. Use it as the source every other button copies.
- **الوصف (AR):** كل زر يحتاجه الموقع في عائلة وحدة: زر رئيسي ينضغط، وزر معدني تدور حوله حلقة ضو، وزر زجاج، وزر بإطار، وزر هادي بسهم يتحرك، وأزرار أيقونات. خلّه المرجع اللي تنسخ منه كل الأزرار.
- **Works with:** salla, zid
- **Goes well with:** `three-plans`, `hero-center`

## Prompt (EN)
A family of buttons, all pills of the same height (44px), shown in three rows on a soft coloured backdrop.
Row one: the main button "Add to cart", filled with the brand colour, with a faint light line along its top edge and a soft shadow under it; on hover it lifts 1px, on press it drops 1px and the shadow tightens. Beside it a metal button "Buy now": dark fill and a 2px chrome ring round it made of a conic gradient of light and dark greys that turns slowly (one turn in 6 seconds, using an animated @property angle); the ring stops when reduced motion is on.
Row two: a glass button "Save for later" (see-through fill, blur behind, one-pixel light edge), an outline button "Compare", and a quiet text button "See details" with an arrow that slides 3px forward on hover (it points the other way in Arabic).
Row three: three round icon buttons (heart, share, more), the same 44px, each with a hover background and a visible focus ring, each with an aria-label.
Every button has hover, press and a clear focus ring, and nothing uses a colour written by hand.

## الـ Prompt (AR)
عائلة أزرار، كلها حبوب بنفس الارتفاع (44px)، معروضة في ثلاث صفوف على خلفية ملوّنة ناعمة.
الصف الأول: الزر الرئيسي «أضف للسلة» معبّى بلون الهوية، فوقه خط ضو خفيف على الحافة العلوية وتحته ظل ناعم؛ وقت المرور يرتفع 1px، ووقت الضغط ينزل 1px ويضيق ظله. وجنبه زر معدني «اشترِ الحين»: تعبئة غامقة وحوله حلقة كروم عرضها 2px مصنوعة من تدرّج دائري (conic) بين رمادي فاتح وغامق يدور على مهل (لفّة كل 6 ثواني باستخدام زاوية @property متحركة)، والحلقة توقف لما تكون الحركة مطفية.
الصف الثاني: زر زجاج «احفظه لبعدين» (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل)، وزر بإطار «قارن»، وزر نص هادي «شوف التفاصيل» بسهم يتقدّم 3px وقت المرور (ويأشر للجهة الثانية بالعربي).
الصف الثالث: ثلاث أزرار أيقونات دائرية (قلب، مشاركة، المزيد)، بنفس 44px، لكل واحد خلفية وقت المرور وحلقة تركيز واضحة وaria-label.
كل زر له حالة مرور وضغط وحلقة تركيز واضحة، وما فيه ولا لون مكتوب باليد.

## Why It Works (EN)
- Each button has one job, and the louder it is the rarer it should be: one main or metal button in a view, the rest quieter.
- The main button moves down a pixel when pressed and its shadow shrinks, so a tap feels like a real press.
- The metal ring moves slowly, so the eye finds it without the page feeling busy, and it stops for people who turn motion off.

## ليش يشتغل (AR)
- كل زر له شغلة وحدة، وكل ما كان أعلى صوت كل ما قلّ: زر رئيسي أو معدني واحد في الشاشة، والباقي أهدأ.
- الزر الرئيسي ينزل بكسل وقت الضغط ويصغر ظله، فالضغطة تحس إنها حقيقية.
- حلقة المعدن تتحرك على مهل، فالعين تلقاها بدون ما تحس الصفحة زحمة، وتوقف للي مطفّين الحركة.

## HTML (AR — RTL)
```html
<div class="o-btns">
  <div class="o-btns__row">
    <a class="o-btns__main" href="#">أضف للسلة</a>
    <a class="o-btns__metal" href="#"><span>اشترِ الحين</span></a>
  </div>
  <div class="o-btns__row">
    <a class="o-btns__glass" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>احفظه لبعدين</a>
    <a class="o-btns__line" href="#">قارن</a>
    <a class="o-btns__text" href="#">شوف التفاصيل<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="o-btns__row">
    <button class="o-btns__icon" type="button" aria-label="أضف للمفضلة"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
    <button class="o-btns__icon" type="button" aria-label="شارك"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button>
    <button class="o-btns__icon" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-btns">
  <div class="o-btns__row">
    <a class="o-btns__main" href="#">Add to cart</a>
    <a class="o-btns__metal" href="#"><span>Buy now</span></a>
  </div>
  <div class="o-btns__row">
    <a class="o-btns__glass" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>Save for later</a>
    <a class="o-btns__line" href="#">Compare</a>
    <a class="o-btns__text" href="#">See details<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="o-btns__row">
    <button class="o-btns__icon" type="button" aria-label="Add to wishlist"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
    <button class="o-btns__icon" type="button" aria-label="Share"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button>
    <button class="o-btns__icon" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>
  </div>
</div>
```

## CSS
```css
@property --o-btns-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-btns { display: grid; justify-items: center; gap: 16px; padding: 56px 32px; background: var(--o-backdrop); }
.o-btns__row { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; }
.o-btns :where(a, button) { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 20px; border: 1px solid transparent; border-radius: var(--o-radius-btn); font-size: 15px; font-weight: 600; line-height: 1; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease; }
.o-btns :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-btns__main { background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-btns__main:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 12px 22px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-btns__main:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-btns__metal { border: 2px solid transparent; background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-btns-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 25%, transparent), 0 10px 24px -10px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-btns-turn 6s linear infinite; }
.o-btns__metal:hover { transform: translateY(-1px); }
.o-btns__metal:active { transform: translateY(1px); }
@keyframes o-btns-turn { to { --o-btns-a: 360deg; } }
.o-btns__glass { border: 1px solid var(--o-edge); background: var(--o-glass); color: var(--o-text); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 60%, transparent), 0 6px 16px -10px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-btns__glass:hover { background: color-mix(in srgb, var(--o-surface) 80%, transparent); }
.o-btns__line { border: 1px solid var(--o-line); background: var(--o-surface); color: var(--o-text); }
.o-btns__line:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-btns__text { padding-inline: 12px; background: none; color: var(--o-text); }
.o-btns__text svg { transition: transform 0.2s ease; }
.o-btns__text:dir(rtl) svg { transform: scaleX(-1); }
.o-btns__text:hover svg { transform: translateX(3px); }
.o-btns__text:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-btns__icon { width: 44px; padding: 0; border: 1px solid var(--o-line); background: var(--o-surface); color: var(--o-text); }
.o-btns__icon:hover { background: var(--o-soft); color: var(--o-brand); border-color: transparent; }
.o-btns__icon:active { transform: scale(0.94); }
@media (prefers-reduced-motion: reduce) { .o-btns__metal { animation: none; } .o-btns :where(a, button), .o-btns__text svg { transition: none; } }
@container (max-width: 420px) { .o-btns { padding: 40px 16px; } }
```
