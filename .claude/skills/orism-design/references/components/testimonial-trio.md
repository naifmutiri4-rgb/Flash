# Testimonial cards — بطاقات آراء العملاء (`testimonial-trio`)

- **Category:** Testimonials / آراء العملاء (`testimonials`)
- **About (EN):** Three buyers' reviews on glass cards set in a staggered row, each with stars, the product they bought and a verified mark, under the store's overall score. Use it on a store's home page or under a product grid.
- **الوصف (AR):** ثلاث آراء من مشترين على بطاقات زجاج في صف متدرّج، لكل وحدة نجومها والمنتج اللي اشتراه وعلامة إنه مشتري فعلاً، وفوقها تقييم المتجر كله. استخدمها في الصفحة الرئيسية للمتجر أو تحت شبكة المنتجات.
- **Works with:** salla, zid
- **Goes well with:** `product-grid`, `review-card`, `big-footer`

## Prompt (EN)
A reviews section for an online home tech store, on a soft coloured backdrop. At the top, centred: five filled stars with "4.8 from 2,300 orders" beside them, then the heading "Buyers say it better" and one line under it.
Below, three glass cards in a row (see-through fill, blur behind, one-pixel light edge, soft shadow); the middle card sits 32px lower than the others and the third 16px lower, like steps. Each card: five small stars, the review in 16px text (three or four lines), a small pill naming the product bought ("Sada wireless headphones"), then a footer with a round avatar showing the buyer's initials in white on a brand-to-accent gradient, the name, the city, and a small "Verified buyer" mark with a check icon. Cards lift 4px on hover.
Use real-sounding details: delivered the same day in Riyadh, a smart lamp that dims at night, a return picked up from the door.
On a phone the cards stack in one column with no stagger.

## الـ Prompt (AR)
قسم آراء لمتجر أجهزة منزلية أونلاين، على خلفية ملوّنة ناعمة. فوق في الوسط: خمس نجوم معبّاة وجنبها «4.8 من 2,300 طلب»، وبعدها عنوان «المشترين يقولونها أحسن منّا» وسطر تحته.
تحت ثلاث بطاقات زجاج في صف (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم)؛ البطاقة الوسطى أنزل من الباقي بـ 32px والثالثة أنزل بـ 16px، مثل الدرج. كل بطاقة فيها: خمس نجوم صغيرة، والرأي بخط 16px (ثلاث أو أربع سطور)، وحبّة صغيرة باسم المنتج اللي اشتراه («سماعة صدى»)، وبعدها تذييل فيه صورة دائرية بالحروف الأولى من اسم المشتري بالأبيض على تدرّج من لون الهوية للون الثاني، والاسم، والمدينة، وعلامة صغيرة «مشتري موثّق» بأيقونة صح. البطاقات ترتفع 4px وقت المرور.
استخدم تفاصيل تحسها حقيقية: وصل نفس اليوم في الرياض، مصباح ذكي يخفت بالليل، استرجاع استلموه من الباب.
على الجوال البطاقات تنرص في عمود واحد بدون تدرّج.

## Why It Works (EN)
- The overall score comes first, so three quotes read as proof of a number, not as three hand-picked compliments.
- Each review names the product and the city, and specific details are what make a stranger believe it.
- The cards step down like a staircase, so the row feels alive and the eye reads them one after another.

## ليش يشتغل (AR)
- التقييم العام يجي أول، فالآراء الثلاث تنقرأ كدليل على رقم، مو ثلاث مدايح منتقاة.
- كل رأي يذكر المنتج والمدينة، والتفاصيل هي اللي تخلّي الغريب يصدّق.
- البطاقات نازلة مثل الدرج، فالصف يحس إنه حي والعين تقرأها وحدة ورا الثانية.

