# تقييم بالنجوم / Star rating

نموذج تقييم بالنجوم لمتجر أجهزة منزلية ذكية، داخل بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم) على خلفية ملوّنة ناعمة.
فوق: صورة منتج صغيرة مدوّرة (منصّة مضاءة ناعمة وسماعة مسطّحة)، والسؤال «وش رأيك في سماعة صدى؟» وسطر هادي «وصلت 6 نوفمبر».
في النص: خمس نجوم كبيرة (40px) مبنية على radio (من 1 لـ 5)، في المنتصف. النجوم مفرّغة لما تكون فاضية ومعبّاة بلون الهوية لما تشتغل. المرور على نجمة يعبّيها هي وكل اللي قبلها، وهالمعاينة تغلب الاختيار المحفوظ طول ما الماوس فوقها. النجوم المختارة عليها توهّج ناعم بلون الهوية، والنجمة اللي توك اخترتها تنط (تكبر وترجع، 250ms). تحت النجوم كلمة للتقييم تتغيّر مع الاختيار بـ CSS :has بدون سكربت: 1 «ما عجبتني»، 2 «تبي لها شغل»، 3 «عادية»، 4 «حلوة مرّة»، 5 «حبيتها». ورِّ 4 مختارة.
تحت: مربع نص «قل للمتسوّقين رأيك (لو تبي)» وزر واحد معبّى «أرسل التقييم» فوقه خط ضو، يرتفع وقت المرور وينزل وقت الضغط.
كل شي له حلقة تركيز واضحة؛ والأسهم في الكيبورد تتنقّل بين النجوم لأنها radio. على الجوال النجوم تبقى 40px والبطاقة تاخذ العرض كله.

---

A star rating form for a home tech store, in a glass card (see-through fill, blur, one-pixel light edge, soft shadow) on a soft coloured backdrop.
Top: a small rounded product picture (a soft lit stage with flat headphones), the question "How are your Sada headphones?" and a quiet line "Delivered 6 Nov".
Middle: five big stars (40px) built on radio inputs (1 to 5), centred. Stars are outlined when empty and filled with the brand colour when on. Hovering a star fills it and every star before it, and that preview wins over the saved choice while the pointer is there. The picked stars carry a soft glow of the brand colour, and the star you just picked pops (scale up and back, 250ms). Under the stars a word for the score changes with the choice using CSS :has, no script: 1 "Not for me", 2 "Could be better", 3 "It's fine", 4 "Really good", 5 "Love it". Show 4 picked.
Below: a text area "Tell other shoppers what you think (optional)" and one filled "Send review" button with a light line on its top edge, lifting on hover and dropping on press.
Everything has a visible focus ring; the arrow keys move between stars because they are radios. On a phone the stars stay 40px and the card fills the width.
