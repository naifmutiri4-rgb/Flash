# قائمة مهام متحركة / Animated checklist

بطاقة قائمة تجهيز من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «جهّز متجرك» وسطر هادي «خمس خطوات وسجل جاهز لأول بيعة».
تحته شريط من خمس قطع قصيرة مدوّرة، قطعة لكل خطوة؛ القطعة تضيء بلون الهوية مع توهّج ناعم لما تخلص خطوتها.
خمس سطور، كل واحد checkbox حقيقي داخل الـ label حقه: مربع مدوّر 24px واسم الخطوة وسطر هادي. وهو مختار: المربع يتعبّى بلون الهوية وينطّ شوي، وعلامة صح ترسم نفسها داخله (stroke-dashoffset، حوالي 300ms)، وخط رفيع ينرسم على اسم الخطوة من جهة البداية والنص يصير هادي.
الخطوات: «أضف بيانات متجرك» (خلصت)، «اربط فروعك» (خلصت)، «استورد منتجاتك» (خلصت)، «أرسل أول فاتورة / تاخذ دقيقة تقريباً» (ما خلصت، وهذا السطر هو اللي بعده: بخلفية معبّاة ناعمة وسهم في نهايته)، «ادعُ المحاسب حقك» (ما خلصت).
تحت: «3 من 5 خلصت»، والرقم عدّاد CSS للمربعات المختارة، فيتغيّر مع كل علامة.
بدون سكربت: :checked و:has() يضوّون القطع. بالعربي الخط على الكلام ينرسم من اليمين. الحركة توقف لما تكون الحركة مطفية. على الجوال تاخذ البطاقة العرض كله.

---

A setup checklist card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. Heading "Get your shop ready", a quiet line "Five steps and Sijill is ready for your first sale."
Under it a bar of five short rounded segments, one per step; a segment lights in the brand colour with a soft glow when its step is done.
Five rows, each a real checkbox inside its label: a 24px rounded box and the step name with one quiet line. Checked: the box fills with the brand colour and pops slightly, a tick draws itself inside it (stroke-dashoffset, about 300ms), and a thin line draws through the step name from the start side while the text turns quiet.
Steps: "Add your shop details" (done), "Connect your branches" (done), "Import your products" (done), "Send your first invoice / Takes about a minute" (not done, and this row is the next one: it has a soft filled background and an arrow at its end), "Invite your accountant" (not done).
At the bottom: "3 of 5 done", where the number is a CSS counter of the checked boxes, so it changes as people tick.
No script: :checked and :has() light the segments. In Arabic the line through the words draws from the right. Motion stops when reduced motion is on. On a phone the card fills the width.
