# شبكة Bento / Bento grid

قسم مزايا على شكل Bento لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة.
فوق في النص: حبّة زجاج صغيرة «المزايا» وعنوان «شاشة وحدة للمتجر كله».
تحته، شبكة من خمس بلاطات زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل، وزوايا مدوّرة كبيرة)، عرضها ست أعمدة:
الصف الأول: بلاطة كبيرة (أربع أعمدة) «تقرير المبيعات اليومي» فيها «12,400 ر.س» وقطعة «+8%» ورسم مساحة صغير للأسبوع مرسوم بـ SVG (خط بلون الهوية فوق تعبئة ناعمة بلون الـ accent، وأسماء الأيام تحته)؛ وجنبها بلاطة (عمودين) «الفواتير الإلكترونية» فيها بطاقة فاتورة صغيرة (فاتورة 2041، 1,240 ر.س، علامة QR) وشعاع ضو قصير يدور على حدّ البلاطة بدون توقف (تدرّج دائري conic على زاوية @property متحركة، عليه mask يخلّيه على الحد بس؛ ويوقف لما تكون الحركة مطفية).
الصف الثاني: ثلاث بلاطات متساوية (عمودين لكل وحدة): «تنبيهات المخزون» فيها سطرين تنبيه («سماعة صدى، باقي 3»، «مصباح نور، باقي 5») كل واحد بنقطة كهرمانية؛ «كل الفروع» فيها ثلاث أشرطة بأسمائها (العليا، الملقا، الخبر) ومبيعاتها؛ «العملاء» فيها صف دوائر حروف فوق بعض و«+1,240».
كل بلاطة: الرسمة فوق، بعدها عنوان عريض وسطر هادي. البلاطات ترتفع 2px وقت المرور.
على الجوال يصير كل شي عمود واحد، والبلاطة الكبيرة أول.

---

A bento features section for a software product called Sijill, on a soft coloured backdrop.
Centred on top: a small glass pill "Features" and a heading "One screen for the whole shop".
Under it, a grid of five glass tiles (see-through fill, blur behind, one-pixel light edge, large rounded corners), six columns wide:
Row one: a big tile (four columns) "Daily sales report" showing "12,400 SAR" with a "+8%" chip and a small area chart of the week drawn in SVG (a brand-coloured line over a soft accent fill, day labels underneath); next to it a tile (two columns) "E-invoices" with a small invoice card (Invoice 2041, 1,240 SAR, a QR mark) and a short beam of light that runs round the tile's border forever (a conic gradient on an animated @property angle, masked to the border; it stops when reduced motion is on).
Row two: three equal tiles (two columns each): "Stock alerts" with two alert rows ("Sada headphones, 3 left", "Noor smart lamp, 5 left") each with an amber dot; "Every branch" with three labelled bars (Olaya, Malqa, Khobar) and their sales; "Customers" with a row of overlapping round initials and "+1,240".
Each tile: the picture on top, then a bold title and one quiet line. Tiles lift 2px on hover.
On a phone everything becomes one column, big tile first.
