---
name: qudrat-tahsili-study-plan
description: "Run a disciplined Qudrat (Quant & Verbal) and Tahsili (4 subjects) Tajmiat cycle with 30-second shortcuts and a trap log. Use when planning a 2-to-8 week Qudrat or Tahsili study schedule, drilling Tajmiat, or diagnosing mock-exam mistakes. استخدمها عند بناء جدول مذاكرة قدرات أو تحصيلي لمدة 2–8 أسابيع، أو التدرب على التجميعات، أو تحليل أخطاء الاختبارات التجريبية."
---

# Qudrat & Tahsili Study Plan — خطة مذاكرة القدرات والتحصيلي

## EN

### When to trigger
Run this playbook when preparing for Saudi Qiyas exams—**Qudrat** (Quantitative + Verbal) or **Tahsili** (Math, Physics, Chemistry, Biology)—and you want a high-score routine rather than random late-night cramming.

### Step-by-step protocol
1. **Run a 30-minute diagnostic first**: Take one short timed diagnostic across every section (Qudrat: Arithmetic, Algebra, Geometry, Comparisons, Analogy, Sentence Completion, Contextual Error, Reading; Tahsili: 4 science/math subjects) to pinpoint your weakest two sections before building a schedule.
2. **Follow the 3-stage Tajmiat cycle**:
   - **Stage 1 — Foundation (30% of time)**: Master recurring rules, laws, and high-frequency patterns per topic—no skipping straight to memorizing answers.
   - **Stage 2 — Pattern & 30-Second Shortcuts (40% of time)**: Drill grouped Tajmiat by skill. For every quantitative question, practice fast elimination (plugging numbers, units digit, bounding, symmetry) so you average under 50 seconds per item.
   - **Stage 3 — Timed Mocks (30% of time)**: Sit strict clock-on blocks (24–25 minutes per section) without pausing or checking answers mid-block.
3. **Keep a dedicated Trap Log**: Record every missed or slow (>65s) question with 3 fields: *Skill Tag*, *Why I Missed It* (concept gap, misread "except/not", algebra slip, or time panic), and *The 1-Line Shortcut*. Re-drill your Trap Log every 3 days.
4. **Balance daily blocks**: Pair one heavy quantitative/science block with one lighter verbal/biology review block each day so focus stays sharp.
5. **Final 72-hour taper**: Stop learning brand-new chapters; review only your Trap Log, formula sheets, and one calm timed dress-rehearsal mock.

### Anti-patterns to avoid
- Memorizing Tajmiat answer letters without understanding the underlying rule (wording and numbers change on test day).
- Practicing untimed for weeks, then getting shocked by the real exam clock.
- Ignoring verbal sections in Qudrat or Biology/Chemistry quick-win marks in Tahsili.

### Definition of Done
- [ ] Diagnostic completed and weakest 2 sections prioritized.
- [ ] Weekly schedule balances foundation, grouped Tajmiat drills, and strict timed blocks.
- [ ] Trap Log active with skill tag, root reason, and 1-line shortcut for every miss.
- [ ] Average solve pace tracked under exam time budget before test week.

### Copy-paste starter prompt
```text
Build my personalized Qudrat / Tahsili study plan:
- Exam: [Qudrat / Tahsili]
- Days until exam: [number of days]
- Daily study hours: [hours/day]
- Current weak areas: [list sections or subjects]

Give me:
1. A week-by-week schedule balancing Foundation, grouped Tajmiat drills, and timed mocks.
2. A Trap Log table template (Question ID | Skill | Mistake Type | 30-Second Shortcut).
3. Top 10 high-speed shortcuts for my weakest section, plus a 10-question timed drill to start today.
```

## AR

### متى تستخدمها
شغّل هذا الدليل لما تستعد لاختبارات قياس—**القدرات** (كمي ولفظي) أو **التحصيلي** (رياضيات، فيزياء، كيمياء، أحياء)—وتبي خطة منظّمة ترفع درجتك فعلياً بدل التشتّت بين الملفات والعشوائية.

