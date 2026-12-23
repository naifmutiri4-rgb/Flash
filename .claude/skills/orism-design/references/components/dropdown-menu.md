# Dropdown menu — قائمة منسدلة (`dropdown-menu`)

- **Category:** Menus and paths / القوائم والمسارات (`menus`)
- **About (EN):** A glass menu that opens under a row's "more" button: icons, keyboard keys, a divider, and the destructive item last in the problem colour. Use it for the actions on one row of a table or one card.
- **الوصف (AR):** قائمة من زجاج تنفتح تحت زر «المزيد» في صف: أيقونات، ومفاتيح كيبورد، وفاصل، والإجراء الخطر آخر شي بلون المشكلة. استخدمها لإجراءات صف واحد في جدول أو بطاقة وحدة.
- **Works with:** salla, zid
- **Goes well with:** `dialog-confirm`, `tooltip-hint`, `data-table`

## Prompt (EN)
A dropdown menu shown open, inside a small invoices table for a sales and invoicing tool, on a soft coloured backdrop. The table card has four rows (invoice number, customer, amount, a status badge, and a round "more" button with three dots on the end side). The second row (Invoice 2041, Noura Alqahtani, 1,250 SAR) is highlighted and its more button looks pressed.
Under that button, aligned to its end edge, a glass menu about 240px wide (see-through fill, blur behind, one-pixel light edge, soft shadow, rounded corners) overlaps the rows below. At the top a small quiet label "Invoice 2041". Then items, each 36px tall with a small icon, its name and its keyboard key on the end side in a small outlined key cap: Edit (E), Duplicate (⌘D), Download PDF (D), Send reminder (R). The item under the pointer has a soft filled background; show "Send reminder" in that state. A thin line, then "Delete invoice" with a trash icon and ⌫, in the problem colour, with a tinted background on hover.
Build it with details and summary (no script): the summary is the more button with an aria-label, the panel is the list. The menu fades and drops in about 150ms when it opens, with motion off under reduced motion. On a phone the table hides the status column, the more button is 44px and the menu items are 44px tall.

## الـ Prompt (AR)
قائمة منسدلة معروضة وهي مفتوحة، داخل جدول فواتير صغير لبرنامج مبيعات وفواتير، على خلفية ملوّنة ناعمة. بطاقة الجدول فيها أربع صفوف (رقم الفاتورة، العميل، المبلغ، شارة الحالة، وزر «المزيد» دائري بثلاث نقاط في جهة النهاية). الصف الثاني (فاتورة 2041، نورة القحطاني، 1,250 ر.س) مميّز وزر المزيد فيه شكله مضغوط.
تحت هذا الزر، على نفس حافة النهاية، قائمة من زجاج عرضها تقريباً 240px (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، ظل ناعم، وزوايا مدوّرة) فوق الصفوف اللي تحت. فوق اسم صغير هادي «فاتورة 2041». بعدها العناصر، كل واحد طوله 36px فيه أيقونة صغيرة واسمه ومفتاحه في الكيبورد بجهة النهاية داخل غطاء مفتاح صغير بإطار: عدّل (E)، نسخة (⌘D)، تحميل PDF (D)، أرسل تذكير (R). العنصر اللي تحت المؤشر له خلفية معبّاة ناعمة؛ اعرض «أرسل تذكير» بهالحالة. خط رفيع، وبعده «احذف الفاتورة» بأيقونة سلة و⌫، بلون المشكلة، وخلفية ملوّنة خفيفة وقت المرور.
ابنها بـ details وsummary (بدون سكربت): الـ summary هو زر المزيد وله aria-label، واللوح هو القائمة. القائمة تظهر وتنزل بهدوء في تقريباً 150ms لما تنفتح، والحركة توقف لما تكون مطفية. على الجوال الجدول يخفي عمود الحالة، وزر المزيد 44px، وعناصر القائمة طولها 44px.

## Why It Works (EN)
- The actions hide behind one button per row, so a table of fifty invoices stays calm and the actions are still one tap away.
- The menu says which invoice it belongs to at the top, so nobody deletes the wrong row.
- "Delete" sits last, under a line and in the problem colour, so it is never the thing a quick tap lands on.

