# Sidebar — القائمة الجانبية (Sidebar) (`side-menu`)

- **Category:** Menus and paths / القوائم والمسارات (`menus`)
- **About (EN):** An app sidebar in glass: the shop and branch at the top, a search with its shortcut, two labelled sections with counts, a lamp on the page you are on, and the signed-in person at the bottom. Use it as the frame of a dashboard.
- **الوصف (AR):** قائمة جانبية من زجاج: المتجر والفرع فوق، وبحث مع اختصاره، وقسمين بعناوين وأعداد، ولمبة فوق الصفحة اللي أنت فيها، واللي داخل بحسابه تحت. استخدمها كإطار للوحة التحكم.
- **Works with:** salla, zid
- **Goes well with:** `stat-cards`, `data-table`, `settings-switches`

## Prompt (EN)
An app sidebar for a sales and invoicing tool called Sijill, shown beside a quiet bit of its invoices page, on a soft coloured backdrop.
The sidebar is a 260px rounded glass panel (see-through fill, blur behind, one-pixel light edge, soft shadow). From top to bottom:
1. A branch switcher button: a small logo mark, "Sijill" in bold with "Olaya branch" quiet under it, and an up-down chevron icon on the end side.
2. A search field "Search" with a small key cap "⌘K" on the end side.
3. A small quiet section label "Main", then links with an icon each: Overview, Invoices (a count pill "12"), Customers, Stock (a small warning dot and "3 low" in a soft pill), Reports.
4. A section label "Settings", then Branches (count "3"), Team, Billing.
5. At the bottom, separated by a line: the signed-in person (initials in a circle, "Noura Alqahtani", "noura@example.com").
The current page ("Invoices") has a raised surface background with a one-pixel edge, its icon in the brand colour, and a short vertical bar of light on the start edge of the sidebar that glows softly, like a lamp. Links are 36px tall with a soft hover background and a clear focus ring. Use a nav with aria-label and aria-current page.
Next to the sidebar, the invoices page: a heading "Invoices", a line "12 waiting for payment", and a few soft rows. On a phone the page hides, the sidebar takes the full width and links are 44px tall.

## الـ Prompt (AR)
قائمة جانبية لبرنامج مبيعات وفواتير اسمه «سجل»، معروضة جنب جزء هادي من صفحة الفواتير، على خلفية ملوّنة ناعمة.
القائمة لوح زجاج مدوّر عرضه 260px (تعبئة شفافة، ضباب وراه، حافة ضو بعرض بكسل، وظل ناعم). من فوق لتحت:
1. زر مبدّل الفرع: علامة شعار صغيرة، و«سجل» بخط عريض وتحته «فرع العليا» هادي، وأيقونة سهمين فوق وتحت في جهة النهاية.
2. حقل بحث «ابحث» وفي جهة النهاية غطاء مفتاح صغير «⌘K».
3. عنوان قسم صغير هادي «الأساسية»، وبعده روابط كل واحد بأيقونة: نظرة عامة، الفواتير (حبّة عدد «12»)، العملاء، المخزون (نقطة تحذير صغيرة و«3 قليلة» في حبّة ناعمة)، التقارير.
4. عنوان قسم «الإعدادات»، وبعده الفروع (عدد «3»)، الفريق، الفوترة.
5. تحت، بعد خط فاصل: اللي داخل بحسابه (الحروف الأولى في دائرة، «نورة القحطاني»، «noura@example.com»).
الصفحة الحالية («الفواتير») لها خلفية سطح مرفوعة بحافة بكسل، وأيقونتها بلون الهوية، وخط ضو قصير عمودي على حافة البداية في القائمة يتوهّج بنعومة مثل اللمبة. الروابط طولها 36px ولها خلفية ناعمة وقت المرور وحلقة تركيز واضحة. استخدم nav لها aria-label، وaria-current page.
جنب القائمة صفحة الفواتير: عنوان «الفواتير»، وسطر «12 تنتظر الدفع»، وكم صف ناعم. على الجوال الصفحة تختفي، والقائمة تاخذ العرض كامل، والروابط طولها 44px.

## Why It Works (EN)
- The lamp and the lifted background on "Invoices" answer "where am I?" from across the room.
- Counts sit beside the items that need attention (12 unpaid invoices, 3 items low in stock), so the menu doubles as a to-do list.
- The branch switcher sits at the very top, because every number below it belongs to that branch.

