# Confirm dialog — نافذة تأكيد (`dialog-confirm`)

- **Category:** Dialogs and tips / النوافذ والتلميحات (`overlays`)
- **About (EN):** A dialog that opens over a dimmed, blurred page before something can't be undone: the question, what exactly goes, and two buttons that say what they do. Use it for deleting, cancelling or anything final.
- **الوصف (AR):** نافذة تنفتح فوق صفحة معتّمة ومضبّبة قبل أي شي ما له رجعة: السؤال، ووش اللي بيروح بالضبط، وزرّين يقولون وش يسوون. استخدمها للحذف أو الإلغاء أو أي شي نهائي.
- **Works with:** salla, zid
- **Goes well with:** `dropdown-menu`, `data-table`, `toast-stack`

## Prompt (EN)
A confirm dialog for deleting an invoice in a sales and invoicing tool, shown open. Behind it draw a piece of the invoices page (a title, a "New invoice" button and a few rows of invoices). Over the page lies a scrim that blurs it a little and dims it (a backdrop blur with lowered brightness, so it darkens in light and dark).
In the middle floats the dialog, about 400px wide, rounded, in frosted glass that is almost solid, with a one-pixel light edge and a deep soft shadow. A small close button in the top end corner. At the top: a trash icon inside a soft circle tinted with the problem colour, with a faint glow. Then the title "Delete invoice 2043?" and one line: "It goes for good, with its PDF. Faisal's other invoices stay as they are." Then a small card showing the invoice itself: "Invoice 2043", "Faisal Alharbi, 9 Nov" and "860 SAR".
Two buttons at the bottom, same size side by side: "Keep invoice" (quiet, glass with a light edge) and "Delete invoice" filled with the problem colour, a light line on its top edge and a soft shadow of the same colour. Both lift 1px on hover and drop 1px on press.
Build it with a dialog element opened by the delete button (or the popover attribute), with role alertdialog, the title as its label, the keyboard landing on "Keep invoice", and Escape closing it. On a phone it spans the width with 12px on each side and the buttons are 44px tall.

## الـ Prompt (AR)
نافذة تأكيد لحذف فاتورة في برنامج مبيعات وفواتير، معروضة وهي مفتوحة. وراها ارسم جزء من صفحة الفواتير (عنوان، وزر «فاتورة جديدة»، وكم صف فواتير). فوق الصفحة طبقة تضبّبها شوي وتعتّمها (backdrop blur مع إضاءة أقل، عشان تعتم في الفاتح والداكن).
في النص تطفو النافذة، عرضها تقريباً 400px، مدوّرة، من زجاج مطفي شبه صلب، بحافة ضو بعرض بكسل وظل ناعم عميق. زر إغلاق صغير في زاوية النهاية فوق. فوق: أيقونة سلة مهملات داخل دائرة ناعمة بلون المشكلة وعليها توهّج خفيف. بعدها العنوان «تحذف الفاتورة 2043؟» وسطر واحد: «بتنحذف نهائياً هي وملفها. باقي فواتير فيصل تبقى مثل ما هي.» بعدها بطاقة صغيرة توري الفاتورة نفسها: «فاتورة 2043»، «فيصل الحربي، 9 نوفمبر»، و«860 ر.س».
زرّين تحت بنفس الحجم جنب بعض: «خلّ الفاتورة» (هادي، زجاج بحافة ضو) و«احذف الفاتورة» معبّى بلون المشكلة، بخط ضو على حافته العلوية وظل ناعم بنفس اللون. الاثنين يرتفعون 1px وقت المرور وينزلون 1px وقت الضغط.
ابنها بعنصر dialog ينفتح من زر الحذف (أو popover attribute)، بـ role alertdialog، والعنوان هو اسمها، والكيبورد يوقف على «خلّ الفاتورة»، وEscape يقفّلها. على الجوال تاخذ العرض مع 12px من كل جهة والأزرار طولها 44px.

