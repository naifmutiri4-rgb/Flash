# Toast stack — إشعارات متراكبة (`toast-stack`)

- **Category:** Alerts and toasts / التنبيهات (`alerts`)
- **About (EN):** Glass toasts that pile up like cards in the corner of the page and fan out into a list when you point at them. Use it for quick news after an action: sent, saved, updated.
- **الوصف (AR):** إشعارات من زجاج تتراكب مثل الأوراق في زاوية الصفحة، وتنفرد في قائمة لما تأشر عليها. استخدمها للأخبار السريعة بعد أي إجراء: انرسل، انحفظ، تحدّث.
- **Works with:** salla, zid
- **Goes well with:** `three-alerts`, `data-table`, `dialog-confirm`

## Prompt (EN)
A stack of toast notifications in the bottom end corner of an invoices page, for a sales and invoicing tool. Behind them, draw a calm bit of the page: a card titled "Invoices" with a "New invoice" button and five rows (invoice number, customer, amount, status).
Each toast is a rounded glass card 68px tall (see-through fill, blur behind, one-pixel light edge, soft shadow): a small icon in a soft circle, a bold one-line title, one quiet line under it (cut with an ellipsis if long), a small glass "Undo" pill and a round close button with an aria-label.
The newest toast ("Invoice 2041 sent", to noura@example.com) is in front. Two older ones ("Stock updated", "Daily sales report is ready") sit behind it, each moved up about 16px and scaled down a little (94%, then 88%), with their text hidden, so they peek out like a fanned pile of cards. When the pointer is over the pile, or the keyboard is inside it, the toasts slide apart into a neat column with 10px between them and the older ones' text fades in; easing about 350ms. Motion is off when reduced motion is on.
The list has an aria-label and live updates are announced politely. On a phone the stack spans the width with 12px on each side and the buttons are 44px.

## الـ Prompt (AR)
كومة إشعارات (toasts) في زاوية النهاية تحت في صفحة الفواتير، لبرنامج مبيعات وفواتير. وراها ارسم جزء هادي من الصفحة: بطاقة عنوانها «الفواتير» فيها زر «فاتورة جديدة» وخمس صفوف (رقم الفاتورة، العميل، المبلغ، الحالة).
كل إشعار بطاقة زجاج مدوّرة طولها 68px (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم): أيقونة صغيرة في دائرة ناعمة، وعنوان عريض بسطر واحد، وسطر هادي تحته (ينقص بثلاث نقاط إذا طال)، وحبّة زجاج صغيرة «تراجع»، وزر إغلاق دائري له aria-label.
آخر إشعار («أرسلنا الفاتورة 2041» على إيميل نورة) قدّام. واثنين أقدم («تحدّث المخزون»، «تقرير المبيعات اليومي جاهز») وراه، كل واحد مرفوع تقريباً 16px وأصغر شوي (94% وبعدها 88%) ونصه مخفي، فيطلّون مثل أوراق مفرودة. لما يكون المؤشر فوق الكومة، أو الكيبورد داخلها، الإشعارات تنفرد في عمود مرتب بينها 10px ويظهر نص القديمة بهدوء، بحركة تقريباً 350ms. الحركة توقف لما تكون الحركة مطفية.
القائمة لها aria-label، والتحديثات تنقال بهدوء لقارئ الشاشة. على الجوال الكومة تاخذ العرض مع 12px من كل جهة، والأزرار 44px.

## Why It Works (EN)
- Only the newest toast is readable, the older ones peek out behind it, so three bits of news take the room of one.
- Pointing at the pile spreads it out, so nothing is lost: the person decides when to look.
- "Undo" sits right in the toast, so a wrong tap is fixed in a second instead of a confirm box before every action.

## ليش يشتغل (AR)
- آخر إشعار بس هو اللي ينقرا، والأقدم يطلّون من وراه، فثلاث أخبار تاخذ مكان خبر واحد.
- لما تأشر على الكومة تنفرد، فما يضيع شي: الشخص يقرر متى يشوف.
- «تراجع» موجود داخل الإشعار، فالضغطة الغلط تتصلّح في ثانية بدل نافذة تأكيد قبل كل إجراء.

