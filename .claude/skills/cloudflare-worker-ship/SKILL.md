---
name: cloudflare-worker-ship
description: "Build, test, migrate D1, and ship lean Cloudflare Workers + static assets without production surprises. Use when creating or shipping a Cloudflare Worker with D1, KV, R2, or static assets via Wrangler. استخدمها عند بناء أو نشر خدمة على Cloudflare Workers مع قاعدة D1 أو ملفات ثابتة عبر Wrangler."
---

# Cloudflare Worker Ship — بناء ونشر Cloudflare Workers

## EN

### When to trigger
Run this playbook before deploying a Cloudflare Worker that combines an HTTP API, static assets (`ASSETS` binding), and D1 SQLite migrations.

### Step-by-step protocol
1. **Verify `wrangler.jsonc` bindings & routing**: Check `assets.directory`, `run_worker_first` paths, D1 `database_id`, compatibility date, and custom routes. Confirm private asset prefixes (like `/_private/`) are intercepted by the Worker and never served raw.
2. **Keep Workers stateless & fast**: Avoid global mutable request caches across users, bound every external `fetch` with `AbortSignal.timeout()`, and return explicit `Cache-Control` headers (`no-store` for authenticated JSON, immutable long cache for hashed static assets).
3. **Write idempotent D1 migrations**: Put schema changes in numbered files under `migrations/00XX_name.sql`. Use `CREATE TABLE IF NOT EXISTS` or explicit additive `ALTER TABLE` steps, and always test locally (`wrangler d1 migrations apply <db> --local`) before touching `--remote`.
4. **Separate secrets from config**: Keep non-secret config in `vars`, local secrets in `.dev.vars` (gitignored), and production secrets via `wrangler secret put`. Never hardcode tokens inside `wrangler.jsonc`.
5. **Run the full local build & smoke test**: Build static assets, start `wrangler dev`, and verify key routes (HTML pages, JSON API, auth-gated 401/403 responses, and 404 fallback) with real `curl` checks.
6. **Deploy in safe order**: Apply D1 migrations first (additive-compatible with the currently running Worker), then run `wrangler deploy`, then verify live endpoints and tail logs (`wrangler tail`) for 60 seconds.

### Anti-patterns to avoid
- Running destructive column drops in D1 before the Worker code stops reading those columns.
- Serving private JSON files from the static `public/` directory without a Worker gate blocking direct HTTP access.
- Deploying without checking `wrangler deploy --dry-run` or verifying the bundle size and bindings.

### Definition of Done
- [ ] `wrangler.jsonc` bindings, private routes, and `Cache-Control` headers verified.
- [ ] D1 migrations tested on `--local` before applying to `--remote`.
- [ ] Zero secrets in repo or `wrangler.jsonc`; `.dev.vars` gitignored.
- [ ] Post-deploy `curl` smoke checks pass with expected status codes and headers.

### Copy-paste starter prompt
```text
Prepare a clean Cloudflare Worker ship checklist for this repo:
1. Inspect wrangler.jsonc, Worker entry points, and D1 migrations.
2. Verify private routes are Worker-gated, responses have proper Cache-Control, and external fetches use timeouts.
3. List exact local build, D1 migration (--local then --remote), dry-run, deploy, and post-deploy curl smoke-test commands.
Flag any breaking schema or routing risk before we deploy.
```

## AR

### متى تستخدمها
شغّل هذا الدليل قبل نشر أي خدمة على `Cloudflare Workers` تجمع بين مسارات `API`، وملفات ثابتة عبر `ASSETS`، وتعديلات قاعدة بيانات `D1`.

### خطوات التنفيذ
1. **راجع إعدادات `wrangler.jsonc` والتوجيه**: تأكد من `assets.directory` ومسارات `run_worker_first` ومعرّف قاعدة `D1` وتاريخ التوافق. وتأكد أن أي مجلدات خاصة (مثل `/_private/`) تمر على الـ `Worker` أولاً ولا تنكشف مباشرة.
2. **حافظ على خفّة الـ `Worker` بدون حالة مشتركة**: لا تخزّن بيانات مستخدمين في متغيرات عامة، وحدّد مهلة لكل `fetch` خارجي عبر `AbortSignal.timeout()`، واضبط `Cache-Control` بدقة (`no-store` للبيانات المرتبطة بحساب، وتخزين طويل للملفات الثابتة).
3. **اكتب ترحيلات `D1` بشكل آمن وقابل للتكرار**: ضع تعديلات الجداول في ملفات مرقّمة مثل `migrations/00XX_name.sql`، واختبرها محلياً عبر `wrangler d1 migrations apply <db> --local` قبل لمس `--remote`.
4. **افصل الأسرار عن الإعدادات**: القيم العادية في `vars`، والأسرار المحلية في `.dev.vars` (داخل `.gitignore`)، وأسرار الإنتاج عبر `wrangler secret put`. لا تضع أي مفتاح داخل `wrangler.jsonc`.
5. **ابنِ واختبر محلياً قبل النشر**: شغّل البناء ثم `wrangler dev`، وافحص الصفحات ومسارات الـ `API` وردود `401/403` و`404` بأوامر `curl` حقيقية.
6. **انشر بالترتيب الصحيح**: طبّق ترحيلات `D1` المتوافقة أولاً، ثم نفّذ `wrangler deploy`، وبعدها افحص المسارات الحية وراقب السجلات بـ `wrangler tail` لمدة دقيقة.

### أخطاء شائعة تجنّبها
- حذف عمود في `D1` قبل نشر النسخة الجديدة من الـ `Worker` التي توقّفت عن قراءته.
- وضع ملفات `JSON` خاصة داخل مجلد `public/` بدون حارس في الـ `Worker` يمنع الوصول المباشر لها.
- النشر بدون تشغيل `wrangler deploy --dry-run` والتحقق من حجم الحزمة والربط (`Bindings`).

### قائمة التحقق قبل التسليم
- [ ] إعدادات `wrangler.jsonc` والمسارات الخاصة وترويسات `Cache-Control` مفحوصة.
- [ ] ترحيلات `D1` مجرّبة محلياً (`--local`) قبل تنفيذها على الإنتاج (`--remote`).
- [ ] لا توجد أسرار في المستودع أو `wrangler.jsonc` وملف `.dev.vars` مستبعد من `Git`.
- [ ] فحوصات `curl` بعد النشر ناجحة بنفس رموز الحالة والترويسات المتوقعة.

### برومبت جاهز للنسخ
```text
جهّز لي خطة نشر نظيفة لخدمة Cloudflare Worker في هذا المستودع:
1. افحص wrangler.jsonc ونقطة دخول الـ Worker وترحيلات D1.
2. تأكد أن المسارات الخاصة محمية بالـ Worker، وأن Cache-Control مضبوط، وأن طلبات fetch فيها timeout.
3. اعطني أوامر البناء المحلي، وترحيل D1 (--local ثم --remote)، والفحص التجريبي dry-run، والنشر، وفحوصات curl بعد النشر.
نبّهني لأي مخاطرة في الجداول أو التوجيه قبل النشر.
```
