---
name: research-and-verify
description: "Ground every claim in primary sources, separate verified facts from assumptions, and kill hallucinations. Use when researching APIs, policies, pricing, competitors, academic facts, or any high-stakes decision. استخدمها عند البحث في وثائق API أو السياسات أو الأسعار أو المنافسين أو الحقائق العلمية والقرارات المهمة."
---

# Research & Verify — البحث والتحقق بالأدلة

## EN

### When to trigger
Run this playbook whenever accuracy matters—evaluating a library or API, comparing SaaS pricing, verifying a regulation or medical/scientific fact, or writing a decision memo where a fabricated citation would cost trust.

### Step-by-step protocol
1. **Frame the exact research question**: Break broad topics into 3–5 concrete questions that have verifiable answers (dates, versions, limits, prices, or primary quotes).
2. **Prioritize primary sources over summaries**: Check official documentation, specs, changelogs, peer-reviewed papers, or government/official announcements first. Treat blog posts and social threads as leads to verify, never as final proof.
3. **Check dates and version numbers**: Record the publication or "last updated" date and software version for every source. Tech APIs, pricing tiers, and exam rules go stale within months.
4. **Cross-check contradictions explicitly**: When two sources disagree, note *both* claims with their dates and explain which source is more authoritative—never silently average or guess.
5. **Tag every output claim into 3 buckets**:
   - **Verified**: Backed directly by an inspected primary source (with URL/file + date).
   - **Inferred**: Logical deduction from verified facts (state the premise).
   - **Unverified / Unknown**: Information not found or behind a paywall/missing doc—mark explicitly instead of filling the gap.
6. **End with a decision-ready summary**: Present a concise comparison table, key risks/caveats, and what to double-check next if stakes are high.

### Anti-patterns to avoid
- Citing URLs, RFC numbers, or quotes from memory without actually opening or retrieving the source.
- Mixing outdated 2023 blog posts with current official docs without flagging the date gap.
- Hiding uncertainty behind confident prose instead of labeling unknowns clearly.

### Definition of Done
- [ ] Every key claim traced to a primary source with date/version.
- [ ] Facts, inferences, and unknowns separated cleanly.
- [ ] Contradictions or stale data explicitly flagged.
- [ ] Decision summary delivered with clickable or verifiable references.

### Copy-paste starter prompt
```text
Run a Research & Verify brief on: [topic / question].
Rules:
1. Rely on primary sources (official docs, changelogs, papers, official portals) and note the date/version of each source.
2. Never invent URLs, stats, or quotes—if something cannot be verified, put it under "Unverified / Needs Check".
3. Structure the output into: Executive Summary, Verified Facts (with source + date), Inferences & Tradeoffs, Unverified Gaps, and Comparison Table.
```

## AR

### متى تستخدمها
شغّل هذا الدليل كل ما كانت الدقة حاسمة—مثل تقييم مكتبة أو `API`، مقارنة أسعار خدمات، التحقق من لائحة أو معلومة علمية، أو إعداد مذكرة قرار يضرّ فيها أي مصدر مختلق.

### خطوات التنفيذ
1. **صُغ سؤال البحث بدقة**: قسّم الموضوع العام إلى 3–5 أسئلة محددة لها إجابات قابلة للتحقق (تواريخ، إصدارات، حدود استخدام، أسعار، أو نصوص رسمية).
2. **قدّم المصادر الأولية على الملخّصات**: ارجع أولاً للتوثيق الرسمي، المواصفات، سجل التحديثات (`Changelog`)، الأوراق المحكّمة، أو البيانات الرسمية. عامل المقالات والمنشورات كخيوط للتحقق لا كإثبات نهائي.
3. **ثبّت التاريخ ورقم الإصدار**: سجّل تاريخ النشر أو آخر تحديث ورقم الإصدار لكل مصدر. واجهات الـ `API` والأسعار والأنظمة تتغير خلال أشهر.
4. **اكشف التعارضات بوضوح**: لو اختلف مصدران، اذكر الرأيين مع تواريخهما وبيّن أيهما أوثق—لا تدمجهما بصمت ولا تخمّن الصحيح.
5. **صنّف كل معلومة في المخرجات إلى 3 خانات**:
   - **مؤكّد (`Verified`)**: مدعوم بمصدر أولي تم فحصه فعلياً (مع الرابط/الملف والتاريخ).
   - **مستنتَج (`Inferred`)**: استنتاج منطقي مبني على حقائق مؤكّدة مع توضيح المقدّمة.
   - **غير متحقق منه (`Unverified`)**: معلومة غير متوفرة أو غير واضحة—اذكرها صراحة بدل ملء الفراغ بالخيال.
6. **اختم بملخّص جاهز للقرار**: جدول مقارنة مختصر، أبرز المخاطر والملاحظات، وما يستحق المراجعة الإضافية.

### أخطاء شائعة تجنّبها
- ذكر روابط أو أرقام أو اقتباسات من الذاكرة بدون فتح المصدر أو التحقق منه فعلياً.
- خلط مقالات قديمة مع وثائق حديثة بدون التنبيه لفارق التاريخ.
- تغطية عدم اليقين بصياغة واثقة بدل تسمية الفجوات بوضوح.

### قائمة التحقق قبل التسليم
- [ ] كل حقيقة رئيسية مربوطة بمصدر أولي مع التاريخ أو الإصدار.
- [ ] فصل واضح بين المؤكّد، المستنتَج، وغير المتحقق منه.
- [ ] أي تعارض أو قدم في البيانات موضّح صراحة.
- [ ] ملخّص عملي جاهز للقرار مع مراجع قابلة للتحقق.

### برومبت جاهز للنسخ
```text
أعدّ لي ملف "بحث وتحقق بالأدلة" حول: [الموضوع أو السؤال].
القواعد:
1. اعتمد على المصادر الأولية (التوثيق الرسمي، سجلات التحديث، الأوراق، البوابات الرسمية) واذكر تاريخ أو إصدار كل مصدر.
2. لا تخترع روابط أو إحصائيات أو اقتباسات—أي نقطة غير مؤكّدة ضعها تحت قسم "غير متحقق منه".
3. رتّب المخرجات في: ملخّص تنفيذي، الحقائق المؤكّدة (مع المصدر والتاريخ)، الاستنتاجات والمفاضلات، الفجوات غير المؤكّدة، وجدول مقارنة.
```
