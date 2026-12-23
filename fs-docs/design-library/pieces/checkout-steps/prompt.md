# خطوات الدفع / Checkout steps

شريط تقدّم للدفع في متجر أجهزة منزلية ذكية، على خلفية ملوّنة ناعمة.
أربع خطوات في صف بمسافات متساوية: السلة («3 منتجات»)، التوصيل («الرياض، اليوم»)، الدفع («مدى أو Apple Pay»)، تم («طلب 1042»). كل خطوة دائرة عرضها 40px وتحتها اسم الخطوة وتحته سطر تفصيل صغير.
خط رفيع يمشي بين مراكز الدوائر. جزء معبّى من الخط بلون الهوية يمشي من أول دائرة لين الحالية، وعند طرفه توهّج ناعم. لما تتغيّر الخطوة الحالية ينزلق التعبئة لها (انتقال العرض 400ms).
الدوائر اللي خلصت معبّاة بلون الهوية وترسم علامة صح (خط العلامة يتحرك وهو ينرسم). الدائرة الحالية عليها حلقة بلون الهوية ورقمها وتوهّج ناعم ينبض حولها. الدوائر الجاية عادية بحد رفيع ورقم هادي.
ابنِ الخطوات كـ radio (وحدة لكل خطوة) عشان كله يشتغل بـ CSS :has بدون سكربت؛ في المتجر الحقيقي الخطوات اللي خلصت بس هي اللي تنضغط.
تحت الخطوات بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل) فيها أيقونة شاحنة: «التوصيل لنورة القحطاني، العليا، الرياض» و«يوصل اليوم قبل 9 بالليل»، وحبّة صغيرة بإطار «غيّر» في جهة النهاية.
على الجوال تصغر الدوائر لـ 32px، وتختفي أسطر التفصيل، والرابط ينزل تحت النص في البطاقة.

---

A checkout progress bar for a home tech store, on a soft coloured backdrop.
Four steps in a row, evenly spaced: Cart ("3 items"), Delivery ("Riyadh, today"), Payment ("mada or Apple Pay"), Done ("Order 1042"). Each step is a round marker 40px wide with the step name under it and the small detail line under that.
A thin track runs between the markers' centres. A filled part of the track, in the brand colour, runs from the first marker to the current one, with a soft glow at its leading end. When the current step changes the fill slides to it (width transition, 400ms).
Done markers are filled with the brand colour and draw a tick (the tick's stroke animates in). The current marker has a brand ring, its number, and a soft pulsing glow around it. Upcoming markers are plain with a thin border and a quiet number.
Build the steps as radio inputs (one per step) so the whole thing works with CSS :has and no script; in a real store only done steps would be pressable.
Under the steps, a glass card (see-through fill, blur, one-pixel light edge) with a truck icon: "Delivering to Noura Alqahtani, Al Olaya, Riyadh" and "Arrives today by 9 pm", with a small outlined "Change" pill on the end side.
On a phone the markers shrink to 32px, the detail lines hide, and the card stacks its link under the text.
