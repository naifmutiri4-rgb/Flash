# قائمة منسدلة / Select

بطاقة نموذج «فاتورة جديدة» على خلفية ملوّنة ناعمة، فيها قائمة اختيار مخصّصة معروضة وهي مفتوحة.
البطاقة (بلون السطح، بحد رفيع وزوايا مدوّرة كبيرة) فيها عنوان وثلاث حقول فوق بعض: «العميل» (قائمة مقفلة تعرض صورة دائرية بالحروف الأولى و«فيصل الحربي»)، و«الفرع» (المفتوحة)، و«تاريخ الاستحقاق» («30 نوفمبر 2026»)، وبعدها زر معبّى «أنشئ الفاتورة».
كل قائمة مربع طوله 52px فوقه عنوان، وفيه القيمة المختارة بأيقونة صغيرة، وسهم في النهاية. حقل «الفرع» المفتوح حدّه بلون الهوية مع توهّج ناعم من لون الهوية واللون الثاني، وسهمه مقلوب.
تحته، طايف فوق باقي النموذج، لوح زجاج (تعبئة شفافة، ضباب وراه فالحقول اللي تحته تتغبّش، حافة ضو بعرض بكسل، وظل ناعم) فيه ثلاث خيارات، كل واحد سطر فيه مربع أيقونة متجر صغير واسم الفرع وملاحظة هادية: «العليا، الرياض / الفرع الرئيسي»، «الخبر / فتح في مارس»، «التحلية، جدة / 2 على الكاشير». السطر المختار بتعبئة ناعمة وفي نهايته علامة صح ترسم نفسها؛ والسطور تتلوّن وقت المرور. فاصل وسطر أخير «أضف فرع» بأيقونة زائد.
مبنية بدون سكربت: details وsummary تفتحها وتقفلها، والخيارات أزرار radio حقيقية، والـ summary يعرض المختار باستخدام :has(). قل للوكيل يضيف الإغلاق بالضغط برّا وبزر Escape بسكربت صغير. على الجوال تاخذ القائمة عرض الحقل والسطور طولها 52px.

---

A "New invoice" form card on a soft coloured backdrop, with a custom select shown open.
The card (surface colour, thin border, big rounded corners) has a heading and three fields stacked: "Customer" (a closed select showing a round avatar with initials and "Faisal Alharbi"), "Branch" (the open one) and "Due date" ("30 Nov 2026"), then a filled "Create invoice" button.
Each select is a 52px box with a label above, the chosen value with a small icon, and a chevron at the end. The open "Branch" field has a brand-coloured border with a soft brand and accent glow, and its chevron is turned upside down.
Under it, floating over the rest of the form, a glass list (see-through fill, blur behind so the fields under it blur, one-pixel light edge, soft shadow) with three choices, each a row with a small store icon tile, the branch name and a quiet note: "Olaya, Riyadh / Main branch", "Al Khobar / Opened in March", "Tahlia, Jeddah / 2 people on the till". The picked row has a soft fill and a tick at its end that draws itself; rows highlight on hover. A divider and a last row "Add a branch" with a plus icon.
Built without a script: details and summary open and close it, the choices are real radio buttons, and the summary shows whichever is checked using :has(). Tell the agent to add closing on an outside click and the Escape key with a small script. On a phone the list fills the width of the field and rows are 52px tall.
