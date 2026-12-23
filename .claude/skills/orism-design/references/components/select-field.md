# Select — قائمة منسدلة (`select-field`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** A custom select shown open: a glass list floats over the form with an icon and a short note for each choice, a tick on the picked one, and the field above showing what you picked. Use it when a plain dropdown is too bare, like choosing a branch or a customer.
- **الوصف (AR):** قائمة اختيار مخصّصة معروضة وهي مفتوحة: لوح زجاج يطفو فوق النموذج، لكل خيار أيقونة وملاحظة قصيرة، وعلامة صح على المختار، والحقل فوق يعرض وش اخترت. استخدمها لما تكون القائمة العادية فقيرة، مثل اختيار فرع أو عميل.
- **Works with:** salla, zid
- **Goes well with:** `fields-with-errors`, `search-field`, `radio-cards`

## Prompt (EN)
A "New invoice" form card on a soft coloured backdrop, with a custom select shown open.
The card (surface colour, thin border, big rounded corners) has a heading and three fields stacked: "Customer" (a closed select showing a round avatar with initials and "Faisal Alharbi"), "Branch" (the open one) and "Due date" ("30 Nov 2026"), then a filled "Create invoice" button.
Each select is a 52px box with a label above, the chosen value with a small icon, and a chevron at the end. The open "Branch" field has a brand-coloured border with a soft brand and accent glow, and its chevron is turned upside down.
Under it, floating over the rest of the form, a glass list (see-through fill, blur behind so the fields under it blur, one-pixel light edge, soft shadow) with three choices, each a row with a small store icon tile, the branch name and a quiet note: "Olaya, Riyadh / Main branch", "Al Khobar / Opened in March", "Tahlia, Jeddah / 2 people on the till". The picked row has a soft fill and a tick at its end that draws itself; rows highlight on hover. A divider and a last row "Add a branch" with a plus icon.
Built without a script: details and summary open and close it, the choices are real radio buttons, and the summary shows whichever is checked using :has(). Tell the agent to add closing on an outside click and the Escape key with a small script. On a phone the list fills the width of the field and rows are 52px tall.

## الـ Prompt (AR)
بطاقة نموذج «فاتورة جديدة» على خلفية ملوّنة ناعمة، فيها قائمة اختيار مخصّصة معروضة وهي مفتوحة.
البطاقة (بلون السطح، بحد رفيع وزوايا مدوّرة كبيرة) فيها عنوان وثلاث حقول فوق بعض: «العميل» (قائمة مقفلة تعرض صورة دائرية بالحروف الأولى و«فيصل الحربي»)، و«الفرع» (المفتوحة)، و«تاريخ الاستحقاق» («30 نوفمبر 2026»)، وبعدها زر معبّى «أنشئ الفاتورة».
كل قائمة مربع طوله 52px فوقه عنوان، وفيه القيمة المختارة بأيقونة صغيرة، وسهم في النهاية. حقل «الفرع» المفتوح حدّه بلون الهوية مع توهّج ناعم من لون الهوية واللون الثاني، وسهمه مقلوب.
تحته، طايف فوق باقي النموذج، لوح زجاج (تعبئة شفافة، ضباب وراه فالحقول اللي تحته تتغبّش، حافة ضو بعرض بكسل، وظل ناعم) فيه ثلاث خيارات، كل واحد سطر فيه مربع أيقونة متجر صغير واسم الفرع وملاحظة هادية: «العليا، الرياض / الفرع الرئيسي»، «الخبر / فتح في مارس»، «التحلية، جدة / 2 على الكاشير». السطر المختار بتعبئة ناعمة وفي نهايته علامة صح ترسم نفسها؛ والسطور تتلوّن وقت المرور. فاصل وسطر أخير «أضف فرع» بأيقونة زائد.
مبنية بدون سكربت: details وsummary تفتحها وتقفلها، والخيارات أزرار radio حقيقية، والـ summary يعرض المختار باستخدام :has(). قل للوكيل يضيف الإغلاق بالضغط برّا وبزر Escape بسكربت صغير. على الجوال تاخذ القائمة عرض الحقل والسطور طولها 52px.

## Why It Works (EN)
- A short note under each choice ("Main branch", "Opened in March") answers the question people would otherwise ask before picking.
- The list is glass, so the form behind it still shows: people know they are mid-form, not on a new screen.
- The chevron turns and the field glows while the list is open, so it is obvious which field the list belongs to.

