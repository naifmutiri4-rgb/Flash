# Animated tabs — تبويبات متحركة (`slide-tabs`)

- **Category:** Tabs / التبويبات (`tabs`)
- **About (EN):** Product tabs with a lamp under the open tab: a bar of light that slides along the line and glows up into the label, and the panel fading in under it. Use it to fold a product page's details, specs, reviews and delivery into one place.
- **الوصف (AR):** تبويبات منتج تحت التبويب المفتوح فيها لمبة: خط ضو ينزلق على الخط ويتوهّج لفوق على الاسم، واللوح يظهر تحته بنعومة. استخدمها تجمع فيها تفاصيل صفحة المنتج ومواصفاته وتقييماته والتوصيل في مكان واحد.
- **Works with:** salla, zid
- **Goes well with:** `product-buy-box`, `review-card`, `faq-list`

## Prompt (EN)
A product details section for "Sada wireless headphones" on a soft coloured backdrop: a large rounded card (surface colour, thin border, soft shadow) with a row of four equal-width tabs at its top and the open panel under them.
Tabs: "Overview", "Specs", "Reviews" (with a small pill "128"), "Delivery". A thin line runs under the whole row. Under the open tab sits a lamp: a 2px bar in the brand colour on the line, with a soft glow of the brand colour rising from it up into the tab like light from a lamp. When another tab is picked the lamp slides to it in about 300ms with a soft spring, the new label turns the main text colour and semibold, and the others stay quiet; hovering darkens a label.
Overview (open): a heading "Quiet when you want it, loud when you don't.", a short paragraph about noise cancelling and 40 hours of battery, and three small tiles in a row, each with an icon, a big value and a label: "40 h / Battery", "-35 dB / Noise cancelling", "2 years / Warranty".
Specs: a two-column list of name and value. Reviews: "4.8 out of 5" big with five stars and one quote from Reem Alzahrani. Delivery: same-day in Riyadh, 2 to 4 days elsewhere, on us over 200 SAR, returns within 14 days.
No script: the tabs are radio buttons, and :has(:checked) moves the lamp and shows the matching panel with a short fade up. In Arabic the lamp slides from the right. On a phone the count pill hides so the four tabs still fit in one row, and the three tiles stack into rows.

## الـ Prompt (AR)
قسم تفاصيل منتج «سماعة صدى اللاسلكية» على خلفية ملوّنة ناعمة: بطاقة كبيرة مدوّرة (بلون السطح، حد رفيع، ظل ناعم) فوقها صف من أربع تبويبات بنفس العرض، واللوح المفتوح تحتها.
التبويبات: «نظرة عامة»، «المواصفات»، «التقييمات» (معها حبّة صغيرة «128»)، «التوصيل». تحت الصف كله خط رفيع. تحت التبويب المفتوح لمبة: خط 2px بلون الهوية على الخط، ويطلع منه توهّج ناعم بلون الهوية لفوق على التبويب مثل ضو لمبة. لما ينختار تبويب ثاني تنزلق اللمبة له في حوالي 300ms بنطّة ناعمة، والاسم الجديد يصير بلون النص الأساسي وشبه عريض، والباقي يبقون هاديين؛ والمرور يغمّق الاسم.
نظرة عامة (مفتوح): عنوان «هدوء متى ما تبي، وصوت متى ما تبي»، وفقرة قصيرة عن عزل الضوضاء والبطارية اللي تكفي 40 ساعة، وثلاث مربعات صغيرة في صف، كل واحد بأيقونة وقيمة كبيرة واسم: «40 ساعة / البطارية»، «35- dB / عزل الضوضاء»، «سنتين / الضمان».
المواصفات: قائمة بعمودين اسم وقيمة. التقييمات: «4.8 من 5» كبير بخمس نجوم واقتباس من ريم الزهراني. التوصيل: نفس اليوم في الرياض، ومن 2 إلى 4 أيام لباقي المدن، والتوصيل علينا فوق 200 ر.س، والإرجاع خلال 14 يوم.
بدون سكربت: التبويبات أزرار radio، و:has(:checked) يحرّك اللمبة ويعرض اللوح المطابق بظهور قصير لفوق. بالعربي اللمبة تنزلق من اليمين. على الجوال تختفي حبّة العدد عشان الأربع تبويبات تبقى في صف واحد، والمربعات الثلاثة تنرص فوق بعض.

