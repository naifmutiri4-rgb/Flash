# Data table — جدول بيانات (`data-table`)

- **Category:** Tables and lists / الجداول والقوائم (`tables`)
- **About (EN):** An invoices table with filter tabs that really filter, status pills, a selected row with a bar of light at its edge, a glass header that stays on top while you scroll, and a bulk action bar. Use it for any list people sort through every day: invoices, orders, customers.
- **الوصف (AR):** جدول فواتير فيه تبويبات فلترة تفلتر صدق، وحبوب حالة، وسطر مختار على حافته خط ضو، ورأس زجاج يبقى فوق وأنت تمرّر، وشريط إجراءات جماعية. استخدمه لأي قائمة يفرزها الناس كل يوم: فواتير، طلبات، عملاء.
- **Works with:** salla, zid
- **Goes well with:** `stat-cards`, `search-field`, `page-numbers`

## Prompt (EN)
An invoices table for a dashboard, on a soft coloured backdrop, inside a large rounded card (surface colour, thin border, soft shadow).
Top bar: "Invoices" with a quiet "48 this month", filter tabs in a recessed track ("All 48", "Paid 31", "Waiting 12", "Overdue 5", the picked one on a raised marker), and a filled "New invoice" button with a plus.
Under it, when a row is selected, a slim bar: "1 selected" with quiet buttons "Send reminder", "Download PDF" and "Mark as paid".
The table: a header row in glass (see-through fill, blur behind) that sticks to the top while the body scrolls, with small quiet labels: a select-all box, Invoice, Customer, Branch, Amount (end-aligned), Status, and an empty column for a more button.
Six rows, 56px tall: invoice number in semibold with its date quiet under it; the customer with a round initials avatar; the branch; the amount in SAR with even-width digits; a status pill with a dot ("Paid" good colour, "Waiting" heads-up colour, "Overdue" problem colour, "Draft" quiet); a round more button.
Rows: 2052 Faisal Alharbi, Olaya, 898.00, Paid. 2051 Noura Alqahtani, Al Khobar, 1,347.00, Waiting (selected). 2050 Omar Aldossary, Tahlia, 329.00, Overdue. 2049 Sara Alotaibi, Olaya, 2,196.00, Paid. 2048 Reem Alzahrani, Al Khobar, 549.00, Draft. 2047 Khalid Alshehri, Tahlia, 699.00, Paid.
Rows tint on hover. The selected row has a faint brand tint, a checked box and a 3px bar of light at its start edge.
Footer: "Showing 6 of 48" and previous and next arrow buttons (they point the other way in Arabic).
No script for the looks: the filter tabs and checkboxes are real inputs and :has() filters the rows and shows the selection bar. Sorting and paging need a script. On a phone the table scrolls sideways inside the card with the header still stuck on top, and the top bar wraps.

