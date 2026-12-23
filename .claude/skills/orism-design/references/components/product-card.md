# Product card — بطاقة منتج (`product-card`)

- **Category:** Products / المنتجات (`products`)
- **About (EN):** A product card with the product drawn on a soft lit stage, a metal-ringed discount chip, and a glass "Add to cart" bar that rises when you hover. Use it anywhere a store lists products.
- **الوصف (AR):** بطاقة منتج فيها المنتج مرسوم على منصّة مضاءة ناعمة، وحبّة خصم بحلقة معدن، وشريط زجاج «أضف للسلة» يطلع لما تمرّ عليها. استخدمها في أي مكان يعرض فيه المتجر منتجاته.
- **Works with:** salla, zid
- **Goes well with:** `product-grid`, `category-chips`, `product-buy-box`

## Prompt (EN)
Two product cards side by side on a soft coloured backdrop, for a home tech store.
Each card is a rounded surface with a thin border. On top, a picture area: a soft lit stage (a gentle radial glow) with the product drawn as a simple flat illustration (wireless headphones on the first card, a smart desk lamp on the second) and a soft shadow under it. In the picture's top corner, a small chip: on the first card "Save 18%" in a dark pill with a thin chrome ring that turns slowly (a conic gradient on an animated @property angle, stopped when reduced motion is on); on the second, a quiet glass "New" chip. In the opposite corner, a round glass heart button for the wishlist.
At the bottom of the picture, a glass bar (see-through fill, blur, one-pixel light edge) holding "Add to cart" and a small filled circle with a plus. It is hidden and slides up 12px into view when the card is hovered or focused; on touch screens it is always visible. The plus turns a quarter on hover.
Under the picture: a small category line ("Audio"), the product name, a star with "4.8 (212)", then the price big and heavy with "SAR" small, the old price struck through beside it, and three small colour dots.
On hover the card lifts 2px and the product grows slightly. Everything has a visible focus ring. On a phone the two cards stay side by side.

## الـ Prompt (AR)
بطاقتين منتج جنب بعض على خلفية ملوّنة ناعمة، لمتجر أجهزة منزلية ذكية.
كل بطاقة سطح مدوّر بحد رفيع. فوق، مكان الصورة: منصّة مضاءة ناعمة (توهّج دائري خفيف) والمنتج مرسوم رسمة بسيطة مسطّحة (سماعة لاسلكية في الأولى، ومصباح مكتب ذكي في الثانية) وتحته ظل ناعم. في زاوية الصورة حبّة صغيرة: في الأولى «خصم 18%» بحبّة غامقة حولها حلقة كروم رفيعة تدور على مهل (تدرّج conic بزاوية @property متحركة، يوقف لما تكون الحركة مطفية)؛ وفي الثانية حبّة زجاج هادية «جديد». وفي الزاوية الثانية زر قلب دائري من زجاج للمفضلة.
تحت الصورة من داخلها شريط زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل) فيه «أضف للسلة» ودائرة صغيرة معبّاة فيها علامة زائد. يكون مخفي ويطلع 12px لما تمرّ على البطاقة أو توصلها بالكيبورد؛ وعلى شاشات اللمس ظاهر دايم. علامة الزائد تلف ربع لفّة وقت المرور.
تحت الصورة: سطر صغير للتصنيف («صوتيات»)، واسم المنتج، ونجمة مع «4.8 (212)»، وبعدها السعر كبير وثقيل و«ر.س» صغيرة، والسعر القديم مشطوب جنبه، وثلاث نقاط ألوان صغيرة.
وقت المرور ترتفع البطاقة 2px ويكبر المنتج شوي. كل شي له حلقة تركيز واضحة. على الجوال تبقى البطاقتين جنب بعض.

## Why It Works (EN)
- The add button stays hidden until the card is hovered, so a row of cards reads as products first and buttons second; on a phone, where there is no hover, it is always showing.
- The only metal on the card is the discount, so a deal is the first thing the eye finds and a full-price card stays calm.
- The old price sits struck through right after the new one, so the saving is read in one glance without a sentence.

## ليش يشتغل (AR)
- زر الإضافة مخفي لين تمرّ على البطاقة، فصف البطاقات ينقرا منتجات أول وأزرار بعدين؛ وعلى الجوال، وما فيه مرور، يكون ظاهر دايم.
- المعدن الوحيد في البطاقة هو الخصم، فالعرض أول شي تلقاه العين، والبطاقة اللي بسعرها الكامل تبقى هادية.
- السعر القديم مشطوب جنب الجديد مباشرة، فالتوفير ينفهم بنظرة بدون جملة.

