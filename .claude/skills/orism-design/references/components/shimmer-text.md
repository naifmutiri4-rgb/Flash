# Shimmer text — نص لامع (`shimmer-text`)

- **Category:** Effects / المؤثرات (`effects`)
- **About (EN):** A headline where a band of light sweeps across the key words now and then, with a glass announcement pill above it that shimmers the same way. Use it on a hero to point at the words that matter.
- **الوصف (AR):** عنوان يمر على كلماته المهمة شريط ضو كل شوي، وفوقه حبّة إعلان من زجاج تلمع بنفس الطريقة. استخدمه في أعلى الصفحة عشان تأشر على الكلام المهم.
- **Works with:** salla, zid
- **Goes well with:** `hero-center`, `border-trace-card`, `closing-band`

## Prompt (EN)
A short hero for a sales and invoicing tool, centred on a soft coloured backdrop, built to show off shimmering text.
At the top, a small glass pill (see-through fill, blur behind, one-pixel light edge) with a sparkle icon, the words "New: the daily sales report" and a small arrow (it points the other way in Arabic). The pill's words are in the quiet text colour with a band of glow (a light that stays light in both themes) sweeping across them.
Below it, a big heading in two lines: "Know what sold today," then "before you close the shop." The second line shimmers: its text is filled with a background (a soft gradient from the text colour toward the accent) clipped to the letters, with a narrow band of glow on top (a light that stays light in both themes) that slides across from the start side to the end side over about 1.5 seconds, then rests for 3 seconds, forever (from the right in Arabic). Use background-clip: text and animate background-position.
Under the heading, one quiet line: "Sijill adds up every invoice from every branch and sends you one number at closing time."
The text stays real text. Under reduced motion the sweep stops and the words show in the plain text colour. On a phone the heading shrinks to fit and the pill stays on one line.

## الـ Prompt (AR)
واجهة علوية قصيرة لبرنامج مبيعات وفواتير، في النص على خلفية ملوّنة ناعمة، معمولة عشان تبيّن النص اللامع.
فوق، حبّة زجاج صغيرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل) فيها أيقونة لمعة، والكلام «جديد: تقرير المبيعات اليومي» وسهم صغير (يأشر للجهة الثانية بالعربي). كلام الحبّة بلون النص الهادي ويمر عليه شريط من لون التوهّج (ضو يبقى فاتح في الثيمين).
تحتها عنوان كبير بسطرين: «اعرف وش انباع اليوم،» وبعده «قبل ما تسكّر المحل.» السطر الثاني يلمع: نصه معبّى بخلفية (تدرّج ناعم من لون النص للون الثانوي) مقصوصة على الحروف، وفوقها شريط ضيق من لون التوهّج (ضو يبقى فاتح في الثيمين) يمشي من جهة البداية لجهة النهاية في تقريباً 1.5 ثانية، وبعدين يرتاح 3 ثواني، على طول (من اليمين بالعربي). استخدم background-clip: text وحرّك background-position.
تحت العنوان سطر هادي واحد: «سجل يجمع كل فاتورة من كل فرع ويرسل لك رقم واحد وقت التسكير.»
النص يبقى نص حقيقي. لما تكون الحركة مطفية اللمعة توقف والكلام يظهر بلون النص العادي. على الجوال العنوان يصغر عشان يناسب والحبّة تبقى في سطر واحد.

## Why It Works (EN)
- Light moves across only the words that carry the promise, so the eye reads them first and the rest of the line stays calm.
- The sweep runs, then rests for a few seconds, so it catches attention without turning into noise.
- It is plain text with a clipped background, so it stays selectable, translatable and readable by screen readers.

## ليش يشتغل (AR)
- الضو يمر بس على الكلمات اللي فيها الوعد، فالعين تقراها أول وباقي السطر يبقى هادي.
- اللمعة تمر وبعدين ترتاح كم ثانية، فتلفت الانتباه بدون ما تصير إزعاج.
- هو نص عادي بخلفية مقصوصة، فيبقى ينحدد وينترجم وقارئ الشاشة يقراه.

