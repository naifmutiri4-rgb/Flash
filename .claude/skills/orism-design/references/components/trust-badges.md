# Trust badges — شارات الثقة (`trust-badges`)

- **Category:** Reviews and trust / التقييمات والثقة (`trust`)
- **About (EN):** Four glass tiles with the store's promises: same-day delivery in Riyadh, delivery on us over 200 SAR, returns within 14 days and the ways to pay. Each icon sits in a lit ring that brightens on hover. Use it under a product, above the footer or in the cart.
- **الوصف (AR):** أربع بلاطات زجاج فيها وعود المتجر: توصيل نفس اليوم في الرياض، والتوصيل علينا فوق 200 ر.س، والإرجاع خلال 14 يوم، وطرق الدفع. كل أيقونة في حلقة مضاءة تزيد إضاءتها وقت المرور. استخدمها تحت المنتج، أو فوق الفوتر، أو في السلة.
- **Works with:** salla, zid
- **Goes well with:** `product-buy-box`, `product-grid`, `review-card`, `small-footer`

## Prompt (EN)
A row of four trust badges for a home tech store, on a soft coloured backdrop.
Each badge is a glass tile (see-through fill, blur, one-pixel light edge, soft shadow, rounded corners) with a thin line of light along its top edge. Inside: an icon in a 48px round well with a soft inner highlight and a faint ring, then a bold title and one quiet line.
Tiles: a truck, "Same-day delivery in Riyadh", "Order by 4 pm, it reaches you tonight"; a gift box, "Delivery on us over 200 SAR", "Two to four days to other cities"; a return arrow, "Returns within 14 days", "We collect it from your door"; a shield with a tick, "Pay the way you like", and under it small pills: mada, Apple Pay, Visa.
On hover a tile lifts 2px, its top light brightens, and the icon's ring glows softly in the brand colour.
On a computer the four sit in one row; on a tablet and phone they form two by two, with the text a little smaller.

## الـ Prompt (AR)
صف من أربع شارات ثقة لمتجر أجهزة منزلية ذكية، على خلفية ملوّنة ناعمة.
كل شارة بلاطة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم، زوايا مدوّرة) وعلى حافتها العلوية خط ضو رفيع. داخلها: أيقونة في دائرة 48px فيها لمعة داخلية ناعمة وحلقة باهتة، وبعدها عنوان عريض وسطر هادي.
البلاطات: شاحنة، «توصيل نفس اليوم في الرياض»، «اطلب قبل 4 العصر ويوصلك الليلة»؛ صندوق هدية، «التوصيل علينا فوق 200 ر.س»، «من يومين لأربعة أيام لباقي المدن»؛ سهم إرجاع، «الإرجاع خلال 14 يوم»، «نستلمه من باب بيتك»؛ درع فيه صح، «ادفع بالطريقة اللي تبيها»، وتحته حبوب صغيرة: مدى، Apple Pay، Visa.
وقت المرور ترتفع البلاطة 2px، ويزيد ضو حافتها، وحلقة الأيقونة تتوهّج بلون الهوية بنعومة.
على الكمبيوتر الأربع في صف واحد؛ وعلى التابلت والجوال ثنتين في ثنتين، والنص أصغر شوي.

## Why It Works (EN)
- Each tile answers one worry people have before paying (when, how much, what if, how), and says it in numbers, not adjectives.
- The numbers sit in the titles ("200 SAR", "14 days"), so a quick glance across the row is enough.
- The tiles are glass and quiet, so they reassure without competing with the "Add to cart" button above them.

## ليش يشتغل (AR)
- كل بلاطة تجاوب هم واحد عند الناس قبل الدفع (متى، بكم، وإذا، وكيف)، وتقوله بأرقام مو بأوصاف.
- الأرقام في العناوين («200 ر.س»، «14 يوم»)، فنظرة سريعة على الصف تكفي.
- البلاطات زجاج وهادية، فتطمّن بدون ما تنافس زر «أضف للسلة» اللي فوقها.

