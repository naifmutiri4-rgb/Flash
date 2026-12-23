# Alerts — تنبيهات (`three-alerts`)

- **Category:** Alerts and toasts / التنبيهات (`alerts`)
- **About (EN):** Three glass alerts for good news, a heads-up and a problem, each with a light along its edge, an icon in a soft circle and the one thing to do next. Use them at the top of a page or a form.
- **الوصف (AR):** ثلاث تنبيهات من زجاج للخبر الحلو والتنبيه والمشكلة، كل واحد على حافته ضو، وأيقونة في دائرة ناعمة، والشي الوحيد اللي تسويه بعده. حطها فوق الصفحة أو فوق النموذج.
- **Works with:** salla, zid
- **Goes well with:** `toast-stack`, `fields-with-errors`, `badges-set`

## Prompt (EN)
Three alerts stacked on a soft coloured backdrop, for a sales and invoicing tool: a success alert ("Invoice 2041 paid"), a warning ("Low stock: Sada headphones, 3 left") and an error ("E-invoice 2043 wasn't sent").
Each alert is a rounded glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) with a faint wash of its status colour coming in from the start side. Along the start edge runs a thin bar of the status colour that glows softly, like a lamp. On the start side sits the icon (a tick, a warning triangle, an exclamation mark) inside a soft circle tinted with the status colour. Next to it: a short bold title, one line saying what happened, and one action link with an arrow ("View receipt", "Reorder", "Add VAT number"). On the end side, a small round close button with an aria-label.
The meaning never rests on colour alone: the icon and the title say it. The success alert uses role status, the error uses role alert. Arrows point the other way in Arabic. On a phone the cards take the full width and the close button grows to 44px.

## الـ Prompt (AR)
ثلاث تنبيهات فوق بعض على خلفية ملوّنة ناعمة، لبرنامج مبيعات وفواتير: تنبيه نجاح («الفاتورة 2041 مدفوعة»)، وتحذير («المخزون قليل: سماعة صدى، باقي 3»)، وخطأ («الفاتورة الإلكترونية 2043 ما وصلت»).
كل تنبيه بطاقة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) وعليها لمسة خفيفة من لون الحالة جاية من جهة البداية. على حافة البداية خط رفيع بلون الحالة يتوهّج بنعومة مثل اللمبة. في جهة البداية الأيقونة (علامة صح، مثلث تحذير، علامة تعجب) داخل دائرة ناعمة ملوّنة بلون الحالة. وجنبها: عنوان قصير عريض، وسطر يقول وش صار، ورابط إجراء واحد بسهم («شوف الإيصال»، «اطلب كمية»، «أضف الرقم الضريبي»). في جهة النهاية زر إغلاق دائري صغير له aria-label.
المعنى ما يعتمد على اللون بروحه: الأيقونة والعنوان يقولونه. تنبيه النجاح role status، والخطأ role alert. الأسهم تأشر للجهة الثانية بالعربي. على الجوال البطاقات تاخذ العرض كامل وزر الإغلاق يكبر لـ 44px.

## Why It Works (EN)
- The icon and the title carry the meaning, and the coloured light only backs them up, so nobody has to read colour to know what happened.
- Every alert ends with one action in plain words ("Reorder", "Add VAT number"), so news always comes with a way forward.
- The glass keeps the alerts light on the page; the edge light is the only loud part, so three of them never shout at once.

## ليش يشتغل (AR)
- الأيقونة والعنوان يشيلون المعنى، والضو الملوّن بس يسندهم، فما أحد يحتاج يقرأ اللون عشان يعرف وش صار.
- كل تنبيه ينتهي بإجراء واحد بكلام واضح («اطلب كمية»، «أضف الرقم الضريبي»)، فالخبر دايماً معه طريق.
- الزجاج يخلّي التنبيهات خفيفة على الصفحة، والضو اللي على الحافة هو الشي الوحيد العالي، فالثلاثة ما يصارخون مع بعض.

