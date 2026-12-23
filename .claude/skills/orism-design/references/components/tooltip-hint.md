# Tooltip — تلميح (Tooltip) (`tooltip-hint`)

- **Category:** Dialogs and tips / النوافذ والتلميحات (`overlays`)
- **About (EN):** Small dark tips that name an icon button and its keyboard key, on a glass toolbar. Use them wherever a button is only an icon.
- **الوصف (AR):** تلميحات صغيرة غامقة تسمّي زر الأيقونة وزرّه في الكيبورد، على شريط أدوات من زجاج. استخدمها في أي مكان فيه زر أيقونة بس.
- **Works with:** salla, zid
- **Goes well with:** `dropdown-menu`, `dialog-confirm`, `arrow-buttons`

## Prompt (EN)
A glass toolbar for an invoice, centred on a soft coloured backdrop: on the start side a small document icon with "Invoice 2041", a thin divider, then five round icon buttons: Download PDF, Print, Send by email, Duplicate, Delete. Each button is 40px (44px on a phone), has an aria-label, a hover background, a press that scales it to 94%, and a clear focus ring. The delete button turns the problem colour on hover.
Each button has a tooltip above it: a small rounded label on the ink surface (dark in both themes) with light text and a faint light edge, the button's name and its keyboard key in a small outlined key cap (D, P, E, ⌘D, ⌫), and a little arrow pointing down at the button. The tip fades in and rises 4px in about 150ms on hover and on keyboard focus, and has role tooltip. Show the "Send by email" tip open; it hides while the pointer is on another button.
Centre the tip over its button in a way that works in both directions (a box wider than the button on both sides, auto margins, width max-content). On a phone the "Invoice 2041" label hides and the buttons grow to 44px.

## الـ Prompt (AR)
شريط أدوات من زجاج لفاتورة، في النص على خلفية ملوّنة ناعمة: في جهة البداية أيقونة مستند صغيرة و«فاتورة 2041»، وفاصل رفيع، وبعدها خمس أزرار أيقونات دائرية: تحميل PDF، طباعة، إرسال بالإيميل، نسخة، حذف. كل زر 40px (44px على الجوال)، له aria-label، وخلفية وقت المرور، ويصغر لـ 94% وقت الضغط، وحلقة تركيز واضحة. زر الحذف يصير بلون المشكلة وقت المرور.
كل زر فوقه تلميح: اسم صغير مدوّر على سطح الحبر (غامق في الثيمين) وكتابته فاتحة وحوله حافة ضو خفيفة، فيه اسم الزر وزرّه في الكيبورد داخل غطاء مفتاح صغير بإطار (D، P، E، ⌘D، ⌫)، وسهم صغير يأشر تحت على الزر. التلميح يظهر بهدوء ويرتفع 4px في تقريباً 150ms وقت المرور ووقت تركيز الكيبورد، وله role tooltip. اعرض تلميح «إرسال بالإيميل» مفتوح؛ ويختفي لما يكون المؤشر على زر ثاني.
خلّ التلميح في نص زرّه بطريقة تشتغل في الاتجاهين (مساحة أعرض من الزر من الجهتين، margin تلقائي، وعرض max-content). على الجوال يختفي «فاتورة 2041» والأزرار تكبر لـ 44px.

## Why It Works (EN)
- An icon saves room but not every icon is obvious; the tip gives its name the moment the pointer or the keyboard reaches it.
- The key beside the name teaches the shortcut while the person is using the button, the only time they care.
- The tip is a dark chip with a faint light edge in both themes, so it reads as a label floating above the page, not part of it.

## ليش يشتغل (AR)
- الأيقونة توفّر مكان بس مو كل أيقونة واضحة؛ التلميح يعطي اسمها أول ما يوصلها المؤشر أو الكيبورد.
- الزر اللي جنب الاسم يعلّم الاختصار وقت ما الشخص يستخدم الزر، الوقت الوحيد اللي يهمه فيه.
- التلميح قطعة غامقة بحافة ضو خفيفة في الثيمين، فيبان كأنه اسم طاير فوق الصفحة مو جزء منها.

