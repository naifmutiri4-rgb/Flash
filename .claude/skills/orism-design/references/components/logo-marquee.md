# Logo marquee — شعارات متحركة (`logo-marquee`)

- **Category:** Effects / المؤثرات (`effects`)
- **About (EN):** Two endless rows of customer names in glass pills, drifting in opposite directions and fading out at both edges. Use it under a hero when you have many customers and want the page to feel busy in a good way.
- **الوصف (AR):** صفّين ما يخلصون من أسماء العملاء في حبوب زجاج، يمشون عكس بعض ويذوبون عند الطرفين. استخدمه تحت الـ Hero لما يكون عندك عملاء كثير وتبي الصفحة تحس إنها عامرة.
- **Works with:** salla, zid
- **Goes well with:** `hero-center`, `logo-row`, `testimonial-trio`

## Prompt (EN)
A logo marquee section for a software product called Sijill, on a soft coloured backdrop.
On top, centred: a small glass pill "Shops on Sijill" and a heading "3,200 shops send their invoices with Sijill".
Under it, two rows of glass pills (see-through fill, blur behind, one-pixel light edge) that scroll sideways forever: the first row one way, the second the other way and a little slower. Each pill: a round tile with the shop's first letter in the brand colour on a pale tint, the shop's name, and its city in quiet text (Rukn Alward, Riyadh; Mizan Books, Jeddah; Sidra Tailoring, Dammam; and so on, twelve made-up shops).
The loop is seamless: each row holds its list twice and moves by exactly one list's width. Both edges of each row fade into the page with a mask made from a gradient, so nothing is cut sharply. The rows pause under the pointer, run the other way in Arabic, and stand still when reduced motion is on.
On a phone the pills get a little smaller; the rows keep moving.

## الـ Prompt (AR)
قسم شعارات متحركة لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة.
فوق في النص: حبّة زجاج صغيرة «متاجر على سجل» وعنوان «3,200 متجر يطلّعون فواتيرهم من سجل».
تحته، صفّين من حبوب الزجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل) يمشون بالعرض بدون نهاية: الصف الأول لجهة، والثاني للجهة الثانية وأبطأ شوي. كل حبّة: دائرة فيها أول حرف من اسم المتجر بلون الهوية على تعبئة فاتحة، واسم المتجر، ومدينته بنص هادي (ركن الورد، الرياض؛ مكتبة ميزان، جدة؛ خياطة سدرة، الدمام؛ وهكذا، اثنعش متجر من خيالنا).
اللفّة ما تنقطع: كل صف فيه القائمة مرتين ويتحرك بعرض قائمة وحدة بالضبط. طرفين كل صف يذوبون في الصفحة بـ mask من تدرّج، فما فيه شي مقصوص بحدّة. الصفوف توقف تحت المؤشر، وتمشي بالعكس في العربي، وتوقف تماماً لما تكون الحركة مطفية.
على الجوال تصغر الحبوب شوي، والصفوف تكمّل حركتها.

## Why It Works (EN)
- Movement says "there are more of these than fit on the screen" without a number having to say it.
- The edges fade instead of cutting, so the rows feel endless and nothing looks clipped by mistake.
- The rows stop under the pointer, so anyone who wants to read a name can.

## ليش يشتغل (AR)
- الحركة تقول «فيه أكثر من اللي تشوفه» بدون ما يحتاج رقم يقولها.
- الأطراف تذوب بدل ما تنقص، فالصفوف تحس إنها ما تخلص وما فيه شي مقصوص بالغلط.
- الصفوف توقف تحت المؤشر، فاللي يبي يقرأ اسم يقدر.

