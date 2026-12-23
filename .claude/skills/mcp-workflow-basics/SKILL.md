---
name: mcp-workflow-basics
description: "Combine MCP tools, slash commands, and reusable skills across Claude, ChatGPT, Antigravity, and terminal agents without context bloat. Use when setting up MCP servers, organizing skills, or debugging slow/noisy AI sessions overloaded with too many tools. استخدمها عند ربط سيرفرات MCP أو تنظيم المهارات أو تحسين جلسات الذكاء الاصطناعي المثقلة بأدوات زائدة."
---

# MCP Workflow Basics — أساسيات العمل مع MCP والمهارات

## EN

### When to trigger
Run this playbook when connecting your first MCP server (like `https://learn.orism.ai/mcp`), choosing when to use a Skill vs. an MCP tool vs. a full Agent, or cleaning up bloated tool lists that slow down responses.

### Step-by-step protocol
1. **Know the 3 building blocks**:
   - **MCP Tool**: Live capability that fetches fresh data, runs a query, or executes an action (e.g., searching a catalog, checking an exam question, querying a database).
   - **Skill (Playbook)**: Reusable step-by-step procedure loaded *on demand* when a task matches—keeps your prompt crisp without burning tokens on unrelated instructions.
   - **Agent (Role + Semantic Layer)**: Persistent specialist identity with domain invariants and output contracts for recurring high-stakes roles.
2. **Connect only the MCP servers you actively use**: Every enabled MCP server injects tool schemas into your context window. Enable 2–4 high-value servers per workspace instead of 20 noisy ones.
3. **Load skills just-in-time**: Fetch a lightweight skill index first, pick the 1 skill matching your current task, and load its full playbook only when executing that task.
4. **Keep prompts sharp when calling MCP tools**: Name the exact tool or resource intent, pass concrete filters (language, category, ID), and ask the client to summarize or act on the returned payload rather than dumping raw JSON endlessly.
5. **Respect read vs. write boundaries**: Prefer read-only MCP calls for research and discovery; confirm arguments explicitly before invoking any destructive or state-changing tool.
6. **Reset context between unrelated tasks**: Start a fresh chat or compact the session whenever you switch projects so stale tool outputs don't pollute the next task.

### Anti-patterns to avoid
- Enabling dozens of MCP servers simultaneously and wondering why the model forgets instructions or hits token limits.
- Pasting 10 full skill playbooks into every single message instead of loading the 1 relevant skill on demand.
- Letting an agent run write/deploy tools blindly without previewing the plan or diff first.

### Definition of Done
- [ ] Active MCP servers trimmed to only what the current workspace needs.
- [ ] Skills loaded on demand (index first, full playbook only when triggered).
- [ ] Read-only discovery separated cleanly from confirmed write actions.
- [ ] Fresh or compacted context used when switching to an unrelated task.

### Copy-paste starter prompt
```text
Audit and streamline my MCP + Skills setup for: [Claude Desktop / ChatGPT / Antigravity / Codex / Terminal].
My weekly workflows are: [list 2–4 recurring tasks].
1. Recommend which tasks need a live MCP tool, which need an on-demand Skill playbook, and which benefit from a full Semantic-Layer Agent.
2. Give me a lean workspace configuration (avoiding tool/context bloat) and a daily 3-step workflow to run cleanly.
```

## AR

### متى تستخدمها
شغّل هذا الدليل عند ربط أول سيرفر `MCP` (مثل `https://learn.orism.ai/mcp`)، أو لما تبي تفرّق بين متى تستخدم مهارة (`Skill`) ومتى تستخدم أداة `MCP` أو وكيلاً كاملاً، أو لما تحس إن الجلسة صارت بطيئة ومزدحمة بأدوات كثيرة.

### خطوات التنفيذ
1. **افهم الفروق بين العناصر الثلاثة**:
   - **أداة `MCP`**: قدرة حيّة تجيب بيانات محدّثة أو تنفّذ إجراءً فعلياً (مثل البحث في الفهرس، جلب سؤال اختبار، أو الاستعلام من قاعدة بيانات).
   - **المهارة (`Skill`)**: دليل خطوات عملي قابل لإعادة الاستخدام يُحمَّل *عند الحاجة فقط* لما تطابق مهمتك—يعطيك انضباطاً عالياً بدون استهلاك السياق بتعليمات ما تحتاجها.
   - **الوكيل (`Agent` بطبقة دلالية)**: شخصية متخصّصة ثابتة بقواعد مجال صارمة وقالب تسليم محدد للأدوار المتكررة عالية الأهمية.
2. **فعّل سيرفرات `MCP` اللي تستخدمها فعلاً فقط**: كل سيرفر `MCP` مفعّل يضيف وصف أدواته إلى نافذة السياق. الاكتفاء بـ 2 إلى 4 سيرفرات عالية القيمة يعطيك دقة وسرعة أفضل بكثير من 20 سيرفراً مزدحماً.
3. **حمّل المهارات عند الحاجة (`Just-in-Time`)**: استعرض الفهرس الخفيف أولاً، اختر المهارة الواحدة المناسبة لمهمتك الحالية، وحمّل دليلها الكامل وقت التنفيذ فقط.
4. **وجّه استدعاءات `MCP` بدقة**: حدّد الفلاتر بوضوح (اللغة، التصنيف، المعرّف)، واطلب من الأداة استخراج الخلاصة أو التنفيذ المباشر بدل إغراق المحادثة بملفات `JSON` خام طويلة.
5. **افصل بين القراءة والتعديل**: استخدم أدوات القراءة بحرية للاستكشاف والتحقق، وراجع المعاملات بوضوح قبل تشغيل أي أداة تحذف أو تعدّل أو تنشر.
6. **جدّد السياق بين المهام المختلفة**: افتح محادثة جديدة أو اختصر السياق عند الانتقال لمشروع آخر حتى لا تشوّش مخرجات الأدوات القديمة على المهمة الجديدة.

### أخطاء شائعة تجنّبها
- تفعيل عشرات سيرفرات `MCP` معاً ثم الاستغراب من نسيان النموذج للتعليمات أو امتلاء السياق.
- لصق 10 أدلة مهارات كاملة في كل رسالة بدل تحميل المهارة الواحدة المناسبة عند الحاجة.
- السماح بتشغيل أدوات التعديل أو النشر بدون مراجعة الخطة أو التغييرات أولاً.

### قائمة التحقق قبل التسليم
- [ ] سيرفرات `MCP` المفعّلة مقتصرة على ما يحتاجه العمل الحالي فقط.
- [ ] المهارات تُحمَّل عند الحاجة (الفهرس أولاً ثم الدليل الكامل للمهارة المطلوبة).
- [ ] فصل واضح بين استدعاءات القراءة وبين إجراءات التعديل المؤكّدة.
- [ ] تجديد السياق أو تلخيصه عند الانتقال لمهمة مختلفة تماماً.

### برومبت جاهز للنسخ
```text
راجع ونظّم لي إعدادات العمل مع MCP والمهارات على: [Claude Desktop / ChatGPT / Antigravity / Codex / الطرفية].
أهم مهامي الأسبوعية هي: [اذكر 2 إلى 4 مهام متكررة].
1. صنّف لي أي المهام تناسبها أداة MCP حيّة، وأيها تكفيها مهارة (Skill) عند الحاجة، وأيها الأفضل لها وكيل بطبقة دلالية كاملة.
2. اعطني إعداداً خفيفاً بدون تضخّم سياق، وروتين عمل يومياً من 3 خطوات.
```
