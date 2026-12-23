# Search with suggestions — بحث مع اقتراحات (`search-field`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** A search field shown open: the typed word glows in the field, recent searches sit as chips, and results come grouped with the matching word picked out. Use it as the one search box of a dashboard or a store.
- **الوصف (AR):** حقل بحث معروض وهو مفتوح: الكلمة المكتوبة في حقل متوهّج، وآخر عمليات البحث كحبوب، والنتايج مجمّعة والكلمة المطابقة بارزة فيها. استخدمه كمربع البحث الوحيد في لوحة تحكم أو متجر.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `data-table`, `side-menu`

## Prompt (EN)
A search field for a dashboard, shown open, centred on a soft coloured backdrop.
The field: 52px tall, rounded, glass (see-through fill, blur behind, one-pixel light edge), a search icon at the start, the typed word "Sada", and at the end a small key chip "⌘K". It has focus: brand-coloured border and a soft glow of the brand and accent colours.
Under it, 8px apart and the same width, a glass panel (the results listbox):
A "Recent" row of three small chips with a clock icon: "Invoice 2041", "Faisal Alharbi", "Daily sales report".
A "Products" group: "Sada wireless headphones" with a quiet "3 left in stock" under it, and an end hint "Enter" key chip; this row is the highlighted one, with a soft filled background and a short bar of light at its start edge.
An "Invoices" group: "Invoice 2052, 2 × Sada headphones" with "898 SAR, paid".
A "Reports" group: "Sada headphones sales, this month".
In every result the word "Sada" is picked out in bold with a faint highlight behind it. Each row has a small icon tile at its start.
A footer line in small quiet text with key chips: "↑↓ to move", "↵ to open", "esc to close".
Rows highlight on hover. Use role combobox on the field and listbox/option on the results. Wire the filtering and the arrow keys with a script. On a phone the panel fills the width and the key hints hide.

## الـ Prompt (AR)
حقل بحث للوحة تحكم، معروض وهو مفتوح، في نص خلفية ملوّنة ناعمة.
الحقل: طوله 52px، مدوّر، من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل)، أيقونة بحث في البداية، والكلمة المكتوبة «صدى»، وفي النهاية حبّة زر صغيرة «⌘K». عليه التركيز: حدّه بلون الهوية وحوله توهّج ناعم من لون الهوية واللون الثاني.
تحته، بفرق 8px وبنفس العرض، لوح زجاج (قائمة النتايج):
سطر «آخر بحث» فيه ثلاث حبوب صغيرة بأيقونة ساعة: «فاتورة 2041»، «فيصل الحربي»، «تقرير المبيعات اليومي».
مجموعة «المنتجات»: «سماعة صدى اللاسلكية» وتحتها «باقي 3 في المخزون» هادي، وفي النهاية حبّة زر «Enter»؛ هذا السطر هو المحدّد، بخلفية معبّاة ناعمة وخط ضو قصير على حافته اللي في البداية.
مجموعة «الفواتير»: «فاتورة 2052، 2 × سماعة صدى» مع «898 ر.س، مدفوعة».
مجموعة «التقارير»: «مبيعات سماعة صدى، هالشهر».
في كل نتيجة كلمة «صدى» بارزة بخط عريض وورا خلفية خفيفة. كل سطر في بدايته مربع أيقونة صغير.
سطر تحت بخط صغير هادي فيه حبوب أزرار: «↑↓ للتنقّل»، «↵ للفتح»، «esc للإغلاق».
السطور تتلوّن وقت المرور. استخدم role combobox على الحقل وlistbox/option على النتايج. اربط الفلترة والأسهم بسكربت. على الجوال ياخذ اللوح العرض كله وتختفي تلميحات الأزرار.

## Why It Works (EN)
- Results are grouped (products, invoices, reports), so people find the kind of thing they meant before reading every line.
- The matching word is picked out in each result, which shows why it came up and makes the list quick to scan.
- The ⌘K chip and the key hints at the bottom teach the shortcut without a tour, so regulars stop reaching for the mouse.