## ليش يشتغل (AR)
- الملاحظة القصيرة تحت كل خيار («الفرع الرئيسي»، «فتح في مارس») تجاوب السؤال اللي كان الشخص بيسأله قبل ما يختار.
- القائمة زجاج، فالنموذج اللي وراها يبان: الشخص يعرف إنه في نص نموذج، مو في شاشة جديدة.
- السهم يلف والحقل يتوهّج والقائمة مفتوحة، فواضح أي حقل تتبع له القائمة.

## HTML (AR — RTL)
```html
<div class="o-pick">
  <form class="o-pick__card" action="#">
    <h3>فاتورة جديدة</h3>
    <div class="o-pick__f">
      <span class="o-pick__label">العميل</span>
      <details class="o-pick__sel">
        <summary><span class="o-pick__face" aria-hidden="true">فح</span><span class="o-pick__val">فيصل الحربي</span><svg class="o-pick__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      </details>
    </div>
    <div class="o-pick__f">
      <span class="o-pick__label" id="o-pick-branch-l">الفرع</span>
      <details class="o-pick__sel" open>
        <summary aria-labelledby="o-pick-branch-l"><svg class="o-pick__store" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg><span class="o-pick__val"><span class="o-pick__v o-pick__v--1">العليا، الرياض</span><span class="o-pick__v o-pick__v--2">الخبر</span><span class="o-pick__v o-pick__v--3">التحلية، جدة</span></span><svg class="o-pick__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="o-pick__list" role="radiogroup" aria-labelledby="o-pick-branch-l">
          <label class="o-pick__opt o-pick__opt--1"><input type="radio" name="o-pick-branch" checked><span class="o-pick__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><span class="o-pick__txt"><b>العليا، الرياض</b><small>الفرع الرئيسي</small></span><svg class="o-pick__tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
          <label class="o-pick__opt o-pick__opt--2"><input type="radio" name="o-pick-branch"><span class="o-pick__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><span class="o-pick__txt"><b>الخبر</b><small>فتح في مارس</small></span><svg class="o-pick__tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
          <label class="o-pick__opt o-pick__opt--3"><input type="radio" name="o-pick-branch"><span class="o-pick__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><span class="o-pick__txt"><b>التحلية، جدة</b><small>2 على الكاشير</small></span><svg class="o-pick__tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
          <a class="o-pick__add" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>أضف فرع</a>
        </div>
      </details>
    </div>
    <div class="o-pick__f">
      <span class="o-pick__label">تاريخ الاستحقاق</span>
      <p class="o-pick__box"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>30 نوفمبر 2026</p>
    </div>
    <button class="o-pick__go" type="submit">أنشئ الفاتورة</button>
  </form>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-pick">
  <form class="o-pick__card" action="#">
    <h3>New invoice</h3>
    <div class="o-pick__f">
      <span class="o-pick__label">Customer</span>
      <details class="o-pick__sel">
        <summary><span class="o-pick__face" aria-hidden="true">FA</span><span class="o-pick__val">Faisal Alharbi</span><svg class="o-pick__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      </details>
    </div>
    <div class="o-pick__f">
      <span class="o-pick__label" id="o-pick-branch-l">Branch</span>
      <details class="o-pick__sel" open>
        <summary aria-labelledby="o-pick-branch-l"><svg class="o-pick__store" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg><span class="o-pick__val"><span class="o-pick__v o-pick__v--1">Olaya, Riyadh</span><span class="o-pick__v o-pick__v--2">Al Khobar</span><span class="o-pick__v o-pick__v--3">Tahlia, Jeddah</span></span><svg class="o-pick__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="o-pick__list" role="radiogroup" aria-labelledby="o-pick-branch-l">
          <label class="o-pick__opt o-pick__opt--1"><input type="radio" name="o-pick-branch" checked><span class="o-pick__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><span class="o-pick__txt"><b>Olaya, Riyadh</b><small>Main branch</small></span><svg class="o-pick__tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
          <label class="o-pick__opt o-pick__opt--2"><input type="radio" name="o-pick-branch"><span class="o-pick__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><span class="o-pick__txt"><b>Al Khobar</b><small>Opened in March</small></span><svg class="o-pick__tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
          <label class="o-pick__opt o-pick__opt--3"><input type="radio" name="o-pick-branch"><span class="o-pick__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><span class="o-pick__txt"><b>Tahlia, Jeddah</b><small>2 people on the till</small></span><svg class="o-pick__tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
          <a class="o-pick__add" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add a branch</a>
        </div>
      </details>
    </div>
    <div class="o-pick__f">
      <span class="o-pick__label">Due date</span>
      <p class="o-pick__box"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>30 Nov 2026</p>
    </div>
    <button class="o-pick__go" type="submit">Create invoice</button>
  </form>
</div>
```

