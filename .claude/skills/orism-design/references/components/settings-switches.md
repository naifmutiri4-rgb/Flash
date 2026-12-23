# Settings switches — مفاتيح الإعدادات (`settings-switches`)

- **Category:** Switches and choices / المفاتيح والاختيارات (`choices`)
- **About (EN):** A settings card of on and off switches, each with an icon, a name and one line on what it does. The thumb grows and slides when you switch it. Use it for notifications, privacy or any yes-or-no preference.
- **الوصف (AR):** بطاقة إعدادات فيها مفاتيح تشغيل وإطفاء، لكل واحد أيقونة واسم وسطر يشرح وش يسوي. المقبض يكبر وينزلق وقت التبديل. استخدمها للتنبيهات أو الخصوصية أو أي تفضيل نعم أو لا.
- **Works with:** salla, zid
- **Goes well with:** `action-list`, `range-slider`, `segmented-choice`

## Prompt (EN)
A notifications settings card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. Header: "Notifications", a quiet line "Choose what Sijill tells you, and when.", and at the end a small green pill with a tick: "Saved".
Four rows, separated by thin lines. Each row: a small rounded icon tile, a name in semibold, one quiet line under it, and a switch at the end.
"Invoice paid / When a customer pays, with the amount." on.
"Low stock / When a product drops below its alert level." on.
"Daily sales report / A summary at 10pm every day." off.
"New sign-in / When someone signs in to your account on a new device." on.
The switch is a real checkbox with role switch, 48 by 28px. Off: an outlined track with a small grey thumb (16px). On: the track fills with the brand colour, with a faint light line on its top edge, and the thumb grows to 22px in the on-brand colour and slides to the far end. While pressed the thumb stretches a little wider. It moves in about 200ms with a soft spring and has a clear focus ring. When a switch is on, its row's icon tile takes the brand tint.
The whole row is clickable (the label wraps it). In Arabic the switch slides the other way. On a phone the rows stay one line each with the text wrapping. Motion stops when reduced motion is on.

## الـ Prompt (AR)
بطاقة إعدادات التنبيهات من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. الرأس: «التنبيهات»، وسطر هادي «اختر وش يقولك سجل، ومتى»، وفي النهاية حبّة خضراء صغيرة بعلامة صح: «انحفظ».
أربع سطور بينها خطوط رفيعة. كل سطر: مربع أيقونة صغير مدوّر، واسم بخط شبه عريض، وسطر هادي تحته، ومفتاح في النهاية.
«اندفعت فاتورة / لما يدفع عميل، مع المبلغ» شغّال.
«مخزون قليل / لما ينزل منتج تحت حد التنبيه حقه» شغّال.
«تقرير المبيعات اليومي / ملخّص الساعة 10 الليل كل يوم» مطفي.
«دخول جديد / لما أحد يدخل حسابك من جهاز جديد» شغّال.
المفتاح checkbox حقيقي بـ role switch، مقاسه 48 في 28px. مطفي: مسار بإطار ومقبض صغير رمادي (16px). شغّال: المسار يتعبّى بلون الهوية مع خط ضو خفيف على حافته العلوية، والمقبض يكبر لـ 22px بلون النص اللي على الهوية وينزلق للطرف الثاني. وقت الضغط يتمدّد المقبض شوي. يتحرك في حوالي 200ms بنطّة ناعمة وله حلقة تركيز واضحة. لما يكون المفتاح شغّال، مربع الأيقونة في سطره ياخذ لون الهوية الخفيف.
السطر كله ينضغط (الـ label يلفّه). بالعربي المفتاح ينزلق للجهة الثانية. على الجوال كل سطر يبقى سطر والنص ينكسر. الحركة توقف لما تكون الحركة مطفية.

## Why It Works (EN)
- A switch says "this happens right away", so there is no save button to forget; the "Saved" pill confirms it.
- On and off differ in more than colour: the thumb is small and grey when off, big and on the far side when on.
- One line under each name says exactly what will happen, so nobody turns something on to find out what it is.

## ليش يشتغل (AR)
- المفتاح يقول «يصير على طول»، فما فيه زر حفظ يتنسى؛ وحبّة «انحفظ» تأكّد هالشي.
- الفرق بين التشغيل والإطفاء مو بس اللون: المقبض صغير ورمادي وهو مطفي، وكبير في الطرف الثاني وهو شغّال.
- سطر واحد تحت كل اسم يقول بالضبط وش بيصير، فما أحد يشغّل شي عشان يعرف وش هو.

