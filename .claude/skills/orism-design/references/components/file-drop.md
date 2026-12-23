# File upload — رفع الملفات (`file-drop`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** A drop zone with a slowly marching dashed border, and the files under it: one half way up with a glowing bar, one done. Use it wherever people bring in a spreadsheet, a logo or a receipt.
- **الوصف (AR):** منطقة إفلات بحدّ متقطّع يمشي على مهل، وتحتها الملفات: واحد في نص الرفع بشريط مضيء، وواحد خلص. استخدمها في أي مكان يرفع فيه الشخص جدول أو شعار أو إيصال.
- **Works with:** salla, zid
- **Goes well with:** `contact-form`, `fields-with-errors`, `toast-stack`

## Prompt (EN)
An upload card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. Heading "Import your stock", one quiet line: "Bring your products in from a spreadsheet or your old system."
A drop zone about 180px tall with rounded corners and a dashed border drawn as an SVG rectangle whose dashes march slowly round the edge (stroke-dashoffset animated, one loop in 6 seconds). In its middle: an upload icon on a soft round tile, "Drop files here or browse" with "browse" underlined, and a small quiet line "CSV, XLSX or PDF, up to 10 MB". The whole zone is a label for a hidden file input, so a click opens the file picker. On hover, focus or while a file is dragged over it, the dashes turn the brand colour, the zone gets a faint brand tint and the icon lifts 2px.
Under it two file rows on the glass, each with a small file tile showing its type, the name and size:
"stock-riyadh.csv, 2.4 MB" is uploading: a thin bar filled 62% with a gradient from the brand colour to the accent colour, a light sweeping across the filled part, "62%" at the end and a round cancel button.
"stock-jeddah.xlsx, 1.1 MB" is done: a green tick and "Uploaded".
Wire with a script: the drag-over state, the real progress and the cancel. The march and the sweep stop when reduced motion is on. On a phone the card fills the width.

## الـ Prompt (AR)
بطاقة رفع من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «استورد مخزونك» وسطر هادي: «دخّل منتجاتك من جدول أو من نظامك القديم».
منطقة إفلات طولها حوالي 180px بزوايا مدوّرة وحدّ متقطّع مرسوم كمستطيل SVG، خطوطه تمشي على مهل حول الحافة (stroke-dashoffset متحرك، لفّة كل 6 ثواني). في نصها: أيقونة رفع على مربع دائري ناعم، و«أفلت الملفات هنا أو اختر من جهازك» وكلمة «اختر» تحتها خط، وسطر صغير هادي «CSV أو XLSX أو PDF، لين 10 MB». المنطقة كلها label لحقل ملف مخفي، فالضغط عليها يفتح اختيار الملفات. وقت المرور أو التركيز أو لما يمر ملف فوقها، تصير الخطوط بلون الهوية وتاخذ المنطقة لون هوية خفيف وترتفع الأيقونة 2px.
تحتها سطرين ملفات على الزجاج، كل واحد فيه مربع صغير يوضّح نوع الملف، والاسم والحجم:
«stock-riyadh.csv، 2.4 MB» قاعد ينرفع: شريط رفيع معبّى 62% بتدرّج من لون الهوية للون الثاني، وضو يمسح فوق الجزء المعبّى، و«62%» في آخره، وزر إلغاء دائري.
«stock-jeddah.xlsx، 1.1 MB» خلص: علامة صح خضراء و«انرفع».
اربطها بسكربت: حالة مرور الملف، والتقدّم الحقيقي، والإلغاء. حركة الخطوط والضو توقف لما تكون الحركة مطفية. على الجوال تاخذ البطاقة العرض كله.

## Why It Works (EN)
- The moving dashes make the box read as "drop here" without an arrow pointing at it, and they turn the brand colour when a file hovers over it.
- Each file gets its own row with its size, a percentage and a cancel button, so a slow upload never looks frozen.
- The finished file swaps its bar for a green tick and the word "Uploaded", so done is clear even without colour.

