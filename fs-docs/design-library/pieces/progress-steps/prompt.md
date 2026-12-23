# خطوات التقدّم / Progress steps

بطاقة إعداد لبرنامج مبيعات وفواتير، من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «جهّز متجرك» وفي جهة النهاية بهدوء «خلّصت 2 من 4».
تحته أربع خطوات في صف، كل وحدة دائرة 32px وتحتها اسمها: «بيانات المتجر»، «الضريبة والفواتير»، «أضف منتجاتك»، «ادعُ فريقك». الخطوات المخلّصة معبّاة بلون الهوية وفيها علامة صح تنرسم بنفسها (stroke-dashoffset). الخطوة الحالية («أضف منتجاتك») حولها حلقة بلون الهوية وهالة ناعمة تتنفّس على مهل، واسمها عريض. آخر خطوة دائرة هادية بإطار. خط يربط الدوائر من وراها؛ الجزء المعبّى منه (بلون الهوية) يكبر من البداية لين الخطوة الحالية لما تظهر البطاقة (تقريباً 700ms، ease-out).
تحت الخطوات صندوق ناعم للشغل اللي شغّال الحين: «نستورد المنتجات من Excel»، و«312 من 520» في جهة النهاية، وشريط مدوّر سماكته 8px معبّى 60% ويمر على الجزء المعبّى شريط ضو كل ثانيتين. استخدم role progressbar مع aria-valuenow، وقائمة مرتبة مع aria-current step للخطوات.
بالعربي كل شي يمشي من اليمين. كل الحركة توقف لما تكون الحركة مطفية. على الجوال الأسماء تصغر وتنكسر على سطرين تحت دوايرها.

---

A setup card for a sales and invoicing tool, in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. A heading "Set up your shop" with "2 of 4 done" quietly on the end side.
Under it, four steps in a row, each a 32px circle with a label under it: "Shop details", "VAT and e-invoices", "Add products", "Invite your team". Done steps are filled with the brand colour and show a tick that draws itself (stroke-dashoffset). The current step ("Add products") has a brand-coloured ring with a soft halo that breathes slowly, and its label is bold. The last step is a quiet outlined circle. A line joins the circles behind them; its filled part (brand colour) grows from the start to the current step when the card appears (about 700ms, ease-out).
Under the steps, a soft inset box for the job running now: "Importing products from Excel", "312 of 520" on the end side, and a 8px rounded bar filled to 60% with a band of light sliding across the filled part every 2 seconds. Use role progressbar with aria-valuenow, and an ordered list with aria-current step for the steps.
In Arabic everything runs from the right. All motion stops under reduced motion. On a phone the labels get smaller and wrap onto two lines under their circles.