### خطوات التنفيذ
1. **ابدأ باختبار تشخيصي قصير (30 دقيقة)**: حل عيّنة مؤقّتة تغطي كل الأقسام (في القدرات: حساب، جبر، هندسة، مقارنات، تناظر لفظي، إكمال جمل، خطأ سياقي، استيعاب مقروء؛ وفي التحصيلي: المواد الأربع) عشان تحدّد أضعف قسمين قبل رسم الجدول.
2. **امشِ على دورة التجميعات ذات المراحل الثلاث**:
   - **المرحلة 1 — التأسيس (30% من الوقت)**: تثبيت القوانين والأنماط الأساسية لكل مهارة قبل الانتقال لحفظ الحلول.
   - **المرحلة 2 — التجميعات واختصارات الـ 30 ثانية (40% من الوقت)**: تدرّب على التجميعات مقسّمة حسب المهارة. في الكمي تدرّب على الحل السريع (التجريب بالخيارات، رقم الآحاد، التقريب، الاستبعاد) عشان ما يتعدّى متوسطك 50 ثانية للسؤال.
   - **المرحلة 3 — المحاكاة المؤقّتة (30% من الوقت)**: أقسام كاملة بساعة صارمة (24–25 دقيقة لكل قسم) بدون توقّف وبدون مراجعة الحل وسط القسم.
3. **احتفظ بسجل أخطاء وفخاخ (`Trap Log`)**: لكل سؤال أخطأت فيه أو أخذ أكثر من 65 ثانية سجّل 3 خانات: *اسم المهارة*، *سبب الخطأ* (نقص قانون، قراءة متسرّعة لكلمة «ما عدا»، خطأ حسابي، أو توتّر وقت)، و*اختصار الحل في سطر واحد*. راجع السجل كل 3 أيام.
4. **وازن يومك الدراسي**: اجمع كل يوم بين جلسة تركيز عالية (كمي أو فيزياء/رياضيات) وجلسة أخف (لفظي أو أحياء/كيمياء) عشان ما يصيبك إرهاق ذهني.
5. **آخر 72 ساعة قبل الاختبار**: لا تفتح أبواباً جديدة تماماً؛ راجع سجل الأخطاء وورقة القوانين فقط مع محاكاة واحدة هادئة لضبط الإيقاع.

### أخطاء شائعة تجنّبها
- حفظ حروف إجابات التجميعات بدون فهم القاعدة (الأرقام والصياغة تتغير في الاختبار الحقيقي).
- التدرب أسابيع بدون مؤقّت ثم الانصدام بضغط الوقت يوم الاختبار.
- إهمال القسم اللفظي في القدرات أو الدرجات السريعة في الأحياء والكيمياء بالتحصيلي.

### قائمة التحقق قبل التسليم
- [ ] اختبار تشخيصي مكتمل وتحديد أضعف قسمين كأولوية.
- [ ] جدول أسبوعي يوازن بين التأسيس والتجميعات المصنّفة والمحاكاة المؤقّتة.
- [ ] سجل أخطاء (`Trap Log`) مفعّل مع المهارة والسبب واختصار الـ 30 ثانية.
- [ ] متوسط زمن الحل مضبوط ضمن وقت الاختبار الفعلي قبل أسبوع الاختبار.

### برومبت جاهز للنسخ
```text
ابنِ لي خطة مذاكرة مخصّصة لاختبار القدرات / التحصيلي:
- الاختبار: [قدرات / تحصيلي]
- عدد الأيام المتبقية: [عدد الأيام]
- ساعات المذاكرة اليومية: [عدد الساعات]
- أضعف الأقسام عندي حالياً: [اذكرها]

اعطني:
1. جدولاً أسبوعياً يوازن بين التأسيس، التجميعات المصنّفة بالمهارة، والمحاكاة المؤقّتة.
2. قالب جدول "سجل الأخطاء" (السؤال | المهارة | سبب الخطأ | اختصار الـ 30 ثانية).
3. أهم 10 اختصارات سريعة لأضعف قسم عندي، مع تمرين مؤقّت من 10 أسئلة أبدأ فيه اليوم.
```
