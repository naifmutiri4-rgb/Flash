# Announcement bar — شريط الإعلانات (`shipping-bar`)

- **Category:** Announcement bars / شريط الإعلان (`announcement`)
- **About (EN):** A slim bar across the top of a store that rolls through three short messages (same-day delivery, delivery on us, the weekend code), with a light passing along it, shown above a glass store header. Use it on every page of a store.
- **الوصف (AR):** شريط نحيف أعلى المتجر تتقلّب فيه ثلاث رسائل قصيرة (توصيل نفس اليوم، والتوصيل علينا، وكود الويكند)، ويمر عليه ضو، ومعروض فوق هيدر متجر من زجاج. استخدمه في كل صفحات المتجر.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `product-grid`, `cart-lines`, `hero-split`

## Prompt (EN)
A store announcement bar with a glass store header under it, on a soft coloured backdrop.
The bar runs the full width, 44px tall, in the page's opposite colour (dark on a light page, light on a dark page). In the middle, one short message at a time with a small icon, rolling up to the next every 4 seconds (CSS keyframes, the list moves up one line at a time and loops): "Same-day delivery in Riyadh when you order by 4 pm", "Delivery on us over 200 SAR", "15% off this weekend with ZAWIYA15" (the code in bold). The rolling pauses on hover. A faint band of light runs along the bar every few seconds. On the start side a small "Deliver to Riyadh" with a pin icon; on the end side a language link ("عربي" on the English site, "English" on the Arabic one).
Under the bar, a floating glass store header (see-through fill, blur, one-pixel light edge, soft shadow, pill shaped): the store's logo mark and name "Zawiya", a glass search field "Search headphones, lamps, chargers", and round icon buttons for account and cart, the cart with a small "3" badge in the brand colour.
On a phone the location and language hide, the message text gets a little smaller, and the search field turns into a search icon button. All motion stops when reduced motion is on, showing the first message.

## الـ Prompt (AR)
شريط إعلانات للمتجر وتحته هيدر متجر من زجاج، على خلفية ملوّنة ناعمة.
الشريط بعرض الصفحة، طوله 44px، بلون عكس لون الصفحة (غامق على صفحة فاتحة، وفاتح على صفحة غامقة). في النص رسالة قصيرة وحدة كل مرة بأيقونة صغيرة، تطلع للي بعدها كل 4 ثواني (keyframes، القائمة تطلع سطر سطر وترجع من البداية): «توصيل نفس اليوم في الرياض إذا طلبت قبل 4 العصر»، «التوصيل علينا فوق 200 ر.س»، «خصم 15% هالويكند بكود ZAWIYA15» (الكود عريض). التقليب يوقف وقت المرور. شريط ضو باهت يمر على الشريط كل كم ثانية. في جهة البداية «التوصيل للرياض» صغيرة بأيقونة دبوس؛ وفي جهة النهاية رابط اللغة («English» في الموقع العربي، و«عربي» في الإنجليزي).
تحت الشريط هيدر متجر طاير من زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم، شكل حبّة): علامة الشعار واسم المتجر «زاوية»، وحقل بحث زجاج «دوّر سماعات، مصابيح، شواحن»، وأزرار أيقونات دائرية للحساب والسلة، والسلة عليها شارة صغيرة «3» بلون الهوية.
على الجوال يختفي الموقع واللغة، ونص الرسالة يصغر شوي، وحقل البحث يصير زر أيقونة بحث. كل الحركة توقف لما تكون الحركة مطفية، وتبان أول رسالة.

## Why It Works (EN)
- One message at a time, each a few words, so the bar is read in a glance and never competes with the page under it.
- The messages roll slowly and stop when the pointer is on them, so nobody loses one they were halfway through reading.
- It is the opposite colour of the page, so it reads as news from the store and not as part of the navigation.

## ليش يشتغل (AR)
- رسالة وحدة كل مرة، كل وحدة كم كلمة، فالشريط ينقرا بنظرة وما ينافس الصفحة اللي تحته.
- الرسائل تتقلّب على مهل وتوقف لما يكون الماوس عليها، فمحد يضيّع رسالة كان في نص قراءتها.
- لونه عكس لون الصفحة، فينقرا كخبر من المتجر مو كجزء من التنقّل.

