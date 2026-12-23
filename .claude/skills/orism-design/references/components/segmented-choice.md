# Segmented control — أزرار مقسّمة (`segmented-choice`)

- **Category:** Tabs / التبويبات (`tabs`)
- **About (EN):** A row of choices in a recessed track, with a glass marker that slides to the one you pick, and the number under it changing with it. Use it to switch a view between a few options, like a report's time range.
- **الوصف (AR):** صف خيارات داخل مجرى غاير، وعليه علامة زجاج تنزلق للخيار اللي تختاره، والرقم تحته يتغيّر معها. استخدمه للتبديل بين كم خيار، مثل فترة التقرير.
- **Works with:** salla, zid
- **Goes well with:** `slide-tabs`, `stat-cards`, `data-table`

## Prompt (EN)
A sales summary card on a soft coloured backdrop, with a segmented control as its centre piece.
The card is a surface with a thin border and big rounded corners. Header: "Sales" on the start side, and on the end side a small two-option icon segmented control (a chart icon and a table icon) with the chart picked.
Under it the main segmented control, full width: a recessed track (a faint tint with an inner shadow, pill shaped) holding four equal options: "Today", "Week", "Month", "Year". A glass marker (surface colour, one-pixel light edge, light top highlight and a soft shadow) sits under the picked option and slides to a new one in about 250ms with a soft ease. The picked label is the main text colour and semibold, the others quiet; hovering an option darkens its label.
Under the control, the total for the picked range, big and heavy: Today 1,820 SAR, Week 12,400 SAR, Month 48,900 SAR, Year 512,300 SAR, each with a small green change pill (+4%, +8%, +12%, +21%) and a quiet "compared with the one before". Week is picked.
No script: the options are real radio buttons, and :has(:checked) moves the marker and shows the matching total. In Arabic the marker slides from the right. On a phone the control stays one row with 44px tall options. Motion stops when reduced motion is on.

## الـ Prompt (AR)
بطاقة ملخّص مبيعات على خلفية ملوّنة ناعمة، وفي نصها أزرار مقسّمة (segmented control).
البطاقة سطح بحد رفيع وزوايا مدوّرة كبيرة. الرأس: «المبيعات» في جهة البداية، وفي جهة النهاية أزرار مقسّمة صغيرة بخيارين أيقونات (رسم بياني وجدول) والرسم البياني مختار.
تحته الأزرار المقسّمة الرئيسية بعرض البطاقة: مجرى غاير (لون خفيف بظل داخلي، شكل حبّة) فيه أربع خيارات متساوية: «اليوم»، «الأسبوع»، «الشهر»، «السنة». علامة زجاج (بلون السطح، حافة ضو بعرض بكسل، لمعة فوق وظل ناعم) تحت الخيار المختار، وتنزلق للخيار الجديد في حوالي 250ms بحركة ناعمة. اسم الخيار المختار بلون النص الأساسي وشبه عريض، والباقي هادية؛ والمرور على خيار يغمّق اسمه.
تحت الأزرار، مجموع الفترة المختارة كبير وثقيل: اليوم 1,820 ر.س، الأسبوع 12,400 ر.س، الشهر 48,900 ر.س، السنة 512,300 ر.س، وكل واحد معه حبّة تغيير خضراء صغيرة (+4%، +8%، +12%، +21%) و«مقارنة باللي قبلها» هادية. الأسبوع مختار.
بدون سكربت: الخيارات أزرار radio حقيقية، و:has(:checked) يحرّك العلامة ويعرض المجموع المطابق. بالعربي العلامة تنزلق من اليمين. على الجوال تبقى الأزرار صف واحد والخيارات طولها 44px. الحركة توقف لما تكون الحركة مطفية.

## Why It Works (EN)
- All the options are visible at once, so people see the whole range before choosing, unlike a dropdown.
- The marker slides instead of jumping, so the eye follows it and knows the view below has changed.
- The track sits lower than the page and the marker sits higher, which reads as "press here" without a single border.

