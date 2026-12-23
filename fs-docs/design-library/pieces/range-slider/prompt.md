# شريط تمرير / Range slider

بطاقة تنبيه مخزون من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. فوق سطر منتج: مربع صغير بأيقونة سماعة، و«سماعة صدى اللاسلكية»، وحبّة تنبيه «باقي 3».
بعدها عنوان «تنبيه المخزون» وشريط تمرير من 0 إلى 50 واقف على 15. الشريط طوله 8px ومدوّر؛ الجزء اللي قبل المقبض معبّى بتدرّج من لون الهوية للون الثاني مع توهّج ناعم، والباقي لون خفيف. المقبض كرة بيضا 26px بحافة ضو ونقطة صغيرة بلون الهوية في نصها وظل ناعم وحلقة خفيفة بلون الهوية؛ يكبر شوي وقت المرور والسحب. فوق المقبض فقاعة غامقة على شكل حبّة بذيل صغير تعرض القيمة وتمشي مع المقبض. تحت الشريط مقياس: 0، 10، 20، 30، 40، 50.
تحته جملة «نبّهني لما يوصل 15 أو أقل» والرقم عريض ويمشي مع الشريط، وبعدها سطر فيه «برسالة نصية لنورة» هادي وزر معبّى «احفظ».
بدون سكربت: القيمة تجي من مكان المقبض بـ view timeline مربوط بالتمرير ورقم @property يطلع بعدّاد CSS؛ والمتصفحات اللي ما تدعمه تعرض القيمة الأولى. الحقل نفسه هو حاوية التمرير (overflow hidden)؛ وفي صفحة من اليسار لليمين الـ keyframes تمشي من 50 لين 0، وفي صفحة من اليمين لليسار من 0 لين 50. بالعربي الشريط يمشي من اليمين لليسار والتعبئة تتبعه. على الجوال تاخذ البطاقة العرض كله.

---

A stock alert card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. At the top a product row: a small tile with a headphones icon, "Sada wireless headphones", and a heads-up pill "3 left".
Then the heading "Low stock alert" and a range slider from 0 to 50, set to 15. The track is 8px tall and round; the part before the thumb is filled with a gradient from the brand colour to the accent colour with a soft glow, the rest is a faint tint. The thumb is a 26px white knob with a light edge, a small brand dot in its middle, a soft shadow and a faint brand ring; it grows a little on hover and while dragging. A dark pill bubble with a small tail sits above the thumb and shows the value; it follows the thumb. Under the track a scale: 0, 10, 20, 30, 40, 50.
Under it the sentence "Warn me when it's down to 15 or fewer" with the number bold and following the slider, then a row with a quiet "By text message to Noura" and a filled "Save" button.
No script: the value comes from the thumb's position with a scroll-driven view timeline and an @property integer shown with a CSS counter; browsers without it show the starting value. The input itself is the scroll container (overflow hidden); in a left-to-right page the keyframes run from 50 down to 0, in a right-to-left page from 0 up to 50. In Arabic the slider runs right to left and the fill follows. On a phone the card fills the width.
