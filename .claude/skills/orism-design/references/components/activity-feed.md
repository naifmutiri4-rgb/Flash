# Activity feed — سجل النشاط (`activity-feed`)

- **Category:** Tables and lists / الجداول والقوائم (`tables`)
- **About (EN):** A live timeline of what happened in the shop: a line of light runs down from the newest event, each event has a coloured node, a time and one line of detail. Use it on a dashboard's home page or an order's history.
- **الوصف (AR):** خط زمني حي لكل اللي صار في المتجر: خط ضو ينزل من آخر حدث، ولكل حدث نقطة ملوّنة ووقت وسطر تفاصيل. استخدمه في الصفحة الرئيسية للوحة التحكم أو في تاريخ الطلب.
- **Works with:** salla, zid
- **Goes well with:** `stat-cards`, `data-table`, `avatar-group`

## Prompt (EN)
A shop activity feed on a soft coloured backdrop, in a glass card (see-through fill, blur behind, one-pixel light edge, soft shadow).
Header: "Activity", a small pill "Live" with a green dot that breathes slowly, and at the end a quiet "All branches" button with a chevron.
A vertical timeline on the start side: a 2px line that is the brand colour at the top with a soft glow and fades to the line colour further down. On it, one 36px round node per event with an icon, tinted by the kind of event. The newest node is lit: brand fill, on-brand icon and a soft glow ring.
Day labels "Today" and "Yesterday" sit between events in small quiet text.
Events, each with a semibold title, one quiet line and a time at the end:
"Invoice 2041 paid / Faisal Alharbi paid 1,347 SAR by Mada / 2 min ago" (newest, lit).
"Low stock: Sada headphones, 3 left / Olaya branch / 18 min ago" (heads-up colour).
"Sara Alotaibi joined your team / Cashier at Al Khobar / 1 h ago" (initials avatar as the node).
"Daily sales report is ready / 12,400 SAR yesterday, up 8% / 9:00" with a small "Open report" link.
Yesterday: "Invoice 2050 is overdue / Omar Aldossary, 329 SAR / 4:30 pm" (problem colour).
Rows tint on hover. The breathing dot and the glow stop when reduced motion is on. On a phone the time moves under the title.

## الـ Prompt (AR)
سجل نشاط متجر على خلفية ملوّنة ناعمة، داخل بطاقة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم).
الرأس: «النشاط»، وحبّة صغيرة «مباشر» فيها نقطة خضراء تتنفّس على مهل، وفي النهاية زر هادي «كل الفروع» بسهم.
خط زمني في جهة البداية: خط 2px بلون الهوية فوق مع توهّج ناعم ويبهت للون الخطوط تحت. عليه نقطة دائرية 36px لكل حدث فيها أيقونة، ملوّنة حسب نوع الحدث. أحدث نقطة مضيئة: معبّاة بلون الهوية، وأيقونتها بلون النص اللي على الهوية، وحولها حلقة توهّج ناعمة.
عناوين الأيام «اليوم» و«أمس» بين الأحداث بخط صغير هادي.
الأحداث، كل واحد بعنوان شبه عريض وسطر هادي ووقت في النهاية:
«اندفعت فاتورة 2041 / فيصل الحربي دفع 1,347 ر.س بمدى / قبل دقيقتين» (الأحدث، مضيء).
«مخزون قليل: سماعة صدى، باقي 3 / فرع العليا / قبل 18 دقيقة» (لون التنبيه).
«سارة العتيبي انضمت لفريقك / كاشير في الخبر / قبل ساعة» (النقطة صورة بالحروف الأولى).
«تقرير المبيعات اليومي جاهز / 12,400 ر.س أمس، زيادة 8% / 9:00» مع رابط صغير «افتح التقرير».
أمس: «فاتورة 2050 متأخرة / عمر الدوسري، 329 ر.س / 4:30 العصر» (لون المشكلة).
السطور تتلوّن وقت المرور. النقطة اللي تتنفّس والتوهّج يوقفون لما تكون الحركة مطفية. على الجوال الوقت ينزل تحت العنوان.