## ليش يشتغل (AR)
- النتايج مجمّعة (منتجات، فواتير، تقارير)، فالشخص يلقى النوع اللي يقصده قبل ما يقرأ كل سطر.
- الكلمة المطابقة بارزة في كل نتيجة، فيبان ليش طلعت والقائمة تنقرأ بسرعة.
- حبّة ⌘K وتلميحات الأزرار تحت تعلّم الاختصار بدون شرح، فاللي يستخدمونه كل يوم يتركون الماوس.

## HTML (AR — RTL)
```html
<div class="o-find">
  <div class="o-find__wrap">
    <label class="o-find__field">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="o-find-q" type="search" value="صدى" role="combobox" aria-expanded="true" aria-controls="o-find-list" aria-label="ابحث في الفواتير والمنتجات والتقارير">
      <kbd>⌘K</kbd>
    </label>
    <div class="o-find__panel">
      <p class="o-find__head">آخر بحث</p>
      <div class="o-find__recent">
        <a href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>فاتورة 2041</a>
        <a href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>فيصل الحربي</a>
        <a href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>تقرير المبيعات اليومي</a>
      </div>
      <ul id="o-find-list" role="listbox" aria-label="النتايج">
        <li class="o-find__group" role="presentation">المنتجات</li>
        <li class="o-find__opt" role="option" aria-selected="true"><span class="o-find__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="2"/><rect x="16" y="14" width="4.5" height="6.5" rx="2"/></svg></span><span class="o-find__txt"><b>سماعة <mark>صدى</mark> اللاسلكية</b><small>باقي 3 في المخزون</small></span><kbd>↵</kbd></li>
        <li class="o-find__group" role="presentation">الفواتير</li>
        <li class="o-find__opt" role="option" aria-selected="false"><span class="o-find__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg></span><span class="o-find__txt"><b>فاتورة 2052، 2 × سماعة <mark>صدى</mark></b><small>898 ر.س، مدفوعة</small></span></li>
        <li class="o-find__group" role="presentation">التقارير</li>
        <li class="o-find__opt" role="option" aria-selected="false"><span class="o-find__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><span class="o-find__txt"><b>مبيعات سماعة <mark>صدى</mark>، هالشهر</b><small>انباع 41، كانت 33</small></span></li>
      </ul>
      <p class="o-find__keys"><span><kbd>↑</kbd><kbd>↓</kbd> للتنقّل</span><span><kbd>↵</kbd> للفتح</span><span><kbd>esc</kbd> للإغلاق</span></p>
    </div>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-find">
  <div class="o-find__wrap">
    <label class="o-find__field">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="o-find-q" type="search" value="Sada" role="combobox" aria-expanded="true" aria-controls="o-find-list" aria-label="Search invoices, products and reports">
      <kbd>⌘K</kbd>
    </label>
    <div class="o-find__panel">
      <p class="o-find__head">Recent</p>
      <div class="o-find__recent">
        <a href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>Invoice 2041</a>
        <a href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>Faisal Alharbi</a>
        <a href="#"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>Daily sales report</a>
      </div>
      <ul id="o-find-list" role="listbox" aria-label="Results">
        <li class="o-find__group" role="presentation">Products</li>
        <li class="o-find__opt" role="option" aria-selected="true"><span class="o-find__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4.5" height="6.5" rx="2"/><rect x="16" y="14" width="4.5" height="6.5" rx="2"/></svg></span><span class="o-find__txt"><b><mark>Sada</mark> wireless headphones</b><small>3 left in stock</small></span><kbd>↵</kbd></li>
        <li class="o-find__group" role="presentation">Invoices</li>
        <li class="o-find__opt" role="option" aria-selected="false"><span class="o-find__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg></span><span class="o-find__txt"><b>Invoice 2052, 2 × <mark>Sada</mark> headphones</b><small>898 SAR, paid</small></span></li>
        <li class="o-find__group" role="presentation">Reports</li>
        <li class="o-find__opt" role="option" aria-selected="false"><span class="o-find__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><span class="o-find__txt"><b><mark>Sada</mark> headphones sales, this month</b><small>41 sold, up from 33</small></span></li>
      </ul>
      <p class="o-find__keys"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span><span><kbd>esc</kbd> to close</span></p>
    </div>
  </div>
</div>
```