## Why It Works (EN)
- The lamp slides from tab to tab, so the eye follows the move and knows which panel it is reading.
- Tabs of equal width make a calm row, and the review count in its own small pill invites a click without shouting.
- The overview leads with three facts in tiles, the things people ask first, before any paragraph.

## ليش يشتغل (AR)
- اللمبة تنزلق من تبويب لتبويب، فالعين تتبع الحركة وتعرف أي لوح تقرأ.
- التبويبات بنفس العرض تسوي صف هادي، وعدد التقييمات في حبّة صغيرة يعزم على الضغط بدون صراخ.
- النظرة العامة تبدأ بثلاث معلومات في مربعات، الأشياء اللي الناس تسأل عنها أول، قبل أي فقرة.

## HTML (AR — RTL)
```html
<section class="o-tabs">
  <div class="o-tabs__card">
    <div class="o-tabs__bar" role="tablist" aria-label="سماعة صدى اللاسلكية">
      <i class="o-tabs__lamp" aria-hidden="true"></i>
      <label class="o-tabs__tab o-tabs__tab--1"><input type="radio" name="o-tabs-p" checked><span>نظرة عامة</span></label>
      <label class="o-tabs__tab o-tabs__tab--2"><input type="radio" name="o-tabs-p"><span>المواصفات</span></label>
      <label class="o-tabs__tab o-tabs__tab--3"><input type="radio" name="o-tabs-p"><span>التقييمات</span><em>128</em></label>
      <label class="o-tabs__tab o-tabs__tab--4"><input type="radio" name="o-tabs-p"><span>التوصيل</span></label>
    </div>
    <div class="o-tabs__panel o-tabs__panel--1">
      <div class="o-tabs__intro">
        <h3>هدوء متى ما تبي، وصوت متى ما تبي.</h3>
        <p>صدى يسكّت الشارع والمكتب والطيارة بضغطة وحدة، وشحنة وحدة تكفيك مشاوير أسبوع كامل.</p>
      </div>
      <ul class="o-tabs__facts">
        <li><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3M6 10.5v3M9.5 10.5v3"/></svg><b>40 ساعة</b><span>البطارية</span></li>
        <li><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/></svg><b dir="ltr">−35 dB</b><span>عزل الضوضاء</span></li>
        <li><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg><b>سنتين</b><span>الضمان</span></li>
      </ul>
    </div>
    <div class="o-tabs__panel o-tabs__panel--2">
      <dl class="o-tabs__specs">
        <div><dt>الوزن</dt><dd>250 جرام</dd></div>
        <div><dt>الشحن</dt><dd>USB-C، عشر دقايق تكفي 5 ساعات</dd></div>
        <div><dt>الاتصال</dt><dd>Bluetooth 5.3، جهازين مع بعض</dd></div>
        <div><dt>في العلبة</dt><dd>شنطة، وسلك، ووصلة طيارة</dd></div>
      </dl>
    </div>
    <div class="o-tabs__panel o-tabs__panel--3">
      <p class="o-tabs__score"><b>4.8</b><span>من 5، من 128 تقييم</span></p>
      <blockquote>«ألبسها في كل رحلة لجدة. ما أسمع صوت المحركات أبداً.» ريم الزهراني</blockquote>
    </div>
    <div class="o-tabs__panel o-tabs__panel--4">
      <ul class="o-tabs__ship">
        <li>نفس اليوم في الرياض إذا طلبت قبل 2 الظهر</li>
        <li>من 2 إلى 4 أيام لباقي السعودية</li>
        <li>التوصيل علينا فوق 200 ر.س</li>
        <li>الإرجاع خلال 14 يوم</li>
      </ul>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-tabs">
  <div class="o-tabs__card">
    <div class="o-tabs__bar" role="tablist" aria-label="Sada wireless headphones">
      <i class="o-tabs__lamp" aria-hidden="true"></i>
      <label class="o-tabs__tab o-tabs__tab--1"><input type="radio" name="o-tabs-p" checked><span>Overview</span></label>
      <label class="o-tabs__tab o-tabs__tab--2"><input type="radio" name="o-tabs-p"><span>Specs</span></label>
      <label class="o-tabs__tab o-tabs__tab--3"><input type="radio" name="o-tabs-p"><span>Reviews</span><em>128</em></label>
      <label class="o-tabs__tab o-tabs__tab--4"><input type="radio" name="o-tabs-p"><span>Delivery</span></label>
    </div>
    <div class="o-tabs__panel o-tabs__panel--1">
      <div class="o-tabs__intro">
        <h3>Quiet when you want it, loud when you don't.</h3>
        <p>Sada closes out the street, the office and the plane with one press, and lasts a full week of commutes on one charge.</p>
      </div>
      <ul class="o-tabs__facts">
        <li><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3M6 10.5v3M9.5 10.5v3"/></svg><b>40 h</b><span>Battery</span></li>
        <li><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2"/></svg><b dir="ltr">−35 dB</b><span>Noise cancelling</span></li>
        <li><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg><b>2 years</b><span>Warranty</span></li>
      </ul>
    </div>
    <div class="o-tabs__panel o-tabs__panel--2">
      <dl class="o-tabs__specs">
        <div><dt>Weight</dt><dd>250 g</dd></div>
        <div><dt>Charging</dt><dd>USB-C, 10 minutes for 5 hours</dd></div>
        <div><dt>Connection</dt><dd>Bluetooth 5.3, two devices at once</dd></div>
        <div><dt>In the box</dt><dd>Case, cable, flight adapter</dd></div>
      </dl>
    </div>
    <div class="o-tabs__panel o-tabs__panel--3">
      <p class="o-tabs__score"><b>4.8</b><span>out of 5, from 128 reviews</span></p>
      <blockquote>"I wear them on every flight to Jeddah. I can't hear the engines at all." Reem Alzahrani</blockquote>
    </div>
    <div class="o-tabs__panel o-tabs__panel--4">
      <ul class="o-tabs__ship">
        <li>Same day in Riyadh when you order before 2pm</li>
        <li>2 to 4 days to the rest of Saudi Arabia</li>
        <li>Delivery on us over 200 SAR</li>
        <li>Returns within 14 days</li>
      </ul>
    </div>
  </div>
</section>
```

