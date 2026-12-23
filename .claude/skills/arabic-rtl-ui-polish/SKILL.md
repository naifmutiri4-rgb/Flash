---
name: arabic-rtl-ui-polish
description: "Ship crisp bilingual Arabic/English interfaces using logical CSS, BiDi-safe math/code, and 390px mobile QA. Use when building, auditing, or polishing any Arabic or bilingual web page, component, or design system. استخدمها عند بناء أو مراجعة أي صفحة موقع أو مكوّن واجهة باللغة العربية أو ثنائي اللغة."
---

# Arabic & RTL UI Polish — صقل الواجهات العربية و RTL

## EN

### When to trigger
Run this playbook whenever you design or review a page with `dir="rtl"`, switch between Arabic and English, or mix Arabic prose with English code, numbers, URLs, or math formulas.

### Step-by-step protocol
1. **Use CSS logical properties everywhere**: Replace `margin-left/right`, `padding-left/right`, `left/right`, and `border-left/right` with `margin-inline-start/end`, `padding-inline`, `inset-inline-start/end`, and `border-inline-start/end` so RTL mirroring works automatically without duplicate overrides.
2. **Isolate BiDi-sensitive spans**: Wrap phone numbers, URLs, CLI commands, email addresses, negative numbers, and math expressions inside `dir="ltr"` with `unicode-bidi: isolate` (or `<bdi>`) so punctuation and minus signs never jump to the wrong side.
3. **Tune Arabic typography separately**: Set a clean Arabic font stack, `line-height: 1.7–1.85` for Arabic body text, and `letter-spacing: 0` (never positive letter-spacing on connected Arabic letters, which breaks ligatures!).
4. **Mirror directional icons only**: Flip arrows, chevrons, back buttons, and progress directions in RTL; keep checkmarks, clocks, media play icons, and brand logos unflipped.
5. **Audit light & dark contrast**: Check text contrast (`>= 4.5:1` for body, `>= 3:1` for large headings and UI borders) in *both* light and dark themes, including hover, focus-visible, and disabled states.
6. **Verify 390px mobile & zero horizontal overflow**: Test both `ar` (RTL) and `en` (LTR) at `390px` width and desktop `1440px`. Confirm `document.documentElement.scrollWidth <= window.innerWidth`, tap targets are `>= 44px`, and tables/code blocks scroll inside their own container.

### Anti-patterns to avoid
- Applying `letter-spacing` or `text-transform: uppercase` styles indiscriminately to Arabic headings.
- Hardcoding `text-align: left` or physical `padding-left` that breaks alignment the moment `<html dir="rtl">` turns on.
- Leaving English technical terms or math formulas unisolated inside Arabic sentences so brackets invert.

### Definition of Done
- [ ] Physical left/right CSS replaced with logical inline properties.
- [ ] Code, URLs, numbers, and formulas wrapped with BiDi isolation (`dir="ltr"` / `<bdi>`).
- [ ] Arabic `letter-spacing: 0` and generous line-height verified with no broken glyphs.
- [ ] Both `ar` (RTL) and `en` (LTR) checked in light/dark modes at 390px with zero overflow.

### Copy-paste starter prompt
```text
Audit this UI component/page for Arabic & RTL UI Polish: [paste HTML/CSS or file path].
Check and fix:
1. Replace physical left/right CSS with logical inline properties.
2. Ensure zero letter-spacing on Arabic text and clean line-height (1.7+).
3. Isolate code, URLs, numbers, and math expressions with dir="ltr" / unicode-bidi: isolate.
4. Check directional icon mirroring, light/dark contrast, and 390px mobile overflow.
List exact issues found and provide minimal CSS/HTML fixes.
```

## AR

### متى تستخدمها
شغّل هذا الدليل كل ما تبني أو تراجع صفحة موقع فيها `dir="rtl"`، أو واجهة تبدّل بين العربي والإنجليزي، أو نصوص عربية يتخللها كود وأرقام ومعادلات وروابط.

