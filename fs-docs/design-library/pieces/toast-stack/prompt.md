# إشعارات متراكبة / Toast stack

كومة إشعارات (toasts) في زاوية النهاية تحت في صفحة الفواتير، لبرنامج مبيعات وفواتير. وراها ارسم جزء هادي من الصفحة: بطاقة عنوانها «الفواتير» فيها زر «فاتورة جديدة» وخمس صفوف (رقم الفاتورة، العميل، المبلغ، الحالة).
كل إشعار بطاقة زجاج مدوّرة طولها 68px (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم): أيقونة صغيرة في دائرة ناعمة، وعنوان عريض بسطر واحد، وسطر هادي تحته (ينقص بثلاث نقاط إذا طال)، وحبّة زجاج صغيرة «تراجع»، وزر إغلاق دائري له aria-label.
آخر إشعار («أرسلنا الفاتورة 2041» على إيميل نورة) قدّام. واثنين أقدم («تحدّث المخزون»، «تقرير المبيعات اليومي جاهز») وراه، كل واحد مرفوع تقريباً 16px وأصغر شوي (94% وبعدها 88%) ونصه مخفي، فيطلّون مثل أوراق مفرودة. لما يكون المؤشر فوق الكومة، أو الكيبورد داخلها، الإشعارات تنفرد في عمود مرتب بينها 10px ويظهر نص القديمة بهدوء، بحركة تقريباً 350ms. الحركة توقف لما تكون الحركة مطفية.
القائمة لها aria-label، والتحديثات تنقال بهدوء لقارئ الشاشة. على الجوال الكومة تاخذ العرض مع 12px من كل جهة، والأزرار 44px.

---

A stack of toast notifications in the bottom end corner of an invoices page, for a sales and invoicing tool. Behind them, draw a calm bit of the page: a card titled "Invoices" with a "New invoice" button and five rows (invoice number, customer, amount, status).
Each toast is a rounded glass card 68px tall (see-through fill, blur behind, one-pixel light edge, soft shadow): a small icon in a soft circle, a bold one-line title, one quiet line under it (cut with an ellipsis if long), a small glass "Undo" pill and a round close button with an aria-label.
The newest toast ("Invoice 2041 sent", to noura@example.com) is in front. Two older ones ("Stock updated", "Daily sales report is ready") sit behind it, each moved up about 16px and scaled down a little (94%, then 88%), with their text hidden, so they peek out like a fanned pile of cards. When the pointer is over the pile, or the keyboard is inside it, the toasts slide apart into a neat column with 10px between them and the older ones' text fades in; easing about 350ms. Motion is off when reduced motion is on.
The list has an aria-label and live updates are announced politely. On a phone the stack spans the width with 12px on each side and the buttons are 44px.