## HTML (AR — RTL)
```html
<div class="o-pcard">
  <article class="o-pcard__card is-lit">
    <div class="o-pcard__pic">
      <span class="o-pcard__deal">خصم <span dir="ltr">18%</span></span>
      <button class="o-pcard__fav" type="button" aria-label="أضف للمفضلة"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      <svg class="o-pcard__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pcard__sh" cx="60" cy="108" rx="36" ry="5"/><path class="o-pcard__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-pcard__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-pcard__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-pcard__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-pcard__f" x="87" y="67" width="9" height="26" rx="4.5"/></svg>
      <a class="o-pcard__bar" href="#"><span>أضف للسلة</span><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></a>
    </div>
    <div class="o-pcard__body">
      <p class="o-pcard__cat">صوتيات</p>
      <h3><a href="#">سماعة صدى اللاسلكية</a></h3>
      <p class="o-pcard__rate"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><b>4.8</b><span>(212)</span></p>
      <div class="o-pcard__foot">
        <p class="o-pcard__price"><b>449</b><small>ر.س</small><s>549</s></p>
        <p class="o-pcard__dots" aria-label="3 ألوان"><i></i><i></i><i></i></p>
      </div>
    </div>
  </article>
  <article class="o-pcard__card">
    <div class="o-pcard__pic">
      <span class="o-pcard__new">جديد</span>
      <button class="o-pcard__fav" type="button" aria-label="أضف للمفضلة"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      <svg class="o-pcard__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pcard__sh" cx="60" cy="108" rx="30" ry="5"/><path class="o-pcard__glow" d="M42 64h36l16 38H26z"/><rect class="o-pcard__d" x="40" y="98" width="40" height="8" rx="4"/><path class="o-pcard__band" d="M60 98V62" stroke-width="4" stroke-linecap="round"/><path class="o-pcard__d" d="M36 64h48L73 30H47z"/><path class="o-pcard__lit" d="M42 64h36" stroke-width="3" stroke-linecap="round"/></svg>
      <a class="o-pcard__bar" href="#"><span>أضف للسلة</span><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></a>
    </div>
    <div class="o-pcard__body">
      <p class="o-pcard__cat">إضاءة</p>
      <h3><a href="#">مصباح نور الذكي</a></h3>
      <p class="o-pcard__rate"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><b>4.9</b><span>(86)</span></p>
      <div class="o-pcard__foot">
        <p class="o-pcard__price"><b>189</b><small>ر.س</small></p>
        <p class="o-pcard__dots" aria-label="لونين"><i></i><i></i></p>
      </div>
    </div>
  </article>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-pcard">
  <article class="o-pcard__card is-lit">
    <div class="o-pcard__pic">
      <span class="o-pcard__deal">Save <span dir="ltr">18%</span></span>
      <button class="o-pcard__fav" type="button" aria-label="Add to wishlist"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      <svg class="o-pcard__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pcard__sh" cx="60" cy="108" rx="36" ry="5"/><path class="o-pcard__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-pcard__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-pcard__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-pcard__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-pcard__f" x="87" y="67" width="9" height="26" rx="4.5"/></svg>
      <a class="o-pcard__bar" href="#"><span>Add to cart</span><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></a>
    </div>
    <div class="o-pcard__body">
      <p class="o-pcard__cat">Audio</p>
      <h3><a href="#">Sada wireless headphones</a></h3>
      <p class="o-pcard__rate"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><b>4.8</b><span>(212)</span></p>
      <div class="o-pcard__foot">
        <p class="o-pcard__price"><b>449</b><small>SAR</small><s>549</s></p>
        <p class="o-pcard__dots" aria-label="3 colours"><i></i><i></i><i></i></p>
      </div>
    </div>
  </article>
  <article class="o-pcard__card">
    <div class="o-pcard__pic">
      <span class="o-pcard__new">New</span>
      <button class="o-pcard__fav" type="button" aria-label="Add to wishlist"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      <svg class="o-pcard__art" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="o-pcard__sh" cx="60" cy="108" rx="30" ry="5"/><path class="o-pcard__glow" d="M42 64h36l16 38H26z"/><rect class="o-pcard__d" x="40" y="98" width="40" height="8" rx="4"/><path class="o-pcard__band" d="M60 98V62" stroke-width="4" stroke-linecap="round"/><path class="o-pcard__d" d="M36 64h48L73 30H47z"/><path class="o-pcard__lit" d="M42 64h36" stroke-width="3" stroke-linecap="round"/></svg>
      <a class="o-pcard__bar" href="#"><span>Add to cart</span><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></a>
    </div>
    <div class="o-pcard__body">
      <p class="o-pcard__cat">Lighting</p>
      <h3><a href="#">Noor smart lamp</a></h3>
      <p class="o-pcard__rate"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg><b>4.9</b><span>(86)</span></p>
      <div class="o-pcard__foot">
        <p class="o-pcard__price"><b>189</b><small>SAR</small></p>
        <p class="o-pcard__dots" aria-label="2 colours"><i></i><i></i></p>
      </div>
    </div>
  </article>
</div>
```

