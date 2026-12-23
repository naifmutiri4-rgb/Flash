# نافذة تأكيد / Confirm dialog

نافذة تأكيد لحذف فاتورة في برنامج مبيعات وفواتير، معروضة وهي مفتوحة. وراها ارسم جزء من صفحة الفواتير (عنوان، وزر «فاتورة جديدة»، وكم صف فواتير). فوق الصفحة طبقة تضبّبها شوي وتعتّمها (backdrop blur مع إضاءة أقل، عشان تعتم في الفاتح والداكن).
في النص تطفو النافذة، عرضها تقريباً 400px، مدوّرة، من زجاج مطفي شبه صلب، بحافة ضو بعرض بكسل وظل ناعم عميق. زر إغلاق صغير في زاوية النهاية فوق. فوق: أيقونة سلة مهملات داخل دائرة ناعمة بلون المشكلة وعليها توهّج خفيف. بعدها العنوان «تحذف الفاتورة 2043؟» وسطر واحد: «بتنحذف نهائياً هي وملفها. باقي فواتير فيصل تبقى مثل ما هي.» بعدها بطاقة صغيرة توري الفاتورة نفسها: «فاتورة 2043»، «فيصل الحربي، 9 نوفمبر»، و«860 ر.س».
زرّين تحت بنفس الحجم جنب بعض: «خلّ الفاتورة» (هادي، زجاج بحافة ضو) و«احذف الفاتورة» معبّى بلون المشكلة، بخط ضو على حافته العلوية وظل ناعم بنفس اللون. الاثنين يرتفعون 1px وقت المرور وينزلون 1px وقت الضغط.
ابنها بعنصر dialog ينفتح من زر الحذف (أو popover attribute)، بـ role alertdialog، والعنوان هو اسمها، والكيبورد يوقف على «خلّ الفاتورة»، وEscape يقفّلها. على الجوال تاخذ العرض مع 12px من كل جهة والأزرار طولها 44px.

---

A confirm dialog for deleting an invoice in a sales and invoicing tool, shown open. Behind it draw a piece of the invoices page (a title, a "New invoice" button and a few rows of invoices). Over the page lies a scrim that blurs it a little and dims it (a backdrop blur with lowered brightness, so it darkens in light and dark).
In the middle floats the dialog, about 400px wide, rounded, in frosted glass that is almost solid, with a one-pixel light edge and a deep soft shadow. A small close button in the top end corner. At the top: a trash icon inside a soft circle tinted with the problem colour, with a faint glow. Then the title "Delete invoice 2043?" and one line: "It goes for good, with its PDF. Faisal's other invoices stay as they are." Then a small card showing the invoice itself: "Invoice 2043", "Faisal Alharbi, 9 Nov" and "860 SAR".
Two buttons at the bottom, same size side by side: "Keep invoice" (quiet, glass with a light edge) and "Delete invoice" filled with the problem colour, a light line on its top edge and a soft shadow of the same colour. Both lift 1px on hover and drop 1px on press.
Build it with a dialog element opened by the delete button (or the popover attribute), with role alertdialog, the title as its label, the keyboard landing on "Keep invoice", and Escape closing it. On a phone it spans the width with 12px on each side and the buttons are 44px tall.