### خطوات التنفيذ
1. **اعتمد خصائص `CSS` المنطقية في كل مكان**: استبدل `margin-left/right` و`padding-left/right` و`left/right` و`border-left/right` بـ `margin-inline-start/end` و`padding-inline` و`inset-inline` و`border-inline` عشان ينعكس التصميم في `RTL` تلقائياً بدون قواعد مكرّرة.
2. **اعزل العناصر الحساسة لاتجاه النص (`BiDi`)**: لفّ أرقام الجوال، الروابط، أوامر الطرفية، عناوين الإيميل، الأرقام السالبة، والمعادلات داخل `dir="ltr"` مع `unicode-bidi: isolate` أو وسم `<bdi>` عشان ما تنقلب علامات الترقيم وإشارة السالب.
3. **اضبط طباعة الخط العربي بشكل مستقل**: استخدم خط عربي واضح، وارتفاع سطر مريح (`line-height: 1.7–1.85`) للنصوص، وثبّت `letter-spacing: 0` دائماً لأن أي تباعد حروف يقطّع اتصال الحروف العربية.
4. **اعكس الأيقونات الاتجاهية فقط**: الأسهم وأزرار الرجوع وأشرطة التقدم تنعكس في `RTL`، أما علامة الصح والساعة وأيقونة التشغيل والشعارات تبقى كما هي.
5. **افحص التباين في الوضعين الفاتح والداكن**: تأكد أن تباين النص لا يقل عن `4.5:1` للنص العادي و`3:1` للعناوين والحدود في الوضع الفاتح والداكن معاً، شاملاً حالات `hover` و`focus-visible`.
6. **اختبر شاشة الجوال `390px` بدون تمرير أفقي**: افحص النسختين العربية (`RTL`) والإنجليزية (`LTR`) على عرض `390px` و`1440px`، وتأكد أن `scrollWidth <= innerWidth` وأن الأزرار بارتفاع مريح لا يقل عن `44px` وأن الجداول ومربعات الكود تتمرّر داخل حاويتها.

### أخطاء شائعة تجنّبها
- استخدام `letter-spacing` مصمّم للإنجليزية على العناوين العربية فتتقطّع الكلمات.
- تثبيت `text-align: left` أو `padding-left` فتخرب المحاذاة بمجرد تفعيل `<html dir="rtl">`.
- ترك المعادلات أو المصطلحات الإنجليزية بدون عزل فتتداخل الأقواس وتنقلب الأرقام.

### قائمة التحقق قبل التسليم
- [ ] كل خصائص اليمين واليسار الفيزيائية مستبدلة بخصائص `CSS` منطقية (`inline`).
- [ ] الكود والروابط والأرقام والمعادلات معزولة بـ `dir="ltr"` أو `<bdi>`.
- [ ] `letter-spacing: 0` للخط العربي مع ارتفاع سطر مريح بدون تقطّع حروف.
- [ ] فحص `RTL` و`LTR` في الوضعين الفاتح والداكن على `390px` بدون أي تمرير أفقي.

### برومبت جاهز للنسخ
```text
راجع هذا المكوّن أو الصفحة وفق دليل "صقل الواجهات العربية و RTL": [الصق الكود أو مسار الملف].
افحص وصلّح التالي:
1. استبدل خصائص left/right الفيزيائية بخصائص CSS المنطقية (inline).
2. تأكد أن letter-spacing: 0 للنصوص العربية وارتفاع السطر مريح (1.7+).
3. اعزل الأكواد والروابط والأرقام والمعادلات بـ dir="ltr" و unicode-bidi: isolate.
4. راجع انعكاس الأيقونات الاتجاهية، تباين الفاتح والداكن، وعدم وجود تمرير أفقي على عرض 390px.
اعرض المشاكل الدقيقة مع أقل تعديل CSS/HTML للإصلاح.
```