## Why It Works (EN)
- The line is brightest at the newest event and fades into the past, so "what just happened" is the first thing the eye reads.
- Each kind of event has its own icon and colour (paid, low stock, overdue), so people scan for the ones that need them.
- The "Live" dot and plain times ("2 min ago") tell people the feed is current without a refresh button.

## ليش يشتغل (AR)
- الخط أقوى ضو عند آخر حدث ويبهت مع اللي قبل، فـ«وش صار الحين» أول شي تقراه العين.
- كل نوع حدث له أيقونة ولون (اندفعت، مخزون قليل، متأخرة)، فالشخص يدوّر على اللي تخصّه بنظرة.
- نقطة «مباشر» والأوقات البسيطة («قبل دقيقتين») تقول إن السجل محدّث بدون زر تحديث.

## HTML (AR — RTL)
```html
<div class="o-feed">
  <section class="o-feed__card" aria-labelledby="o-feed-title">
    <header class="o-feed__head">
      <h3 id="o-feed-title">النشاط</h3>
      <span class="o-feed__live"><i aria-hidden="true"></i>مباشر</span>
      <a class="o-feed__filter" href="#">كل الفروع<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></a>
    </header>
    <ol class="o-feed__list">
      <li class="o-feed__day">اليوم</li>
      <li class="o-feed__e is-now">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <p><b>اندفعت فاتورة 2041</b><span>فيصل الحربي دفع 1,347 ر.س بمدى</span></p>
        <time>قبل دقيقتين</time>
      </li>
      <li class="o-feed__e is-warn">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg></span>
        <p><b>مخزون قليل: سماعة صدى، باقي 3</b><span>فرع العليا</span></p>
        <time>قبل 18 دقيقة</time>
      </li>
      <li class="o-feed__e">
        <span class="o-feed__node o-feed__node--face" aria-hidden="true">سع</span>
        <p><b>سارة العتيبي انضمت لفريقك</b><span>كاشير في الخبر</span></p>
        <time>قبل ساعة</time>
      </li>
      <li class="o-feed__e">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
        <p><b>تقرير المبيعات اليومي جاهز</b><span>12,400 ر.س أمس، زيادة 8%</span><a href="#">افتح التقرير</a></p>
        <time>9:00</time>
      </li>
      <li class="o-feed__day">أمس</li>
      <li class="o-feed__e is-bad">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></span>
        <p><b>فاتورة 2050 متأخرة</b><span>عمر الدوسري، 329 ر.س</span></p>
        <time>4:30 العصر</time>
      </li>
    </ol>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-feed">
  <section class="o-feed__card" aria-labelledby="o-feed-title">
    <header class="o-feed__head">
      <h3 id="o-feed-title">Activity</h3>
      <span class="o-feed__live"><i aria-hidden="true"></i>Live</span>
      <a class="o-feed__filter" href="#">All branches<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></a>
    </header>
    <ol class="o-feed__list">
      <li class="o-feed__day">Today</li>
      <li class="o-feed__e is-now">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <p><b>Invoice 2041 paid</b><span>Faisal Alharbi paid 1,347 SAR by Mada</span></p>
        <time>2 min ago</time>
      </li>
      <li class="o-feed__e is-warn">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg></span>
        <p><b>Low stock: Sada headphones, 3 left</b><span>Olaya branch</span></p>
        <time>18 min ago</time>
      </li>
      <li class="o-feed__e">
        <span class="o-feed__node o-feed__node--face" aria-hidden="true">SA</span>
        <p><b>Sara Alotaibi joined your team</b><span>Cashier at Al Khobar</span></p>
        <time>1 h ago</time>
      </li>
      <li class="o-feed__e">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
        <p><b>Daily sales report is ready</b><span>12,400 SAR yesterday, up 8%</span><a href="#">Open report</a></p>
        <time>9:00</time>
      </li>
      <li class="o-feed__day">Yesterday</li>
      <li class="o-feed__e is-bad">
        <span class="o-feed__node" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></span>
        <p><b>Invoice 2050 is overdue</b><span>Omar Aldossary, 329 SAR</span></p>
        <time>4:30 pm</time>
      </li>
    </ol>
  </section>
</div>
```

