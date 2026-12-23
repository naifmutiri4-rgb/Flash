# Loaders — مؤشرات التحميل (`spinners`)

- **Category:** Loading and progress / التحميل والتقدّم (`loaders`)
- **About (EN):** Four loaders in one family (orbit, dots, ring and bar) on glass tiles, and the ring inside a button that is busy sending. Use them for waits that are short and of unknown length.
- **الوصف (AR):** أربع مؤشرات تحميل من عائلة وحدة (مدار، ونقاط، وحلقة، وشريط) على بطاقات زجاج، والحلقة داخل زر مشغول بالإرسال. استخدمها للانتظار القصير اللي ما تعرف مدته.
- **Works with:** salla, zid
- **Goes well with:** `skeleton-card`, `progress-steps`, `arrow-buttons`

## Prompt (EN)
A family of four loaders, each on its own small rounded glass tile (see-through fill, blur behind, one-pixel light edge, soft shadow), in a row on a soft coloured backdrop, with a short name and a use under each:
Orbit ("Syncing branches"): a faint 40px ring with one brand-coloured dot travelling round it with a soft glow, one turn every 1.2 seconds.
Dots ("Saving"): three 8px dots that rise and brighten one after another.
Ring ("Loading report"): a 40px ring whose arc fades from transparent to the brand colour (a conic gradient cut into a ring with a radial mask), turning once a second.
Bar ("Importing stock"): a 4px rounded track with a brand-coloured segment sliding across it, from the start side to the end side (from the right in Arabic).
Under the tiles, centred, a filled pill button in the busy state: the ring loader in the button's text colour and the words "Sending invoice", with aria-busy true and the same size as when idle.
Every loader has role status or an aria-label for screen readers. All motion stops under reduced motion. On a phone the tiles become a two by two grid.

## الـ Prompt (AR)
عائلة من أربع مؤشرات تحميل، كل واحد على بطاقة زجاج صغيرة مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم)، في صف على خلفية ملوّنة ناعمة، وتحت كل واحد اسم قصير واستخدامه:
مدار («نزامن الفروع»): حلقة خفيفة 40px تدور حولها نقطة وحدة بلون الهوية بتوهّج ناعم، لفّة كل 1.2 ثانية.
نقاط («نحفظ»): ثلاث نقاط 8px ترتفع وتنوّر وحدة ورا الثانية.
حلقة («نحمّل التقرير»): حلقة 40px قوسها يتدرّج من شفاف للون الهوية (تدرّج conic مقصوص على شكل حلقة بقناع radial)، تلف لفّة كل ثانية.
شريط («نستورد المخزون»): مسار مدوّر سماكته 4px يمشي عليه جزء بلون الهوية من جهة البداية لجهة النهاية (من اليمين بالعربي).
تحت البطاقات، في النص، زر حبّة معبّى وهو مشغول: مؤشر الحلقة بلون كتابة الزر والكلام «نرسل الفاتورة»، مع aria-busy true وبنفس حجمه وهو فاضي.
كل مؤشر له role status أو aria-label لقارئ الشاشة. كل الحركة توقف لما تكون الحركة مطفية. على الجوال البطاقات تصير شبكة اثنين في اثنين.

## Why It Works (EN)
- Each loader is made from the brand colour and a faint track, so it belongs to the page instead of looking borrowed.
- The busy button keeps its size and says what it is doing ("Sending invoice"), so the layout holds still and nobody taps twice.
- Each loop runs about a second, quick enough to feel alive and slow enough not to buzz, and all of them stop for people who turn motion off.

## ليش يشتغل (AR)
- كل مؤشر مصنوع من لون الهوية ومسار خفيف، فيبان إنه من الصفحة مو مستعار.
- الزر المشغول يحافظ على حجمه ويقول وش يسوي («نرسل الفاتورة»)، فالتصميم ما يتحرك وما أحد يضغط مرتين.
- كل دورة تقريباً ثانية، سريعة بما يكفي تحس إنها حية وهادية بما يكفي ما تزعج، وكلها توقف للي مطفّين الحركة.