## CSS
```css
.o-find { display: grid; place-items: start center; padding: 48px 32px 56px; background: var(--o-backdrop); }
.o-find__wrap { display: grid; gap: 8px; width: 100%; max-width: 520px; }
.o-find__field { display: flex; align-items: center; gap: 10px; height: 52px; padding-inline: 16px 10px; border: 1px solid var(--o-brand); border-radius: var(--o-radius-m); background: var(--o-glass); color: var(--o-quiet); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 10px 30px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); cursor: text; }
.o-find__field input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; background: none; color: var(--o-text); font-size: 16px; font-weight: 500; outline: none; -webkit-appearance: none; appearance: none; }
.o-find__field input::-webkit-search-cancel-button { display: none; }
.o-find kbd { display: inline-grid; place-items: center; min-width: 24px; height: 24px; padding-inline: 6px; border: 1px solid var(--o-line); border-radius: 6px; background: var(--o-surface); color: var(--o-quiet); font: 600 12px/1 var(--o-font-body); box-shadow: inset 0 -1px 0 var(--o-line); }
.o-find__panel { display: grid; gap: 4px; padding: 10px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-find__head, .o-find__group { padding: 8px 10px 4px; color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-find__recent { display: flex; flex-wrap: wrap; gap: 6px; padding: 2px 8px 8px; border-block-end: 1px solid var(--o-line); }
.o-find__recent a { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: color-mix(in srgb, var(--o-surface) 70%, transparent); color: var(--o-text); font-size: 13.5px; font-weight: 500; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-find__recent a svg { color: var(--o-quiet); }
.o-find__recent a:hover { background: var(--o-surface); }
.o-find__recent a:active { transform: scale(0.97); }
.o-find__recent a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-find__panel ul { display: grid; gap: 2px; }
.o-find__opt { position: relative; display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: var(--o-radius-m); cursor: pointer; transition: background-color 0.15s ease; }
.o-find__opt:hover { background: color-mix(in srgb, var(--o-text) 5%, transparent); }
.o-find__opt[aria-selected="true"] { background: color-mix(in srgb, var(--o-surface) 85%, transparent); box-shadow: 0 1px 2px color-mix(in srgb, var(--o-text) 10%, transparent), inset 0 0 0 1px var(--o-edge); }
.o-find__opt[aria-selected="true"]::before { content: ""; position: absolute; inset-inline-start: -1px; inset-block: 12px; width: 3px; border-radius: 3px; background: var(--o-brand); box-shadow: 0 0 10px 1px color-mix(in srgb, var(--o-brand) 50%, transparent); }
.o-find__ico { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: var(--o-radius-s); background: var(--o-soft); color: var(--o-brand); }
.o-find__txt { display: grid; flex: 1; min-width: 0; }
.o-find__txt b { overflow: hidden; font-size: 14.5px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.o-find__txt small { color: var(--o-quiet); font-size: 13px; }
.o-find mark { padding: 0 2px; border-radius: 4px; background: color-mix(in srgb, var(--o-accent) 22%, transparent); color: var(--o-text); font-weight: 700; }
.o-find__keys { display: flex; flex-wrap: wrap; gap: 16px; margin-block-start: 4px; padding: 10px 10px 4px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 12.5px; }
.o-find__keys span { display: inline-flex; align-items: center; gap: 4px; }
.o-find__keys kbd { min-width: 20px; height: 20px; padding-inline: 4px; font-size: 11px; }
@media (prefers-reduced-motion: reduce) { .o-find__recent a, .o-find__opt { transition: none; } }
@container (max-width: 480px) { .o-find { padding: 36px 16px 40px; } .o-find__keys, .o-find__opt kbd { display: none; } .o-find__opt { min-height: 52px; } .o-find__recent a { min-height: 36px; } }
```
