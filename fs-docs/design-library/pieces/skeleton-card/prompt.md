# هيكل التحميل (Skeleton) / Skeleton loader

هيكل تحميل (skeleton) لصفحة الفواتير في برنامج مبيعات وفواتير، داخل بطاقة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة.
داخلها قطع ناعمة مدوّرة مرسومة بلمسة خفيفة من لون النص، بشكل الصفحة الحقيقية: خط للعنوان وحبّة مكان زر «فاتورة جديدة»؛ صف من ثلاث بطاقات أرقام صغيرة، كل وحدة فيها خط قصير للاسم وخط أكبر للرقم؛ وبعدها ثلاث صفوف قائمة، كل صف فيه دائرة 36px (العميل)، وخطين (الاسم والتاريخ، الثاني أقصر)، وحبّة قصيرة في جهة النهاية (المبلغ).
شريط ضو ناعم يمر على كل القطع من جهة البداية لجهة النهاية كل 1.6 ثانية (الشريط من لون التوهّج اللي يبقى فاتح في الثيمين، عشان يفتّح القطعة في الفاتح والداكن). بالعربي يمر من اليمين. البطاقة عليها aria-busy true وفيها حالة مخفية «نحمّل الفواتير» لقارئ الشاشة. مرور الضو يوقف لما تكون الحركة مطفية.
على الجوال بطاقات الأرقام تصير اثنتين والصفوف تحافظ على شكلها.

---

A loading skeleton for an invoices page in a sales and invoicing tool, in a rounded glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop.
Inside, soft rounded blocks drawn with a faint tint of the text colour, in the shape of the real page: a title bar and a pill where the "New invoice" button will be; a row of three small stat tiles, each with a short label bar and a bigger number bar; then three list rows, each with a 36px circle (the customer), two bars (a name and a date, the second shorter) and a short pill on the end side (the amount).
A soft band of light sweeps across every block from the start side to the end side every 1.6 seconds (the band is made of the glow colour, which stays light in both themes, so it brightens the block in light and in dark). In Arabic it sweeps from the right. The card has aria-busy true and a hidden "Loading invoices" status for screen readers. The sweep stops under reduced motion.
On a phone the stat tiles become two and the rows keep their shape.
