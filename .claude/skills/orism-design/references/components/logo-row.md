# Logo cloud — سحابة شعارات (`logo-row`)

- **Category:** Logos and numbers / شعارات وأرقام (`proof`)
- **About (EN):** The names of eight shops that use the product, each in its own mark and type, in a glass grid with hairline dividers. Use it right under a hero, so proof comes before the features.
- **الوصف (AR):** أسماء ثمان متاجر تستخدم البرنامج، كل واحد بشعاره وخطّه، في شبكة زجاج بخطوط رفيعة. حطّه تحت الـ Hero على طول، عشان الدليل يجي قبل المزايا.
- **Works with:** salla, zid
- **Goes well with:** `hero-numbers`, `stats-band`, `testimonial-trio`

## Prompt (EN)
A logo cloud section for a software product called Sijill, on a soft coloured backdrop.
A short centred line on top: "Trusted by 3,200 shops, from Riyadh to Abha", with the number in the main text colour and the rest quiet.
Under it, a rounded glass panel (see-through fill, blur behind, one-pixel light edge) split into a 4 by 2 grid by hairline dividers, with a soft spotlight of the accent colour glowing from the middle. Each cell holds one made-up shop's logo: a small line icon and the shop name, each name set differently (italic, wide uppercase, light and large, heavy and tight, and so on) so they look like eight real brands: Rukn Alward flowers, Mizan Books, Sidra Tailoring, Dhawi Perfumes, Lulwa Sweets, Saj Woodworks, Almasar Tools, Nakheel Garden.
The logos are in the quiet text colour; on hover a cell gets a faint fill, its logo turns to the main text colour and its icon to the brand colour.
Under the panel, a quiet link "Read how they use Sijill" with an arrow that slides on hover (pointing the other way in Arabic).
On a phone the grid becomes two columns.

## الـ Prompt (AR)
قسم سحابة شعارات لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة.
فوق، سطر قصير في النص: «يثق فيه 3,200 متجر، من الرياض لين أبها»، والرقم بلون النص الأساسي والباقي هادي.
تحته، لوح زجاج مدوّر (تعبئة شفافة، ضباب وراه، وحافة ضو بعرض بكسل) مقسوم لشبكة 4 في 2 بخطوط رفيعة، ومن نصّه يطلع ضو ناعم بلون الـ accent. في كل خانة شعار متجر من خيالنا: أيقونة خطّية صغيرة واسم المتجر، وكل اسم بخط مختلف (مائل، وعريض بحروف متباعدة، وخفيف كبير، وثقيل مشدود، وغيرها) عشان تبان ثمان علامات حقيقية: ركن الورد، مكتبة ميزان، خياطة سدرة، عطور ضاوي، حلويات لولوة، نجارة ساج، أدوات المسار، مشتل النخيل.
الشعارات بلون النص الهادي؛ وقت المرور تتعبّى الخانة تعبئة خفيفة، والشعار يصير بلون النص الأساسي، والأيقونة بلون الهوية.
تحت اللوح، رابط هادي «اقرأ كيف يستخدمون سجل» بسهم يتحرك وقت المرور (ويأشر للجهة الثانية بالعربي).
على الجوال تصير الشبكة عمودين.

## Why It Works (EN)
- Real-looking marks in different type read as real shops; eight copies of the same font read as filler.
- The logos sit quiet and only light up under the pointer, so they support the page without fighting the headline.
- One number in the line above ("3,200 shops") does the counting, so the grid only has to show variety.

## ليش يشتغل (AR)
- شعارات بخطوط مختلفة تنقرأ كمتاجر حقيقية؛ ثمان أسماء بنفس الخط تنقرأ كحشو.
- الشعارات هادية وما تضوي إلا تحت المؤشر، فتدعم الصفحة بدون ما تزاحم العنوان.
- رقم واحد في السطر اللي فوق («3,200 متجر») يسوي العدّ، فالشبكة شغلتها بس تورّي التنوّع.