## الـ Prompt (AR)
جدول فواتير للوحة تحكم، على خلفية ملوّنة ناعمة، داخل بطاقة كبيرة مدوّرة (بلون السطح، حد رفيع، ظل ناعم).
الشريط العلوي: «الفواتير» ومعها «48 هالشهر» هادية، وتبويبات فلترة داخل مجرى غاير («الكل 48»، «مدفوعة 31»، «بانتظار الدفع 12»، «متأخرة 5»، والمختار على علامة مرفوعة)، وزر معبّى «فاتورة جديدة» بعلامة زائد.
تحته، لما يكون فيه سطر مختار، شريط نحيف: «1 مختار» مع أزرار هادية «أرسل تذكير»، «حمّل PDF»، و«اعتبرها مدفوعة».
الجدول: صف عناوين من زجاج (تعبئة شفافة، ضباب وراه) يلزق فوق والجسم يتمرّر، بعناوين صغيرة هادية: مربع تحديد الكل، الفاتورة، العميل، الفرع، المبلغ (على جهة النهاية)، الحالة، وعمود فاضي لزر المزيد.
ست سطور طولها 56px: رقم الفاتورة بخط شبه عريض وتحته التاريخ هادي؛ العميل مع صورة دائرية بالحروف الأولى؛ الفرع؛ المبلغ بالريال بأرقام بعرض ثابت؛ حبّة حالة بنقطة («مدفوعة» باللون الجيد، «بانتظار الدفع» بلون التنبيه، «متأخرة» بلون المشكلة، «مسودة» هادية)؛ وزر مزيد دائري.
السطور: 2052 فيصل الحربي، العليا، 898.00، مدفوعة. 2051 نورة القحطاني، الخبر، 1,347.00، بانتظار الدفع (مختار). 2050 عمر الدوسري، التحلية، 329.00، متأخرة. 2049 سارة العتيبي، العليا، 2,196.00، مدفوعة. 2048 ريم الزهراني، الخبر، 549.00، مسودة. 2047 خالد الشهري، التحلية، 699.00، مدفوعة.
السطور تتلوّن وقت المرور. السطر المختار بلون هوية خفيف ومربعه معلّم وعلى حافته اللي في البداية خط ضو 3px.
تحت: «يعرض 6 من 48» وزرين سهم للسابق والتالي (يأشرون للجهة الثانية بالعربي).
بدون سكربت للشكل: تبويبات الفلترة والمربعات حقول حقيقية و:has() يفلتر السطور ويطلّع شريط الاختيار. الترتيب والصفحات تحتاج سكربت. على الجوال الجدول يتمرّر للجنب داخل البطاقة والرأس لازق فوق، والشريط العلوي ينكسر.

## Why It Works (EN)
- Status is a pill with a dot and a word, so "Overdue" stands out by colour and still reads in black and white.
- Amounts line up on the end side with even-width digits, so the eye compares sizes down the column.
- Selecting a row lights it and brings up the actions for it, so the buttons appear only when they mean something.

## ليش يشتغل (AR)
- الحالة حبّة فيها نقطة وكلمة، فـ«متأخرة» تبرز باللون وتنقرأ حتى بالأبيض والأسود.
- المبالغ مصفوفة على جهة النهاية بأرقام بعرض ثابت، فالعين تقارن الأحجام نزولاً.
- اختيار سطر يضوّيه ويطلّع الإجراءات حقته، فالأزرار تطلع بس لما يكون لها معنى.

