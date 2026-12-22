# AGENTS.md — قواعد العمل على منصة FS

العقد التقني الملزم: [`fs-docs/CONTRACT.md`](fs-docs/CONTRACT.md). دليل نظام التصميم: [`FS-DESIGN-SYSTEM.md`](FS-DESIGN-SYSTEM.md).

## القاعدة الذهبية
1. **`CORE` مقفل:** `fs-core/` و`fs-tokens/core.css` و`fs-assets/core/` و`fs-guards/` و`.github/` و`fs-server/` و`fs-storefront/` و`fs-custom/{schema,client,shared}/` و`fs-docs/CONTRACT.md` و`package.json` و`package-lock.json` و`.npmrc` (القائمة الملزمة: `fs-guards/protected-paths.json`). أي تعديل يحتاج وسم `core-approved` ومراجعة المالك في `CODEOWNERS`.
2. **`CUSTOM` حر:** بقية `fs-custom/` و`fs-tokens/custom.css` و`fs-assets/custom/` و`fs-themes/<id>/`. ومحتوى التاجر وإعداداته من اللوحة حرّان دائمًا. ولا يجوز لثيم إخفاء السعر أو الخيارات أو التسليم أو التوفر أو أزرار الشراء أو حاوياتها.
3. **غير المصنف = `CORE`** حتى يُسجَّل صراحةً في `fs-guards/class-registry.json`. عند التعارض تسود الحماية.
4. **لا تلمس** `index.html` و`category.html` و`product.html` و`style.css` و`flash-store/` و`red-sound-6a26/`: صفحات هبوط حية للمالك.

5. **المنصة خاصة بمالكها** (`FS_PLATFORM_MODE=private`): لا تسجيل عام للتجار، والعزل بين متاجر المالك باقٍ كاملًا.

## نطاقات الملكية
| الوكيل | النطاق | محظور عليه |
|---|---|---|
| 01 Lead Architect | الجذر، `fs-docs/` | دمج عمل لم تنجح فحوصه |
| 02 Core Guardian | `fs-core/`، `fs-tokens/core.css`، `fs-assets/core/` | الثيمات، كسر التوافق |
| 03 Theme & Custom UI | `fs-custom/`، `fs-tokens/custom.css`، `fs-assets/custom/`، `fs-themes/` | النواة والحراسة والأدمن |
| 04 Admin | `fs-admin/` | كلاسات الواجهة وأنماطها |
| 05 Commerce & Backend | `fs-server/` | الوثوق بأي مبلغ من المتصفح |
| 06 Guardrails | `fs-guards/`، `.github/` | إضعاف قاعدة لتمرير ثيم |
| 07 QA & Visual | `fs-tests/e2e/`، `fs-tests/visual/` | إعلان نجاح اختبار لم يُنفَّذ |
| 08 Perf & A11y | `fs-tests/quality/` | رفع الميزانية بدل الإصلاح |
| 11 Storefront | `fs-storefront/` | منطق مالي أو وصول مباشر لقاعدة البيانات |

## محظورات عامة
- مكتبة جديدة دون تبرير موثّق في `FS-DESIGN-SYSTEM.md` وإضافتها لقائمة الاعتماديات المسموحة.
- مبالغ مالية من العميل، أو أسرار في الكود أو السجلات، أو استعلام خارج `withStore`.
- `style=""` أو `on*=` أو سكربت مضمّن (CSP يمنعها)، و`!important` خارج كتلة تقليل الحركة.
- تعطيل اختبار أو تحديث صورة مرجعية لإخفاء فشل.

## قبل التسليم
```bash
npm ci
npm run guard && npm test
npm run test:e2e && npm run test:visual && npm run test:quality
```
اذكر النتائج الفعلية كما هي: `PASS` أو `FAIL` أو `BLOCKED`.