## HTML (AR — RTL)
```html
<div class="o-alerts">
  <div class="o-alerts__item o-alerts__item--ok" role="status">
    <i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
    <div class="o-alerts__body">
      <p class="o-alerts__title">الفاتورة 2041 مدفوعة</p>
      <p>نورة القحطاني دفعت 1,250 ر.س بمدى. والإيصال وصلها على الإيميل.</p>
      <a class="o-alerts__act" href="#">شوف الإيصال<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <button class="o-alerts__close" type="button" aria-label="إخفاء"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="o-alerts__item o-alerts__item--warn" role="status">
    <i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 4.6 2.7 18a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0z"/><path d="M12 10v4M12 17.4h.01"/></svg></i>
    <div class="o-alerts__body">
      <p class="o-alerts__title">المخزون قليل: سماعة صدى، باقي 3</p>
      <p>على بيع هالأسبوع، فرع العليا بيخلص منها يوم الخميس.</p>
      <a class="o-alerts__act" href="#">اطلب كمية<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <button class="o-alerts__close" type="button" aria-label="إخفاء"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="o-alerts__item o-alerts__item--bad" role="alert">
    <i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6.5v7M12 17.5h.01"/></svg></i>
    <div class="o-alerts__body">
      <p class="o-alerts__title">الفاتورة الإلكترونية 2043 ما وصلت</p>
      <p>الرقم الضريبي لفيصل الحربي ناقص. أضفه ونرسلها من جديد.</p>
      <a class="o-alerts__act" href="#">أضف الرقم الضريبي<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <button class="o-alerts__close" type="button" aria-label="إخفاء"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-alerts">
  <div class="o-alerts__item o-alerts__item--ok" role="status">
    <i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
    <div class="o-alerts__body">
      <p class="o-alerts__title">Invoice 2041 paid</p>
      <p>Noura Alqahtani paid 1,250 SAR by mada. The receipt is already in her email.</p>
      <a class="o-alerts__act" href="#">View receipt<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <button class="o-alerts__close" type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="o-alerts__item o-alerts__item--warn" role="status">
    <i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 4.6 2.7 18a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0z"/><path d="M12 10v4M12 17.4h.01"/></svg></i>
    <div class="o-alerts__body">
      <p class="o-alerts__title">Low stock: Sada headphones, 3 left</p>
      <p>At this week's pace the Olaya branch runs out by Thursday.</p>
      <a class="o-alerts__act" href="#">Reorder<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <button class="o-alerts__close" type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="o-alerts__item o-alerts__item--bad" role="alert">
    <i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6.5v7M12 17.5h.01"/></svg></i>
    <div class="o-alerts__body">
      <p class="o-alerts__title">E-invoice 2043 wasn't sent</p>
      <p>Faisal Alharbi's VAT number is missing. Add it and we'll send it again.</p>
      <a class="o-alerts__act" href="#">Add VAT number<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <button class="o-alerts__close" type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
</div>
```

## CSS
```css
.o-alerts { display: grid; justify-items: center; gap: 14px; padding: 56px 32px; background: var(--o-backdrop); }
.o-alerts__item { --o-alerts-c: var(--o-ok); position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: start; width: 100%; max-width: 540px; padding-block: 16px; padding-inline: 20px 12px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: linear-gradient(90deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-alerts__item:dir(rtl) { background: linear-gradient(270deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); }
.o-alerts__item--warn { --o-alerts-c: var(--o-warn); }
.o-alerts__item--bad { --o-alerts-c: var(--o-bad); }
.o-alerts__item::before { content: ""; position: absolute; inset-block: 14px; inset-inline-start: 0; width: 3px; border-start-end-radius: 3px; border-end-end-radius: 3px; background: var(--o-alerts-c); box-shadow: 0 0 12px 1px color-mix(in srgb, var(--o-alerts-c) 70%, transparent), 0 0 28px 4px color-mix(in srgb, var(--o-alerts-c) 25%, transparent); }
.o-alerts__icon { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: color-mix(in srgb, var(--o-alerts-c) 15%, transparent); color: var(--o-alerts-c); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-alerts-c) 28%, transparent), 0 0 18px -4px color-mix(in srgb, var(--o-alerts-c) 45%, transparent); }
.o-alerts__body { display: grid; gap: 3px; padding-block-start: 1px; color: var(--o-quiet); font-size: 14px; line-height: 1.5; }
.o-alerts__title { color: var(--o-text); font-size: 15px; font-weight: 600; line-height: 1.35; }
.o-alerts__act { display: inline-flex; align-items: center; gap: 6px; justify-self: start; margin-block-start: 6px; color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-alerts__act svg { transition: transform 0.2s ease; }
.o-alerts__act:dir(rtl) svg { transform: scaleX(-1); }
.o-alerts__act:hover svg { transform: translateX(3px); }
.o-alerts__act:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-alerts__close { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-alerts__close:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-alerts__close:active { transform: scale(0.94); }
.o-alerts :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 8px; }
.o-alerts__close:focus-visible { border-radius: 50%; }
@media (prefers-reduced-motion: reduce) { .o-alerts__act svg, .o-alerts__close { transition: none; } }
@container (max-width: 480px) {
  .o-alerts { padding: 40px 16px; }
  .o-alerts__item { gap: 12px; padding-inline: 16px 6px; }
  .o-alerts__icon { width: 34px; height: 34px; }
  .o-alerts__close { width: 44px; height: 44px; margin-block: -8px; }
}
```