## HTML (AR — RTL)
```html
<div class="o-load">
  <div class="o-load__grid">
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="نزامن الفروع"><span class="o-load__orbit"><i></i></span></div><figcaption><b>مدار</b>نزامن الفروع</figcaption></figure>
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="نحفظ"><span class="o-load__dots"><i></i><i></i><i></i></span></div><figcaption><b>نقاط</b>نحفظ</figcaption></figure>
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="نحمّل التقرير"><span class="o-load__ring"></span></div><figcaption><b>حلقة</b>نحمّل التقرير</figcaption></figure>
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="نستورد المخزون"><span class="o-load__bar"><i></i></span></div><figcaption><b>شريط</b>نستورد المخزون</figcaption></figure>
  </div>
  <button class="o-load__btn" type="button" aria-busy="true"><span class="o-load__ring o-load__ring--sm" aria-hidden="true"></span>نرسل الفاتورة</button>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-load">
  <div class="o-load__grid">
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="Syncing branches"><span class="o-load__orbit"><i></i></span></div><figcaption><b>Orbit</b>Syncing branches</figcaption></figure>
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="Saving"><span class="o-load__dots"><i></i><i></i><i></i></span></div><figcaption><b>Dots</b>Saving</figcaption></figure>
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="Loading report"><span class="o-load__ring"></span></div><figcaption><b>Ring</b>Loading report</figcaption></figure>
    <figure class="o-load__tile"><div class="o-load__stage" role="status" aria-label="Importing stock"><span class="o-load__bar"><i></i></span></div><figcaption><b>Bar</b>Importing stock</figcaption></figure>
  </div>
  <button class="o-load__btn" type="button" aria-busy="true"><span class="o-load__ring o-load__ring--sm" aria-hidden="true"></span>Sending invoice</button>
</div>
```

## CSS
```css
.o-load { display: grid; justify-items: center; gap: 28px; padding: 56px 32px; background: var(--o-backdrop); }
.o-load__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; width: 100%; max-width: 620px; }
.o-load__tile { display: grid; justify-items: center; gap: 14px; margin: 0; padding: 22px 12px 18px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-load__stage { display: grid; place-items: center; width: 100%; height: 56px; }
.o-load__tile figcaption { display: grid; gap: 2px; color: var(--o-quiet); font-size: 13px; text-align: center; }
.o-load__tile b { color: var(--o-text); font-size: 14.5px; font-weight: 600; }
.o-load__orbit { position: relative; width: 40px; height: 40px; border: 2px solid color-mix(in srgb, var(--o-text) 10%, transparent); border-radius: 50%; animation: o-load-spin 1.2s linear infinite; }
.o-load__orbit i { position: absolute; inset-block-start: -5px; inset-inline-start: calc(50% - 4px); width: 8px; height: 8px; border-radius: 50%; background: var(--o-brand); box-shadow: 0 0 10px 2px color-mix(in srgb, var(--o-brand) 50%, transparent); }
.o-load__orbit::after { content: ""; position: absolute; inset: 13px; border-radius: 50%; background: color-mix(in srgb, var(--o-brand) 18%, transparent); }
.o-load__dots { display: flex; gap: 6px; }
.o-load__dots i { width: 8px; height: 8px; border-radius: 50%; background: var(--o-brand); opacity: 0.3; animation: o-load-hop 1s ease-in-out infinite; }
.o-load__dots i:nth-child(2) { animation-delay: 0.15s; }
.o-load__dots i:nth-child(3) { animation-delay: 0.3s; }
.o-load__ring { display: block; width: 40px; height: 40px; border-radius: 50%; background: conic-gradient(from 0deg, transparent, var(--o-brand)); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 4px), var(--o-text) calc(100% - 3.5px)); mask: radial-gradient(farthest-side, transparent calc(100% - 4px), var(--o-text) calc(100% - 3.5px)); animation: o-load-spin 1s linear infinite; }
.o-load__bar { position: relative; width: 100%; max-width: 104px; height: 4px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 10%, transparent); }
.o-load__bar i { position: absolute; inset-block: 0; inset-inline-start: 0; width: 40%; border-radius: inherit; background: var(--o-brand); box-shadow: 0 0 8px color-mix(in srgb, var(--o-brand) 50%, transparent); animation: o-load-slide 1.3s cubic-bezier(0.6, 0, 0.4, 1) infinite; }
.o-load:dir(rtl) .o-load__bar i { animation-name: o-load-slide-rtl; }
@keyframes o-load-spin { to { rotate: 360deg; } }
@keyframes o-load-hop { 0%, 60%, 100% { translate: 0 0; opacity: 0.3; } 30% { translate: 0 -6px; opacity: 1; } }
@keyframes o-load-slide { from { translate: -100% 0; } to { translate: 250% 0; } }
@keyframes o-load-slide-rtl { from { translate: 100% 0; } to { translate: -250% 0; } }
.o-load__btn { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 22px 0 18px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font: inherit; font-size: 15px; font-weight: 600; cursor: progress; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-load__btn:dir(rtl) { padding: 0 18px 0 22px; }
.o-load__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-load__ring--sm { width: 18px; height: 18px; background: conic-gradient(from 0deg, transparent, var(--o-on-brand)); -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), var(--o-text) calc(100% - 2px)); mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), var(--o-text) calc(100% - 2px)); }
@media (prefers-reduced-motion: reduce) {
  .o-load__orbit, .o-load__ring, .o-load__dots i, .o-load__bar i { animation: none; }
  .o-load__dots i { opacity: 0.7; }
  .o-load__bar i { inset-inline-start: 30%; }
}
@container (max-width: 520px) {
  .o-load { padding: 40px 12px; }
  .o-load__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
```
