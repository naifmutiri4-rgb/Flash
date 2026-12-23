# Skeleton loader — هيكل التحميل (Skeleton) (`skeleton-card`)

- **Category:** Loading and progress / التحميل والتقدّم (`loaders`)
- **About (EN):** The shape of an invoices page drawn in soft blocks, with a band of light sweeping across them while the real numbers load. Use it wherever data takes more than a moment to arrive.
- **الوصف (AR):** شكل صفحة الفواتير مرسوم بقطع ناعمة، ويمر عليها شريط ضو وهي تنتظر الأرقام الحقيقية. استخدمه في أي مكان البيانات تتأخر فيه أكثر من لحظة.
- **Works with:** salla, zid
- **Goes well with:** `spinners`, `data-table`, `stat-cards`

## Prompt (EN)
A loading skeleton for an invoices page in a sales and invoicing tool, in a rounded glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop.
Inside, soft rounded blocks drawn with a faint tint of the text colour, in the shape of the real page: a title bar and a pill where the "New invoice" button will be; a row of three small stat tiles, each with a short label bar and a bigger number bar; then three list rows, each with a 36px circle (the customer), two bars (a name and a date, the second shorter) and a short pill on the end side (the amount).
A soft band of light sweeps across every block from the start side to the end side every 1.6 seconds (the band is made of the glow colour, which stays light in both themes, so it brightens the block in light and in dark). In Arabic it sweeps from the right. The card has aria-busy true and a hidden "Loading invoices" status for screen readers. The sweep stops under reduced motion.
On a phone the stat tiles become two and the rows keep their shape.

## الـ Prompt (AR)
هيكل تحميل (skeleton) لصفحة الفواتير في برنامج مبيعات وفواتير، داخل بطاقة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة.
داخلها قطع ناعمة مدوّرة مرسومة بلمسة خفيفة من لون النص، بشكل الصفحة الحقيقية: خط للعنوان وحبّة مكان زر «فاتورة جديدة»؛ صف من ثلاث بطاقات أرقام صغيرة، كل وحدة فيها خط قصير للاسم وخط أكبر للرقم؛ وبعدها ثلاث صفوف قائمة، كل صف فيه دائرة 36px (العميل)، وخطين (الاسم والتاريخ، الثاني أقصر)، وحبّة قصيرة في جهة النهاية (المبلغ).
شريط ضو ناعم يمر على كل القطع من جهة البداية لجهة النهاية كل 1.6 ثانية (الشريط من لون التوهّج اللي يبقى فاتح في الثيمين، عشان يفتّح القطعة في الفاتح والداكن). بالعربي يمر من اليمين. البطاقة عليها aria-busy true وفيها حالة مخفية «نحمّل الفواتير» لقارئ الشاشة. مرور الضو يوقف لما تكون الحركة مطفية.
على الجوال بطاقات الأرقام تصير اثنتين والصفوف تحافظ على شكلها.

## Why It Works (EN)
- The blocks have the same size and place as what is coming, so nothing jumps when the real content lands.
- The sweep of light says "still working" without a spinner in the middle of the page.
- Avatars are circles, amounts are short pills and names are longer bars, so the eye already reads the page before the words arrive.

## ليش يشتغل (AR)
- القطع بنفس حجم ومكان اللي جاي، فما يتحرك شي لما يوصل المحتوى الحقيقي.
- مرور الضو يقول «لسّا شغّال» بدون دائرة تحميل في نص الصفحة.
- الصور دوائر، والمبالغ حبوب قصيرة، والأسماء خطوط أطول، فالعين تقرأ الصفحة قبل ما توصل الكلمات.

## HTML (AR — RTL)
```html
<div class="o-skel">
  <section class="o-skel__card" aria-busy="true">
    <p class="o-skel__sr" role="status">نحمّل الفواتير</p>
    <div class="o-skel__head" aria-hidden="true"><i class="o-skel__b o-skel__title"></i><i class="o-skel__b o-skel__btn"></i></div>
    <div class="o-skel__stats" aria-hidden="true">
      <div><i class="o-skel__b o-skel__s1"></i><i class="o-skel__b o-skel__s2"></i></div>
      <div><i class="o-skel__b o-skel__s1"></i><i class="o-skel__b o-skel__s2"></i></div>
      <div><i class="o-skel__b o-skel__s1"></i><i class="o-skel__b o-skel__s2"></i></div>
    </div>
    <ul class="o-skel__list" aria-hidden="true">
      <li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
      <li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--b"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
      <li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--c"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
    </ul>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-skel">
  <section class="o-skel__card" aria-busy="true">
    <p class="o-skel__sr" role="status">Loading invoices</p>
    <div class="o-skel__head" aria-hidden="true"><i class="o-skel__b o-skel__title"></i><i class="o-skel__b o-skel__btn"></i></div>
    <div class="o-skel__stats" aria-hidden="true">
      <div><i class="o-skel__b o-skel__s1"></i><i class="o-skel__b o-skel__s2"></i></div>
      <div><i class="o-skel__b o-skel__s1"></i><i class="o-skel__b o-skel__s2"></i></div>
      <div><i class="o-skel__b o-skel__s1"></i><i class="o-skel__b o-skel__s2"></i></div>
    </div>
    <ul class="o-skel__list" aria-hidden="true">
      <li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
      <li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--b"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
      <li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--c"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
    </ul>
  </section>
</div>
```

## CSS
```css
.o-skel { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-skel__card { display: grid; gap: 22px; width: 100%; max-width: 540px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-skel__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-skel__b { position: relative; display: block; overflow: hidden; height: 12px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 9%, transparent); }
.o-skel__b::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--o-glow) 30%, transparent) 50%, transparent); translate: -100% 0; animation: o-skel-sweep 1.6s ease-in-out infinite; }
.o-skel:dir(rtl) .o-skel__b::after { animation-name: o-skel-sweep-rtl; translate: 100% 0; }
@keyframes o-skel-sweep { to { translate: 100% 0; } }
@keyframes o-skel-sweep-rtl { to { translate: -100% 0; } }
.o-skel__head { display: flex; align-items: center; justify-content: space-between; }
.o-skel__title { width: 132px; height: 20px; border-radius: 8px; }
.o-skel__btn { width: 112px; height: 36px; }
.o-skel__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.o-skel__stats div { display: grid; gap: 12px; padding: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 45%, transparent); }
.o-skel__s1 { width: 55%; height: 10px; }
.o-skel__s2 { width: 80%; height: 22px; border-radius: 7px; }
.o-skel__list { display: grid; }
.o-skel__list li { display: flex; align-items: center; gap: 14px; padding-block: 12px; }
.o-skel__list li + li { border-block-start: 1px solid var(--o-line); }
.o-skel__face { flex: none; width: 36px; height: 36px; border-radius: 50%; }
.o-skel__list span { display: grid; flex: 1; gap: 8px; }
.o-skel__l1 { width: 46%; }
.o-skel__l1--b { width: 58%; }
.o-skel__l1--c { width: 38%; }
.o-skel__l2 { width: 26%; height: 10px; }
.o-skel__amt { flex: none; width: 72px; height: 24px; }
.o-skel__list li:nth-child(2) .o-skel__b::after { animation-delay: 0.12s; }
.o-skel__list li:nth-child(3) .o-skel__b::after { animation-delay: 0.24s; }
@media (prefers-reduced-motion: reduce) { .o-skel__b::after { animation: none; opacity: 0; } }
@container (max-width: 480px) {
  .o-skel { padding: 40px 12px; }
  .o-skel__card { padding: 18px; }
  .o-skel__stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .o-skel__stats div:nth-child(3) { display: none; }
}
```
