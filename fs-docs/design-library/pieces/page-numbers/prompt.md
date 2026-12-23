# ترقيم الصفحات / Pagination

ترقيم صفحات لقائمة فواتير طويلة، في النص على خلفية ملوّنة ناعمة. فوق، سطر هادي واحد: «تعرض 21 إلى 40 من 468 فاتورة» والأرقام بلون النص.
تحته حبّة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) فيها: زر «السابق» دائري بسهم، وأرقام الصفحات من 1 لين 5 في دوائر 40px، و«…»، وآخر صفحة 24، وزر «التالي» دائري. الأسهم تأشر للجهة الثانية بالعربي.
الصفحة الحالية فوق دائرة معبّاة بلون الهوية (خط ضو على حافتها العلوية، وظل ملوّن ناعم) تنزلق لأي رقم ينختار في تقريباً 300ms بحركة ناعمة، بدل ما تنط. اعرض الصفحة 2 مختارة. باقي الأرقام لها خلفية ناعمة وقت المرور وحلقة تركيز واضحة.
في الموقع الحقيقي الأرقام روابط مع aria-current page داخل nav اسمها «ترقيم الصفحات»؛ وللعرض بدون سكربت تقدر تكون أزرار radio مصمّمة بـ :checked و:has(). على الجوال الدوائر تكبر لـ 44px، والصفحتين 4 و5 يختفون، والحبّة تبقى في سطر واحد.

---

Pagination for a long list of invoices, centred on a soft coloured backdrop. On top, one quiet line: "Showing 21 to 40 of 468 invoices" with the numbers in the text colour.
Under it, a rounded glass pill (see-through fill, blur behind, one-pixel light edge, soft shadow) holding: a round "previous" button with a chevron, page numbers 1 to 5 in 40px circles, a "…", the last page 24, and a round "next" button. Chevrons point the other way in Arabic.
The current page sits on a filled circle in the brand colour (light line on its top edge, soft coloured shadow) that slides to whichever number is picked in about 300ms with a soft ease, instead of jumping. Show page 2 picked. Other numbers have a soft hover background and a clear focus ring.
In a real site the numbers are links with aria-current page inside a nav labelled "Pagination"; for a no-script demo they can be radio buttons styled with :checked and :has(). On a phone the circles grow to 44px, pages 4 and 5 hide, and the pill still fits on one line.