## HTML (AR — RTL)
```html
<section class="o-revs">
  <p class="o-revs__score"><svg class="o-revs__stars" viewBox="0 0 100 20" width="90" height="18" fill="currentColor" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg><b>4.8</b> من 2,300 طلب</p>
  <h2>المشترين يقولونها أحسن منّا</h2>
  <p class="o-revs__lead">آراء حقيقية من ناس طلبوا من زاوية هالشهر.</p>
  <div class="o-revs__row">
    <figure class="o-revs__card">
      <svg class="o-revs__stars" viewBox="0 0 100 20" width="80" height="16" fill="currentColor" role="img" aria-label="5 من 5"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>
      <blockquote>طلبت الساعة 1 الظهر والسماعة عند بابي الساعة 7. عزل الصوت لحاله يسوى كل ريال.</blockquote>
      <span class="o-revs__item">سماعة صدى</span>
      <figcaption><span class="o-revs__av">ن ق</span><span><b>نورة القحطاني</b><small>الرياض<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>مشتري موثّق</i></small></span></figcaption>
    </figure>
    <figure class="o-revs__card">
      <svg class="o-revs__stars" viewBox="0 0 100 20" width="80" height="16" fill="currentColor" role="img" aria-label="5 من 5"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>
      <blockquote>وصل جدة بثلاث أيام، مغلّف كأنه هدية. المصباح يخفت لحاله بالليل، وصاروا عيالي يطلبونه.</blockquote>
      <span class="o-revs__item">مصباح نور</span>
      <figcaption><span class="o-revs__av o-revs__av--2">ف ح</span><span><b>فيصل الحربي</b><small>جدة<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>مشتري موثّق</i></small></span></figcaption>
    </figure>
    <figure class="o-revs__card">
      <svg class="o-revs__stars" viewBox="0 0 100 20" width="80" height="16" fill="currentColor" role="img" aria-label="5 من 5"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>
      <blockquote>غيّرت رأيي في اللون، واستلموه من بابي ثاني يوم. ورجعت طلبته بالأبيض.</blockquote>
      <span class="o-revs__item">منقّي هواء</span>
      <figcaption><span class="o-revs__av o-revs__av--3">س ع</span><span><b>سارة العتيبي</b><small>الدمام<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>مشتري موثّق</i></small></span></figcaption>
    </figure>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-revs">
  <p class="o-revs__score"><svg class="o-revs__stars" viewBox="0 0 100 20" width="90" height="18" fill="currentColor" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg><b>4.8</b> from 2,300 orders</p>
  <h2>Buyers say it better</h2>
  <p class="o-revs__lead">Real reviews from people who ordered from Zawiya this month.</p>
  <div class="o-revs__row">
    <figure class="o-revs__card">
      <svg class="o-revs__stars" viewBox="0 0 100 20" width="80" height="16" fill="currentColor" role="img" aria-label="5 out of 5"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>
      <blockquote>Ordered at 1 pm and the headphones were at my door by 7. The noise cancelling alone is worth every riyal.</blockquote>
      <span class="o-revs__item">Sada wireless headphones</span>
      <figcaption><span class="o-revs__av">NA</span><span><b>Noura Alqahtani</b><small>Riyadh<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Verified buyer</i></small></span></figcaption>
    </figure>
    <figure class="o-revs__card">
      <svg class="o-revs__stars" viewBox="0 0 100 20" width="80" height="16" fill="currentColor" role="img" aria-label="5 out of 5"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>
      <blockquote>It came to Jeddah in three days, packed like a gift. The lamp dims by itself at night and my kids now ask for it.</blockquote>
      <span class="o-revs__item">Noor smart lamp</span>
      <figcaption><span class="o-revs__av o-revs__av--2">FA</span><span><b>Faisal Alharbi</b><small>Jeddah<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Verified buyer</i></small></span></figcaption>
    </figure>
    <figure class="o-revs__card">
      <svg class="o-revs__stars" viewBox="0 0 100 20" width="80" height="16" fill="currentColor" role="img" aria-label="5 out of 5"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(20 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(40 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(60 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/><path transform="translate(80 0)" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>
      <blockquote>I changed my mind about the colour and they picked it up from my door the next day. Ordered it again in white.</blockquote>
      <span class="o-revs__item">Hawa air purifier</span>
      <figcaption><span class="o-revs__av o-revs__av--3">SA</span><span><b>Sara Alotaibi</b><small>Dammam<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Verified buyer</i></small></span></figcaption>
    </figure>
  </div>
</section>
```

## CSS
```css
.o-revs { padding: 80px 40px 112px; background: var(--o-backdrop); text-align: center; }
.o-revs__score { display: inline-flex; align-items: center; gap: 10px; padding-block: 6px; padding-inline: 10px 14px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 14px; }
.o-revs__score b { color: var(--o-text); font-weight: 700; }
.o-revs__stars { flex: none; color: var(--o-text); }
.o-revs h2 { margin: 18px auto 0; font-size: clamp(30px, 4.4cqw, 46px); text-wrap: balance; }
.o-revs__lead { margin: 12px auto 0; color: var(--o-quiet); font-size: 17px; }
.o-revs__row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; align-items: start; max-width: 980px; margin: 48px auto 0; text-align: start; }
.o-revs__card { display: grid; gap: 16px; margin: 0; padding: 26px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: transform 0.25s ease, box-shadow 0.25s ease; }
.o-revs__card:nth-child(2) { margin-block-start: 32px; }
.o-revs__card:nth-child(3) { margin-block-start: 16px; }
.o-revs__card:hover { transform: translateY(-4px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow), 0 20px 40px -24px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-revs__card blockquote { margin: 0; font-size: 16px; line-height: 1.6; text-wrap: pretty; }
.o-revs__item { justify-self: start; padding: 4px 10px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-quiet); font-size: 13px; font-weight: 500; }
.o-revs__card figcaption { display: flex; align-items: center; gap: 12px; padding-block-start: 16px; border-block-start: 1px solid var(--o-line); }
.o-revs__card figcaption > span:last-child { display: grid; gap: 2px; min-width: 0; }
.o-revs__card figcaption b { font-size: 15px; font-weight: 600; }
.o-revs__card small { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; color: var(--o-quiet); font-size: 13px; }
.o-revs__card small i { display: inline-flex; align-items: center; gap: 4px; font-style: normal; color: var(--o-text); font-weight: 500; }
.o-revs__card small i svg { color: var(--o-ok); }
.o-revs__av { display: grid; flex: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); color: var(--o-on-brand); font-size: 14px; font-weight: 700; box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-surface) 60%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 60%, transparent); }
.o-revs__av--2 { background: linear-gradient(200deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 70%, var(--o-brand))); }
.o-revs__av--3 { background: linear-gradient(315deg, color-mix(in srgb, var(--o-accent) 85%, var(--o-brand)), var(--o-brand)); }
@media (prefers-reduced-motion: reduce) { .o-revs__card { transition: none; } }
@container (max-width: 760px) {
  .o-revs { padding: 56px 16px; }
  .o-revs__row { grid-template-columns: minmax(0, 1fr); gap: 14px; max-width: 440px; margin-block-start: 32px; }
  .o-revs__card:nth-child(n) { margin-block-start: 0; }
  .o-revs__card { padding: 22px; }
}
```