## HTML (AR — RTL)
```html
<div class="o-toasts">
  <div class="o-toasts__page" aria-hidden="true">
    <div class="o-toasts__head"><b>الفواتير</b><span class="o-toasts__new">فاتورة جديدة</span></div>
    <div class="o-toasts__row"><span>2041</span><span>نورة القحطاني</span><span>1,250 ر.س</span><i>مدفوعة</i></div>
    <div class="o-toasts__row"><span>2040</span><span>عمر الدوسري</span><span>449 ر.س</span><i>مدفوعة</i></div>
    <div class="o-toasts__row"><span>2039</span><span>ريم الزهراني</span><span>2,180 ر.س</span><i>معلّقة</i></div>
    <div class="o-toasts__row"><span>2038</span><span>خالد الشهري</span><span>329 ر.س</span><i>مدفوعة</i></div>
    <div class="o-toasts__row"><span>2037</span><span>سارة العتيبي</span><span>699 ر.س</span><i>مدفوعة</i></div>
  </div>
  <ol class="o-toasts__stack" aria-label="الإشعارات" aria-live="polite">
    <li class="o-toasts__toast">
      <i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
      <p><b>أرسلنا الفاتورة 2041</b><span>على إيميل نورة</span></p>
      <button class="o-toasts__undo" type="button">تراجع</button>
      <button class="o-toasts__x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>
    <li class="o-toasts__toast">
      <i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg></i>
      <p><b>تحدّث المخزون</b><span>مصباح نور: 24 في فرع العليا</span></p>
      <button class="o-toasts__undo" type="button">تراجع</button>
      <button class="o-toasts__x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>
    <li class="o-toasts__toast">
      <i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></i>
      <p><b>تقرير المبيعات اليومي جاهز</b><span>بعت اليوم بـ 12,400 ر.س</span></p>
      <button class="o-toasts__undo" type="button">افتح</button>
      <button class="o-toasts__x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>
  </ol>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-toasts">
  <div class="o-toasts__page" aria-hidden="true">
    <div class="o-toasts__head"><b>Invoices</b><span class="o-toasts__new">New invoice</span></div>
    <div class="o-toasts__row"><span>2041</span><span>Noura Alqahtani</span><span>1,250 SAR</span><i>Paid</i></div>
    <div class="o-toasts__row"><span>2040</span><span>Omar Aldossary</span><span>449 SAR</span><i>Paid</i></div>
    <div class="o-toasts__row"><span>2039</span><span>Reem Alzahrani</span><span>2,180 SAR</span><i>Pending</i></div>
    <div class="o-toasts__row"><span>2038</span><span>Khalid Alshehri</span><span>329 SAR</span><i>Paid</i></div>
    <div class="o-toasts__row"><span>2037</span><span>Sara Alotaibi</span><span>699 SAR</span><i>Paid</i></div>
  </div>
  <ol class="o-toasts__stack" aria-label="Notifications" aria-live="polite">
    <li class="o-toasts__toast">
      <i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
      <p><b>Invoice 2041 sent</b><span>To noura@example.com</span></p>
      <button class="o-toasts__undo" type="button">Undo</button>
      <button class="o-toasts__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>
    <li class="o-toasts__toast">
      <i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg></i>
      <p><b>Stock updated</b><span>Noor smart lamp: 24 in Olaya branch</span></p>
      <button class="o-toasts__undo" type="button">Undo</button>
      <button class="o-toasts__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>
    <li class="o-toasts__toast">
      <i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></i>
      <p><b>Daily sales report is ready</b><span>12,400 SAR sold today</span></p>
      <button class="o-toasts__undo" type="button">Open</button>
      <button class="o-toasts__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </li>
  </ol>
</div>
```

