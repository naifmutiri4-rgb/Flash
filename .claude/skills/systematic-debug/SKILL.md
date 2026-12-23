---
name: systematic-debug
description: "Find the real root cause with evidence instead of guessing fixes until the bug hides. Use whenever a bug, failing test, broken build, or unexpected runtime behavior appears. استخدمها أول ما يطلع خطأ برمجي أو اختبار فاشل أو سلوك غير متوقع في التشغيل."
---

# Systematic Debug — تصحيح الأخطاء المنهجي

## EN

### When to trigger
Use this playbook on any failing test, HTTP 500, UI glitch, flaky script, or production bug—especially when a first quick guess did not fix it.

### Step-by-step protocol
1. **Lock down a minimal reproduction**: Capture the exact input, command, environment, and observed output vs. expected output. If you cannot reproduce it, instrument logging until you can.
2. **Read the full error, not just the top line**: Inspect stack traces, exit codes, HTTP payloads, and recent `git diff` changes. Most bugs live right next to the last change.
3. **Isolate the boundary**: Narrow the failure layer by layer (input → client → network → server handler → database/storage). Use binary search (`git bisect` or targeted log checkpoints) to cut the search space in half each step.
4. **Form one falsifiable hypothesis**: Write down *"I believe X causes Y because Z"* and name the single observation that would prove or disprove it.
5. **Verify before patching**: Run a read-only probe, unit test, or log check to confirm your hypothesis. If the evidence contradicts it, discard the hypothesis and form a new one—never stack speculative edits.
6. **Fix the root cause, not the symptom**: Avoid masking errors with empty `try/catch`, arbitrary `setTimeout` delays, or hard-coded workarounds.
7. **Lock in a regression test**: Write a failing test that reproduces the exact bug, apply your minimal fix, and verify the new test plus the full relevant suite pass.

### Anti-patterns to avoid
- Changing three files at once without knowing which edit actually solved the bug.
- Swallowing exceptions or adding retries to hide a deterministic logic flaw.
- Declaring "fixed" without re-running the original failing command or user flow.

### Definition of Done
- [ ] Bug reproduced reliably with exact steps or a failing test.
- [ ] Root cause verified with concrete evidence (logs, trace, or diff).
- [ ] Minimal fix applied without unrelated refactors.
- [ ] Regression test added and passing alongside existing checks.

### Copy-paste starter prompt
```text
Debug this issue systematically—do NOT guess a fix yet:
- Expected behavior: [what should happen]
- Observed behavior / error: [paste full error or trace]
- Reproduction command or steps: [exact steps]

First: inspect the relevant code and recent changes, isolate the failing boundary, and give me your single strongest root-cause hypothesis plus how to verify it. Only patch after we confirm the root cause, and include a regression test.
```

## AR

### متى تستخدمها
شغّل هذا الدليل عند أي اختبار فاشل، خطأ `HTTP 500`، خلل في الواجهة، أو سلوك غريب وقت التشغيل—وخصوصاً لما أول تخمين سريع ما يحل المشكلة.

### خطوات التنفيذ
1. **ثبّت إعادة إنتاج مختصرة للخطأ**: سجّل المدخلات الدقيقة، الأمر المستخدم، البيئة، والنتيجة الفعلية مقابل المتوقعة. لو ما قدرت تعيد الخطأ، أضف سجلات (`Logs`) محددة لين يصير قابل للإعادة.
2. **اقرأ الخطأ بالكامل مو أول سطر بس**: راجع الـ `Stack Trace`، رموز الخروج، رد الـ `API`، وآخر تعديلات `git diff`. أغلب الأعطال تكون قريبة جداً من آخر تعديل.
3. **اعزل الطبقة المسبّبة للمشكلة**: ضيّق الدائرة طبقة بعد طبقة (المدخلات ← المتصفح ← الشبكة ← السيرفر ← قاعدة البيانات). استخدم البحث الثنائي أو `git bisect` لتقليص مساحة البحث للنصف في كل خطوة.
4. **كوّن فرضية واحدة قابلة للاختبار**: اكتب بوضوح: *«أعتقد أن X يسبّب Y بسبب Z»*، وحدّد الإشارة الواحدة اللي تثبت الفرضية أو تنفيها.
5. **تحقّق قبل التعديل**: نفّذ فحص قراءة فقط أو اختبار صغير أو نقطة تسجيل (`Log`) لتأكيد الفرضية. لو الأدلة عكسها، اتركها وابدأ فرضية جديدة—لا تكدّس تعديلات تخمينية فوق بعض.
6. **عالج السبب الجذري مو العرَض**: ابتعد عن إخفاء الخطأ بـ `try/catch` فارغة أو تأخير `setTimeout` عشوائي أو ترقيع مؤقت.
7. **ثبّت اختبار منع رجوع (`Regression Test`)**: اكتب اختبار يفشل بسبب نفس الخلل، طبّق أصغر تعديل يحل المشكلة، ثم تأكد إن الاختبار الجديد وباقي الاختبارات كلها تمر.

### أخطاء شائعة تجنّبها
- تعديل ثلاث ملفات دفعة واحدة بدون ما تعرف أي تعديل بالضبط حل المشكلة.
- ابتلاع الأخطاء أو إضافة إعادة محاولة (`Retry`) لإخفاء خلل منطقي واضح.
- إعلان الحل بدون إعادة تشغيل نفس الأمر أو المسار الأصلي اللي فشل.

### قائمة التحقق قبل التسليم
- [ ] تم تكرار الخطأ بثبات بخطوات واضحة أو اختبار فاشل.
- [ ] السبب الجذري مثبت بدليل فعلي (سجل، تتبّع، أو `diff`).
- [ ] الإصلاح محدود ونظيف بدون إعادة هيكلة مالها علاقة.
- [ ] تم إضافة اختبار منع رجوع ومر مع بقية الفحوصات.

### برومبت جاهز للنسخ
```text
صحّح هذا الخلل بشكل منهجي—لا تخمّن الحل مباشرة:
- السلوك المتوقع: [وش المفروض يصير]
- السلوك الفعلي / رسالة الخطأ: [الصق الخطأ الكامل]
- خطوات أو أمر إعادة الإنتاج: [الخطوات الدقيقة]

أولاً: افحص الكود المرتبط وآخر التعديلات، اعزل الطبقة اللي فيها الخلل، واعطني أقوى فرضية للسبب الجذري وكيف نتحقق منها. لا تعدّل الكود إلا بعد تأكيد السبب، وأضف اختبار منع رجوع مع الإصلاح.
```