## HTML (AR — RTL)
```html
<section class="o-table">
  <div class="o-table__card">
    <div class="o-table__top">
      <h3>الفواتير <span>48 هالشهر</span></h3>
      <div class="o-table__filters" role="radiogroup" aria-label="فلتر حسب الحالة">
        <label class="o-table__fl o-table__fl--all"><input type="radio" name="o-table-f" checked>الكل <em>48</em></label>
        <label class="o-table__fl o-table__fl--paid"><input type="radio" name="o-table-f">مدفوعة <em>31</em></label>
        <label class="o-table__fl o-table__fl--wait"><input type="radio" name="o-table-f">بانتظار الدفع <em>12</em></label>
        <label class="o-table__fl o-table__fl--late"><input type="radio" name="o-table-f">متأخرة <em>5</em></label>
      </div>
      <a class="o-table__new" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>فاتورة جديدة</a>
    </div>
    <div class="o-table__bulk"><b>1 مختار</b><a href="#">أرسل تذكير</a><a href="#">حمّل PDF</a><a href="#">اعتبرها مدفوعة</a></div>
    <div class="o-table__scroll">
      <table>
        <thead>
          <tr><th class="o-table__pick"><input type="checkbox" aria-label="اختر الكل"></th><th>الفاتورة</th><th>العميل</th><th>الفرع</th><th class="o-table__num">المبلغ، ر.س</th><th>الحالة</th><th><span class="o-table__sr">الإجراءات</span></th></tr>
        </thead>
        <tbody>
          <tr class="is-paid"><td class="o-table__pick"><input type="checkbox" aria-label="اختر فاتورة 2052"></td><td><b>2052</b><small>12 نوفمبر</small></td><td><span class="o-table__who"><i>فح</i>فيصل الحربي</span></td><td>العليا</td><td class="o-table__num">898.00</td><td><span class="o-table__st">مدفوعة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-wait"><td class="o-table__pick"><input type="checkbox" checked aria-label="اختر فاتورة 2051"></td><td><b>2051</b><small>12 نوفمبر</small></td><td><span class="o-table__who"><i>نق</i>نورة القحطاني</span></td><td>الخبر</td><td class="o-table__num">1,347.00</td><td><span class="o-table__st">بانتظار الدفع</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-late"><td class="o-table__pick"><input type="checkbox" aria-label="اختر فاتورة 2050"></td><td><b>2050</b><small>9 نوفمبر</small></td><td><span class="o-table__who"><i>عد</i>عمر الدوسري</span></td><td>التحلية</td><td class="o-table__num">329.00</td><td><span class="o-table__st">متأخرة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-paid"><td class="o-table__pick"><input type="checkbox" aria-label="اختر فاتورة 2049"></td><td><b>2049</b><small>8 نوفمبر</small></td><td><span class="o-table__who"><i>سع</i>سارة العتيبي</span></td><td>العليا</td><td class="o-table__num">2,196.00</td><td><span class="o-table__st">مدفوعة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-draft"><td class="o-table__pick"><input type="checkbox" aria-label="اختر فاتورة 2048"></td><td><b>2048</b><small>8 نوفمبر</small></td><td><span class="o-table__who"><i>رز</i>ريم الزهراني</span></td><td>الخبر</td><td class="o-table__num">549.00</td><td><span class="o-table__st">مسودة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-paid"><td class="o-table__pick"><input type="checkbox" aria-label="اختر فاتورة 2047"></td><td><b>2047</b><small>7 نوفمبر</small></td><td><span class="o-table__who"><i>خش</i>خالد الشهري</span></td><td>التحلية</td><td class="o-table__num">699.00</td><td><span class="o-table__st">مدفوعة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
        </tbody>
      </table>
    </div>
    <div class="o-table__foot">
      <p>يعرض 6 من 48</p>
      <div><a href="#" aria-label="الصفحة السابقة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a><a href="#" aria-label="الصفحة التالية"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></div>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-table">
  <div class="o-table__card">
    <div class="o-table__top">
      <h3>Invoices <span>48 this month</span></h3>
      <div class="o-table__filters" role="radiogroup" aria-label="Filter by status">
        <label class="o-table__fl o-table__fl--all"><input type="radio" name="o-table-f" checked>All <em>48</em></label>
        <label class="o-table__fl o-table__fl--paid"><input type="radio" name="o-table-f">Paid <em>31</em></label>
        <label class="o-table__fl o-table__fl--wait"><input type="radio" name="o-table-f">Waiting <em>12</em></label>
        <label class="o-table__fl o-table__fl--late"><input type="radio" name="o-table-f">Overdue <em>5</em></label>
      </div>
      <a class="o-table__new" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New invoice</a>
    </div>
    <div class="o-table__bulk"><b>1 selected</b><a href="#">Send reminder</a><a href="#">Download PDF</a><a href="#">Mark as paid</a></div>
    <div class="o-table__scroll">
      <table>
        <thead>
          <tr><th class="o-table__pick"><input type="checkbox" aria-label="Select all"></th><th>Invoice</th><th>Customer</th><th>Branch</th><th class="o-table__num">Amount, SAR</th><th>Status</th><th><span class="o-table__sr">Actions</span></th></tr>
        </thead>
        <tbody>
          <tr class="is-paid"><td class="o-table__pick"><input type="checkbox" aria-label="Select invoice 2052"></td><td><b>2052</b><small>12 Nov</small></td><td><span class="o-table__who"><i>FA</i>Faisal Alharbi</span></td><td>Olaya</td><td class="o-table__num">898.00</td><td><span class="o-table__st">Paid</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-wait"><td class="o-table__pick"><input type="checkbox" checked aria-label="Select invoice 2051"></td><td><b>2051</b><small>12 Nov</small></td><td><span class="o-table__who"><i>NA</i>Noura Alqahtani</span></td><td>Al Khobar</td><td class="o-table__num">1,347.00</td><td><span class="o-table__st">Waiting</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-late"><td class="o-table__pick"><input type="checkbox" aria-label="Select invoice 2050"></td><td><b>2050</b><small>9 Nov</small></td><td><span class="o-table__who"><i>OA</i>Omar Aldossary</span></td><td>Tahlia</td><td class="o-table__num">329.00</td><td><span class="o-table__st">Overdue</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-paid"><td class="o-table__pick"><input type="checkbox" aria-label="Select invoice 2049"></td><td><b>2049</b><small>8 Nov</small></td><td><span class="o-table__who"><i>SA</i>Sara Alotaibi</span></td><td>Olaya</td><td class="o-table__num">2,196.00</td><td><span class="o-table__st">Paid</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-draft"><td class="o-table__pick"><input type="checkbox" aria-label="Select invoice 2048"></td><td><b>2048</b><small>8 Nov</small></td><td><span class="o-table__who"><i>RZ</i>Reem Alzahrani</span></td><td>Al Khobar</td><td class="o-table__num">549.00</td><td><span class="o-table__st">Draft</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
          <tr class="is-paid"><td class="o-table__pick"><input type="checkbox" aria-label="Select invoice 2047"></td><td><b>2047</b><small>7 Nov</small></td><td><span class="o-table__who"><i>KA</i>Khalid Alshehri</span></td><td>Tahlia</td><td class="o-table__num">699.00</td><td><span class="o-table__st">Paid</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
        </tbody>
      </table>
    </div>
    <div class="o-table__foot">
      <p>Showing 6 of 48</p>
      <div><a href="#" aria-label="Previous page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a><a href="#" aria-label="Next page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></div>
    </div>
  </div>
</section>
```