## ليش يشتغل (AR)
- الإجراءات مخفية ورا زر واحد في كل صف، فجدول فيه خمسين فاتورة يبقى هادي والإجراءات على بعد ضغطة.
- القائمة تقول فوق لأي فاتورة هي، فما أحد يحذف الصف الغلط.
- «احذف» آخر شي، تحت خط وبلون المشكلة، فما تكون أبداً اللي تنضغط بالغلط من العجلة.

## HTML (AR — RTL)
```html
<div class="o-dd">
  <div class="o-dd__table">
    <div class="o-dd__row"><b>2042</b><span>سارة العتيبي</span><span>2,400 ر.س</span><i>معلّقة</i><button class="o-dd__more" type="button" aria-label="المزيد للفاتورة 2042"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>
    <div class="o-dd__row is-open"><b>2041</b><span>نورة القحطاني</span><span>1,250 ر.س</span><i>مدفوعة</i>
      <details class="o-dd__menu" open>
        <summary class="o-dd__more" aria-label="المزيد للفاتورة 2041"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></summary>
        <div class="o-dd__panel">
          <p class="o-dd__label">فاتورة 2041</p>
          <ul>
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>عدّل<kbd>E</kbd></a></li>
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>نسخة<kbd><span dir="ltr">⌘D</span></kbd></a></li>
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>تحميل PDF<kbd>D</kbd></a></li>
            <li><a class="is-active" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>أرسل تذكير<kbd>R</kbd></a></li>
          </ul>
          <ul class="o-dd__danger">
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>احذف الفاتورة<kbd>⌫</kbd></a></li>
          </ul>
        </div>
      </details>
    </div>
    <div class="o-dd__row"><b>2040</b><span>عمر الدوسري</span><span>449 ر.س</span><i>مدفوعة</i><button class="o-dd__more" type="button" aria-label="المزيد للفاتورة 2040"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>
    <div class="o-dd__row"><b>2039</b><span>ريم الزهراني</span><span>2,180 ر.س</span><i>مدفوعة</i><button class="o-dd__more" type="button" aria-label="المزيد للفاتورة 2039"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-dd">
  <div class="o-dd__table">
    <div class="o-dd__row"><b>2042</b><span>Sara Alotaibi</span><span>2,400 SAR</span><i>Pending</i><button class="o-dd__more" type="button" aria-label="More for invoice 2042"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>
    <div class="o-dd__row is-open"><b>2041</b><span>Noura Alqahtani</span><span>1,250 SAR</span><i>Paid</i>
      <details class="o-dd__menu" open>
        <summary class="o-dd__more" aria-label="More for invoice 2041"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></summary>
        <div class="o-dd__panel">
          <p class="o-dd__label">Invoice 2041</p>
          <ul>
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>Edit<kbd>E</kbd></a></li>
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>Duplicate<kbd><span dir="ltr">⌘D</span></kbd></a></li>
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Download PDF<kbd>D</kbd></a></li>
            <li><a class="is-active" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>Send reminder<kbd>R</kbd></a></li>
          </ul>
          <ul class="o-dd__danger">
            <li><a href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>Delete invoice<kbd>⌫</kbd></a></li>
          </ul>
        </div>
      </details>
    </div>
    <div class="o-dd__row"><b>2040</b><span>Omar Aldossary</span><span>449 SAR</span><i>Paid</i><button class="o-dd__more" type="button" aria-label="More for invoice 2040"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>
    <div class="o-dd__row"><b>2039</b><span>Reem Alzahrani</span><span>2,180 SAR</span><i>Paid</i><button class="o-dd__more" type="button" aria-label="More for invoice 2039"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button></div>
  </div>
</div>
```

