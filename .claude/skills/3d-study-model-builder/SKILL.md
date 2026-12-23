---
name: 3d-study-model-builder
description: "Prompt, structure, and verify single-file Three.js / WebGL 3D study models for anatomy, mechanics, chemistry, and geography. Use when turning a spatial science, engineering, medical, or geography concept into an interactive browser 3D model. استخدمها لتحويل أي مفهوم مكاني في التشريح أو الميكانيكا أو الكيمياء أو الجغرافيا إلى مجسّم ثلاثي الأبعاد تفاعلي في المتصفح."
---

# 3D Study Model Builder — بناء مجسّمات دراسية ثلاثية الأبعاد

## EN

### When to trigger
Run this playbook whenever a textbook diagram falls flat in 2D—such as heart chambers, molecular orbital geometry, planetary orbits, tectonic plates, or mechanical linkages—and you want a clean interactive 3D study model that runs in any browser.

### Step-by-step protocol
1. **Write a spatial spec before generating code**: List the 5–8 anatomical/structural parts, relative proportions, color coding, motion/animation (e.g., blood flow, piston stroke, electron rotation), and 3 interactive controls (exploded view, cross-section cut, part inspector, or speed slider).
2. **Choose a clean single-file Three.js architecture**: Load `Three.js` + `OrbitControls` from an ES module CDN (or local bundle), render onto a full-viewport canvas with crisp lighting (`AmbientLight` + `DirectionalLight` + subtle rim light), and enable smooth damping + pinch-to-zoom for touchscreens.
3. **Build procedural geometry cleanly**: Group each named part in its own `THREE.Group` with `userData = { id, title, summary, facts }` so raycasting clicks highlight the exact part and open an uncluttered study card.
4. **Support interactive study modes**: Include at least:
   - **Inspect mode**: Click any part (or select from a compact list) to smoothly focus the camera and display its function.
   - **Exploded / Cutaway toggle**: Separate layers cleanly along outward vectors so hidden internal structures become visible.
   - **Quiz mode**: Highlight one unlabeled part and ask the student to identify it.
5. **Handle RTL/Arabic UI & performance**: Keep HUD panels compact and collapsible on 390px mobile screens, cap pixel ratio at `Math.min(window.devicePixelRatio, 2)`, dispose geometries on reset, and verify zero console errors.

### Anti-patterns to avoid
- Generating floating random primitives that don't resemble the real anatomy or geometry.
- Covering 60% of the canvas with cluttered permanent text boxes instead of clickable hotspots and a collapsible drawer.
- Forgetting mobile touch controls (`OrbitControls` + responsive canvas resize listener).

### Definition of Done
- [ ] Single self-contained HTML file opens locally with zero console errors.
- [ ] All 5–8 named parts accurately proportioned, clickable, and labeled clearly.
- [ ] Includes OrbitControls, Reset View, Exploded/Cutaway toggle, and Quiz or Study Card mode.
- [ ] Tested on desktop and 390px mobile with smooth 60fps rotation and clean HUD.

### Copy-paste starter prompt
```text
Build a single-file interactive Three.js 3D study model for: [topic, e.g., Human Heart / DNA Double Helix / Internal Combustion Engine].
1. First list the 6–8 key parts, relative positions, color key, and animation behavior.
2. Then output one complete self-contained index.html using Three.js ES modules + OrbitControls.
3. Include: clickable raycast inspection with study notes, Exploded View slider, Play/Pause animation, Reset Camera button, and a 5-question "Click the Part" quiz mode.
4. Keep the HUD clean, responsive at 390px, and capped at devicePixelRatio <= 2.
```

## AR

### متى تستخدمها
شغّل هذا الدليل كل ما تحس إن الرسم المسطّح في الكتاب ما يوصل الصورة—مثل حجرات القلب، هندسة الجزيئات الكيميائية، حركة الكواكب، الصفائح التكتونية، أو التروس الميكانيكية—وتبي مجسّماً ثلاثي الأبعاد تفاعلياً يشتغل مباشرة في المتصفح.