## Why It Works (EN)
- The page behind goes dim and soft, so the eye has one place to go and nobody presses something else by mistake.
- A small card shows the exact invoice that will go, so the person checks the thing itself, not just a sentence about it.
- The buttons say "Keep invoice" and "Delete invoice", never "OK" and "Cancel", so the choice reads right even without the question.

## ليش يشتغل (AR)
- الصفحة اللي ورا تعتم وتضبّب، فالعين لها مكان واحد تروح له وما أحد يضغط شي ثاني بالغلط.
- بطاقة صغيرة توري الفاتورة نفسها اللي بتنحذف، فالشخص يتأكد من الشي بعينه مو من جملة عنه.
- الأزرار تقول «خلّ الفاتورة» و«احذف الفاتورة»، مو «موافق» و«إلغاء»، فالاختيار واضح حتى لو ما قرا السؤال.

## HTML (AR — RTL)
```html
<div class="o-confirm">
  <div class="o-confirm__page" aria-hidden="true">
    <div class="o-confirm__head"><b>الفواتير</b><span>فاتورة جديدة</span></div>
    <div class="o-confirm__row"><span>2044</span><span>خالد الشهري</span><span>315 ر.س</span></div>
    <div class="o-confirm__row"><span>2043</span><span>فيصل الحربي</span><span>860 ر.س</span></div>
    <div class="o-confirm__row"><span>2042</span><span>سارة العتيبي</span><span>2,400 ر.س</span></div>
    <div class="o-confirm__row"><span>2041</span><span>نورة القحطاني</span><span>1,250 ر.س</span></div>
    <div class="o-confirm__row"><span>2040</span><span>عمر الدوسري</span><span>449 ر.س</span></div>
  </div>
  <div class="o-confirm__scrim">
    <div class="o-confirm__box" role="alertdialog" aria-modal="true" aria-labelledby="o-confirm-title" aria-describedby="o-confirm-text">
      <button class="o-confirm__x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <i class="o-confirm__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></i>
      <h3 id="o-confirm-title">تحذف الفاتورة 2043؟</h3>
      <p id="o-confirm-text">بتنحذف نهائياً هي وملفها. باقي فواتير فيصل تبقى مثل ما هي.</p>
      <div class="o-confirm__item">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>
        <span><b>فاتورة 2043</b>فيصل الحربي، 9 نوفمبر</span>
        <strong>860 ر.س</strong>
      </div>
      <div class="o-confirm__btns">
        <button class="o-confirm__keep" type="button">خلّ الفاتورة</button>
        <button class="o-confirm__del" type="button">احذف الفاتورة</button>
      </div>
    </div>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-confirm">
  <div class="o-confirm__page" aria-hidden="true">
    <div class="o-confirm__head"><b>Invoices</b><span>New invoice</span></div>
    <div class="o-confirm__row"><span>2044</span><span>Khalid Alshehri</span><span>315 SAR</span></div>
    <div class="o-confirm__row"><span>2043</span><span>Faisal Alharbi</span><span>860 SAR</span></div>
    <div class="o-confirm__row"><span>2042</span><span>Sara Alotaibi</span><span>2,400 SAR</span></div>
    <div class="o-confirm__row"><span>2041</span><span>Noura Alqahtani</span><span>1,250 SAR</span></div>
    <div class="o-confirm__row"><span>2040</span><span>Omar Aldossary</span><span>449 SAR</span></div>
  </div>
  <div class="o-confirm__scrim">
    <div class="o-confirm__box" role="alertdialog" aria-modal="true" aria-labelledby="o-confirm-title" aria-describedby="o-confirm-text">
      <button class="o-confirm__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <i class="o-confirm__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></i>
      <h3 id="o-confirm-title">Delete invoice 2043?</h3>
      <p id="o-confirm-text">It goes for good, with its PDF. Faisal's other invoices stay as they are.</p>
      <div class="o-confirm__item">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>
        <span><b>Invoice 2043</b>Faisal Alharbi, 9 Nov</span>
        <strong>860 SAR</strong>
      </div>
      <div class="o-confirm__btns">
        <button class="o-confirm__keep" type="button">Keep invoice</button>
        <button class="o-confirm__del" type="button">Delete invoice</button>
      </div>
    </div>
  </div>
</div>
```