## ليش يشتغل (AR)
- الخطوط المتقطّعة اللي تمشي تخلّي المربع ينقرأ «أفلت هنا» بدون سهم يأشر عليه، وتصير بلون الهوية لما يمر ملف فوقها.
- كل ملف له سطر بحجمه ونسبته وزر إلغاء، فالرفع البطيء ما يبان كأنه معلّق.
- الملف اللي خلص يبدّل شريطه بعلامة صح خضراء وكلمة «انرفع»، فالانتهاء واضح حتى بدون لون.

## HTML (AR — RTL)
```html
<div class="o-drop">
  <div class="o-drop__card">
    <h3>استورد مخزونك</h3>
    <p class="o-drop__lead">دخّل منتجاتك من جدول أو من نظامك القديم.</p>
    <label class="o-drop__zone" for="o-drop-file">
      <svg class="o-drop__ants" aria-hidden="true"><rect x="1" y="1" rx="17" ry="17"/></svg>
      <span class="o-drop__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 14v3.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V14"/></svg></span>
      <b>أفلت الملفات هنا أو <u>اختر من جهازك</u></b>
      <small>CSV أو XLSX أو PDF، لين 10 MB</small>
      <input id="o-drop-file" type="file" multiple accept=".csv,.xlsx,.pdf">
    </label>
    <ul class="o-drop__files">
      <li class="o-drop__file">
        <span class="o-drop__type" aria-hidden="true">CSV</span>
        <div class="o-drop__info">
          <p><b>stock-riyadh.csv</b><span>2.4 MB</span></p>
          <div class="o-drop__bar" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100" aria-label="يرفع stock-riyadh.csv"><i></i></div>
        </div>
        <span class="o-drop__pct">62%</span>
        <button class="o-drop__x" type="button" aria-label="ألغِ الرفع"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </li>
      <li class="o-drop__file is-done">
        <span class="o-drop__type" aria-hidden="true">XLSX</span>
        <div class="o-drop__info">
          <p><b>stock-jeddah.xlsx</b><span>1.1 MB</span></p>
        </div>
        <span class="o-drop__done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>انرفع</span>
      </li>
    </ul>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-drop">
  <div class="o-drop__card">
    <h3>Import your stock</h3>
    <p class="o-drop__lead">Bring your products in from a spreadsheet or your old system.</p>
    <label class="o-drop__zone" for="o-drop-file">
      <svg class="o-drop__ants" aria-hidden="true"><rect x="1" y="1" rx="17" ry="17"/></svg>
      <span class="o-drop__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 14v3.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V14"/></svg></span>
      <b>Drop files here or <u>browse</u></b>
      <small>CSV, XLSX or PDF, up to 10 MB</small>
      <input id="o-drop-file" type="file" multiple accept=".csv,.xlsx,.pdf">
    </label>
    <ul class="o-drop__files">
      <li class="o-drop__file">
        <span class="o-drop__type" aria-hidden="true">CSV</span>
        <div class="o-drop__info">
          <p><b>stock-riyadh.csv</b><span>2.4 MB</span></p>
          <div class="o-drop__bar" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100" aria-label="Uploading stock-riyadh.csv"><i></i></div>
        </div>
        <span class="o-drop__pct">62%</span>
        <button class="o-drop__x" type="button" aria-label="Cancel upload"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </li>
      <li class="o-drop__file is-done">
        <span class="o-drop__type" aria-hidden="true">XLSX</span>
        <div class="o-drop__info">
          <p><b>stock-jeddah.xlsx</b><span>1.1 MB</span></p>
        </div>
        <span class="o-drop__done"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Uploaded</span>
      </li>
    </ul>
  </div>
</div>
```