## HTML (AR — RTL)
```html
<section class="o-lm">
  <p class="o-lm__kicker">متاجر على سجل</p>
  <h2>3,200 متجر يطلّعون فواتيرهم من سجل</h2>
  <div class="o-lm__row">
    <ul class="o-lm__track"><li><i>ر</i><b>ركن الورد</b><span>الرياض</span></li><li><i>م</i><b>مكتبة ميزان</b><span>جدة</span></li><li><i>س</i><b>خياطة سدرة</b><span>الدمام</span></li><li><i>ض</i><b>عطور ضاوي</b><span>المدينة</span></li><li><i>ل</i><b>حلويات لولوة</b><span>أبها</span></li><li><i>س</i><b>نجارة ساج</b><span>الخبر</span></li></ul>
    <ul class="o-lm__track" aria-hidden="true"><li><i>ر</i><b>ركن الورد</b><span>الرياض</span></li><li><i>م</i><b>مكتبة ميزان</b><span>جدة</span></li><li><i>س</i><b>خياطة سدرة</b><span>الدمام</span></li><li><i>ض</i><b>عطور ضاوي</b><span>المدينة</span></li><li><i>ل</i><b>حلويات لولوة</b><span>أبها</span></li><li><i>س</i><b>نجارة ساج</b><span>الخبر</span></li></ul>
  </div>
  <div class="o-lm__row o-lm__row--back">
    <ul class="o-lm__track"><li><i>م</i><b>أدوات المسار</b><span>الرياض</span></li><li><i>ن</i><b>مشتل النخيل</b><span>عنيزة</span></li><li><i>خ</i><b>بيت الخزف</b><span>الهفوف</span></li><li><i>ه</i><b>نظارات هلال</b><span>الطائف</span></li><li><i>ر</i><b>ألعاب رمال</b><span>جازان</span></li><li><i>ف</i><b>فانوس للإنارة</b><span>تبوك</span></li></ul>
    <ul class="o-lm__track" aria-hidden="true"><li><i>م</i><b>أدوات المسار</b><span>الرياض</span></li><li><i>ن</i><b>مشتل النخيل</b><span>عنيزة</span></li><li><i>خ</i><b>بيت الخزف</b><span>الهفوف</span></li><li><i>ه</i><b>نظارات هلال</b><span>الطائف</span></li><li><i>ر</i><b>ألعاب رمال</b><span>جازان</span></li><li><i>ف</i><b>فانوس للإنارة</b><span>تبوك</span></li></ul>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-lm">
  <p class="o-lm__kicker">Shops on Sijill</p>
  <h2>3,200 shops send their invoices with Sijill</h2>
  <div class="o-lm__row">
    <ul class="o-lm__track"><li><i>R</i><b>Rukn Alward</b><span>Riyadh</span></li><li><i>M</i><b>Mizan Books</b><span>Jeddah</span></li><li><i>S</i><b>Sidra Tailoring</b><span>Dammam</span></li><li><i>D</i><b>Dhawi Perfumes</b><span>Madinah</span></li><li><i>L</i><b>Lulwa Sweets</b><span>Abha</span></li><li><i>S</i><b>Saj Woodworks</b><span>Khobar</span></li></ul>
    <ul class="o-lm__track" aria-hidden="true"><li><i>R</i><b>Rukn Alward</b><span>Riyadh</span></li><li><i>M</i><b>Mizan Books</b><span>Jeddah</span></li><li><i>S</i><b>Sidra Tailoring</b><span>Dammam</span></li><li><i>D</i><b>Dhawi Perfumes</b><span>Madinah</span></li><li><i>L</i><b>Lulwa Sweets</b><span>Abha</span></li><li><i>S</i><b>Saj Woodworks</b><span>Khobar</span></li></ul>
  </div>
  <div class="o-lm__row o-lm__row--back">
    <ul class="o-lm__track"><li><i>A</i><b>Almasar Tools</b><span>Riyadh</span></li><li><i>N</i><b>Nakheel Garden</b><span>Unaizah</span></li><li><i>K</i><b>Bayt Alkhazaf</b><span>Hofuf</span></li><li><i>H</i><b>Hilal Optics</b><span>Taif</span></li><li><i>R</i><b>Rimal Toys</b><span>Jazan</span></li><li><i>F</i><b>Fanoos Lighting</b><span>Tabuk</span></li></ul>
    <ul class="o-lm__track" aria-hidden="true"><li><i>A</i><b>Almasar Tools</b><span>Riyadh</span></li><li><i>N</i><b>Nakheel Garden</b><span>Unaizah</span></li><li><i>K</i><b>Bayt Alkhazaf</b><span>Hofuf</span></li><li><i>H</i><b>Hilal Optics</b><span>Taif</span></li><li><i>R</i><b>Rimal Toys</b><span>Jazan</span></li><li><i>F</i><b>Fanoos Lighting</b><span>Tabuk</span></li></ul>
  </div>
</section>
```

## CSS
```css
.o-lm { --o-lm-gap: 12px; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: var(--o-lm-gap); padding: 64px 0; overflow: hidden; background: var(--o-backdrop); text-align: center; }
.o-lm__kicker { padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-lm h2 { max-width: 18em; margin: 6px 24px 22px; font-size: clamp(26px, 3.6cqw, 38px); text-wrap: balance; }
.o-lm__row { display: flex; gap: var(--o-lm-gap); width: 100%; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, var(--o-text) 16%, var(--o-text) 84%, transparent); mask-image: linear-gradient(90deg, transparent, var(--o-text) 16%, var(--o-text) 84%, transparent); }
.o-lm__track { display: flex; flex: none; gap: var(--o-lm-gap); min-width: 100%; justify-content: space-around; animation: o-lm-go 42s linear infinite; }
.o-lm__row--back .o-lm__track { animation-direction: reverse; animation-duration: 48s; animation-delay: -17s; }
.o-lm__track:dir(rtl) { animation-name: o-lm-go-rtl; }
.o-lm__row:hover .o-lm__track { animation-play-state: paused; }
@keyframes o-lm-go { to { transform: translateX(calc(-100% - var(--o-lm-gap))); } }
@keyframes o-lm-go-rtl { to { transform: translateX(calc(100% + var(--o-lm-gap))); } }
.o-lm__track li { display: flex; align-items: center; gap: 10px; padding: 8px 18px 8px 8px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); white-space: nowrap; transition: border-color 0.2s ease; }
.o-lm__track li:dir(rtl) { padding: 8px 8px 8px 18px; }
.o-lm__track li:hover { border-color: color-mix(in srgb, var(--o-text) 28%, transparent); }
.o-lm__track i { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-family: var(--o-font-head); font-size: 15px; font-style: normal; font-weight: 700; }
.o-lm__track b { font-size: 15px; font-weight: 600; }
.o-lm__track span { color: var(--o-quiet); font-size: 13.5px; }
@media (prefers-reduced-motion: reduce) { .o-lm__track { animation: none; } .o-lm__track li { transition: none; } }
@container (max-width: 640px) {
  .o-lm { --o-lm-gap: 10px; padding: 48px 0; }
  .o-lm h2 { margin-inline: 16px; font-size: 25px; }
  .o-lm__track li { padding-block: 6px; }
  .o-lm__track i { width: 30px; height: 30px; }
  .o-lm__track b { font-size: 14px; }
}
```