## HTML (AR — RTL)
```html
<section class="o-lc">
  <p class="o-lc__lead">يثق فيه <b>3,200 متجر</b>، من الرياض لين أبها</p>
  <ul class="o-lc__grid">
    <li class="o-lc__1"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="3"/><path d="M12 6a3 3 0 0 1 5 2.5M12 6a3 3 0 0 0-5 2.5M9.5 11a3 3 0 0 0 5 0M12 12v9M12 17c-2 0-3.5-1-4-3"/></svg><span>ركن الورد</span></li>
    <li class="o-lc__2"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7 21h10M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/></svg><span>مكتبة ميزان</span></li>
    <li class="o-lc__3"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M16 5h3v3"/><path d="M4 12c3-3 5 3 8 0s5 3 8 0"/></svg><span>خياطة سدرة</span></li>
    <li class="o-lc__4"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3h4v3h-4zM8 9h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM12 6v3"/></svg><span>عطور ضاوي</span></li>
    <li class="o-lc__5"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="9.5" cy="9.5" r="2" fill="currentColor"/></svg><span>حلويات لولوة</span></li>
    <li class="o-lc__6"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10c5 0 7 4 18 4M8 5c0 4 3 6 13 6"/></svg><span>نجارة ساج</span></li>
    <li class="o-lc__7"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 21 19H3z"/><path d="M12 10v4M12 17v.5"/></svg><span>أدوات المسار</span></li>
    <li class="o-lc__8"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V10M12 10C10 6 6 5 3 6c3 0 6 1 9 4zM12 10c2-4 6-5 9-4-3 0-6 1-9 4zM12 10c-1-3-1-5 0-7 1 2 1 4 0 7z"/></svg><span>مشتل النخيل</span></li>
  </ul>
  <a class="o-lc__more" href="#">اقرأ كيف يستخدمون سجل<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-lc">
  <p class="o-lc__lead">Trusted by <b>3,200 shops</b>, from Riyadh to Abha</p>
  <ul class="o-lc__grid">
    <li class="o-lc__1"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="3"/><path d="M12 6a3 3 0 0 1 5 2.5M12 6a3 3 0 0 0-5 2.5M9.5 11a3 3 0 0 0 5 0M12 12v9M12 17c-2 0-3.5-1-4-3"/></svg><span>Rukn Alward</span></li>
    <li class="o-lc__2"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7 21h10M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/></svg><span>Mizan Books</span></li>
    <li class="o-lc__3"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M16 5h3v3"/><path d="M4 12c3-3 5 3 8 0s5 3 8 0"/></svg><span>Sidra Tailoring</span></li>
    <li class="o-lc__4"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3h4v3h-4zM8 9h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM12 6v3"/></svg><span>Dhawi</span></li>
    <li class="o-lc__5"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="9.5" cy="9.5" r="2" fill="currentColor"/></svg><span>Lulwa Sweets</span></li>
    <li class="o-lc__6"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10c5 0 7 4 18 4M8 5c0 4 3 6 13 6"/></svg><span>Saj Woodworks</span></li>
    <li class="o-lc__7"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 21 19H3z"/><path d="M12 10v4M12 17v.5"/></svg><span>Almasar Tools</span></li>
    <li class="o-lc__8"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V10M12 10C10 6 6 5 3 6c3 0 6 1 9 4zM12 10c2-4 6-5 9-4-3 0-6 1-9 4zM12 10c-1-3-1-5 0-7 1 2 1 4 0 7z"/></svg><span>Nakheel Garden</span></li>
  </ul>
  <a class="o-lc__more" href="#">Read how they use Sijill<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</section>
```

## CSS
```css
.o-lc { display: grid; justify-items: center; padding: 64px 40px; background: var(--o-backdrop); text-align: center; }
.o-lc__lead { color: var(--o-quiet); font-size: 16px; }
.o-lc__lead b { color: var(--o-text); font-weight: 600; }
.o-lc__grid { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; width: 100%; max-width: 960px; margin-block-start: 28px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: radial-gradient(60% 90% at 50% 50%, color-mix(in srgb, var(--o-accent) 26%, var(--o-line)), var(--o-line)); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-lc__grid li { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 104px; padding: 16px; background: color-mix(in srgb, var(--o-surface) 86%, transparent); color: var(--o-quiet); font-size: 18px; transition: color 0.2s ease, background-color 0.2s ease; }
.o-lc__grid li:hover { background: color-mix(in srgb, var(--o-surface) 70%, transparent); color: var(--o-text); }
.o-lc__grid li svg { flex: none; transition: color 0.2s ease, transform 0.2s ease; }
.o-lc__grid li:hover svg { color: var(--o-brand); transform: scale(1.08); }
.o-lc__1 span { font-style: italic; font-weight: 500; letter-spacing: -0.01em; }
.o-lc__2 span { font-size: 13.5px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; }
.o-lc__3 span { font-family: var(--o-font-head); font-size: 22px; font-weight: 300; letter-spacing: -0.02em; }
.o-lc__4 span { font-family: var(--o-font-head); font-size: 23px; font-weight: 800; letter-spacing: -0.05em; }
.o-lc__5 span { font-weight: 600; letter-spacing: 0.01em; }
.o-lc__6 span { font-size: 13px; font-weight: 600; letter-spacing: 0.32em; text-transform: uppercase; }
.o-lc__7 span { font-family: var(--o-font-head); font-size: 19px; font-style: italic; font-weight: 800; letter-spacing: -0.02em; text-transform: uppercase; }
.o-lc__8 span { font-size: 19px; font-weight: 400; letter-spacing: 0.02em; }
.o-lc__grid li span { white-space: nowrap; }
.o-lc__grid li:dir(rtl) span { font-style: normal; letter-spacing: 0; }
.o-lc__2:dir(rtl) span, .o-lc__6:dir(rtl) span { font-size: 17px; }
.o-lc__more { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-block-start: 18px; padding-inline: 12px; color: var(--o-text); font-size: 14.5px; font-weight: 600; }
.o-lc__more svg { transition: transform 0.2s ease; }
.o-lc__more:dir(rtl) svg { transform: scaleX(-1); }
.o-lc__more:hover svg { transform: translateX(3px); }
.o-lc__more:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-lc__more:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: var(--o-radius-btn); }
@media (prefers-reduced-motion: reduce) { .o-lc__grid li, .o-lc__grid li svg, .o-lc__more svg { transition: none; } }
@container (max-width: 640px) {
  .o-lc { padding: 48px 16px; }
  .o-lc__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .o-lc__grid li { min-height: 84px; padding: 12px; gap: 8px; font-size: 15px; }
  .o-lc__grid li svg { width: 20px; height: 20px; }
  .o-lc__3 span, .o-lc__4 span { font-size: 18px; }
  .o-lc__7 span, .o-lc__8 span { font-size: 14.5px; }
  .o-lc__2:dir(rtl) span, .o-lc__6:dir(rtl) span { font-size: 15px; }
  .o-lc__2 span, .o-lc__6 span { font-size: 11.5px; letter-spacing: 0.14em; }
}
```
