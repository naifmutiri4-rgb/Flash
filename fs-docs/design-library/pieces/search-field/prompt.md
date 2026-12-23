# بحث مع اقتراحات / Search with suggestions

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

---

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