## CSS
```css
.o-dd { padding: 48px 32px 136px; background: var(--o-backdrop); }
.o-dd__table { display: grid; max-width: 600px; margin-inline: auto; padding: 6px 10px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); font-size: 14px; }
.o-dd__row { position: relative; display: grid; grid-template-columns: 52px minmax(0, 1fr) 96px 84px 36px; align-items: center; gap: 12px; padding: 10px 8px; border-radius: var(--o-radius-m); color: var(--o-quiet); }
.o-dd__row + .o-dd__row { border-block-start: 1px solid var(--o-line); }
.o-dd__row.is-open { z-index: 2; background: color-mix(in srgb, var(--o-text) 4%, transparent); }
.o-dd__row b { color: var(--o-text); font-weight: 600; }
.o-dd__row span:nth-of-type(1) { color: var(--o-text); }
.o-dd__row span:nth-of-type(2) { font-variant-numeric: tabular-nums; }
.o-dd__row i { justify-self: start; padding: 3px 10px; border-radius: 999px; background: var(--o-soft); color: var(--o-text); font-size: 12.5px; font-style: normal; font-weight: 500; }
.o-dd__more { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 1px solid transparent; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; list-style: none; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-dd__more::-webkit-details-marker { display: none; }
.o-dd__more:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-dd__more:active { transform: scale(0.94); }
.o-dd__menu[open] .o-dd__more { border-color: var(--o-edge); background: var(--o-surface); color: var(--o-text); box-shadow: inset 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent); }
.o-dd :where(a, button, summary):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-dd__menu { position: relative; }
.o-dd__panel { position: absolute; inset-block-start: calc(100% + 8px); inset-inline-end: -4px; z-index: 3; width: 248px; padding: 6px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 24px 48px -20px color-mix(in srgb, var(--o-text) 40%, transparent), var(--o-shadow); animation: o-dd-in 0.16s ease-out; }
@keyframes o-dd-in { from { opacity: 0; translate: 0 -4px; } }
.o-dd__label { padding: 6px 10px 4px; color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-dd__panel a { display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 8px 0 10px; border-radius: var(--o-radius-s); color: var(--o-text); font-size: 14px; font-weight: 500; transition: background-color 0.15s ease; }
.o-dd__panel a:dir(rtl) { padding: 0 10px 0 8px; }
.o-dd__panel a svg { flex: none; color: var(--o-quiet); }
.o-dd__panel a:hover, .o-dd__panel a.is-active { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-dd__panel a:hover svg, .o-dd__panel a.is-active svg { color: var(--o-text); }
.o-dd__panel ul:not(.o-dd__danger) a.is-active { box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 50%, transparent); }
.o-dd__menu:has(.o-dd__panel a:hover) .is-active:not(:hover) { background: none; box-shadow: none; }
.o-dd__panel kbd { min-width: 22px; margin-inline-start: auto; padding: 2px 6px; border: 1px solid var(--o-line); border-radius: 6px; background: color-mix(in srgb, var(--o-surface) 60%, transparent); color: var(--o-quiet); font-family: inherit; font-size: 11.5px; font-weight: 600; text-align: center; box-shadow: 0 1px 0 var(--o-line); }
.o-dd__danger { margin-block-start: 6px; padding-block-start: 6px; border-block-start: 1px solid var(--o-line); }
.o-dd__danger a, .o-dd__danger a svg { color: var(--o-bad); }
.o-dd__danger a:hover { background: color-mix(in srgb, var(--o-bad) 12%, transparent); }
.o-dd__danger a:hover svg { color: var(--o-bad); }
.o-dd__danger kbd { color: var(--o-bad); border-color: color-mix(in srgb, var(--o-bad) 30%, transparent); box-shadow: none; }
@media (prefers-reduced-motion: reduce) { .o-dd__panel { animation: none; } .o-dd__more, .o-dd__panel a { transition: none; } }
@container (max-width: 520px) {
  .o-dd { padding: 32px 12px 168px; }
  .o-dd__table { padding: 4px 6px; }
  .o-dd__row { grid-template-columns: 44px minmax(0, 1fr) auto 44px; gap: 8px; padding: 6px; }
  .o-dd__row i { display: none; }
  .o-dd__more { width: 44px; height: 44px; }
  .o-dd__panel a { min-height: 44px; }
}
```