## ليش يشتغل (AR)
- كل الخيارات ظاهرة مع بعض، فالشخص يشوف المدى كله قبل ما يختار، عكس القائمة المنسدلة.
- العلامة تنزلق بدل ما تنط، فالعين تتبعها وتعرف إن اللي تحت تغيّر.
- المجرى أوطى من الصفحة والعلامة أعلى منها، فتنقرأ «اضغط هنا» بدون ولا حد.

## HTML (AR — RTL)
```html
<div class="o-seg">
  <section class="o-seg__card" aria-labelledby="o-seg-title">
    <header class="o-seg__head">
      <h3 id="o-seg-title">المبيعات</h3>
      <div class="o-seg__mini" role="radiogroup" aria-label="العرض">
        <i class="o-seg__mark" aria-hidden="true"></i>
        <label class="o-seg__opt o-seg__opt--c"><input type="radio" name="o-seg-view" checked aria-label="رسم بياني"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></label>
        <label class="o-seg__opt o-seg__opt--t"><input type="radio" name="o-seg-view" aria-label="جدول"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M10 10v9.5"/></svg></label>
      </div>
    </header>
    <div class="o-seg__track" role="radiogroup" aria-label="الفترة">
      <i class="o-seg__mark" aria-hidden="true"></i>
      <label class="o-seg__opt o-seg__opt--1"><input type="radio" name="o-seg-range"><span>اليوم</span></label>
      <label class="o-seg__opt o-seg__opt--2"><input type="radio" name="o-seg-range" checked><span>الأسبوع</span></label>
      <label class="o-seg__opt o-seg__opt--3"><input type="radio" name="o-seg-range"><span>الشهر</span></label>
      <label class="o-seg__opt o-seg__opt--4"><input type="radio" name="o-seg-range"><span>السنة</span></label>
    </div>
    <div class="o-seg__out" aria-live="polite">
      <p class="o-seg__sum o-seg__sum--1"><b>1,820</b><span>ر.س</span><em dir="ltr">+4%</em></p>
      <p class="o-seg__sum o-seg__sum--2"><b>12,400</b><span>ر.س</span><em dir="ltr">+8%</em></p>
      <p class="o-seg__sum o-seg__sum--3"><b>48,900</b><span>ر.س</span><em dir="ltr">+12%</em></p>
      <p class="o-seg__sum o-seg__sum--4"><b>512,300</b><span>ر.س</span><em dir="ltr">+21%</em></p>
      <p class="o-seg__note">مقارنة باللي قبلها</p>
    </div>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-seg">
  <section class="o-seg__card" aria-labelledby="o-seg-title">
    <header class="o-seg__head">
      <h3 id="o-seg-title">Sales</h3>
      <div class="o-seg__mini" role="radiogroup" aria-label="View">
        <i class="o-seg__mark" aria-hidden="true"></i>
        <label class="o-seg__opt o-seg__opt--c"><input type="radio" name="o-seg-view" checked aria-label="Chart"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></label>
        <label class="o-seg__opt o-seg__opt--t"><input type="radio" name="o-seg-view" aria-label="Table"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M10 10v9.5"/></svg></label>
      </div>
    </header>
    <div class="o-seg__track" role="radiogroup" aria-label="Time range">
      <i class="o-seg__mark" aria-hidden="true"></i>
      <label class="o-seg__opt o-seg__opt--1"><input type="radio" name="o-seg-range"><span>Today</span></label>
      <label class="o-seg__opt o-seg__opt--2"><input type="radio" name="o-seg-range" checked><span>Week</span></label>
      <label class="o-seg__opt o-seg__opt--3"><input type="radio" name="o-seg-range"><span>Month</span></label>
      <label class="o-seg__opt o-seg__opt--4"><input type="radio" name="o-seg-range"><span>Year</span></label>
    </div>
    <div class="o-seg__out" aria-live="polite">
      <p class="o-seg__sum o-seg__sum--1"><b>1,820</b><span>SAR</span><em dir="ltr">+4%</em></p>
      <p class="o-seg__sum o-seg__sum--2"><b>12,400</b><span>SAR</span><em dir="ltr">+8%</em></p>
      <p class="o-seg__sum o-seg__sum--3"><b>48,900</b><span>SAR</span><em dir="ltr">+12%</em></p>
      <p class="o-seg__sum o-seg__sum--4"><b>512,300</b><span>SAR</span><em dir="ltr">+21%</em></p>
      <p class="o-seg__note">Compared with the one before</p>
    </div>
  </section>
</div>
```