## HTML (AR — RTL)
```html
<div class="o-tip">
  <div class="o-tip__bar" role="toolbar" aria-label="إجراءات الفاتورة">
    <span class="o-tip__doc"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>فاتورة 2041</span>
    <span class="o-tip__sep" aria-hidden="true"></span>
    <button class="o-tip__btn" type="button" aria-label="تحميل PDF"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span class="o-tip__tip" role="tooltip">تحميل PDF<kbd>D</kbd></span></button>
    <button class="o-tip__btn" type="button" aria-label="طباعة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg><span class="o-tip__tip" role="tooltip">طباعة<kbd>P</kbd></span></button>
    <button class="o-tip__btn is-shown" type="button" aria-label="إرسال بالإيميل"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg><span class="o-tip__tip" role="tooltip">إرسال بالإيميل<kbd>E</kbd></span></button>
    <button class="o-tip__btn" type="button" aria-label="نسخة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg><span class="o-tip__tip" role="tooltip">نسخة<kbd><span dir="ltr">⌘D</span></kbd></span></button>
    <button class="o-tip__btn o-tip__btn--bad" type="button" aria-label="حذف"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg><span class="o-tip__tip" role="tooltip">حذف<kbd>⌫</kbd></span></button>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-tip">
  <div class="o-tip__bar" role="toolbar" aria-label="Invoice actions">
    <span class="o-tip__doc"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>Invoice 2041</span>
    <span class="o-tip__sep" aria-hidden="true"></span>
    <button class="o-tip__btn" type="button" aria-label="Download PDF"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span class="o-tip__tip" role="tooltip">Download PDF<kbd>D</kbd></span></button>
    <button class="o-tip__btn" type="button" aria-label="Print"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/></svg><span class="o-tip__tip" role="tooltip">Print<kbd>P</kbd></span></button>
    <button class="o-tip__btn is-shown" type="button" aria-label="Send by email"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg><span class="o-tip__tip" role="tooltip">Send by email<kbd>E</kbd></span></button>
    <button class="o-tip__btn" type="button" aria-label="Duplicate"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg><span class="o-tip__tip" role="tooltip">Duplicate<kbd><span dir="ltr">⌘D</span></kbd></span></button>
    <button class="o-tip__btn o-tip__btn--bad" type="button" aria-label="Delete"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg><span class="o-tip__tip" role="tooltip">Delete<kbd>⌫</kbd></span></button>
  </div>
</div>
```

## CSS
```css
.o-tip { display: grid; place-items: center; padding: 104px 32px 64px; background: var(--o-backdrop); }
.o-tip__bar { display: flex; align-items: center; gap: 4px; padding: 6px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-tip__doc { display: inline-flex; align-items: center; gap: 8px; padding-inline: 12px 6px; font-size: 14px; font-weight: 600; white-space: nowrap; }
.o-tip__doc svg { color: var(--o-quiet); }
.o-tip__sep { width: 1px; height: 22px; margin-inline: 6px; background: var(--o-line); }
.o-tip__btn { position: relative; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-tip__btn:hover, .o-tip__btn:focus-visible, .o-tip__btn.is-shown { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-tip__btn:active { transform: scale(0.94); }
.o-tip__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-tip__btn--bad:hover, .o-tip__btn--bad:focus-visible { background: color-mix(in srgb, var(--o-bad) 13%, transparent); color: var(--o-bad); }
.o-tip__tip { position: absolute; inset-block-end: calc(100% + 12px); inset-inline: -100px; z-index: 2; display: flex; align-items: center; gap: 8px; width: max-content; margin-inline: auto; padding: 6px 6px 6px 10px; border-radius: 9px; background: var(--o-ink); color: var(--o-on-ink); font-size: 13px; font-weight: 500; line-height: 1.2; white-space: nowrap; box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--o-ink) 70%, transparent), 0 0 0 1px color-mix(in srgb, var(--o-on-ink) 14%, transparent), inset 0 1px 0 color-mix(in srgb, var(--o-on-ink) 12%, transparent); opacity: 0; translate: 0 4px; pointer-events: none; transition: opacity 0.15s ease, translate 0.15s ease; }
.o-tip__tip:dir(rtl) { padding: 6px 10px 6px 6px; }
.o-tip__tip::after { content: ""; position: absolute; inset-block-start: calc(100% - 4px); inset-inline: 0; width: 8px; height: 8px; margin-inline: auto; border-radius: 2px; background: inherit; rotate: 45deg; }
.o-tip__tip kbd { min-width: 20px; padding: 2px 5px; border: 1px solid color-mix(in srgb, var(--o-on-ink) 28%, transparent); border-radius: 5px; background: color-mix(in srgb, var(--o-on-ink) 10%, transparent); font-family: inherit; font-size: 11.5px; font-weight: 600; text-align: center; }
.o-tip__btn:hover .o-tip__tip, .o-tip__btn:focus-visible .o-tip__tip, .o-tip__btn.is-shown .o-tip__tip { opacity: 1; translate: 0 0; }
.o-tip__bar:has(.o-tip__btn:not(.is-shown):is(:hover, :focus-visible)) .is-shown:not(:hover, :focus-visible) { background: none; color: var(--o-quiet); }
.o-tip__bar:has(.o-tip__btn:not(.is-shown):is(:hover, :focus-visible)) .is-shown:not(:hover, :focus-visible) .o-tip__tip { opacity: 0; translate: 0 4px; }
@media (prefers-reduced-motion: reduce) { .o-tip__btn, .o-tip__tip { transition: none; } }
@container (max-width: 480px) {
  .o-tip { padding: 96px 12px 48px; }
  .o-tip__doc, .o-tip__sep { display: none; }
  .o-tip__btn { width: 44px; height: 44px; }
}
```