## ليش يشتغل (AR)
- اللمبة والخلفية المرفوعة على «الفواتير» يجاوبون «وين أنا؟» من أول نظرة.
- الأعداد جنب العناصر اللي تحتاج انتباه (12 فاتورة ما اندفعت، و3 منتجات مخزونها قليل)، فالقائمة تصير قائمة مهام بعد.
- مبدّل الفرع فوق خالص، لأن كل رقم تحته تابع لهالفرع.

## HTML (AR — RTL)
```html
<div class="o-side">
  <aside class="o-side__bar">
    <a class="o-side__shop" href="#">
      <svg class="o-side__logo" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="7" fill="currentColor"/><path class="o-side__lines" d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5.5" stroke-width="1.8" stroke-linecap="round"/></svg>
      <span><b>سجل</b>فرع العليا</span>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4"/></svg>
    </a>
    <label class="o-side__search"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><input type="search" name="o-side-q" placeholder="ابحث"><kbd><span dir="ltr">⌘K</span></kbd></label>
    <nav class="o-side__nav" aria-label="قائمة سجل">
      <p class="o-side__label">الأساسية</p>
      <ul>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>نظرة عامة</a></li>
        <li><a href="#" aria-current="page"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>الفواتير<em>12</em></a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/></svg>العملاء</a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>المخزون<em class="o-side__low">3 قليلة</em></a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>التقارير</a></li>
      </ul>
      <p class="o-side__label">الإعدادات</p>
      <ul>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/></svg>الفروع<em>3</em></a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>الفريق</a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>الفوترة</a></li>
      </ul>
    </nav>
    <a class="o-side__me" href="#"><i aria-hidden="true">ن</i><span><b>نورة القحطاني</b>noura@example.com</span></a>
  </aside>
  <div class="o-side__main" aria-hidden="true">
    <h3>الفواتير</h3>
    <p>12 تنتظر الدفع</p>
    <div class="o-side__rows"><span></span><span></span><span></span><span></span><span></span></div>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-side">
  <aside class="o-side__bar">
    <a class="o-side__shop" href="#">
      <svg class="o-side__logo" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="7" fill="currentColor"/><path class="o-side__lines" d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5.5" stroke-width="1.8" stroke-linecap="round"/></svg>
      <span><b>Sijill</b>Olaya branch</span>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4"/></svg>
    </a>
    <label class="o-side__search"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><input type="search" name="o-side-q" placeholder="Search"><kbd><span dir="ltr">⌘K</span></kbd></label>
    <nav class="o-side__nav" aria-label="Sijill menu">
      <p class="o-side__label">Main</p>
      <ul>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>Overview</a></li>
        <li><a href="#" aria-current="page"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>Invoices<em>12</em></a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/></svg>Customers</a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>Stock<em class="o-side__low">3 low</em></a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>Reports</a></li>
      </ul>
      <p class="o-side__label">Settings</p>
      <ul>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/></svg>Branches<em>3</em></a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Team</a></li>
        <li><a href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>Billing</a></li>
      </ul>
    </nav>
    <a class="o-side__me" href="#"><i aria-hidden="true">NA</i><span><b>Noura Alqahtani</b>noura@example.com</span></a>
  </aside>
  <div class="o-side__main" aria-hidden="true">
    <h3>Invoices</h3>
    <p>12 waiting for payment</p>
    <div class="o-side__rows"><span></span><span></span><span></span><span></span><span></span></div>
  </div>
</div>
```