## CSS
```css
.o-confirm { position: relative; padding: 32px; background: var(--o-backdrop); }
.o-confirm__page { display: grid; padding: 20px 22px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); color: var(--o-quiet); font-size: 14px; }
.o-confirm__head { display: flex; align-items: center; justify-content: space-between; padding-block-end: 14px; }
.o-confirm__head b { color: var(--o-text); font-family: var(--o-font-head); font-size: 20px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-confirm__head span { padding: 8px 16px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 13px; font-weight: 600; }
.o-confirm__row { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; padding-block: 13px; border-block-start: 1px solid var(--o-line); }
.o-confirm__row span:nth-child(2) { color: var(--o-text); }
.o-confirm__scrim { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; -webkit-backdrop-filter: blur(3px) brightness(0.72) saturate(120%); backdrop-filter: blur(3px) brightness(0.72) saturate(120%); }
.o-confirm__box { position: relative; display: grid; justify-items: start; gap: 8px; width: 100%; max-width: 400px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: color-mix(in srgb, var(--o-surface) 90%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 0 0 1px color-mix(in srgb, var(--o-text) 6%, transparent), 0 30px 60px -24px color-mix(in srgb, var(--o-text) 45%, transparent), var(--o-shadow); }
.o-confirm__x { position: absolute; inset-block-start: 14px; inset-inline-end: 14px; display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-confirm__x:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-confirm__x:active { transform: scale(0.94); }
.o-confirm__icon { display: grid; place-items: center; width: 44px; height: 44px; margin-block-end: 6px; border-radius: 50%; background: color-mix(in srgb, var(--o-bad) 14%, transparent); color: var(--o-bad); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-bad) 28%, transparent), 0 0 0 6px color-mix(in srgb, var(--o-bad) 7%, transparent), 0 0 24px -2px color-mix(in srgb, var(--o-bad) 40%, transparent); }
.o-confirm__box h3 { font-size: 19px; }
.o-confirm__box > p { color: var(--o-quiet); font-size: 14.5px; line-height: 1.55; text-wrap: pretty; }
.o-confirm__item { display: flex; align-items: center; gap: 12px; width: 100%; margin-block: 8px 6px; padding: 12px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-page) 70%, transparent); color: var(--o-quiet); font-size: 13px; }
.o-confirm__item span { display: grid; flex: 1; }
.o-confirm__item b { color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-confirm__item strong { color: var(--o-text); font-size: 14.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-confirm__btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; margin-block-start: 8px; }
.o-confirm__btns button { min-height: 44px; padding: 0 14px; border: 1px solid transparent; border-radius: var(--o-radius-btn); font: inherit; font-size: 14.5px; font-weight: 600; cursor: pointer; transition: transform 0.15s ease, background-color 0.2s ease, box-shadow 0.15s ease; }
.o-confirm__keep { border-color: color-mix(in srgb, var(--o-text) 14%, transparent); background: color-mix(in srgb, var(--o-text) 5%, transparent); color: var(--o-text); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 1px 2px color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-confirm__keep:hover { background: var(--o-surface); }
.o-confirm__del { background: var(--o-bad); color: var(--o-page); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-page) 30%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-bad) 80%, transparent); }
.o-confirm__del:hover { background: color-mix(in srgb, var(--o-bad) 90%, var(--o-text)); }
.o-confirm__btns button:hover { transform: translateY(-1px); }
.o-confirm__btns button:active { transform: translateY(1px); }
.o-confirm button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-confirm button { transition: none; } }
@container (max-width: 560px) {
  .o-confirm { padding: 16px 12px; }
  .o-confirm__page { padding: 16px 16px 160px; }
  .o-confirm__scrim { padding: 12px; }
  .o-confirm__box { padding: 20px; }
  .o-confirm__x { width: 44px; height: 44px; inset-block-start: 8px; inset-inline-end: 8px; }
}
```
