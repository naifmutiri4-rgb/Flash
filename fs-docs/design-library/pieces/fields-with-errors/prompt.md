# حقول مع تحقق / Input with validation

بطاقة نموذج صغيرة من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «بيانات متجرك» وتحته سطر هادي: «تطلع في كل فاتورة ترسلها».
ثلاث حقول نص طويلة (56px) بعناوين تطفو: العنوان داخل الحقل الفاضي مثل نص توضيحي، ولما يصير عليه التركيز أو فيه قيمة يصغر ويطفو لحافة الخانة العلوية. الحقل الأول «اسم المتجر» فيه «زاوية للتقنية المنزلية» وفي نهايته علامة صح خضراء صغيرة ترسم نفسها. الحقل الثاني «الإيميل» فيه «noura@example»: حدّه بلون الخطأ مع توهّج أحمر خفيف، ويهتز يمين ويسار مرة وحدة (حوالي 400ms)، وتحته سطر بأيقونة تنبيه يقول «كمّل آخر الإيميل، مثل noura@example.com». الحقل الثالث «الرقم الضريبي» هو اللي يتكتب فيه الحين: حدّه بلون الهوية مع حلقة توهّج ناعمة من لون الهوية واللون الثاني، وتحته تلميح «15 رقم، يبدأ وينتهي بـ 3» وفي آخره عدّاد «8/15».
زر معبّى بعرض البطاقة «احفظ البيانات» فوقه خط ضو، يرتفع 1px وقت المرور وينزل وقت الضغط.
استخدم :focus-within و:has() للعناوين الطايفة و:user-invalid للأخطاء الحقيقية. الاهتزاز وكل الانتقالات توقف لما تكون الحركة مطفية. على الجوال تاخذ البطاقة العرض كله.

---

A small form card made of glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. Heading "Your shop details", one quiet line under it: "These show on every invoice you send."
Three tall text fields (56px) with floating labels: the label sits inside the empty field like a placeholder, and when the field has focus or a value it shrinks and floats to the top edge of the box. Field one, "Shop name", holds "Zawiya Home Tech" and shows a small green tick at the end that draws itself. Field two, "Email", holds "noura@example": its border is the error colour with a faint red glow, it shakes sideways once (about 400ms), and under it a line with a warning icon says "Add the end of the address, like noura@example.com". Field three, "VAT number", is the one being typed in: its border turns the brand colour with a soft glow ring of the brand and accent colours, and under it a hint "15 digits, starts and ends with 3" with a "8/15" count at the end.
A full-width filled "Save details" button with a light line on its top edge, lifting 1px on hover and dropping on press.
Use :focus-within and :has() for the floating labels and :user-invalid for real errors. The shake and every transition stop when reduced motion is on. On a phone the card fills the width.