## CSS
```css
.o-drop { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-drop__card { display: grid; gap: 16px; width: 100%; max-width: 500px; padding: 28px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-drop__card h3 { font-size: 21px; }
.o-drop__lead { margin-block-start: -10px; color: var(--o-quiet); font-size: 14.5px; }
.o-drop__zone { position: relative; display: grid; justify-items: center; align-content: center; gap: 6px; min-height: 180px; padding: 24px; border-radius: 18px; background: color-mix(in srgb, var(--o-surface) 50%, transparent); text-align: center; cursor: pointer; transition: background-color 0.2s ease; }
.o-drop__ants { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.o-drop__ants rect { width: calc(100% - 2px); height: calc(100% - 2px); fill: none; stroke: color-mix(in srgb, var(--o-text) 30%, transparent); stroke-width: 1.5; stroke-dasharray: 8 7; animation: o-drop-march 6s linear infinite; transition: stroke 0.2s ease; }
.o-drop__icon { display: grid; place-items: center; width: 52px; height: 52px; margin-block-end: 6px; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-surface); color: var(--o-text); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 8px 22px -10px color-mix(in srgb, var(--o-accent) 80%, transparent); transition: translate 0.2s ease, color 0.2s ease; }
.o-drop__zone b { font-size: 15.5px; font-weight: 600; }
.o-drop__zone u { text-decoration-color: color-mix(in srgb, var(--o-text) 40%, transparent); text-underline-offset: 3px; }
.o-drop__zone small { color: var(--o-quiet); font-size: 13px; }
.o-drop__zone input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.o-drop__zone:hover, .o-drop__zone:focus-within, .o-drop__zone.is-over { background: color-mix(in srgb, var(--o-brand) 6%, transparent); }
.o-drop__zone:hover rect, .o-drop__zone:focus-within rect, .o-drop__zone.is-over rect { stroke: var(--o-brand); }
.o-drop__zone:hover .o-drop__icon, .o-drop__zone:focus-within .o-drop__icon, .o-drop__zone.is-over .o-drop__icon { translate: 0 -2px; color: var(--o-brand); }
.o-drop__zone:has(input:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-drop__files { display: grid; gap: 8px; }
.o-drop__file { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 72%, transparent); }
.o-drop__type { display: grid; place-items: center; flex: none; width: 40px; height: 44px; border-radius: 8px; background: var(--o-soft); color: var(--o-brand); font-size: 10.5px; font-weight: 700; letter-spacing: 0.04em; }
.o-drop__info { display: grid; gap: 8px; flex: 1; min-width: 0; }
.o-drop__info p { display: flex; align-items: baseline; gap: 8px; min-width: 0; font-size: 14px; }
.o-drop__info b { overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.o-drop__info span { flex: none; color: var(--o-quiet); font-size: 13px; }
.o-drop__info :where(b, span) { direction: ltr; unicode-bidi: isolate; }
.o-drop__bar { position: relative; height: 6px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 10%, transparent); }
.o-drop__bar i { position: absolute; inset-block: 0; inset-inline-start: 0; width: 62%; overflow: hidden; border-radius: inherit; background: linear-gradient(90deg, var(--o-brand), var(--o-accent)); box-shadow: 0 0 10px color-mix(in srgb, var(--o-accent) 60%, transparent); }
.o-drop__bar i:dir(rtl) { background: linear-gradient(270deg, var(--o-brand), var(--o-accent)); }
.o-drop__bar i::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--o-surface) 70%, transparent), transparent); translate: -100% 0; animation: o-drop-sweep 1.8s ease-in-out infinite; }
.o-drop__pct { flex: none; min-width: 3ch; color: var(--o-text); font-size: 13.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-drop__x { display: grid; place-items: center; flex: none; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-drop__x:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-drop__x:active { transform: scale(0.94); }
.o-drop__x:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-drop__done { display: inline-flex; align-items: center; gap: 6px; flex: none; padding-inline-end: 6px; color: var(--o-ok); font-size: 13.5px; font-weight: 600; }
@keyframes o-drop-march { to { stroke-dashoffset: -90; } }
@keyframes o-drop-sweep { to { translate: 100% 0; } }
@media (prefers-reduced-motion: reduce) { .o-drop__ants rect, .o-drop__bar i::after { animation: none; } .o-drop__zone, .o-drop__icon, .o-drop__x { transition: none; } }
@container (max-width: 480px) { .o-drop { padding: 40px 16px; } .o-drop__card { padding: 22px 16px; } .o-drop__zone { min-height: 160px; } .o-drop__x { width: 44px; height: 44px; } }
```
