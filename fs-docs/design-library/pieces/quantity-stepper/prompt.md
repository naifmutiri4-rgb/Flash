# عدّاد الكمية / Quantity stepper

عدّاد كمية لمتجر أجهزة منزلية ذكية، معروض داخل بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم) على خلفية ملوّنة ناعمة.
فوق: سطر المنتج، صورة صغيرة مدوّرة لشاحن على منصّة مضاءة ناعمة، و«شاحن طاقة 20,000 mAh» و«129 ر.س للحبة».
تحته العدّاد الرئيسي: حبّة فيها ظل داخلي ناعم، فيها زر ناقص دائري، والرقم «2» كبير بأرقام متساوية العرض، وزر زائد دائري. الزرين 44px، فوقهم خط ضو وتحتهم ظل صغير؛ وقت الضغط ينزلون 1px ويصغرون شوي (scale 0.94). الزائد معبّى بلون الهوية؛ والناقص سطح عادي. جنب العدّاد المجموع «258 ر.س» عريض.
تحت، عدّادين أصغر جنب بعض وتحت كل واحد عنوان هادي: «عند 1» يورّي أيقونة سلة مهملات مكان الناقص (aria-label «احذف»)؛ و«عند الحد» يورّي 5 والزائد باهت ومقفّل، وسطر صغير «5 لكل طلب».
كل زر له aria-label وحلقة تركيز واضحة. الزائد والناقص والمجموع يحتاجون كم سطر سكربت عشان يتغيّرون. على الجوال العدّادين الصغار ينرصون تحت بعض.

---

A quantity stepper for a home tech store, shown in a glass card (see-through fill, blur, one-pixel light edge, soft shadow) on a soft coloured backdrop.
Top: the product line, a small rounded picture of a power bank on a soft lit stage, "20,000 mAh Taqa power bank" and "129 SAR each".
Under it, the main stepper: a pill with a soft inner shadow holding a round minus button, the number "2" large and in tabular figures, and a round plus button. Both buttons are 44px, with a light line on their top edge and a small shadow; they drop 1px and shrink a little (scale 0.94) on press. The plus is filled with the brand colour; the minus is a plain surface. Beside the stepper, the line total "258 SAR" in bold.
Below, two smaller steppers side by side with a quiet caption each: "At 1" shows a bin icon in place of the minus (aria-label "Remove"); "At the limit" shows 5 with the plus faded and disabled, and a small line "5 per order".
Every button has an aria-label and a visible focus ring. The plus, minus and the total need a few lines of script to change. On a phone the two small steppers stack.
