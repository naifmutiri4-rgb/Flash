# Product grid — شبكة منتجات (`product-grid`)

- **Category:** Products / المنتجات (`products`)
- **About (EN):** A store section of four products on lit stages, each with a glass quick-add button on its picture and one metal "Best seller" chip. Use it for new arrivals, best sellers or a category page.
- **الوصف (AR):** قسم متجر فيه أربع منتجات على منصّات مضاءة، كل واحد على صورته زر إضافة سريع من زجاج، وحبّة معدن وحدة «الأكثر مبيعاً». استخدمه للوصل حديثاً أو الأكثر مبيعاً أو صفحة تصنيف.
- **Works with:** salla, zid
- **Goes well with:** `product-card`, `category-chips`, `shipping-bar`, `top-bar`

## Prompt (EN)
A product grid section for a home tech store, on a soft coloured backdrop.
At the top, on one line: a small glass pill "New this week", a big heading "Fresh on the shelf", and on the far end a quiet link "See all 48" with an arrow that slides forward on hover (it points the other way in Arabic).
Below, four products in a row. Each product is a tall rounded picture (4 by 5) with a soft lit stage behind a simple flat illustration of the product (wireless headphones, a desk speaker, a smart watch, an air purifier) and a soft shadow under it. No box round the text: under the picture sit a small category line, the name and the price ("SAR" small; the first one shows its old price struck through).
On each picture, at the bottom end corner, a round glass button with a plus (aria-label "Add to cart"); on hover it fills with the brand colour and the plus turns into a tick-like quarter turn. The first product carries a "Best seller" chip with a thin chrome ring that turns slowly (conic gradient, animated @property angle, stopped when reduced motion is on); the others carry quiet glass chips or none.
Hovering a product grows its illustration a little. On a tablet the grid is three across, on a phone two across.

## الـ Prompt (AR)
قسم شبكة منتجات لمتجر أجهزة منزلية ذكية، على خلفية ملوّنة ناعمة.
فوق، في سطر واحد: حبّة زجاج صغيرة «جديد هالأسبوع»، وعنوان كبير «توّها نازلة على الرف»، وفي الطرف الثاني رابط هادي «شوف الكل (48)» بسهم يتقدّم وقت المرور (ويأشر للجهة الثانية بالعربي).
تحت، أربع منتجات في صف. كل منتج صورة طويلة مدوّرة (4 على 5) وراها منصّة مضاءة ناعمة ورسمة بسيطة مسطّحة للمنتج (سماعة لاسلكية، سماعة مكتبية، ساعة ذكية، منقّي هواء) وتحتها ظل ناعم. ما فيه صندوق حول الكلام: تحت الصورة سطر صغير للتصنيف، والاسم، والسعر («ر.س» صغيرة؛ والأول يورّي سعره القديم مشطوب).
على كل صورة، في الزاوية السفلية من جهة النهاية، زر دائري من زجاج فيه زائد (aria-label «أضف للسلة»)؛ وقت المرور يتعبّى بلون الهوية والزائد يلف ربع لفّة. المنتج الأول عليه حبّة «الأكثر مبيعاً» حولها حلقة كروم رفيعة تدور على مهل (تدرّج conic بزاوية @property متحركة، توقف لما تكون الحركة مطفية)؛ والباقي حبوب زجاج هادية أو بدون.
المرور على منتج يكبّر رسمته شوي. على التابلت الشبكة ثلاث في الصف، وعلى الجوال ثنتين.

## Why It Works (EN)
- The pictures carry the cards on their own, with no box round the words, so four products read as one calm shelf instead of four noisy boxes.
- The quick-add button lives on the picture, where the eye already is, so adding takes one tap without opening the product.
- Only one product wears metal, so "Best seller" points somewhere instead of shouting from every card.

## ليش يشتغل (AR)
- الصور تشيل البطاقات لحالها، بدون صندوق حول الكلام، فالأربع منتجات تنقرا رفّ واحد هادي بدل أربع صناديق مزعجة.
- زر الإضافة السريع على الصورة، وين العين أصلاً، فالإضافة ضغطة وحدة بدون ما تفتح المنتج.
- منتج واحد بس عليه معدن، فـ«الأكثر مبيعاً» تأشّر على شي بدل ما تصارخ من كل بطاقة.

