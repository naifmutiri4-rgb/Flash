# تلميح (Tooltip) / Tooltip

شريط أدوات من زجاج لفاتورة، في النص على خلفية ملوّنة ناعمة: في جهة البداية أيقونة مستند صغيرة و«فاتورة 2041»، وفاصل رفيع، وبعدها خمس أزرار أيقونات دائرية: تحميل PDF، طباعة، إرسال بالإيميل، نسخة، حذف. كل زر 40px (44px على الجوال)، له aria-label، وخلفية وقت المرور، ويصغر لـ 94% وقت الضغط، وحلقة تركيز واضحة. زر الحذف يصير بلون المشكلة وقت المرور.
كل زر فوقه تلميح: اسم صغير مدوّر على سطح الحبر (غامق في الثيمين) وكتابته فاتحة وحوله حافة ضو خفيفة، فيه اسم الزر وزرّه في الكيبورد داخل غطاء مفتاح صغير بإطار (D، P، E، ⌘D، ⌫)، وسهم صغير يأشر تحت على الزر. التلميح يظهر بهدوء ويرتفع 4px في تقريباً 150ms وقت المرور ووقت تركيز الكيبورد، وله role tooltip. اعرض تلميح «إرسال بالإيميل» مفتوح؛ ويختفي لما يكون المؤشر على زر ثاني.
خلّ التلميح في نص زرّه بطريقة تشتغل في الاتجاهين (مساحة أعرض من الزر من الجهتين، margin تلقائي، وعرض max-content). على الجوال يختفي «فاتورة 2041» والأزرار تكبر لـ 44px.

---

A glass toolbar for an invoice, centred on a soft coloured backdrop: on the start side a small document icon with "Invoice 2041", a thin divider, then five round icon buttons: Download PDF, Print, Send by email, Duplicate, Delete. Each button is 40px (44px on a phone), has an aria-label, a hover background, a press that scales it to 94%, and a clear focus ring. The delete button turns the problem colour on hover.
Each button has a tooltip above it: a small rounded label on the ink surface (dark in both themes) with light text and a faint light edge, the button's name and its keyboard key in a small outlined key cap (D, P, E, ⌘D, ⌫), and a little arrow pointing down at the button. The tip fades in and rises 4px in about 150ms on hover and on keyboard focus, and has role tooltip. Show the "Send by email" tip open; it hides while the pointer is on another button.
Centre the tip over its button in a way that works in both directions (a box wider than the button on both sides, auto margins, width max-content). On a phone the "Invoice 2041" label hides and the buttons grow to 44px.
