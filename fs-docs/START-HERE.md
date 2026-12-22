# منصة FS: التشغيل على جهازك

تحتاج: Node.js إصدار 22 أو أحدث، وPostgreSQL إصدار 16.

1. افتح المجلد في الطرفية وثبّت المكتبات: `npm ci --omit=dev`
2. انسخ `.env.example` إلى ملف اسمه `.env`، وعدّل فيه بيانات الاتصال بقاعدة البيانات.
3. جهّز قاعدة البيانات: `node --env-file=.env fs-server/scripts/migrate.js`
4. أضف متاجر تجريبية: `node --env-file=.env fs-server/scripts/seed.js`
5. شغّل: `node --env-file=.env fs-server/index.js`

| الصفحة | الرابط |
|---|---|
| المتجر التجريبي | http://demo.localhost:4100 |
| لوحة الأدمن | http://admin.localhost:4100 |

الدخول التجريبي: merchant@demo.test أو owner@fs.test، وكلمة المرور fs-dev-password.

- هذا إعداد تطوير. قبل النشر الفعلي اقرأ قسم Production في `fs-server/README.md`، ولا تستخدم كلمات المرور التجريبية.
- الدفع التجريبي مقفل في الإنتاج. الدفع بالبطاقة يحتاج مزود دفع، ودخول العملاء يحتاج مزود رسائل جوال.
- لا ترفع ملف `.env` على GitHub ولا ترسله لأحد.

## وين أعدّل؟

| اللي تبيه | المكان | الحالة |
|---|---|---|
| ألوان وخطوط وزوايا كل المتاجر | `fs-tokens/custom.css` | حر |
| شكل البطاقات والبنرات والأقسام | `fs-custom/` ما عدا schema وclient وshared | حر |
| ثيم خاص بموقعك | انسخ `fs-themes/ramz` باسم جديد، وغيّر الاسم في `manifest.json` وكل ملفات CSS | حر |
| شاشات لوحة الأدمن وشكلها | `fs-admin/client/screens` و`fs-admin/styles` | معزول عن المتجر |
| السلة والدفع والدخول والطلبات | `fs-core/` | مقفل |
| الأسعار والصلاحيات وقاعدة البيانات | `fs-server/` | مقفل |

بعد أي تعديل شغّل `npm run guard`. إذا طلع خطأ، فالتعديل لمس شيئًا محميًا أو أخفى السعر أو زر الشراء.
قائمة كل الكلاسات ورحلة العميل في `fs-docs/classes-guide/fs-classes-guide.txt`.