## CSS
```css
@property --o-pcard-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-pcard { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; padding: 56px 48px; background: var(--o-backdrop); }
.o-pcard__card { position: relative; display: grid; align-content: start; padding: 8px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); transition: transform 0.25s ease; }
.o-pcard__card:hover { transform: translateY(-2px); }
.o-pcard__pic { position: relative; display: grid; place-items: center; aspect-ratio: 1; overflow: hidden; border-radius: calc(var(--o-radius-l) - 6px); background: radial-gradient(60% 55% at 50% 42%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 6%, var(--o-surface)) 72%); }
.o-pcard__art { width: 66%; height: auto; transition: transform 0.35s ease; }
.o-pcard__card:hover .o-pcard__art { transform: scale(1.05) translateY(-4px); }
.o-pcard__sh { fill: color-mix(in srgb, var(--o-text) 14%, transparent); }
.o-pcard__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-pcard__f { fill: color-mix(in srgb, var(--o-text) 55%, var(--o-surface)); }
.o-pcard__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-pcard__glow { fill: color-mix(in srgb, var(--o-accent) 24%, transparent); }
.o-pcard__lit { fill: none; stroke: var(--o-surface); }
.o-pcard__deal, .o-pcard__new { position: absolute; z-index: 1; inset-block-start: 10px; inset-inline-start: 10px; padding: 5px 11px; border-radius: 999px; font-size: 12.5px; font-weight: 600; line-height: 1.2; }
.o-pcard__deal { border: 1.5px solid transparent; background: linear-gradient(var(--o-text), var(--o-text)) padding-box, conic-gradient(from var(--o-pcard-a), var(--o-page), color-mix(in srgb, var(--o-text) 70%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 90%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); box-shadow: 0 6px 14px -6px color-mix(in srgb, var(--o-text) 55%, transparent); animation: o-pcard-turn 6s linear infinite; }
@keyframes o-pcard-turn { to { --o-pcard-a: 360deg; } }
.o-pcard__new { border: 1px solid var(--o-edge); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); color: var(--o-text); }
.o-pcard__fav { position: absolute; z-index: 1; inset-block-start: 8px; inset-inline-end: 8px; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); color: var(--o-text); cursor: pointer; transition: transform 0.15s ease, color 0.2s ease; }
.o-pcard__fav:hover { color: var(--o-bad); }
.o-pcard__fav:active { transform: scale(0.94); }
.o-pcard__bar { position: absolute; inset-block-end: 10px; inset-inline: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; padding-block: 5px; padding-inline: 16px 5px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); color: var(--o-text); font-size: 14px; font-weight: 600; opacity: 0; translate: 0 12px; transition: opacity 0.25s ease, translate 0.25s ease; }
.o-pcard__bar i { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 50%; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.2s ease; }
.o-pcard__bar:hover i { transform: rotate(90deg); }
.o-pcard__bar:active { translate: 0 1px; }
.o-pcard__card:hover .o-pcard__bar, .o-pcard__card:focus-within .o-pcard__bar, .o-pcard__card.is-lit .o-pcard__bar { opacity: 1; translate: 0 0; }
@media (hover: none) { .o-pcard__bar { opacity: 1; translate: 0 0; } }
.o-pcard__body { display: grid; gap: 4px; padding: 14px 8px 8px; }
.o-pcard__cat { color: var(--o-quiet); font-size: 13px; }
.o-pcard h3 { font-size: 16px; line-height: 1.3; }
.o-pcard h3 a:hover { text-decoration: underline; text-underline-offset: 3px; }
.o-pcard__rate { display: flex; align-items: center; gap: 4px; font-size: 13px; }
.o-pcard__rate svg { color: var(--o-text); }
.o-pcard__rate span { color: var(--o-quiet); }
.o-pcard__foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-block-start: 6px; }
.o-pcard__price { display: flex; align-items: baseline; gap: 4px; }
.o-pcard__price b { font-family: var(--o-font-head); font-size: 22px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); font-variant-numeric: tabular-nums; }
.o-pcard__price small { color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-pcard__price s { margin-inline-start: 4px; color: var(--o-quiet); font-size: 13.5px; }
.o-pcard__dots { display: flex; }
.o-pcard__dots i { width: 14px; height: 14px; border: 2px solid var(--o-surface); border-radius: 50%; background: var(--o-text); }
.o-pcard__dots i + i { margin-inline-start: -4px; }
.o-pcard__dots i:nth-child(2) { background: color-mix(in srgb, var(--o-accent) 60%, var(--o-surface)); }
.o-pcard__dots i:nth-child(3) { background: color-mix(in srgb, var(--o-text) 22%, var(--o-surface)); }
.o-pcard :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-pcard__deal { animation: none; } .o-pcard__card, .o-pcard__art, .o-pcard__bar, .o-pcard__bar i { transition: none; } }
@container (max-width: 520px) {
  .o-pcard { gap: 10px; padding: 40px 14px; }
  .o-pcard__card { padding: 6px; }
  .o-pcard__body { padding: 10px 4px 4px; }
  .o-pcard h3 { font-size: 14.5px; }
  .o-pcard__price b { font-size: 19px; }
  .o-pcard__dots { display: none; }
  .o-pcard__bar { inset-inline: 6px; inset-block-end: 6px; padding-inline-start: 12px; font-size: 13px; }
  .o-pcard__bar i { width: 32px; height: 32px; }
  .o-pcard__deal, .o-pcard__new { inset-block-start: 7px; inset-inline-start: 7px; font-size: 12px; }
}
```