## CSS
```css
.o-pick { display: grid; place-items: start center; padding: 56px 32px 112px; background: var(--o-backdrop); }
.o-pick__card { display: grid; gap: 16px; width: 100%; max-width: 440px; padding: 28px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); }
.o-pick__card h3 { font-size: 21px; }
.o-pick__f { position: relative; display: grid; gap: 6px; }
.o-pick__label { font-size: 13.5px; font-weight: 600; }
.o-pick__sel summary, .o-pick__box { display: flex; align-items: center; gap: 10px; height: 52px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-page); font-size: 15.5px; }
.o-pick__sel summary { cursor: pointer; list-style: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-pick__sel summary::-webkit-details-marker { display: none; }
.o-pick__sel summary:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-pick__sel summary:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-pick__sel[open] summary { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 8px 24px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-pick__box svg, .o-pick__store { color: var(--o-quiet); }
.o-pick__val { flex: 1; min-width: 0; font-weight: 500; }
.o-pick__v { display: none; }
.o-pick__sel:has(.o-pick__opt--1 input:checked) .o-pick__v--1, .o-pick__sel:has(.o-pick__opt--2 input:checked) .o-pick__v--2, .o-pick__sel:has(.o-pick__opt--3 input:checked) .o-pick__v--3 { display: inline; }
.o-pick__face { display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 11.5px; font-weight: 700; }
.o-pick__chev { color: var(--o-quiet); transition: rotate 0.2s ease; }
.o-pick__sel[open] .o-pick__chev { rotate: 180deg; color: var(--o-text); }
.o-pick__list { position: absolute; z-index: 3; inset-inline: 0; inset-block-start: calc(100% + 8px); display: grid; gap: 2px; padding: 6px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 86%, transparent); -webkit-backdrop-filter: blur(calc(var(--o-blur) * 1.5)) saturate(160%); backdrop-filter: blur(calc(var(--o-blur) * 1.5)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 24px 48px -18px color-mix(in srgb, var(--o-text) 45%, transparent), var(--o-shadow); animation: o-pick-in 0.18s ease-out; }
.o-pick__opt { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 7px 10px; border-radius: calc(var(--o-radius-m) - 4px); cursor: pointer; transition: background-color 0.15s ease; }
.o-pick__opt input { position: absolute; opacity: 0; pointer-events: none; }
.o-pick__opt:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); }
.o-pick__opt:has(input:checked) { background: color-mix(in srgb, var(--o-surface) 80%, transparent); box-shadow: inset 0 0 0 1px var(--o-edge), 0 1px 2px color-mix(in srgb, var(--o-text) 10%, transparent); }
.o-pick__opt:has(input:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: -2px; }
.o-pick__ico { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-text) 7%, transparent); color: var(--o-quiet); }
.o-pick__opt:has(input:checked) .o-pick__ico { background: var(--o-soft); color: var(--o-brand); }
.o-pick__txt { display: grid; flex: 1; min-width: 0; line-height: 1.35; }
.o-pick__txt b { font-size: 14.5px; font-weight: 600; }
.o-pick__txt small { color: var(--o-quiet); font-size: 12.5px; }
.o-pick__tick { flex: none; stroke: var(--o-brand); stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset 0.3s ease; }
.o-pick__opt:has(input:checked) .o-pick__tick { stroke-dashoffset: 0; transition-delay: 0.1s; }
.o-pick__add { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-block-start: 4px; padding: 0 12px; border-block-start: 1px solid var(--o-line); border-radius: 0 0 calc(var(--o-radius-m) - 4px) calc(var(--o-radius-m) - 4px); color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-pick__add:hover { color: var(--o-text); }
.o-pick__add:focus-visible { outline: 2px solid var(--o-brand); outline-offset: -2px; }
.o-pick__go { min-height: 48px; margin-block-start: 4px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-pick__go:hover { transform: translateY(-1px); }
.o-pick__go:active { transform: translateY(1px); }
.o-pick__go:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-pick-in { from { opacity: 0; translate: 0 -6px; } }
@media (prefers-reduced-motion: reduce) { .o-pick__list { animation: none; } .o-pick__sel summary, .o-pick__chev, .o-pick__opt, .o-pick__tick, .o-pick__go { transition: none; } }
@container (max-width: 480px) { .o-pick { padding: 40px 16px 104px; } .o-pick__card { padding: 22px 18px; } }
```