## CSS
```css
.o-table { padding: 56px 40px; background: var(--o-backdrop); }
.o-table__card { max-width: 960px; margin: 0 auto; overflow: hidden; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); }
.o-table__top { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; padding: 18px 20px; }
.o-table__top h3 { display: flex; align-items: baseline; gap: 10px; margin-inline-end: auto; font-size: 20px; }
.o-table__top h3 span { color: var(--o-quiet); font-family: var(--o-font-body); font-size: 14px; font-weight: 400; letter-spacing: 0; }
.o-table__filters { display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 6%, transparent); box-shadow: inset 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent); }
.o-table__fl { position: relative; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; border-radius: 999px; color: var(--o-quiet); font-size: 13.5px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease; }
.o-table__fl input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-table__fl em { color: var(--o-quiet); font-size: 12px; font-style: normal; font-variant-numeric: tabular-nums; }
.o-table__fl:hover { color: var(--o-text); }
.o-table__fl:has(:checked) { background: var(--o-surface); color: var(--o-text); font-weight: 600; box-shadow: inset 0 0 0 1px var(--o-edge), 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-text) 35%, transparent); }
.o-table__fl:has(:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: 1px; }
.o-table__new { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 16px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 14px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-table__new:hover { transform: translateY(-1px); }
.o-table__new:active { transform: translateY(1px); }
.o-table__bulk { display: none; align-items: center; gap: 4px; margin: 0 12px 10px; padding: 6px 6px 6px 14px; border-radius: var(--o-radius-m); background: var(--o-text); color: var(--o-page); font-size: 13.5px; animation: o-table-in 0.2s ease-out; }
.o-table__bulk:dir(rtl) { padding: 6px 14px 6px 6px; }
.o-table__card:has(tbody :checked) .o-table__bulk { display: flex; }
.o-table__bulk b { margin-inline-end: auto; font-weight: 600; }
.o-table__bulk a { padding: 7px 12px; border-radius: calc(var(--o-radius-m) - 4px); font-weight: 500; transition: background-color 0.2s ease; }
.o-table__bulk a:hover { background: color-mix(in srgb, var(--o-page) 14%, transparent); }
.o-table__scroll { max-height: 440px; overflow: auto; border-block-start: 1px solid var(--o-line); }
.o-table table { width: 100%; min-width: 760px; border-collapse: separate; border-spacing: 0; font-size: 14.5px; }
.o-table th { position: sticky; inset-block-start: 0; z-index: 1; padding: 11px 12px; border-block-end: 1px solid var(--o-line); background: color-mix(in srgb, var(--o-surface) 72%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); color: var(--o-quiet); font-size: 12.5px; font-weight: 600; text-align: start; white-space: nowrap; }
.o-table td { height: 58px; padding: 8px 12px; border-block-end: 1px solid var(--o-line); white-space: nowrap; transition: background-color 0.15s ease; }
.o-table tbody tr:last-child td { border-block-end: 0; }
.o-table td b { display: block; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-table td small { color: var(--o-quiet); font-size: 12.5px; }
.o-table tbody tr:hover td { background: color-mix(in srgb, var(--o-text) 3%, transparent); }
.o-table tbody tr:has(:checked) td { background: color-mix(in srgb, var(--o-brand) 6%, var(--o-surface)); }
.o-table__pick { position: relative; width: 44px; padding-inline: 18px 6px !important; }
.o-table tbody tr:has(:checked) .o-table__pick::before { content: ""; position: absolute; inset-block: 10px; inset-inline-start: 0; width: 3px; border-radius: 0 3px 3px 0; background: var(--o-brand); box-shadow: 0 0 10px 1px color-mix(in srgb, var(--o-brand) 55%, transparent); }
.o-table tbody tr:has(:checked) .o-table__pick:dir(rtl)::before { border-radius: 3px 0 0 3px; }
.o-table input[type="checkbox"] { display: block; width: 18px; height: 18px; margin: 0; accent-color: var(--o-brand); cursor: pointer; }
.o-table input[type="checkbox"]:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-table__who { display: inline-flex; align-items: center; gap: 10px; font-weight: 500; }
.o-table__who i { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 11px; font-style: normal; font-weight: 700; }
.o-table__num { font-variant-numeric: tabular-nums; text-align: end !important; }
td.o-table__num { font-weight: 600; }
.o-table__st { --o-table-c: var(--o-quiet); display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 8px; border-radius: 999px; background: color-mix(in srgb, var(--o-table-c) 12%, transparent); color: var(--o-table-c); font-size: 12.5px; font-weight: 600; }
.o-table__st::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.is-paid .o-table__st { --o-table-c: var(--o-ok); }
.is-wait .o-table__st { --o-table-c: var(--o-warn); }
.is-late .o-table__st { --o-table-c: var(--o-bad); }
.o-table__more { display: grid; place-items: center; width: 34px; height: 34px; margin-inline-start: auto; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.15s ease, transform 0.15s ease; }
.o-table__more:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-table__more:active { transform: scale(0.94); }
.o-table__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.o-table__card:has(.o-table__fl--paid :checked) tbody tr:not(.is-paid), .o-table__card:has(.o-table__fl--wait :checked) tbody tr:not(.is-wait), .o-table__card:has(.o-table__fl--late :checked) tbody tr:not(.is-late) { display: none; }
.o-table__foot { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 13.5px; }
.o-table__foot div { display: flex; gap: 6px; }
.o-table__foot a { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--o-line); border-radius: 50%; color: var(--o-text); transition: background-color 0.15s ease, transform 0.15s ease; }
.o-table__foot a:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); }
.o-table__foot a:active { transform: scale(0.94); }
.o-table__foot a:dir(rtl) svg { transform: scaleX(-1); }
.o-table a:focus-visible, .o-table button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@keyframes o-table-in { from { opacity: 0; translate: 0 -4px; } }
@media (prefers-reduced-motion: reduce) { .o-table__bulk { animation: none; } .o-table__fl, .o-table__new, .o-table__bulk a, .o-table td, .o-table input, .o-table__more, .o-table__foot a { transition: none; } }
@container (max-width: 720px) {
  .o-table { padding: 36px 12px; }
  .o-table__top { padding: 16px 14px; }
  .o-table__filters { order: 3; width: 100%; overflow-x: auto; scrollbar-width: none; }
  .o-table__bulk a:nth-of-type(n+2) { display: none; }
  .o-table__foot { padding: 10px 14px; }
  .o-table__foot a { width: 44px; height: 44px; }
}
```
