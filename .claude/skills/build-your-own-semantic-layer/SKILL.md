---
name: build-your-own-semantic-layer
description: "Design a reusable ROLE.md, semantic.json, and guardrails to turn any AI chat into a disciplined specialist agent. Use when you want to build a custom repeatable agent for your own domain, team, or workflow from scratch. استخدمها لما تبي تبني وكيلاً مخصّصاً لعملك أو فريقك أو مجالك من الصفر وبشكل منظّم."
---

# Build Your Own Semantic Layer — ابنِ طبقتك الدلالية بنفسك

## EN

### When to trigger
Run this DIY playbook when plain prompts are no longer enough—you need an AI specialist that remembers domain terminology, enforces strict invariants, refuses out-of-scope guesses, and produces identical deliverables every session.

### Step-by-step protocol
1. **Define one sharp job boundary**: Give your agent a single mission, target user, and 3 explicit non-goals. Broad "do everything" agents lose precision fast.
2. **Author `ROLE.md` (Behavior & Voice)**: Write four concise sections:
   - *Mission & Persona*: Who the agent acts as and what quality bar it holds.
   - *Operating Protocol*: Ordered steps it follows before giving an answer (e.g., inspect → clarify → execute → verify).
   - *Deliverable Format*: Exact structure of every output.
   - *Refusal & Escalation Rules*: When to stop and ask the human instead of guessing.
3. **Author `semantic.json` (Domain Truth & Invariants)**: Capture structured machine-readable rules the model can anchor to:
   - `domain_terms`: Canonical definitions and forbidden synonyms.
   - `invariants`: Hard rules that must never be violated (e.g., privacy, pricing logic, legal disclaimers, brand voice).
   - `decision_rules`: `if -> then` routing for recurring edge cases.
   - `verification_checks`: Final checklist evaluated before every output.
4. **Package a `SETUP.md` or master prompt**: Combine `ROLE.md` + `semantic.json` into a clean system prompt (for Claude Projects, ChatGPT Custom GPTs, Gemini Gems, or repo instructions like `AGENTS.md`).
5. **Run a 5-prompt calibration test**: Test normal work, missing context, contradictory user instructions, banned terminology, and a scope-creep attempt. Patch `semantic.json` invariants whenever the agent slips.

### Anti-patterns to avoid
- Writing a 3,000-word essay in `ROLE.md` instead of crisp rules and structured `semantic.json` invariants.
- Putting volatile facts (today's prices or temporary URLs) inside permanent rules without a freshness note.
- Skipping refusal rules, causing the agent to fabricate answers when inputs are incomplete.

### Definition of Done
- [ ] `ROLE.md` defines mission, protocol, deliverables, and escalation rules clearly.
- [ ] `semantic.json` captures canonical terms, hard invariants, decision rules, and checks.
- [ ] Packaged into a reusable master prompt for your preferred AI client.
- [ ] Passed 5 calibration tests (including missing data and banned-term probes).

### Copy-paste starter prompt
```text
Help me build my own semantic-layer agent for: [describe domain & recurring task].
1. Ask me 4 quick clarifying questions about my domain rules, audience, and non-negotiables.
2. Then generate:
   - ROLE.md (mission, step-by-step protocol, output template, refusal boundaries)
   - semantic.json (id, domain_terms, invariants, decision_rules, verification_checks)
   - A ready-to-paste Master Prompt + 5 calibration test prompts.
```

## AR

### متى تستخدمها
شغّل هذا الدليل العملي لما ما عاد يكفيك برومبت عادي—وتحتاج وكيلاً متخصّصاً يفهم مصطلحات مجالك، ويلتزم بقواعد ثابتة، ويرفض التخمين خارج نطاقه، ويعطيك نفس جودة المخرجات في كل جلسة.

### خطوات التنفيذ
1. **حدّد وظيفة واحدة حادّة وواضحة**: اعطِ الوكيل مهمة محدّدة ومستخدماً مستهدفاً و3 أشياء صريحة *خارج نطاقه*. الوكيل اللي «يسوي كل شي» يفقد دقته بسرعة.
2. **اكتب ملف `ROLE.md` (السلوك والنبرة)**: قسّمه إلى أربعة أقسام مختصرة:
   - *المهمة والهوية*: دور الوكيل ومعيار الجودة اللي يشتغل عليه.
   - *بروتوكول العمل*: خطوات مرتّبة يمشي عليها قبل الرد (فحص ← توضيح ← تنفيذ ← تحقق).
   - *قالب المخرجات*: الشكل الثابت لكل تسليم.
   - *قواعد التوقّف والتصعيد*: متى يوقف ويسألك بدل ما يخمن.
3. **ابنِ ملف `semantic.json` (حقائق المجال والثوابت)**: ضع فيه القواعد المنظّمة التي يرتكز عليها النموذج:
   - `domain_terms`: المصطلحات المعتمدة والمرادفات الممنوعة.
   - `invariants`: ثوابت صارمة لا تُكسر أبداً (الخصوصية، نبرة العلامة، قواعد التسعير أو الأمان).
   - `decision_rules`: قواعد `if -> then` للحالات المتكررة والحدّية.
   - `verification_checks`: فحص نهائي يمر عليه الوكيل قبل كل إجابة.
4. **جمّعها في برومبت رئيسي (`Master Prompt`)**: ادمج `ROLE.md` و`semantic.json` في تعليمات جاهزة لـ `Claude Projects` أو `ChatGPT Custom GPTs` أو `Gemini Gems` أو ملف `AGENTS.md` في مشروعك.
5. **نفّذ اختبار معايرة من 5 برومبتات**: اختبر مهمة طبيعية، ومدخلاً ناقصاً، وتعليمات متناقضة، ومصطلحاً ممنوعاً، ومحاولة توسيع نطاق. أي ثغرة تطلع عدّلها مباشرة في `semantic.json`.

### أخطاء شائعة تجنّبها
- كتابة مقالة طويلة من 3000 كلمة في `ROLE.md` بدل قواعد حادّة وثوابت منظّمة في `semantic.json`.
- وضع معلومات سريعة التغيّر (مثل أسعار مؤقتة) داخل القواعد الدائمة بدون تاريخ تحديث.
- إهمال قواعد الرفض، مما يجعل الوكيل يختلق إجابات لما تكون المدخلات ناقصة.

### قائمة التحقق قبل التسليم
- [ ] ملف `ROLE.md` يحدّد المهمة والبروتوكول وقالب المخرجات وحدود التوقف.
- [ ] ملف `semantic.json` يحتوي المصطلحات المعتمدة والثوابت وقواعد القرار وفحوصات التحقق.
- [ ] مجمّع في برومبت رئيسي جاهز للنسخ في أداتك المفضلة.
- [ ] اجتاز 5 اختبارات معايرة تشمل نقص البيانات والمصطلحات الممنوعة.

### برومبت جاهز للنسخ
```text
ساعدني أبني وكيلاً بطبقة دلالية (Semantic Layer) لهذا المجال والمهمة: [اشرح المجال والمهمة المتكررة].
1. اسألني أولاً 4 أسئلة سريعة عن قواعد مجالي والجمهور والخطوط الحمراء.
2. بعدها أنشئ لي:
   - ملف ROLE.md (المهمة، خطوات العمل، قالب التسليم، حدود التوقف)
   - ملف semantic.json (المصطلحات المعتمدة، الثوابت، قواعد القرار، قائمة التحقق)
   - برومبت رئيسي جاهز للنسخ + 5 برومبتات اختبار للمعايرة.
```