## CSS
```css
.o-feed { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-feed__card { width: 100%; max-width: 500px; padding: 22px 20px 14px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-feed__head { display: flex; align-items: center; gap: 10px; padding-inline: 4px; padding-block-end: 12px; }
.o-feed__head h3 { font-size: 20px; }
.o-feed__live { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 8px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 12%, transparent); color: var(--o-ok); font-size: 12.5px; font-weight: 600; }
.o-feed__live i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 0 color-mix(in srgb, var(--o-ok) 50%, transparent); animation: o-feed-breathe 6s ease-in-out infinite; }
.o-feed__filter { display: inline-flex; align-items: center; gap: 4px; margin-inline-start: auto; padding: 7px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: color-mix(in srgb, var(--o-surface) 70%, transparent); font-size: 13.5px; font-weight: 500; transition: background-color 0.2s ease; }
.o-feed__filter:hover { background: var(--o-surface); }
.o-feed__filter:focus-visible, .o-feed__e a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-feed__list { position: relative; display: grid; }
.o-feed__list::before { content: ""; position: absolute; inset-block: 40px 30px; inset-inline-start: 25px; width: 2px; border-radius: 2px; background: linear-gradient(var(--o-brand), color-mix(in srgb, var(--o-brand) 40%, var(--o-line)) 35%, var(--o-line)); box-shadow: 0 0 12px color-mix(in srgb, var(--o-accent) 40%, transparent); }
.o-feed__day { position: relative; padding: 12px 4px 6px 58px; color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-feed__day:dir(rtl) { padding: 12px 58px 6px 4px; }
.o-feed__e { position: relative; display: flex; align-items: flex-start; gap: 14px; padding: 10px 8px; border-radius: var(--o-radius-m); transition: background-color 0.15s ease; }
.o-feed__e:hover { background: color-mix(in srgb, var(--o-text) 5%, transparent); }
.o-feed__node { --o-feed-c: var(--o-quiet); position: relative; z-index: 1; display: grid; place-items: center; flex: none; width: 36px; height: 36px; border: 1px solid var(--o-edge); border-radius: 50%; background: color-mix(in srgb, var(--o-feed-c) 12%, var(--o-surface)); color: var(--o-feed-c); }
.is-warn .o-feed__node { --o-feed-c: var(--o-warn); }
.is-bad .o-feed__node { --o-feed-c: var(--o-bad); }
.o-feed__node--face { background: var(--o-soft); color: var(--o-brand); font-size: 12px; font-weight: 700; }
.is-now .o-feed__node { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 0 18px 2px color-mix(in srgb, var(--o-accent) 55%, transparent); }
.o-feed__e p { display: grid; flex: 1; min-width: 0; padding-block-start: 1px; }
.o-feed__e b { font-size: 14.5px; font-weight: 600; }
.o-feed__e p span { color: var(--o-quiet); font-size: 13.5px; }
.o-feed__e a { justify-self: start; margin-block-start: 6px; padding: 4px 10px; border: 1px solid var(--o-line); border-radius: 999px; font-size: 12.5px; font-weight: 600; transition: border-color 0.2s ease; }
.o-feed__e a:hover { border-color: color-mix(in srgb, var(--o-text) 40%, var(--o-line)); }
.o-feed__e time { flex: none; padding-block-start: 2px; color: var(--o-quiet); font-size: 12.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
@keyframes o-feed-breathe { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--o-ok) 50%, transparent); } 50% { box-shadow: 0 0 0 5px color-mix(in srgb, var(--o-ok) 0%, transparent); } }
@media (prefers-reduced-motion: reduce) { .o-feed__live i { animation: none; } .o-feed__e, .o-feed__filter, .o-feed__e a { transition: none; } }
@container (max-width: 480px) {
  .o-feed { padding: 40px 16px; }
  .o-feed__card { padding: 18px 12px 10px; }
  .o-feed__e { flex-wrap: wrap; row-gap: 4px; }
  .o-feed__e time { order: 3; width: 100%; padding-inline-start: 50px; padding-block-start: 0; }
}
```
