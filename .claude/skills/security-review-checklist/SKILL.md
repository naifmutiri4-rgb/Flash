---
name: security-review-checklist
description: "Catch broken auth, IDOR, injection, weak CSP, and leaked secrets before code hits production. Use before merging a PR, shipping a new endpoint, adding auth/payments, or deploying to production. استخدمها قبل دمج Pull Request أو إطلاق مسار API جديد أو إضافة تسجيل دخول ودفع أو النشر للإنتاج."
---

# Security Review Checklist — قائمة مراجعة الأمان قبل الإطلاق

## EN

### When to trigger
Run this checklist on every pull request or release that handles user accounts, paid entitlements, file uploads, external webhooks, database queries, HTML rendering, or secret keys.

### Step-by-step protocol
1. **Audit auth & object ownership (IDOR / BOLA)**: For every endpoint, verify *both* authentication ("who are you?") and authorization ("do you own this record or have this entitlement?"). Never trust a `userId`, `role`, or `isPro` flag sent from the browser.
2. **Check injection surfaces**: Ensure every SQL query uses parameterized bindings (zero string concatenation). Verify shell commands, redirects, and template renders escape or strictly allowlist untrusted input.
3. **Inspect XSS & CSP headers**: Check any `innerHTML`, `dangerouslySetInnerHTML`, or Markdown-to-HTML pipeline. Confirm `Content-Security-Policy` avoids `'unsafe-inline'` scripts where possible, and cookies carry `HttpOnly`, `Secure`, and `SameSite`.
4. **Verify secrets & config hygiene**: Search diffs for API keys, tokens, webhook secrets, or private URLs. Confirm `.env`, `.dev.vars`, and build artifacts containing private data are excluded from public static directories and Git history.
5. **Check abuse & rate limits**: Ensure login, OTP, checkout, AI generation, and search endpoints have rate limits, request-size caps, and server-side timeouts.
6. **Verify webhook & third-party trust**: Confirm payment or external webhooks validate cryptographic signatures over the raw request body and enforce idempotency keys to prevent replay attacks.
7. **Rank findings by real impact**: Report every issue as `Blocker`, `High`, or `Hardening` with exact `file:line`, an attack scenario, and the minimal fix.

### Anti-patterns to avoid
- Relying on frontend route guards or hidden buttons to protect paid or admin endpoints.
- Printing full tokens, session cookies, or stack traces into client error responses or public logs.
- Marking a security review "clean" without actually reading the server handler and auth middleware.

### Definition of Done
- [ ] Every modified endpoint checked for server-side auth + record ownership.
- [ ] All queries parameterized and untrusted HTML/URLs sanitized.
- [ ] No hardcoded secrets or private files exposed in public build output.
- [ ] Rate limits, payload caps, and webhook signature checks verified.

### Copy-paste starter prompt
```text
Run a pre-ship Security Review on this diff/files: [list files or paste diff].
Check specifically for:
1. Server-side auth & IDOR / broken object-level authorization.
2. SQL/command injection, open redirects, and XSS / CSP weaknesses.
3. Secret leaks, private files in public folders, and missing cookie flags.
4. Rate limits, payload size bounds, and webhook signature verification.

Return findings ranked by severity (Blocker / High / Hardening) with exact file:line, exploit scenario, and minimal patch.
```

## AR

### متى تستخدمها
شغّل هذه القائمة قبل كل `Pull Request` أو نشر يتعامل مع حسابات المستخدمين، الصلاحيات المدفوعة، رفع الملفات، الـ `Webhooks`، استعلامات قواعد البيانات، عرض `HTML`، أو المفاتيح السرية.

### خطوات التنفيذ
1. **افحص الصلاحيات وملكية البيانات (`IDOR / BOLA`)**: لكل مسار `API`، تأكد من التحقق من الهوية («من أنت؟») ومن الملكية («هل تملك هذا السجل أو هذا الاشتراك؟»). لا تثق أبداً في `userId` أو `role` أو `isPro` مرسلة من المتصفح.
2. **فحص منافذ الحقن (`Injection`)**: تأكد أن كل استعلام `SQL` يستخدم معاملات مربوطة (`Parameterized Queries`) بدون دمج نصوص. وتأكد أن أوامر الطرفية والتحويلات (`Redirects`) تستخدم قائمة بيضاء أو تعقيم صارم للمدخلات.
3. **مراجعة `XSS` وترويسات `CSP`**: راجع أي استخدام لـ `innerHTML` أو تحويل `Markdown` إلى `HTML`. وتأكد أن سياسة `Content-Security-Policy` مضبوطة بإحكام وأن الكوكيز تحمل `HttpOnly` و`Secure` و`SameSite`.
4. **نظافة المفاتيح والملفات الحساسة**: ابحث في التعديلات عن مفاتيح `API` أو توكنات أو أسرار `Webhook`. وتأكد أن ملفات `.env` و`.dev.vars` وأي بيانات خاصة محجوبة عن المجلد العام (`public`) وعن سجل `Git`.
5. **حدود الاستخدام (`Rate Limits`)**: تأكد أن مسارات الدخول ورموز التحقق والدفع وتوليد الذكاء الاصطناعي عليها حدود طلبات، وسقف لحجم الطلب، ومهلة زمنية على السيرفر.
6. **توثيق الـ `Webhooks`**: تأكد أن `Webhooks` الدفع تتحقق من التوقيع التشفيري على جسم الطلب الخام (`Raw Body`) وتمنع إعادة التشغيل (`Replay`) بمفاتيح عدم التكرار.
7. **رتّب النتائج حسب الأثر الفعلي**: صنّف كل ملاحظة إلى «مانع للإطلاق / عالي / تحصين» مع اسم الملف ورقم السطر وسيناريو الاستغلال وأقصر إصلاح.

### أخطاء شائعة تجنّبها
- الاعتماد على إخفاء الأزرار أو حماية المسارات في الواجهة فقط لحماية بيانات مدفوعة أو إدارية.
- طباعة التوكنات أو الكوكيز أو الـ `Stack Trace` في ردود الأخطاء للمستخدم أو في السجلات العامة.
- إعلان أن الكود «آمن» بدون قراءة معالج السيرفر وطبقة التحقق فعلياً.

### قائمة التحقق قبل التسليم
- [ ] كل مسار معدّل مفحوص من ناحية الهوية وملكية السجل على السيرفر.
- [ ] كل الاستعلامات مربوطة بالمعاملات وكل مدخلات `HTML` والروابط معقّمة.
- [ ] لا توجد مفاتيح مدمجة ولا ملفات خاصة منكشفة في مخرجات البناء العام.
- [ ] حدود الطلبات وحجم الحمولة وتواقيع الـ `Webhooks` متحقّق منها.

### برومبت جاهز للنسخ
```text
نفّذ مراجعة أمان قبل الإطلاق على هذه الملفات أو التعديلات: [اذكر الملفات أو الصق الـ diff].
ركّز على:
1. التحقق من الهوية وملكية السجلات على السيرفر (IDOR).
2. حقن SQL والأوامر، التحويل المفتوح، وثغرات XSS وCSP.
3. تسريب المفاتيح أو كشف ملفات خاصة في المجلد العام وخصائص الكوكيز.
4. حدود الطلبات، حجم الحمولة، والتحقق من توقيع الـ Webhooks.

اعطني النتائج مرتّبة حسب الخطورة (مانع / عالي / تحصين) مع الملف والسطر وسيناريو الخطر وأقل تعديل للإصلاح.
```