## CSS
```css
.o-seg { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-seg__card { display: grid; gap: 20px; width: 100%; max-width: 460px; padding: 24px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); }
.o-seg__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.o-seg__head h3 { font-size: 20px; }
.o-seg__track, .o-seg__mini { --o-seg-n: 4; --o-seg-i: 0; position: relative; display: grid; grid-template-columns: repeat(var(--o-seg-n), minmax(0, 1fr)); padding: 4px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 7%, transparent); box-shadow: inset 0 1px 3px color-mix(in srgb, var(--o-text) 14%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--o-text) 4%, transparent); }
.o-seg__mini { --o-seg-n: 2; }
.o-seg__mark { position: absolute; inset-block: 4px; inset-inline-start: calc(4px + var(--o-seg-i) * (100% - 8px) / var(--o-seg-n)); width: calc((100% - 8px) / var(--o-seg-n)); border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-surface); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 80%, transparent), 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-text) 35%, transparent); transition: inset-inline-start 0.26s cubic-bezier(0.3, 1.2, 0.5, 1); }
.o-seg__track:has(.o-seg__opt--2 :checked) { --o-seg-i: 1; }
.o-seg__track:has(.o-seg__opt--3 :checked) { --o-seg-i: 2; }
.o-seg__track:has(.o-seg__opt--4 :checked) { --o-seg-i: 3; }
.o-seg__mini:has(.o-seg__opt--t :checked) { --o-seg-i: 1; }
.o-seg__opt { position: relative; display: grid; place-items: center; min-height: 40px; padding-inline: 10px; border-radius: 999px; color: var(--o-quiet); font-size: 14.5px; font-weight: 500; cursor: pointer; transition: color 0.2s ease; }
.o-seg__mini .o-seg__opt { min-height: 32px; padding-inline: 12px; }
.o-seg__opt input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-seg__opt:hover { color: var(--o-text); }
.o-seg__opt:has(:checked) { color: var(--o-text); font-weight: 600; }
.o-seg__opt:has(:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: 1px; }
.o-seg__out { display: grid; gap: 4px; }
.o-seg__sum { display: none; align-items: baseline; gap: 8px; }
.o-seg__card:has(.o-seg__opt--1 :checked) .o-seg__sum--1, .o-seg__card:has(.o-seg__opt--2 :checked) .o-seg__sum--2, .o-seg__card:has(.o-seg__opt--3 :checked) .o-seg__sum--3, .o-seg__card:has(.o-seg__opt--4 :checked) .o-seg__sum--4 { display: flex; animation: o-seg-in 0.25s ease-out; }
.o-seg__sum b { font-family: var(--o-font-head); font-size: 44px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.05; font-variant-numeric: tabular-nums; }
.o-seg__sum span { color: var(--o-quiet); font-size: 15px; font-weight: 500; }
.o-seg__sum em { align-self: center; margin-inline-start: 4px; padding: 3px 8px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 13%, transparent); color: var(--o-ok); font-size: 13px; font-style: normal; font-weight: 600; }
.o-seg__note { color: var(--o-quiet); font-size: 13.5px; }
@keyframes o-seg-in { from { opacity: 0; translate: 0 4px; } }
@media (prefers-reduced-motion: reduce) { .o-seg__mark, .o-seg__opt { transition: none; } .o-seg__sum { animation: none !important; } }
@container (max-width: 480px) { .o-seg { padding: 40px 16px; } .o-seg__card { padding: 20px 16px; } .o-seg__track .o-seg__opt { min-height: 44px; padding-inline: 4px; } .o-seg__sum b { font-size: 36px; } }
```