## HTML (AR — RTL)
```html
<section class="o-shine">
  <a class="o-shine__pill" href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg><span class="o-shine__soft">جديد: تقرير المبيعات اليومي</span><svg class="o-shine__arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  <h2>اعرف وش انباع اليوم،<br><span class="o-shine__glow">قبل ما تسكّر المحل.</span></h2>
  <p>سجل يجمع كل فاتورة من كل فرع ويرسل لك رقم واحد وقت التسكير.</p>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-shine">
  <a class="o-shine__pill" href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg><span class="o-shine__soft">New: the daily sales report</span><svg class="o-shine__arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  <h2>Know what sold today,<br><span class="o-shine__glow">before you close the shop.</span></h2>
  <p>Sijill adds up every invoice from every branch and sends you one number at closing time.</p>
</section>
```

## CSS
```css
.o-shine { display: grid; justify-items: center; gap: 18px; padding: 72px 32px; background: var(--o-backdrop); text-align: center; }
.o-shine__pill { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; padding: 6px 14px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 4px 14px -8px color-mix(in srgb, var(--o-text) 35%, transparent); color: var(--o-quiet); font-size: 13.5px; font-weight: 500; white-space: nowrap; transition: border-color 0.2s ease; }
.o-shine__pill:hover { border-color: color-mix(in srgb, var(--o-text) 25%, transparent); }
.o-shine__pill:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-shine__arrow { transition: transform 0.2s ease; }
.o-shine__pill:dir(rtl) .o-shine__arrow { transform: scaleX(-1); }
.o-shine__pill:hover .o-shine__arrow { transform: translateX(2px); }
.o-shine__pill:dir(rtl):hover .o-shine__arrow { transform: scaleX(-1) translateX(2px); }
.o-shine__soft, .o-shine__glow { -webkit-background-clip: text; background-clip: text; color: transparent; background-repeat: no-repeat; animation: o-shine-sweep 4.5s ease-in-out infinite; }
.o-shine__soft { overflow: hidden; text-overflow: ellipsis; background-image: linear-gradient(100deg, transparent 38%, color-mix(in srgb, var(--o-glow) 65%, transparent) 50%, transparent 62%), linear-gradient(var(--o-quiet), var(--o-quiet)); background-size: 300% 100%, 100% 100%; background-position: 100% 0, 0 0; }
.o-shine h2 { max-width: 15em; font-size: clamp(30px, 6.4cqw, 52px); text-wrap: balance; }
.o-shine__glow { padding-block-end: 0.08em; background-image: linear-gradient(100deg, transparent 38%, color-mix(in srgb, var(--o-glow) 55%, transparent) 50%, transparent 62%), linear-gradient(90deg, color-mix(in srgb, var(--o-text) 82%, var(--o-accent)), color-mix(in srgb, var(--o-text) 55%, var(--o-accent))); background-size: 300% 100%, 100% 100%; background-position: 100% 0, 0 0; animation-delay: 0.3s; }
.o-shine:dir(rtl) .o-shine__glow { background-image: linear-gradient(260deg, transparent 38%, color-mix(in srgb, var(--o-glow) 55%, transparent) 50%, transparent 62%), linear-gradient(270deg, color-mix(in srgb, var(--o-text) 82%, var(--o-accent)), color-mix(in srgb, var(--o-text) 55%, var(--o-accent))); }
.o-shine:dir(rtl) :is(.o-shine__soft, .o-shine__glow) { animation-name: o-shine-sweep-rtl; background-position: 0 0, 0 0; }
@keyframes o-shine-sweep { 0% { background-position: 100% 0, 0 0; } 35%, 100% { background-position: 0% 0, 0 0; } }
@keyframes o-shine-sweep-rtl { 0% { background-position: 0% 0, 0 0; } 35%, 100% { background-position: 100% 0, 0 0; } }
.o-shine > p { max-width: 32em; color: var(--o-quiet); font-size: 17px; line-height: 1.55; text-wrap: balance; }
@media (prefers-reduced-motion: reduce) {
  .o-shine__soft, .o-shine__glow { animation: none; background: none; color: var(--o-text); }
  .o-shine__soft { color: var(--o-quiet); }
  .o-shine__pill, .o-shine__arrow { transition: none; }
}
@container (max-width: 480px) {
  .o-shine { padding: 56px 16px; gap: 16px; }
  .o-shine__pill { font-size: 13px; }
  .o-shine > p { font-size: 15.5px; }
}
```