### خطوات التنفيذ
1. **اكتب مواصفات مكانية قبل الكود**: حدّد أهم 5 إلى 8 أجزاء في المجسّم، النسب التقريبية بينها، ترميز الألوان، نوع الحركة (مثل تدفق الدم أو حركة المكبس أو الدوران)، و3 أدوات تحكم تفاعلية (تفكيك الأجزاء، مقطع عرضي، شريط سرعة، أو وضع الاختبار).
2. **اعتمد بنية `Three.js` نظيفة في ملف واحد**: استدعِ `Three.js` مع `OrbitControls` عبر وحدات `ES Modules`، واضبط إضاءة متوازنة (`AmbientLight` + `DirectionalLight` + إضاءة حواف خفيفة)، وفعّل حركة الكاميرا السلسة (`damping`) ودعم اللمس للجوال.
3. **رتّب كل جزء في `THREE.Group` مستقل**: اربط بكل جزء `userData = { id, title, summary, facts }` عشان لما يضغط الطالب على أي جزء عبر الـ `Raycaster` يتظلّل الجزء فوراً وتظهر بطاقة شرحه.
4. **أضف أوضاع مذاكرة تفاعلية حقيقية**:
   - **وضع الفحص**: اضغط على أي جزء (أو اختره من القائمة) لتركّز الكاميرا عليه وتعرض وظيفته.
   - **وضع التفكيك أو المقطع العرضي**: فصل الطبقات بسلاسة للخارج عشان تظهر الأجزاء الداخلية المخفية.
   - **وضع الاختبار**: تظليل جزء بدون اسم وسؤال الطالب عن اسمه ووظيفته.
5. **اضبط الواجهة العربية والأداء**: اجعل لوحة التحكم خفيفة وقابلة للطي على شاشة `390px`، وحدّد كثافة البكسل عند `Math.min(window.devicePixelRatio, 2)`، وتأكد من عدم وجود أي أخطاء في الـ `Console`.

### أخطاء شائعة تجنّبها
- رسم أشكال هندسية عشوائية متناثرة ما تعكس التموضع العلمي الحقيقي للأجزاء.
- تغطية أغلب الشاشة بصناديق نص دائمة بدل نقاط تفاعلية ولوحة جانبية قابلة للإخفاء.
- نسيان استجابة تغيير حجم الشاشة (`resize`) أو تحكم اللمس على الجوال.

### قائمة التحقق قبل التسليم
- [ ] ملف `HTML` واحد مستقل يشتغل في المتصفح بدون أي أخطاء في الـ `Console`.
- [ ] الأجزاء الرئيسية (5–8) متناسقة النسب وقابلة للنقر وواضحة التسمية.
- [ ] يتضمن `OrbitControls`، زر إعادة ضبط الكاميرا، وضع التفكيك، وبطاقة شرح أو وضع اختبار.
- [ ] مجرّب على الكمبيوتر والجوال `390px` بحركة سلسة وواجهة مرتّبة.

### برومبت جاهز للنسخ
```text
ابنِ لي مجسّماً دراسياً تفاعلياً ثلاثي الأبعاد في ملف واحد باستخدام Three.js لموضوع: [الموضوع، مثلاً: القلب البشري / جزيء الـ DNA / محرك الاحتراق الداخلي].
1. أولاً: اذكر قائمة 6 إلى 8 أجزاء رئيسية ومواقعها النسبية وترميز الألوان والحركة.
2. ثانياً: اكتب ملف index.html كامل ومستقل يستخدم Three.js ES Modules و OrbitControls بواجهة عربية RTL مرتّبة.
3. أضف: النقر على الأجزاء مع بطاقة شرح، منزلق تفكيك الأجزاء (Exploded View)، تشغيل/إيقاف الحركة، زر إعادة الكاميرا، ووضع اختبار من 5 أسئلة "اضغط على الجزء الصحيح".
4. خلّ الواجهة متجاوبة على 390px مع ضبط devicePixelRatio بحد أقصى 2.
```