## HTML (AR — RTL)
```html
<div class="o-annc">
  <div class="o-annc__bar">
    <p class="o-annc__where"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>التوصيل للرياض</p>
    <div class="o-annc__win">
      <ul class="o-annc__list">
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg>توصيل نفس اليوم في الرياض إذا طلبت قبل 4 العصر</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 21V7M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4"/></svg>التوصيل علينا فوق 200 ر.س</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>خصم <span dir="ltr">15%</span> هالويكند بكود <b>ZAWIYA15</b></li>
        <li aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg>توصيل نفس اليوم في الرياض إذا طلبت قبل 4 العصر</li>
      </ul>
    </div>
    <a class="o-annc__lang" href="#"><span lang="ar">English</span></a>
  </div>
  <header class="o-annc__head">
    <a class="o-annc__logo" href="#"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path class="o-annc__mark" d="M8 7v10h9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>زاوية</b></a>
    <label class="o-annc__search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" name="o-annc-q" placeholder="دوّر سماعات، مصابيح، شواحن" aria-label="بحث"></label>
    <div class="o-annc__icons">
      <a class="o-annc__icon o-annc__icon--find" href="#" aria-label="بحث"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></a>
      <a class="o-annc__icon" href="#" aria-label="حسابي"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></a>
      <a class="o-annc__icon" href="#" aria-label="السلة، 3 منتجات"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h15l-1.5 8H7.5zM6 7 5 3H2M9 20h.01M18 20h.01"/></svg><span class="o-annc__badge">3</span></a>
    </div>
  </header>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-annc">
  <div class="o-annc__bar">
    <p class="o-annc__where"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Deliver to Riyadh</p>
    <div class="o-annc__win">
      <ul class="o-annc__list">
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg>Same-day delivery in Riyadh when you order by 4 pm</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v8H4v-8M2 7h20v5H2zM12 21V7M12 7S10.5 3 8 3a2 2 0 0 0 0 4M12 7s1.5-4 4-4a2 2 0 0 1 0 4"/></svg>Delivery on us over 200 SAR</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>15% off this weekend with <b>ZAWIYA15</b></li>
        <li aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg>Same-day delivery in Riyadh when you order by 4 pm</li>
      </ul>
    </div>
    <a class="o-annc__lang" href="#"><span lang="ar">عربي</span></a>
  </div>
  <header class="o-annc__head">
    <a class="o-annc__logo" href="#"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path class="o-annc__mark" d="M8 7v10h9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Zawiya</b></a>
    <label class="o-annc__search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" name="o-annc-q" placeholder="Search headphones, lamps, chargers" aria-label="Search"></label>
    <div class="o-annc__icons">
      <a class="o-annc__icon o-annc__icon--find" href="#" aria-label="Search"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></a>
      <a class="o-annc__icon" href="#" aria-label="Account"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></a>
      <a class="o-annc__icon" href="#" aria-label="Cart, 3 items"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h15l-1.5 8H7.5zM6 7 5 3H2M9 20h.01M18 20h.01"/></svg><span class="o-annc__badge">3</span></a>
    </div>
  </header>
</div>
```

