---
name: study-from-lectures
description: "Turn raw university slides and PDFs into high-yield summaries, comparison tables, active-recall quizzes, and flashcards. Use when preparing for a midterm, final exam, or weekly university lecture review from slides or textbooks. استخدمها عند التحضير لاختبار نصفي أو نهائي أو مراجعة محاضرات الجامعة الأسبوعية من الشرائح أو المذكّرات."
---

# Study From Lectures — المذاكرة الذكية من المحاضرات

## EN

### When to trigger
Run this playbook as soon as you receive lecture slides, a dense PDF chapter, or messy class notes and want to retain the material fast instead of passively re-reading pages.

### Step-by-step protocol
1. **Map the lecture skeleton first**: Upload or paste the slides and ask for a 1-page concept tree (main topics → sub-concepts → key formulas/definitions) strictly grounded in your slides—zero outside syllabus bloat.
2. **Extract high-yield comparison tables**: Turn confusingly similar terms, pathways, diseases, theorems, or algorithms into side-by-side comparison tables (Criteria | Concept A | Concept B | Exam Distinction).
3. **Explain the hard 20% simply**: Pick only the 2–3 concepts you don't grasp yet and request a plain-language explanation plus a concrete worked example, then explain it back in your own words (Feynman check) and have the AI grade your understanding.
4. **Generate active-recall questions**: Create 10–15 mixed questions (multiple-choice with realistic distractors, short-answer, and "spot the error" scenarios) directly from the lecture—hide the answers until you attempt every question.
5. **Convert misses into spaced flashcards**: Turn only the concepts you missed or hesitated on into atomic Q&A flashcards (`Front` = single crisp question, `Back` = 1–2 line answer + memory hook) ready to import into Anki or review on Days 1, 3, and 7.
6. **Build a 1-page pre-exam cheat sheet**: Condense all formulas, exceptions, edge cases, and frequent professor traps onto a single quick-review sheet.

### Anti-patterns to avoid
- Asking for a generic "summarize this PDF" and passively reading it once without testing recall.
- Letting the model mix graduate-level outside trivia that isn't in your course slides.
- Making bloated flashcards with five facts on one card instead of one testable fact per card.

### Definition of Done
- [ ] Concept map strictly aligned with the uploaded lecture slides.
- [ ] Comparison table created for easily confused concepts.
- [ ] Active-recall quiz attempted closed-book before checking answers.
- [ ] Missed questions turned into atomic flashcards for Day 1 / 3 / 7 review.

### Copy-paste starter prompt
```text
Turn the attached lecture slides/notes into a Study From Lectures kit.
Strict rule: stick 100% to what is in these slides—flag anything outside them.
Deliver in order:
1. One-page Concept Tree (key topics, definitions, and formulas).
2. Comparison Table for any easily confused concepts.
3. 12 Active-Recall Questions (MCQ + short-answer)—do NOT reveal answers yet; wait for my answers and grade me first.
4. After grading, turn my weak points into concise Q&A flashcards.
```

## AR

### متى تستخدمها
شغّل هذا الدليل أول ما توصلك شرائح محاضرة أو فصل `PDF` طويل أو ملاحظات غير مرتبة، وتبي تفهمها وتثبّتها بسرعة بدل القراءة السلبية اللي تنساها بعد يومين.

### خطوات التنفيذ
1. **ارسم خريطة المحاضرة أولاً**: ارفع الشرائح أو الصق النص واطلب شجرة مفاهيم في صفحة واحدة (العناوين الرئيسية ← المفاهيم الفرعية ← القوانين والتعاريف الأساسية) مع التزام تام بمحتوى شرائحك بدون حشو خارج المنهج.
2. **استخرج جداول المقارنة عالية الفائدة**: حوّل المصطلحات المتشابهة أو النظريات أو المسارات أو الخوارزميات إلى جدول مقارنة مباشر (وجه المقارنة | المفهوم أ | المفهوم ب | الفرق اللي يجي في الاختبار).
3. **افهم أصعب 20% ببساطة**: اختر المفهومين أو الثلاثة اللي ما استوعبتها بعد، واطلب شرحاً واضحاً بمثال محلول، ثم اشرحها بأسلوبك (اختبار فاينمان) وخلّ الذكاء الاصطناعي يقيّم فهمك ويصحّح أي فجوة.
4. **ولّد أسئلة استرجاع نشط (`Active Recall`)**: اطلب 10 إلى 15 سؤالاً متنوعاً (اختيار من متعدد بمشتتات واقعية، أسئلة قصيرة، و«اكتشف الخطأ») من نفس المحاضرة، بدون إظهار الإجابات لين تحلّها بنفسك أولاً.
5. **حوّل أخطاءك إلى بطاقات مراجعة متباعدة**: الأسئلة اللي أخطأت فيها أو تردّدت عندها فقط حوّلها إلى بطاقات صغيرة (الوجه: سؤال واحد حاد | الخلف: إجابة من سطرين + رابط تذكّر) جاهزة للنسخ إلى `Anki` ومراجعتها في اليوم 1 و3 و7.
6. **اختم بورقة مراجعة ليلة الاختبار**: صفحة واحدة تجمع القوانين والاستثناءات وأشهر الأفكار اللي يركّز عليها الدكتور.

### أخطاء شائعة تجنّبها
- طلب «لخّص هذا الـ PDF» وقراءة الملخّص قراءة سريعة بدون اختبار استرجاع فعلي.
- ترك النموذج يضيف تفاصيل أكاديمية خارج منهجك وشرائح مادتك.
- تكديس خمس معلومات في بطاقة مراجعة واحدة بدل معلومة واحدة قابلة للاختبار في كل بطاقة.

### قائمة التحقق قبل التسليم
- [ ] خريطة مفاهيم مطابقة لمحتوى شرائح المحاضرة بدون إضافات خارج المنهج.
- [ ] جدول مقارنة جاهز للمفاهيم المتشابهة أو المتداخلة.
- [ ] حل اختبار الاسترجاع النشط بدون النظر للشرائح قبل كشف الإجابات.
- [ ] تحويل نقاط الضعف إلى بطاقات قصيرة لمراجعة الأيام 1 و3 و7.

### برومبت جاهز للنسخ
```text
حوّل شرائح/ملاحظات المحاضرة المرفقة إلى حزمة "المذاكرة الذكية من المحاضرات".
قاعدة صارمة: التزم 100% بمحتوى الشرائح المرفقة ونبّهني لو في معلومة خارجها.
اعطني بالترتيب:
1. خريطة مفاهيم في صفحة واحدة (العناوين، التعاريف، القوانين).
2. جدول مقارنة لأكثر المفاهيم تشابهاً في المحاضرة.
3. 12 سؤال استرجاع نشط (اختيار من متعدد + أسئلة قصيرة)—لا تعرض الإجابات الحين؛ انتظر إجاباتي وصحّحها لي أولاً.
4. بعد التصحيح، حوّل نقاط ضعفي إلى بطاقات مراجعة قصيرة (سؤال / جواب).
```