## CSS
```css
.o-side { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 20px; padding: 28px; background: var(--o-backdrop); }
.o-side__bar { display: flex; flex-direction: column; gap: 12px; padding: 12px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-side__shop { display: flex; align-items: center; gap: 10px; padding: 6px; border-radius: var(--o-radius-m); color: var(--o-quiet); transition: background-color 0.2s ease; }
.o-side__shop:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); }
.o-side__logo { color: var(--o-text); }
.o-side__lines { stroke: var(--o-page); fill: none; }
.o-side__shop span { display: grid; flex: 1; font-size: 12.5px; line-height: 1.3; }
.o-side__shop b { color: var(--o-text); font-family: var(--o-font-head); font-size: 15px; font-weight: var(--o-head-weight); }
.o-side__search { display: flex; align-items: center; gap: 8px; min-height: 38px; padding-inline: 10px 6px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 55%, transparent); color: var(--o-quiet); }
.o-side__search:focus-within { border-color: color-mix(in srgb, var(--o-text) 40%, var(--o-line)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-brand) 14%, transparent); }
.o-side__search input { flex: 1; min-width: 0; padding: 0; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 14px; outline: none; }
.o-side__search input::placeholder { color: var(--o-quiet); }
.o-side kbd { padding: 2px 6px; border: 1px solid var(--o-line); border-radius: 6px; background: var(--o-surface); font-family: inherit; font-size: 11.5px; font-weight: 600; box-shadow: 0 1px 0 var(--o-line); }
.o-side__nav { display: grid; gap: 4px; }
.o-side__label { padding: 8px 10px 2px; color: var(--o-quiet); font-size: 12px; font-weight: 600; }
.o-side__nav ul { display: grid; gap: 2px; }
.o-side__nav a { position: relative; display: flex; align-items: center; gap: 10px; min-height: 36px; padding-inline: 10px 8px; border-radius: var(--o-radius-s); color: var(--o-quiet); font-size: 14px; font-weight: 500; transition: background-color 0.2s ease, color 0.2s ease; }
.o-side__nav a:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-text); }
.o-side__nav a[aria-current="page"] { background: var(--o-surface); color: var(--o-text); font-weight: 600; box-shadow: inset 0 0 0 1px var(--o-edge), 0 1px 3px color-mix(in srgb, var(--o-text) 10%, transparent); }
.o-side__nav a[aria-current="page"] svg { color: var(--o-brand); }
.o-side__nav a[aria-current="page"]::before { content: ""; position: absolute; inset-block: 9px; inset-inline-start: -13px; width: 3px; border-start-end-radius: 3px; border-end-end-radius: 3px; background: var(--o-brand); box-shadow: 0 0 10px 1px color-mix(in srgb, var(--o-brand) 60%, transparent), 0 0 22px 4px color-mix(in srgb, var(--o-brand) 22%, transparent); }
.o-side__nav em { margin-inline-start: auto; min-width: 22px; padding: 1px 7px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); font-size: 12px; font-style: normal; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.o-side__nav a[aria-current="page"] em { background: var(--o-brand); color: var(--o-on-brand); }
.o-side__nav .o-side__low { display: inline-flex; align-items: center; gap: 5px; background: color-mix(in srgb, var(--o-warn) 14%, transparent); color: var(--o-warn); }
.o-side__low::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; box-shadow: 0 0 6px currentColor; }
.o-side__me { display: flex; align-items: center; gap: 10px; margin-block-start: auto; padding: 12px 6px 4px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 12.5px; }
.o-side__me i { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, color-mix(in srgb, var(--o-accent) 45%, var(--o-surface)), color-mix(in srgb, var(--o-brand) 30%, var(--o-surface))); color: var(--o-text); font-size: 12.5px; font-style: normal; font-weight: 700; box-shadow: 0 0 0 2px var(--o-surface), 0 0 0 3px var(--o-edge); }
.o-side__me span { display: grid; min-width: 0; line-height: 1.35; }
.o-side__me b { color: var(--o-text); font-size: 13.5px; font-weight: 600; }
.o-side :where(a):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-side__main { align-self: start; display: grid; gap: 4px; padding: 26px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); }
.o-side__main h3 { font-size: 24px; }
.o-side__main p { color: var(--o-quiet); font-size: 14px; }
.o-side__rows { display: grid; gap: 10px; margin-block-start: 18px; }
.o-side__rows span { height: 44px; border-radius: var(--o-radius-m); background: linear-gradient(90deg, color-mix(in srgb, var(--o-text) 6%, transparent), color-mix(in srgb, var(--o-text) 3%, transparent)); }
@media (prefers-reduced-motion: reduce) { .o-side__nav a, .o-side__shop { transition: none; } }
@container (max-width: 600px) {
  .o-side { grid-template-columns: minmax(0, 1fr); padding: 16px 12px; }
  .o-side__main { display: none; }
  .o-side__nav a { min-height: 44px; }
  .o-side__search { min-height: 44px; }
}
```