## CSS
```css
.o-toasts { position: relative; padding: 40px 40px 56px; background: var(--o-backdrop); }
.o-toasts__page { display: grid; padding: 20px 22px 12px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); color: var(--o-quiet); font-size: 13.5px; box-shadow: var(--o-shadow); }
.o-toasts__head { display: flex; align-items: center; justify-content: space-between; padding-block-end: 12px; }
.o-toasts__head b { color: var(--o-text); font-family: var(--o-font-head); font-size: 18px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-toasts__new { padding: 7px 14px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 13px; font-weight: 600; }
.o-toasts__row { display: grid; grid-template-columns: 52px minmax(0, 1fr) 96px 72px; align-items: center; gap: 12px; padding-block: 11px; border-block-start: 1px solid var(--o-line); }
.o-toasts__row span:nth-child(2) { color: var(--o-text); }
.o-toasts__row i { justify-self: end; padding: 2px 9px; border-radius: 999px; background: var(--o-soft); font-size: 12.5px; font-style: normal; }
.o-toasts__stack { position: absolute; inset-block-end: 32px; inset-inline-end: 24px; width: 360px; height: 224px; }
.o-toasts__toast { position: absolute; inset-inline: 0; inset-block-end: 0; display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 10px; height: 68px; padding-inline: 14px 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transform-origin: 50% 100%; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.35s ease; }
.o-toasts__toast:nth-child(1) { z-index: 3; }
.o-toasts__toast:nth-child(2) { z-index: 2; transform: translateY(-16px) scale(0.94); background: color-mix(in srgb, var(--o-surface) 82%, transparent); }
.o-toasts__toast:nth-child(3) { z-index: 1; transform: translateY(-31px) scale(0.88); background: color-mix(in srgb, var(--o-surface) 72%, transparent); }
.o-toasts__toast > * { transition: opacity 0.25s ease; }
.o-toasts__toast:nth-child(n+2) > * { opacity: 0; }
.o-toasts__stack:is(:hover, :focus-within) .o-toasts__toast:nth-child(2) { transform: translateY(-78px); background: var(--o-glass); }
.o-toasts__stack:is(:hover, :focus-within) .o-toasts__toast:nth-child(3) { transform: translateY(-156px); background: var(--o-glass); }
.o-toasts__stack:is(:hover, :focus-within) .o-toasts__toast > * { opacity: 1; }
.o-toasts__icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); box-shadow: inset 0 0 0 1px var(--o-edge); }
.o-toasts__toast:first-child .o-toasts__icon { background: color-mix(in srgb, var(--o-ok) 15%, transparent); color: var(--o-ok); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-ok) 28%, transparent); }
.o-toasts__toast p { display: grid; min-width: 0; line-height: 1.35; }
.o-toasts__toast p b, .o-toasts__toast p span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.o-toasts__toast p b { font-size: 14.5px; font-weight: 600; }
.o-toasts__toast p span { color: var(--o-quiet); font-size: 13px; }
.o-toasts__undo { min-height: 32px; padding: 0 12px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: color-mix(in srgb, var(--o-surface) 70%, transparent); color: var(--o-text); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); transition: background-color 0.2s ease, transform 0.15s ease; }
.o-toasts__undo:hover { background: var(--o-surface); }
.o-toasts__undo:active { transform: translateY(1px); }
.o-toasts__x { display: grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-toasts__x:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-toasts__x:active { transform: scale(0.94); }
.o-toasts button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-toasts__toast, .o-toasts__toast > *, .o-toasts button { transition: none; } }
@container (max-width: 560px) {
  .o-toasts { padding: 24px 12px 40px; }
  .o-toasts__page { padding: 16px 16px 8px; }
  .o-toasts__row { grid-template-columns: 40px minmax(0, 1fr) 72px; }
  .o-toasts__row i { display: none; }
  .o-toasts__stack { inset-inline: 12px; inset-block-end: 16px; width: auto; }
  .o-toasts__undo { min-height: 44px; padding: 0 14px; }
  .o-toasts__x { width: 44px; height: 44px; }
  .o-toasts__toast { padding-inline: 12px 2px; gap: 6px; }
}
```
