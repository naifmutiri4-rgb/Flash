---
name: plan-before-code
description: "Turn vague feature ideas into a crisp spec, file map, and test plan before touching a single line. Use before building a new feature, refactor, or multi-file change. استخدمها قبل بناء ميزة جديدة أو إعادة هيكلة أو تعديل عدة ملفات."
---

# Plan Before Code — خطّط قبل كتابة الكود

## EN

### When to trigger
Run this playbook whenever a request touches more than one file, changes a data contract, adds a new API route, or feels ambiguous enough that two engineers would build it differently.

### Step-by-step protocol
1. **Restate the goal in one sentence**: Write the exact user-visible outcome and explicitly list what is *out of scope* so scope creep stops before coding starts.
2. **Inspect the real codebase first**: Read the existing entry points, types, schemas, and adjacent modules. Never assume file paths, helper names, or table columns from memory.
3. **Define the data & API contract**: Write down inputs, outputs, error statuses, and permission checks (always enforced server-side, never UI-only).
4. **Map the exact files to touch**: List every file you will create or modify, with a one-line purpose for each. If the list exceeds 6 files, split the work into smaller shippable slices.
5. **Enumerate 5–8 edge cases**: Cover empty states, duplicate submissions, unauthorized callers, invalid input, partial failures, and concurrency or race conditions.
6. **Write the verification plan**: Define the exact commands, unit tests, and manual checks that prove the feature works and existing behavior still passes.
7. **Get sign-off, then implement slice by slice**: Build one vertical slice, run its checks, and commit clean diffs before moving to the next slice.

### Anti-patterns to avoid
- Jumping straight into editing files while requirements or schemas are still fuzzy.
- Over-engineering abstractions for hypothetical future features that nobody asked for.
- Skipping rollback or migration safety when touching database tables or public JSON contracts.

### Definition of Done
- [ ] One-sentence goal + explicit non-goals written down.
- [ ] Every target file verified to exist (or marked new) before editing.
- [ ] Data contract, auth boundaries, and 5+ edge cases documented.
- [ ] Exact test commands and acceptance criteria defined before code starts.

### Copy-paste starter prompt
```text
Before writing any code, run a Plan Before Code review for this task: [describe feature].
1. Read the relevant files first and list the exact files we will touch.
2. Give me a one-sentence goal and 3 explicit non-goals.
3. Define the data/API contract, server-side permission checks, and 6 edge cases.
4. Propose a 2-to-4 step implementation plan with exact verification commands.
Wait for my "go" before editing any file.
```

## AR

### متى تستخدمها
شغّل هذا الدليل أول ما يطلب منك تعديل يلمس أكثر من ملف، أو يغيّر عقد بيانات (`API` أو جدول قاعدة بيانات)، أو فكرة ميزة فيها غموض وممكن تنفّذ بأكثر من طريقة.

### خطوات التنفيذ
1. **لخّص الهدف في جملة واحدة**: اكتب النتيجة الواضحة اللي بيشوفها المستخدم، وحدّد بوضوح وش الأشياء اللي *خارج النطاق* عشان ما يتوسّع التعديل بدون داعي.
2. **افحص الكود الحقيقي أولاً**: اقرأ الملفات الحالية ونقاط الدخول والأنواع (`Types`) والجداول. لا تفترض أسماء ملفات أو دوال أو أعمدة من الذاكرة أبداً.
3. **ثبّت عقد البيانات والـ `API`**: اكتب المدخلات، المخرجات، رموز الأخطاء، وفحص الصلاحيات (دائماً على السيرفر، مو بس إخفاء في الواجهة).
4. **ارسم خريطة الملفات بدقة**: اذكر كل ملف بتنشئه أو تعدّله مع سطر واحد يشرح دوره. لو تجاوزت القائمة 6 ملفات، قسّم الشغل إلى دفعات أصغر قابلة للتسليم.
5. **اجمع 5 إلى 8 حالات حدّية (`Edge Cases`)**: غطِّ الحالة الفارغة، الإرسال المكرّر، الطلب بدون صلاحية، المدخلات الخاطئة، فشل جزء من العملية، وتزامن الطلبات.
6. **اكتب خطة التحقق قبل الكود**: حدّد أوامر الاختبار الدقيقة والفحوصات اليدوية اللي تثبت إن الميزة تشتغل وما كسرت شي قديم.
7. **اعتمد الخطة ثم نفّذ على دفعات**: ابنِ شريحة متكاملة، شغّل اختباراتك، وتأكد من نظافة الـ `Diff` قبل تنتقل للخطوة اللي بعدها.

### أخطاء شائعة تجنّبها
- الدخول مباشرة في تعديل الملفات والمتطلبات أو الجداول ما بعد توضّحت.
- بناء تجريدات معقّدة لميزات مستقبلية افتراضية ما أحد طلبها.
- تجاهل خطة التراجع (`Rollback`) أو توافق البيانات عند تعديل جدول أو ملف `JSON` عام.

### قائمة التحقق قبل التسليم
- [ ] الهدف في جملة واحدة + قائمة واضحة لما هو خارج النطاق.
- [ ] كل ملف مستهدف تم التحقق من وجوده أو تحديده كملف جديد.
- [ ] عقد البيانات والصلاحيات و5 حالات حدّية على الأقل موثّقة.
- [ ] أوامر الاختبار ومعايير القبول جاهزة قبل كتابة أي كود.

### برومبت جاهز للنسخ
```text
قبل ما تكتب أي سطر كود، طبّق خطة "خطّط قبل كتابة الكود" على هذه المهمة: [اشرح الميزة].
1. اقرأ الملفات المرتبطة أولاً واذكر قائمة الملفات الدقيقة اللي بتتعدّل.
2. لخّص الهدف في جملة واحدة واذكر 3 أشياء خارج النطاق.
3. حدّد عقد البيانات/الـ API وفحص الصلاحيات على السيرفر و6 حالات حدّية.
4. اقترح خطة تنفيذ من 2 إلى 4 خطوات مع أوامر التحقق الدقيقة.
انتظر موافقتي قبل تعديل أي ملف.
```
