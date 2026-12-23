---
name: prompt-architecture
description: "Design reliable, repeatable prompts with clear roles, hard constraints, schemas, and self-checks. Use when turning a recurring workflow into a reusable prompt, system instruction, or structured JSON pipeline. استخدمها عند تحويل مهمة متكررة إلى برومبت قابل لإعادة الاستخدام أو تعليمات نظام أو مخرجات JSON منظّمة."
---

# Prompt Architecture — هندسة البرومبت المنظّمة

## EN

### When to trigger
Use this playbook whenever a prompt gives inconsistent outputs across runs, drifts from your format, hallucinates extra fields, or needs to work reliably across Claude, ChatGPT, and Gemini.

### Step-by-step protocol
1. **Separate the 5 layers cleanly**: Structure every production prompt into explicit blocks—`Role`, `Context/Inputs`, `Steps`, `Constraints (Do / Never)`, and `Output Contract`. Mixing rules inside long prose makes models miss critical constraints.
2. **State the exact decision boundary**: Tell the model what to do when information is missing or ambiguous (e.g., *"Return `null` and list missing fields under `assumptions`—never invent numbers"*).
3. **Lock the output contract**: If code parses the response, provide an explicit `JSON` schema with exact key names, types, allowed enums, and a rule to output raw JSON only. For human output, specify exact Markdown headings and length bounds.
4. **Add 1–2 high-leverage few-shot examples**: Show one normal case and one edge case (such as malformed or incomplete input). Examples beat three paragraphs of abstract adjectives.
5. **Attach a verification rubric**: End with 3–5 binary checks the model must verify against its own draft before answering (accuracy, schema match, tone, banned words, completeness).
6. **Stress-test with 3 tricky inputs**: Run the prompt against an empty/minimal input, a messy real-world input, and an adversarial or off-topic input. Tighten only the rule that failed—never bloat the prompt with redundant warnings.

### Anti-patterns to avoid
- Writing vague adjectives like *"be super smart, creative, and thorough"* instead of measurable criteria.
- Contradicting yourself across paragraphs (e.g., *"be extremely brief"* at the top and *"explain every detail"* at the bottom).
- Stuffing 20 unrelated tasks into one mega-prompt instead of chaining focused steps.

### Definition of Done
- [ ] Prompt separated into Role, Context, Steps, Constraints, and Output Contract.
- [ ] Explicit fallback behavior defined for missing or uncertain data.
- [ ] At least one edge-case example or concrete output template included.
- [ ] Tested on 3 realistic inputs (normal, messy, edge case) with consistent results.

### Copy-paste starter prompt
```text
Act as a Prompt Architect. Help me design a reusable prompt for this task: [describe task & target audience].
Deliver:
1. A clean 5-part prompt (Role, Inputs, Protocol, Hard Constraints, Output Contract/JSON Schema).
2. Explicit fallback rules for missing or conflicting data.
3. One normal example and one tricky edge-case example.
4. A 4-point self-verification rubric and 3 test cases I should run to validate it.
Keep the prompt lean and model-agnostic (works on Claude, ChatGPT, and Gemini).
```

## AR

### متى تستخدمها
شغّل هذا الدليل أول ما تلاحظ إن البرومبت يعطيك نتائج متقلّبة بين مرة والثانية، أو يكسر التنسيق المطلوب، أو يختلق تفاصيل، أو تبيه يشتغل بنفس الجودة على `Claude` و`ChatGPT` و`Gemini`.

### خطوات التنفيذ
1. **قسّم البرومبت إلى 5 طبقات واضحة**: رتب أي برومبت عملي في أقسام صريحة: «الدور»، «السياق والمدخلات»، «خطوات التنفيذ»، «القيود الصارمة (افعل / لا تفعل)»، و«عقد المخرجات». خلط القواعد وسط كلام طويل يخلي النموذج يتجاهل شروطاً مهمة.
2. **حدّد سلوك النموذج عند نقص المعلومات**: اكتب بوضوح وش يسوي لو المعلومة ناقصة أو غامضة (مثلاً: *«أرجع `null` واذكر النقص تحت `assumptions`—لا تخمّن أرقاماً أبداً»*).
3. **ثبّت قالب المخرجات بدقة**: إذا كان في كود بيقرأ النتيجة، اعطه مخطط `JSON` صريح بأسماء المفاتيح والأنواع والقيم المسموحة. وإذا كانت النتيجة للقراءة البشرية، حدّد عناوين `Markdown` وحدود الطول.
4. **أضف مثالاً أو مثالين ذكيين (`Few-shot`)**: اعرض حالة طبيعية وحالة حدّية (مثل مدخل ناقص أو غير مرتب). مثال واحد مضبوط يغني عن ثلاث فقرات من الوصف النظري.
5. **أرفق قائمة تحقق ذاتي**: اختم بـ 3 إلى 5 نقاط ثنائية (نعم/لا) يراجع بها النموذج مسودته قبل الإخراج: الدقة، تطابق القالب، النبرة، والاكتمال.
6. **اختبره بـ 3 مدخلات صعبة**: جرّب البرومبت على مدخل ناقص، ومدخل واقعي فوضوي، ومدخل خارج النطاق. شدّد القاعدة اللي فشلت فقط بدون حشو وتحذيرات مكرّرة.

### أخطاء شائعة تجنّبها
- الاعتماد على صفات فضفاضة مثل «كن ذكياً ومبدعاً وشاملاً» بدل معايير قابلة للقياس.
- التناقض داخل البرومبت (مثلاً: «اختصر جداً» في البداية و«اشرح كل تفصيلة» في النهاية).
- حشر 10 مهام مختلفة في برومبت واحد عملاق بدل تقسيمها لخطوات مركّزة.

### قائمة التحقق قبل التسليم
- [ ] البرومبت مقسّم بوضوح إلى: الدور، السياق، الخطوات، القيود، وعقد المخرجات.
- [ ] سلوك واضح ومحدّد عند غياب البيانات أو تعارضها.
- [ ] يتضمن مثالاً لحالة حدّية أو قالب مخرجات دقيق.
- [ ] مجرّب على 3 مدخلات (طبيعي، فوضوي، وحدّي) بنتائج ثابتة.

### برومبت جاهز للنسخ
```text
اشتغل كمصمّم برومبتات (Prompt Architect) وساعدني أبني برومبت قابل لإعادة الاستخدام لهذه المهمة: [اشرح المهمة والجمهور].
اعطني:
1. برومبت منظّم من 5 أقسام (الدور، المدخلات، الخطوات، القيود الصارمة، عقد المخرجات أو مخطط JSON).
2. قاعدة صريحة للتعامل مع البيانات الناقصة أو المتعارضة.
3. مثال طبيعي ومثال لحالة حدّية صعبة.
4. معيار تحقق ذاتي من 4 نقاط + 3 حالات اختبار أجرّبها للتأكد من ثباته.
خلّه خفيفاً ويشتغل بسلاسة على Claude وChatGPT وGemini.
```