## HTML (AR — RTL)
```html
<section class="o-pgrid">
  <div class="o-pgrid__head">
    <div>
      <p class="o-pgrid__kicker">جديد هالأسبوع</p>
      <h2>توّها نازلة على الرف</h2>
    </div>
    <a class="o-pgrid__all" href="#">شوف الكل (48)<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <ul class="o-pgrid__list">
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <span class="o-pgrid__best">الأكثر مبيعاً</span>
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="108" rx="36" ry="5"/><path class="o-pgrid__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-pgrid__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-pgrid__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-pgrid__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-pgrid__f" x="87" y="67" width="9" height="26" rx="4.5"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="أضف سماعة صدى للسلة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">صوتيات</p>
      <h3><a href="#">سماعة صدى اللاسلكية</a></h3>
      <p class="o-pgrid__price"><b>449</b> ر.س <s>549</s></p>
    </li>
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <span class="o-pgrid__tag">جديد</span>
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="108" rx="30" ry="5"/><rect class="o-pgrid__d" x="36" y="18" width="48" height="86" rx="14"/><circle class="o-pgrid__f" cx="60" cy="76" r="16"/><circle class="o-pgrid__d" cx="60" cy="76" r="6"/><circle class="o-pgrid__f" cx="60" cy="42" r="8"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="أضف سماعة نغم للسلة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">صوتيات</p>
      <h3><a href="#">سماعة نغم المكتبية</a></h3>
      <p class="o-pgrid__price"><b>329</b> ر.س</p>
    </li>
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="110" rx="26" ry="4"/><rect class="o-pgrid__m" x="47" y="8" width="26" height="102" rx="9"/><rect class="o-pgrid__d" x="35" y="33" width="50" height="54" rx="16"/><rect class="o-pgrid__d" x="85" y="52" width="5" height="14" rx="2.5"/><rect class="o-pgrid__f" x="41" y="39" width="38" height="42" rx="11"/><path class="o-pgrid__hand" d="M60 60V49M60 60l8 5" stroke-width="3" stroke-linecap="round"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="أضف ساعة وقت للسلة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">ساعات</p>
      <h3><a href="#">ساعة وقت الذكية</a></h3>
      <p class="o-pgrid__price"><b>699</b> ر.س</p>
    </li>
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="108" rx="28" ry="5"/><rect class="o-pgrid__d" x="38" y="14" width="44" height="92" rx="22"/><path class="o-pgrid__grille" d="M49 36h22M49 45h22M49 54h22M49 63h22M49 72h22" stroke-width="3" stroke-linecap="round"/><circle class="o-pgrid__led" cx="60" cy="90" r="4"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="أضف منقّي هواء للسلة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">الهواء</p>
      <h3><a href="#">منقّي هواء</a></h3>
      <p class="o-pgrid__price"><b>549</b> ر.س</p>
    </li>
  </ul>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-pgrid">
  <div class="o-pgrid__head">
    <div>
      <p class="o-pgrid__kicker">New this week</p>
      <h2>Fresh on the shelf</h2>
    </div>
    <a class="o-pgrid__all" href="#">See all 48<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <ul class="o-pgrid__list">
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <span class="o-pgrid__best">Best seller</span>
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="108" rx="36" ry="5"/><path class="o-pgrid__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-pgrid__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-pgrid__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-pgrid__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-pgrid__f" x="87" y="67" width="9" height="26" rx="4.5"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="Add Sada headphones to cart"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">Audio</p>
      <h3><a href="#">Sada wireless headphones</a></h3>
      <p class="o-pgrid__price"><b>449</b> SAR <s>549</s></p>
    </li>
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <span class="o-pgrid__tag">New</span>
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="108" rx="30" ry="5"/><rect class="o-pgrid__d" x="36" y="18" width="48" height="86" rx="14"/><circle class="o-pgrid__f" cx="60" cy="76" r="16"/><circle class="o-pgrid__d" cx="60" cy="76" r="6"/><circle class="o-pgrid__f" cx="60" cy="42" r="8"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="Add Nagham speaker to cart"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">Audio</p>
      <h3><a href="#">Nagham desk speaker</a></h3>
      <p class="o-pgrid__price"><b>329</b> SAR</p>
    </li>
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="110" rx="26" ry="4"/><rect class="o-pgrid__m" x="47" y="8" width="26" height="102" rx="9"/><rect class="o-pgrid__d" x="35" y="33" width="50" height="54" rx="16"/><rect class="o-pgrid__d" x="85" y="52" width="5" height="14" rx="2.5"/><rect class="o-pgrid__f" x="41" y="39" width="38" height="42" rx="11"/><path class="o-pgrid__hand" d="M60 60V49M60 60l8 5" stroke-width="3" stroke-linecap="round"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="Add Waqt watch to cart"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">Watches</p>
      <h3><a href="#">Waqt smart watch</a></h3>
      <p class="o-pgrid__price"><b>699</b> SAR</p>
    </li>
    <li class="o-pgrid__item">
      <div class="o-pgrid__pic">
        <svg class="o-pgrid__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pgrid__sh" cx="60" cy="108" rx="28" ry="5"/><rect class="o-pgrid__d" x="38" y="14" width="44" height="92" rx="22"/><path class="o-pgrid__grille" d="M49 36h22M49 45h22M49 54h22M49 63h22M49 72h22" stroke-width="3" stroke-linecap="round"/><circle class="o-pgrid__led" cx="60" cy="90" r="4"/></svg>
        <button class="o-pgrid__add" type="button" aria-label="Add Hawa purifier to cart"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      </div>
      <p class="o-pgrid__cat">Air</p>
      <h3><a href="#">Hawa air purifier</a></h3>
      <p class="o-pgrid__price"><b>549</b> SAR</p>
    </li>
  </ul>
</section>
```