## HTML (AR — RTL)
```html
<section class="o-trust" aria-label="ليش تتسوّق معنا">
  <ul class="o-trust__row">
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg></i>
      <h3>توصيل نفس اليوم في الرياض</h3>
      <p>اطلب قبل 4 العصر ويوصلك الليلة</p>
    </li>
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 21V7M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4"/></svg></i>
      <h3>التوصيل علينا فوق 200 ر.س</h3>
      <p>من يومين لأربعة أيام لباقي المدن</p>
    </li>
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg></i>
      <h3>الإرجاع خلال 14 يوم</h3>
      <p>نستلمه من باب بيتك</p>
    </li>
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg></i>
      <h3>ادفع بالطريقة اللي تبيها</h3>
      <p class="o-trust__ways"><span>مدى</span><span>Apple Pay</span><span>Visa</span></p>
    </li>
  </ul>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-trust" aria-label="Why shop with us">
  <ul class="o-trust__row">
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg></i>
      <h3>Same-day delivery in Riyadh</h3>
      <p>Order by 4 pm, it reaches you tonight</p>
    </li>
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 21V7M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4"/></svg></i>
      <h3>Delivery on us over 200 SAR</h3>
      <p>Two to four days to other cities</p>
    </li>
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg></i>
      <h3>Returns within 14 days</h3>
      <p>We collect it from your door</p>
    </li>
    <li class="o-trust__tile">
      <i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg></i>
      <h3>Pay the way you like</h3>
      <p class="o-trust__ways"><span>mada</span><span>Apple Pay</span><span>Visa</span></p>
    </li>
  </ul>
</section>
```

## CSS
```css
.o-trust { padding: 56px 40px; background: var(--o-backdrop); }
.o-trust__row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; max-width: 980px; margin-inline: auto; }
.o-trust__tile { position: relative; display: grid; align-content: start; gap: 6px; padding: 22px 20px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: transform 0.25s ease; }
.o-trust__tile::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 18%; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--o-text) 30%, transparent), transparent); opacity: 0.6; transition: opacity 0.25s ease, inset 0.25s ease; }
.o-trust__tile:hover { transform: translateY(-2px); }
.o-trust__tile:hover::before { inset-inline: 6%; opacity: 1; }
.o-trust__tile i { display: grid; place-items: center; width: 48px; height: 48px; margin-block-end: 10px; border-radius: 50%; background: radial-gradient(circle at 50% 30%, var(--o-surface), color-mix(in srgb, var(--o-text) 6%, var(--o-surface))); color: var(--o-text); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 90%, transparent), 0 0 0 1px var(--o-edge), 0 6px 14px -8px color-mix(in srgb, var(--o-text) 40%, transparent); transition: box-shadow 0.25s ease, color 0.25s ease; }
.o-trust__tile:hover i { color: var(--o-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 90%, transparent), 0 0 0 1px color-mix(in srgb, var(--o-brand) 45%, transparent), 0 0 20px 2px color-mix(in srgb, var(--o-brand) 22%, transparent); }
.o-trust h3 { font-family: var(--o-font-body); font-size: 15.5px; font-weight: 650; letter-spacing: 0; line-height: 1.35; }
.o-trust__tile p { color: var(--o-quiet); font-size: 13.5px; line-height: 1.5; }
.o-trust__ways { display: flex; flex-wrap: wrap; gap: 5px; margin-block-start: 2px; }
.o-trust__ways span { padding: 2px 8px; border: 1px solid var(--o-line); border-radius: 6px; background: var(--o-surface); color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .o-trust__tile, .o-trust__tile::before, .o-trust__tile i { transition: none; } }
@container (max-width: 820px) {
  .o-trust { padding: 40px 14px; }
  .o-trust__row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .o-trust__tile { padding: 18px 16px; }
}
@container (max-width: 400px) {
  .o-trust__tile { padding: 16px 14px; }
  .o-trust__tile i { width: 42px; height: 42px; margin-block-end: 6px; }
  .o-trust h3 { font-size: 14.5px; }
  .o-trust__tile p { font-size: 13px; }
}
```
