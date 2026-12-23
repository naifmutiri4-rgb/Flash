# أزرار مقسّمة / Segmented control

بطاقة ملخّص مبيعات على خلفية ملوّنة ناعمة، وفي نصها أزرار مقسّمة (segmented control).
البطاقة سطح بحد رفيع وزوايا مدوّرة كبيرة. الرأس: «المبيعات» في جهة البداية، وفي جهة النهاية أزرار مقسّمة صغيرة بخيارين أيقونات (رسم بياني وجدول) والرسم البياني مختار.
تحته الأزرار المقسّمة الرئيسية بعرض البطاقة: مجرى غاير (لون خفيف بظل داخلي، شكل حبّة) فيه أربع خيارات متساوية: «اليوم»، «الأسبوع»، «الشهر»، «السنة». علامة زجاج (بلون السطح، حافة ضو بعرض بكسل، لمعة فوق وظل ناعم) تحت الخيار المختار، وتنزلق للخيار الجديد في حوالي 250ms بحركة ناعمة. اسم الخيار المختار بلون النص الأساسي وشبه عريض، والباقي هادية؛ والمرور على خيار يغمّق اسمه.
تحت الأزرار، مجموع الفترة المختارة كبير وثقيل: اليوم 1,820 ر.س، الأسبوع 12,400 ر.س، الشهر 48,900 ر.س، السنة 512,300 ر.س، وكل واحد معه حبّة تغيير خضراء صغيرة (+4%، +8%، +12%، +21%) و«مقارنة باللي قبلها» هادية. الأسبوع مختار.
بدون سكربت: الخيارات أزرار radio حقيقية، و:has(:checked) يحرّك العلامة ويعرض المجموع المطابق. بالعربي العلامة تنزلق من اليمين. على الجوال تبقى الأزرار صف واحد والخيارات طولها 44px. الحركة توقف لما تكون الحركة مطفية.

---

A sales summary card on a soft coloured backdrop, with a segmented control as its centre piece.
The card is a surface with a thin border and big rounded corners. Header: "Sales" on the start side, and on the end side a small two-option icon segmented control (a chart icon and a table icon) with the chart picked.
Under it the main segmented control, full width: a recessed track (a faint tint with an inner shadow, pill shaped) holding four equal options: "Today", "Week", "Month", "Year". A glass marker (surface colour, one-pixel light edge, light top highlight and a soft shadow) sits under the picked option and slides to a new one in about 250ms with a soft ease. The picked label is the main text colour and semibold, the others quiet; hovering an option darkens its label.
Under the control, the total for the picked range, big and heavy: Today 1,820 SAR, Week 12,400 SAR, Month 48,900 SAR, Year 512,300 SAR, each with a small green change pill (+4%, +8%, +12%, +21%) and a quiet "compared with the one before". Week is picked.
No script: the options are real radio buttons, and :has(:checked) moves the marker and shows the matching total. In Arabic the marker slides from the right. On a phone the control stays one row with 44px tall options. Motion stops when reduced motion is on.