## CSS
```css
.o-annc { padding-block-end: 72px; background: var(--o-backdrop); }
.o-annc__bar { position: relative; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 16px; min-height: 44px; padding-inline: 24px; overflow: hidden; background: var(--o-text); color: var(--o-page); font-size: 13.5px; }
.o-annc__bar::after { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: 30%; background: linear-gradient(100deg, transparent, color-mix(in srgb, var(--o-page) 16%, transparent), transparent); translate: -110% 0; animation: o-annc-sweep 8s 1s ease-in-out infinite; pointer-events: none; }
@keyframes o-annc-sweep { 0% { translate: -110% 0; } 30%, 100% { translate: 360% 0; } }
.o-annc__bar:dir(rtl)::after { animation-name: o-annc-sweep-r; }
@keyframes o-annc-sweep-r { 0% { translate: 110% 0; } 30%, 100% { translate: -360% 0; } }
.o-annc__where { display: flex; align-items: center; gap: 6px; color: color-mix(in srgb, var(--o-page) 72%, var(--o-text)); }
.o-annc__win { height: 20px; overflow: hidden; }
.o-annc__list { animation: o-annc-roll 12s ease-in-out infinite; }
.o-annc__bar:hover .o-annc__list { animation-play-state: paused; }
.o-annc__list li { display: flex; align-items: center; justify-content: center; gap: 8px; height: 20px; font-weight: 500; white-space: nowrap; }
.o-annc__list b { font-weight: 700; letter-spacing: 0.05em; }
@keyframes o-annc-roll { 0%, 28% { transform: translateY(0); } 33%, 61% { transform: translateY(-25%); } 66%, 94% { transform: translateY(-50%); } 100% { transform: translateY(-75%); } }
.o-annc__lang { justify-self: end; padding: 4px 8px; border-radius: 6px; color: color-mix(in srgb, var(--o-page) 72%, var(--o-text)); font-weight: 600; }
.o-annc__lang:hover { color: var(--o-page); }
.o-annc__lang:focus-visible { outline: 2px solid var(--o-page); outline-offset: 2px; }
.o-annc__head { display: flex; align-items: center; gap: 16px; max-width: 1020px; margin: 20px auto 0; padding: 8px 8px 8px 18px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-annc__head:dir(rtl) { padding: 8px 18px 8px 8px; }
.o-annc__logo { display: inline-flex; flex: none; align-items: center; gap: 9px; font-family: var(--o-font-head); font-size: 18px; letter-spacing: var(--o-head-track); }
.o-annc__logo b { font-weight: var(--o-head-weight); }
.o-annc__mark { fill: none; stroke: var(--o-page); }
.o-annc__search { display: flex; flex: 1; align-items: center; gap: 8px; max-width: 460px; min-height: 42px; margin-inline: auto; padding-inline: 16px; border: 1px solid var(--o-edge); border-radius: 999px; background: color-mix(in srgb, var(--o-surface) 55%, transparent); color: var(--o-quiet); transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-annc__search:focus-within { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent); }
.o-annc__search input { flex: 1; width: 0; min-width: 0; border: 0; outline: 0; background: none; color: var(--o-text); font: inherit; font-size: 14.5px; }
.o-annc__search input::placeholder { color: var(--o-quiet); }
.o-annc__icons { display: flex; flex: none; gap: 4px; }
.o-annc__icon { position: relative; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; color: var(--o-text); transition: background-color 0.2s ease, transform 0.15s ease; }
.o-annc__icon:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-annc__icon:active { transform: scale(0.94); }
.o-annc__icon:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-annc__icon--find { display: none; }
.o-annc__badge { position: absolute; inset-block-start: -1px; inset-inline-end: -3px; display: grid; place-items: center; min-width: 16px; height: 16px; padding-inline: 3px; border: 2px solid var(--o-surface); border-radius: 999px; background: var(--o-brand); color: var(--o-on-brand); font-size: 10.5px; font-weight: 700; line-height: 1; box-sizing: content-box; }
@media (prefers-reduced-motion: reduce) { .o-annc__list, .o-annc__bar::after { animation: none; } .o-annc__search, .o-annc__icon { transition: none; } }
@container (max-width: 760px) {
  .o-annc { padding-block-end: 40px; }
  .o-annc__bar { grid-template-columns: minmax(0, 1fr); padding-inline: 12px; font-size: 12.5px; }
  .o-annc__where, .o-annc__lang { display: none; }
  .o-annc__head { margin: 14px 12px 0; padding-inline-start: 16px; }
  .o-annc__head:dir(rtl) { padding: 8px 16px 8px 8px; }
  .o-annc__search { display: none; }
  .o-annc__icons { margin-inline-start: auto; }
  .o-annc__icon { width: 44px; height: 44px; }
  .o-annc__icon--find { display: grid; }
}
```