## CSS
```css
.o-tabs { padding: 64px 40px; background: var(--o-backdrop); }
.o-tabs__card { --o-tabs-i: 0; max-width: 860px; margin: 0 auto; padding: 8px 32px 36px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); }
.o-tabs__bar { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 600px; border-block-end: 1px solid var(--o-line); }
.o-tabs__lamp { position: absolute; inset-block-end: -1px; inset-inline-start: calc(var(--o-tabs-i) * 25%); width: 25%; height: 48px; pointer-events: none; transition: inset-inline-start 0.32s cubic-bezier(0.3, 1.25, 0.5, 1); }
.o-tabs__lamp::before { content: ""; position: absolute; inset-inline: 22%; inset-block-end: 0; height: 2px; border-radius: 2px 2px 0 0; background: var(--o-brand); box-shadow: 0 0 10px 1px color-mix(in srgb, var(--o-brand) 60%, transparent); }
.o-tabs__lamp::after { content: ""; position: absolute; inset-inline: 10%; inset-block-end: 2px; height: 100%; background: radial-gradient(60% 100% at 50% 100%, color-mix(in srgb, var(--o-brand) 22%, transparent), transparent 70%); }
.o-tabs__card:has(.o-tabs__tab--2 :checked) { --o-tabs-i: 1; }
.o-tabs__card:has(.o-tabs__tab--3 :checked) { --o-tabs-i: 2; }
.o-tabs__card:has(.o-tabs__tab--4 :checked) { --o-tabs-i: 3; }
.o-tabs__tab { position: relative; display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 56px; padding-inline: 8px; color: var(--o-quiet); font-size: 15px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: color 0.2s ease; }
.o-tabs__tab input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-tabs__tab:hover, .o-tabs__tab:has(:checked) { color: var(--o-text); }
.o-tabs__tab:has(:checked) { font-weight: 600; }
.o-tabs__tab:has(:focus-visible) span { outline: 2px solid var(--o-brand); outline-offset: 4px; border-radius: 4px; }
.o-tabs__tab em { padding: 1px 7px; border-radius: 999px; background: var(--o-soft); color: var(--o-brand); font-size: 12px; font-style: normal; font-weight: 600; }
.o-tabs__panel { display: none; padding-block-start: 32px; }
.o-tabs__card:has(.o-tabs__tab--1 :checked) .o-tabs__panel--1 { display: grid; grid-template-columns: 1.1fr 1fr; gap: 32px; align-items: center; animation: o-tabs-in 0.3s ease-out; }
.o-tabs__card:has(.o-tabs__tab--2 :checked) .o-tabs__panel--2, .o-tabs__card:has(.o-tabs__tab--3 :checked) .o-tabs__panel--3, .o-tabs__card:has(.o-tabs__tab--4 :checked) .o-tabs__panel--4 { display: block; animation: o-tabs-in 0.3s ease-out; }
.o-tabs__intro h3 { font-size: clamp(24px, 3.2cqw, 32px); text-wrap: balance; }
.o-tabs__intro p { margin-block-start: 12px; color: var(--o-quiet); font-size: 16px; }
.o-tabs__facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.o-tabs__facts li { display: grid; align-content: start; gap: 2px; padding: 16px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-page) 60%, var(--o-surface)); }
.o-tabs__facts svg { margin-block-end: 10px; color: var(--o-quiet); }
.o-tabs__facts b { justify-self: start; font-family: var(--o-font-head); font-size: 22px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); white-space: nowrap; }
.o-tabs__facts span { color: var(--o-quiet); font-size: 13px; }
.o-tabs__specs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 32px; margin: 0; }
.o-tabs__specs div { display: flex; justify-content: space-between; gap: 16px; padding-block: 14px; border-block-end: 1px solid var(--o-line); font-size: 15px; }
.o-tabs__specs dt { color: var(--o-quiet); }
.o-tabs__specs dd { margin: 0; font-weight: 500; text-align: end; }
.o-tabs__score { display: flex; align-items: baseline; gap: 10px; }
.o-tabs__score b { font-family: var(--o-font-head); font-size: 44px; font-weight: var(--o-head-weight); }
.o-tabs__score span { color: var(--o-quiet); }
.o-tabs blockquote { max-width: 40em; margin: 16px 0 0; font-size: 17px; }
.o-tabs__ship { display: grid; gap: 12px; font-size: 16px; }
@keyframes o-tabs-in { from { opacity: 0; translate: 0 6px; } }
@media (prefers-reduced-motion: reduce) { .o-tabs__lamp, .o-tabs__tab { transition: none; } .o-tabs__panel { animation: none !important; } }
@container (max-width: 720px) {
  .o-tabs { padding: 40px 16px; }
  .o-tabs__card { padding: 4px 18px 24px; }
  .o-tabs__tab { padding-inline: 2px; font-size: 14px; }
  .o-tabs__tab em { display: none; }
  .o-tabs__card:has(.o-tabs__tab--1 :checked) .o-tabs__panel--1 { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .o-tabs__facts, .o-tabs__specs { grid-template-columns: minmax(0, 1fr); }
  .o-tabs__facts li { grid-template-columns: auto 1fr auto; align-items: center; gap: 12px; padding: 12px 14px; }
  .o-tabs__facts svg { margin: 0; }
  .o-tabs__facts span { grid-column: 2; grid-row: 1; }
}
```