## HTML (AR — RTL)
```html
<div class="o-sw">
  <section class="o-sw__card" aria-labelledby="o-sw-title">
    <header class="o-sw__head">
      <div>
        <h3 id="o-sw-title">التنبيهات</h3>
        <p>اختر وش يقولك سجل، ومتى.</p>
      </div>
      <span class="o-sw__saved"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>انحفظ</span>
    </header>
    <ul class="o-sw__list">
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="m9 11 2 2 4-4"/></svg></span>
        <span class="o-sw__txt"><b>اندفعت فاتورة</b><small>لما يدفع عميل، مع المبلغ.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch" checked>
      </label></li>
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg></span>
        <span class="o-sw__txt"><b>مخزون قليل</b><small>لما ينزل منتج تحت حد التنبيه حقه.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch" checked>
      </label></li>
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
        <span class="o-sw__txt"><b>تقرير المبيعات اليومي</b><small>ملخّص الساعة 10 الليل كل يوم.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch">
      </label></li>
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg></span>
        <span class="o-sw__txt"><b>دخول جديد</b><small>لما أحد يدخل حسابك من جهاز جديد.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch" checked>
      </label></li>
    </ul>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-sw">
  <section class="o-sw__card" aria-labelledby="o-sw-title">
    <header class="o-sw__head">
      <div>
        <h3 id="o-sw-title">Notifications</h3>
        <p>Choose what Sijill tells you, and when.</p>
      </div>
      <span class="o-sw__saved"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Saved</span>
    </header>
    <ul class="o-sw__list">
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="m9 11 2 2 4-4"/></svg></span>
        <span class="o-sw__txt"><b>Invoice paid</b><small>When a customer pays, with the amount.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch" checked>
      </label></li>
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg></span>
        <span class="o-sw__txt"><b>Low stock</b><small>When a product drops below its alert level.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch" checked>
      </label></li>
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
        <span class="o-sw__txt"><b>Daily sales report</b><small>A summary at 10pm every day.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch">
      </label></li>
      <li><label class="o-sw__row">
        <span class="o-sw__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg></span>
        <span class="o-sw__txt"><b>New sign-in</b><small>When someone signs in to your account on a new device.</small></span>
        <input class="o-sw__switch" type="checkbox" role="switch" checked>
      </label></li>
    </ul>
  </section>
</div>
```

## CSS
```css
.o-sw { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-sw__card { width: 100%; max-width: 500px; padding: 24px 24px 10px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-sw__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding-block-end: 16px; border-block-end: 1px solid var(--o-line); }
.o-sw__head h3 { font-size: 21px; }
.o-sw__head p { margin-block-start: 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-sw__saved { display: inline-flex; align-items: center; gap: 5px; flex: none; padding: 5px 10px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 13%, transparent); color: var(--o-ok); font-size: 12.5px; font-weight: 600; }
.o-sw__list li + li { border-block-start: 1px solid var(--o-line); }
.o-sw__row { display: flex; align-items: center; gap: 14px; padding-block: 14px; cursor: pointer; }
.o-sw__ico { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-quiet); transition: background-color 0.2s ease, color 0.2s ease; }
.o-sw__row:has(:checked) .o-sw__ico { border-color: transparent; background: var(--o-soft); color: var(--o-brand); }
.o-sw__txt { display: grid; flex: 1; min-width: 0; gap: 1px; }
.o-sw__txt b { font-size: 15px; font-weight: 600; }
.o-sw__txt small { color: var(--o-quiet); font-size: 13.5px; line-height: 1.45; }
.o-sw__switch { position: relative; flex: none; width: 48px; height: 28px; margin: 0; border: 2px solid color-mix(in srgb, var(--o-text) 28%, transparent); border-radius: 999px; background: transparent; cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease; }
.o-sw__switch::before { content: ""; position: absolute; inset-block-start: 50%; inset-inline-start: 4px; width: 16px; height: 16px; border-radius: 999px; background: var(--o-quiet); translate: 0 -50%; transition: inset-inline-start 0.24s cubic-bezier(0.3, 1.4, 0.5, 1), width 0.2s ease, height 0.2s ease, background-color 0.2s ease; }
.o-sw__row:hover .o-sw__switch:not(:checked) { border-color: color-mix(in srgb, var(--o-text) 45%, transparent); }
.o-sw__switch:checked { border-color: var(--o-brand); background: var(--o-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 4px 12px -4px color-mix(in srgb, var(--o-brand) 60%, transparent); }
.o-sw__switch:checked::before { inset-inline-start: 20px; width: 22px; height: 22px; background: var(--o-on-brand); box-shadow: 0 2px 4px color-mix(in srgb, var(--o-text) 25%, transparent); }
.o-sw__switch:active::before { width: 22px; }
.o-sw__switch:checked:active::before { inset-inline-start: 16px; width: 26px; }
.o-sw__switch:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-sw__switch, .o-sw__switch::before, .o-sw__ico { transition: none; } }
@container (max-width: 480px) { .o-sw { padding: 40px 16px; } .o-sw__card { padding: 20px 16px 6px; } .o-sw__row { gap: 12px; } .o-sw__head { flex-wrap: wrap; } }
```
