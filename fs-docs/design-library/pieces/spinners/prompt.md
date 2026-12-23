# مؤشرات التحميل / Loaders

عائلة من أربع مؤشرات تحميل، كل واحد على بطاقة زجاج صغيرة مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم)، في صف على خلفية ملوّنة ناعمة، وتحت كل واحد اسم قصير واستخدامه:
مدار («نزامن الفروع»): حلقة خفيفة 40px تدور حولها نقطة وحدة بلون الهوية بتوهّج ناعم، لفّة كل 1.2 ثانية.
نقاط («نحفظ»): ثلاث نقاط 8px ترتفع وتنوّر وحدة ورا الثانية.
حلقة («نحمّل التقرير»): حلقة 40px قوسها يتدرّج من شفاف للون الهوية (تدرّج conic مقصوص على شكل حلقة بقناع radial)، تلف لفّة كل ثانية.
شريط («نستورد المخزون»): مسار مدوّر سماكته 4px يمشي عليه جزء بلون الهوية من جهة البداية لجهة النهاية (من اليمين بالعربي).
تحت البطاقات، في النص، زر حبّة معبّى وهو مشغول: مؤشر الحلقة بلون كتابة الزر والكلام «نرسل الفاتورة»، مع aria-busy true وبنفس حجمه وهو فاضي.
كل مؤشر له role status أو aria-label لقارئ الشاشة. كل الحركة توقف لما تكون الحركة مطفية. على الجوال البطاقات تصير شبكة اثنين في اثنين.

---

A family of four loaders, each on its own small rounded glass tile (see-through fill, blur behind, one-pixel light edge, soft shadow), in a row on a soft coloured backdrop, with a short name and a use under each:
Orbit ("Syncing branches"): a faint 40px ring with one brand-coloured dot travelling round it with a soft glow, one turn every 1.2 seconds.
Dots ("Saving"): three 8px dots that rise and brighten one after another.
Ring ("Loading report"): a 40px ring whose arc fades from transparent to the brand colour (a conic gradient cut into a ring with a radial mask), turning once a second.
Bar ("Importing stock"): a 4px rounded track with a brand-coloured segment sliding across it, from the start side to the end side (from the right in Arabic).
Under the tiles, centred, a filled pill button in the busy state: the ring loader in the button's text colour and the words "Sending invoice", with aria-busy true and the same size as when idle.
Every loader has role status or an aria-label for screen readers. All motion stops under reduced motion. On a phone the tiles become a two by two grid.