## CSS
```css
@property --o-pgrid-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-pgrid { padding: 72px 48px; background: var(--o-backdrop); }
.o-pgrid__head { display: flex; align-items: end; justify-content: space-between; gap: 16px; max-width: 1040px; margin-inline: auto; }
.o-pgrid__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-pgrid h2 { margin-block-start: 14px; font-size: clamp(28px, 4cqw, 42px); }
.o-pgrid__all { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding-inline: 4px; font-size: 15px; font-weight: 600; white-space: nowrap; }
.o-pgrid__all svg { transition: transform 0.2s ease; }
.o-pgrid__all:dir(rtl) svg { transform: scaleX(-1); }
.o-pgrid__all:hover svg { transform: translateX(3px); }
.o-pgrid__all:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-pgrid__list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; max-width: 1040px; margin: 36px auto 0; }
.o-pgrid__item { display: grid; align-content: start; gap: 3px; }
.o-pgrid__pic { position: relative; display: grid; place-items: center; aspect-ratio: 4 / 5; margin-block-end: 10px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: radial-gradient(65% 50% at 50% 44%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 6%, var(--o-surface)) 75%); }
.o-pgrid__art { width: 64%; height: auto; transition: transform 0.35s ease; }
.o-pgrid__item:hover .o-pgrid__art { transform: scale(1.06) translateY(-4px); }
.o-pgrid__sh { fill: color-mix(in srgb, var(--o-text) 14%, transparent); }
.o-pgrid__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-pgrid__f { fill: color-mix(in srgb, var(--o-text) 40%, var(--o-surface)); }
.o-pgrid__m { fill: color-mix(in srgb, var(--o-text) 55%, var(--o-surface)); }
.o-pgrid__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-pgrid__hand { fill: none; stroke: color-mix(in srgb, var(--o-text) 90%, var(--o-surface)); }
.o-pgrid__grille { fill: none; stroke: color-mix(in srgb, var(--o-text) 45%, var(--o-surface)); }
.o-pgrid__led { fill: var(--o-ok); }
.o-pgrid__best, .o-pgrid__tag { position: absolute; z-index: 1; inset-block-start: 12px; inset-inline-start: 12px; padding: 5px 11px; border-radius: 999px; font-size: 12.5px; font-weight: 600; line-height: 1.2; }
.o-pgrid__best { border: 1.5px solid transparent; background: linear-gradient(var(--o-text), var(--o-text)) padding-box, conic-gradient(from var(--o-pgrid-a), var(--o-page), color-mix(in srgb, var(--o-text) 70%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 90%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); animation: o-pgrid-turn 6s linear infinite; }
@keyframes o-pgrid-turn { to { --o-pgrid-a: 360deg; } }
.o-pgrid__tag { border: 1px solid var(--o-edge); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); }
.o-pgrid__add { position: absolute; inset-block-end: 12px; inset-inline-end: 12px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); color: var(--o-text); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-pgrid__add svg { transition: transform 0.25s ease; }
.o-pgrid__add:hover { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); }
.o-pgrid__add:hover svg { transform: rotate(90deg); }
.o-pgrid__add:active { transform: scale(0.94); }
.o-pgrid__cat { color: var(--o-quiet); font-size: 13px; }
.o-pgrid h3 { font-size: 16px; line-height: 1.3; }
.o-pgrid h3 a:hover { text-decoration: underline; text-underline-offset: 3px; }
.o-pgrid__price { margin-block-start: 2px; color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-pgrid__price b { color: var(--o-text); font-family: var(--o-font-head); font-size: 18px; font-weight: var(--o-head-weight); font-variant-numeric: tabular-nums; }
.o-pgrid__price s { margin-inline-start: 4px; font-weight: 500; }
.o-pgrid :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-pgrid__best { animation: none; } .o-pgrid__art, .o-pgrid__add, .o-pgrid__add svg, .o-pgrid__all svg { transition: none; } }
@container (max-width: 860px) { .o-pgrid__list { grid-template-columns: repeat(3, minmax(0, 1fr)); } .o-pgrid__item:nth-child(4) { display: none; } }
@container (max-width: 560px) {
  .o-pgrid { padding: 48px 16px; }
  .o-pgrid__head { align-items: start; flex-direction: column; gap: 4px; }
  .o-pgrid__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 12px; margin-block-start: 24px; }
  .o-pgrid__item:nth-child(4) { display: grid; }
  .o-pgrid h3 { font-size: 14.5px; }
  .o-pgrid__best, .o-pgrid__tag { inset-block-start: 8px; inset-inline-start: 8px; font-size: 12px; }
  .o-pgrid__add { inset-block-end: 8px; inset-inline-end: 8px; }
}
```
