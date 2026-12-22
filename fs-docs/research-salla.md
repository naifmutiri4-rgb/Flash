# بحث مرجعي: منصة سلة (Salla) كمرجع معماري

> Agent-09 — تاريخ البحث: 2026-12-22. سلة هنا مرجع للأفكار فقط، وليست قيدًا ولا مصدر كود أو أصول.

## 0. المنهج ودرجات الثقة

| الوسم | المعنى |
|---|---|
| **[P:حزمة]** | قُرئ مباشرةً من ملفات الحزمة الرسمية على npm (قراءة فقط، دون تشغيل) |
| **[S:رقم]** | من **ملخص نتائج بحث** لصفحة سلة الرسمية؛ لم تُفتح الصفحة لأن `docs.salla.dev` و`help.salla.sa` محجوبان في هذه البيئة |
| **غير متحقق منه** | معرفة عامة أو استنتاج بلا مصدر مؤكد |

الحزم (كلها `@salla.sa/*`): `twilight`، `twilight-components`، `base` بإصدار 3.0.123؛ `theme-raed` 1.0.64؛ `twilight-theme-engine` 1.0.278. روابط [S] في القسم 5.

**تنبيه أساسي:** لدى سلة الآن محرّكان: **Twig** (التقليدي) و**React** (TanStack Start مع SSR على الحافة). ثيم رائد المنشور على npm هو نسخة React، وأسماء الـ hooks والبنية تختلف بينهما [P:theme-raed] [S1][S3].

## 1. البنية المعمارية

### 1.1 ملف `twilight.json`

مفاتيح الجذر في رائد: `type, name, description, author_email, repository, support_url, groups, features, settings, components` [P:theme-raed]. غياب `"type": "react"` يجعل الـ CLI يعامل الثيم كـ Twig [P:twilight-theme-engine].

**أنواع الحقول** كما يفرضها المدقق الرسمي `twilight-check-manifest` [P:twilight-theme-engine]:

| `type` | `format` المعروفة |
|---|---|
| `string` | `text, textarea, hidden, image, url, email, color, icon, line` |
| `boolean` | `switch` |
| `number` | `integer, number, numeric, text` |
| `items` | `dropdown, dropdown-list, variable-list` |
| `collection` | `collection` (قائمة عناصر متكررة لها `fields` داخلية) |
| `static` | `title, line, description` (زخرفة للنموذج فقط) |

`type` غير المعروف **خطأ**، أما `format` غير المعروف **فتحذير** فقط.

**خصائص الحقل المشاهدة في رائد** [P:theme-raed]:
- `id, label, value, required, placeholder, description, icon, minLength, maxLength, multilanguage`.
- `conditions`: إظهار شرطي، مثل `{"id":"show_cats","operation":"=","value":true}`.
- `source` لقوائم البيانات: `products, categories, brands, products_tags, blog_articles, custom, Manual`؛ و`sources` مع `variable-list` للروابط.

**قواعد المدقق** [P:twilight-theme-engine]:
- `id` إلزامي وفريد داخل قائمته، بنمط `[-._a-z0-9]`.
- القائمة المنسدلة تحتاج `options` أو `source`.
- الـ `collection` داخل عنصر رئيسية تحتاج `minLength` و`maxLength` صحيحين.
- كل component يحتاج `title, key, path, fields`، و`path` فريد ويبدأ عادةً بـ `home.`.
- المخرجات أخطاء وتحذيرات بمسار دقيق مثل `components[2].fields[1].id`، مع خيار `--strict`.

**`features`**: مصفوفة أسماء. في رائد: `mega-menu, fonts, color, breadcrumb, unite-cards-height, menu-images, filters` وعناصر جاهزة ببادئة `component-` مثل `component-fixed-banner, component-products-slider, component-testimonials, component-youtube` [P:theme-raed]. يُبقي المطوّر ما يدعمه ثيمه فقط [S1].

**`components`**: عناصر رئيسية مخصصة. في رائد 11 عنصرًا، لكل منها `key` (UUID)، و`path`، و`title` ثنائي اللغة، و`icon`، و`image` للمعاينة، و`fields`؛ وبعضها `is_default` [P:theme-raed]. المفتاح الثابت منفصل عن المسار البرمجي، وهذا فصل جيد.

**ملاحظة نقدية:** نص الحقل في رائد يحمل `label` عربيًا مباشرًا أحيانًا، بينما `title` كائن `{ar,en}`؛ أي أن ترجمة لوحة الإعدادات غير موحّدة [P:theme-raed].

### 1.2 بنية مجلد الثيم

| | Twig | React |
|---|---|---|
| القوالب | `src/views/layouts/` (الافتراضي `master.twig`)، `src/views/pages/`، `src/views/components/` بأقسام `home, header, footer, product` [S4][S5][S6] | `app/routes/`، `app/components/`، `app/routes.ts` [P:theme-raed] |
| القيود | مسارات الصفحات الأساسية لا تُعاد تسميتها [S5] | الصفحات الأساسية يولّدها المحرّك، والثيم يتجاوز ما يحتاجه [P:theme-raed] |
| الأنماط | `src/assets/styles` — من مستودع مجتمعي [S7] | `app/styles/` [P:theme-raed] |
| الترجمة | `src/locales/{ar,en}.json` — من مستودع مجتمعي [S7] | `locales/{ar,en}.json` [P:theme-raed] |

**درس مهم:** رائد يحتفظ بملف `FORKS.md` لتتبع مكونات المحرّك المنسوخة، لأن المحرّك لا يحدّثها وقد تتخلف مع كل ترقية [P:theme-raed]. أي أن نسخ مكونات النواة دَين صيانة حتى لدى سلة.

### 1.3 نقاط الحقن (Hooks) والـ Slots

- **Twig:** `{% hook 'head:start' %}`، `{% hook head %}`، `{% hook 'head:end' %}`. ويضيف المحرّك تلقائيًا لكل component نقطتي `component:<path>.start` و`.end`، مثل `component:header.menu.start` [S2].
- **React:** `hookRegistry.register(name, handler, priority)` ويعيد دالة إلغاء، أو `defineHooks({...})`، ويُعرض المكان بـ `<HookSlot name context>` [P:twilight-theme-engine]. الأولوية الافتراضية 50.
- **أمثلة أسماء React** [P:twilight-theme-engine]:
  - عام: `head:start|inner|end`، `body:start|inner|end`، `header:start|end`، `footer:start|end`.
  - الرئيسية: `home:start|content|end`.
  - المنتج: `product:details.start|end`، `product:single.form.start|end`، `product:single.description`، `product:related.start|end`.
  - السلة: `cart:items.start|end`، `cart:summary.start|end`، `cart:submit.start|end`.
  - العميل والشكر: `customer:profile.form.start|end`، `thank-you:start|items.start|payment.end|end`.
- **السجل القابل للاستبدال محدود عمدًا** بثلاثة أنواع: `product:card`، و`home:*`، و`account:layout-pending`. وتجاوز غيرها **يفشل بصمت** [P:twilight-theme-engine] — عيب ينبغي تجنّبه.
- **Slots في Web Components** `<salla-*>` مثل: `salla-modal` (`footer`)، `salla-breadcrumb` (`icon,item`)، `salla-localization-modal` (`header,footer,language,currency`)، `salla-payments` (`cod,payment`)، `salla-verify` (`footer,after-footer`) [P:twilight-components].

### 1.4 ناقل الأحداث (SDK Event Bus)

مبني على `EventEmitter2` [P:base].

| الأداة | السلوك | المصدر |
|---|---|---|
| `salla.event.on / once / listen` | اشتراك عام أو لمرة واحدة | [P:base] |
| `salla.event.dispatch / dispatchEvents` | إطلاق حدث أو عدة أحداث | [P:base] |
| `salla.event.onlyWhen(name, cb)` | إن كان الحدث قد وقع يُنفَّذ فورًا، وإلا ينتظره مرة واحدة؛ يعيد Promise | [P:twilight] [S8] |
| `salla.event.sticky(name)` | المستمع المتأخر يتلقى آخر payload ثم كل ما يليه | [P:base] |
| `salla.<module>.event.onX` | واجهة مسمّاة، مثل `salla.cart.event.onItemAdded((response, product_id) => …)` | [P:twilight] [S9] |

- **صيغة الاسم:** `module::entity.action` ثم `.failed` للفشل. أمثلة: `cart::updated`، `cart::item.added`، `cart::item.added.failed`، `cart::coupon.added`، `cart::coupon.addition.failed`، `auth::logged.in`، `auth::code.sent`، `order::canceled`، `profile::updated`، `currency::changed` [P:base].
- **أهم `salla.cart.event`:** `onUpdated, onItemAdded, onItemUpdated, onItemDeleted, onItemAddedFailed, onCouponAdded, onCouponDeleted, onCouponAdditionFailed, onSubmitted, onSubmitFailed, onCheckoutClicked` [P:twilight].
- **قيد في `onlyWhen`:** الـ callback يُستدعى **بلا payload** في التطبيق الفعلي [P:twilight]. و`sticky` يعالج ذلك.
- **عدم اتساق في التسمية:** `failed` مقابل `not.fetched` و`not.deleted` و`failed.logout` [P:base].
- **قائمة بيضاء للـ component hooks:** مثل `salla-add-product-button` ← `validate, componentDidLoad`، و`salla-products-list` ← `beforeBuildListUrl, beforeAppendItems` [P:twilight].

### 1.5 طبقات الأنماط (ITCSS)

البنية الفعلية في `app/styles` [P:theme-raed]:

| الطبقة | المحتوى |
|---|---|
| `01-settings` | متغيرات عامة ونقاط التوقف |
| `02-generic` | `reset, common, tooltip, animations, rtl, ltr, mixins` |
| `03-elements` | `form, buttons, radio, radio-images` |
| `04-components` | `header, footer, product, cart, home-blocks, slider, loyalty, …` |
| `05-utilities` | `chat-bots, swal, safari-fixes, font-customization` |

- مكتبات الطرف الثالث (`vendor/swiper.css`) تُستورد قبل طبقات المكونات ليسهل تجاوزها.
- الألوان متغيرات CSS مثل `--color-primary`، ونصف القطر الموحّد `--s-radius` تقرؤه الـ Web Components.
- توجد ملفات `critical.scss` منفصلة للـ Critical CSS.
- تعليمات رائد تفرض الخصائص المنطقية (`ms-*`, `ps-*`, `text-start`) بدل اليمين واليسار.
- وجود `!important` في `font-customization.scss` علامة على صراع أولوية يحلّه `@layer` عندنا.

## 2. رحلة التاجر في تصميم متجره

1. **متجر الثيمات:** تصفّح ومعاينة المتجر بأي ثيم قبل شرائه أو تفعيله [S10]. ويمكن تجربة حتى خمسة ثيمات مدفوعة كنسخ تجريبية قابلة للتخصيص والمعاينة [S11].
2. **التثبيت:** ينشئ نسخة جديدة من الثيم في صفحة «تصميم المتجر» [S12]، ولا يعني ذلك نشرها.
3. **الدخول للتخصيص:** «المتجر وقنوات البيع» ← «تصميم المتجر» ← «تخصيص النسخة» [S13].
4. **الألوان والخطوط:** تبويب «خيارات التصميم»: لون المتجر، خطوط جاهزة، خط مخصص، ووضع داكن للشريطين بحسب الثيم [S14][S15].
5. **الهيدر والفوتر:** تبويب مستقل لاختيار قائمة موجودة أو إنشاء قائمة، مع قنوات الدعم والتواصل وروابط التطبيق وشارة التوثيق؛ تختلف الخيارات بحسب الثيم [S16].
6. **عناصر الصفحة الرئيسية** [S13]:
   - **إضافة:** «إضافة عنصر جديد»، فيظهر أسفل القائمة. العناصر نوعان: خاصة بالثيم وعامة.
   - **ترتيب:** سحب وإفلات بمقبض العنصر.
   - **إخفاء وإظهار:** من قائمة (…)، ومعها التكرار وإعادة التسمية والحذف.
   - **المحتوى الداخلي:** ترتيب محتويات العنصر وإخفاء بعضها من شاشة التعديل.
7. **CSS/JS مخصص:** محرر أكواد للتاجر [S17][S20].
8. **نسخ الثيم:** «تكرار النسخة» أو «إنشاء نسخة»، ثم إعادة تسمية وتخصيص. عدد النسخ يختلف بحسب الباقة [S11].
9. **المعاينة قبل النشر:** تفتح نسخة المتجر في صفحة مستقلة [S11].
10. **النشر:**
    - **افتراضي:** لجميع العملاء، ونسخة افتراضية واحدة فقط في كل وقت [S18].
    - **مخصص:** نسخة أو أكثر لدولة أو مدينة أو لغة [S18].
11. **الجدولة:** متاحة مع النوعين، ويظهر تاريخ التفعيل بجانب النسخة. الحالات: مسودة، مجدولة، منشورة. ويمكن تعديل النشر أو إلغاؤه لاحقًا [S19]. لم يظهر في النتائج خيار **تاريخ انتهاء** أو عودة تلقائية (غير متحقق من عدم وجوده).
12. **الرجوع لإصدار سابق:** لم يظهر توثيق لزر Rollback مباشر. ما ثبت: لا تُحذف النسخة المنشورة قبل نشر أخرى [S11]. ونشر نسخة قديمة أو مكررة احتياطيًا **بديل عملي مستنتج** وليس ميزة موثقة.

## 3. ما نعتمده وما نحسّنه

| المجال | نعتمده من سلة | ما نحسّنه | التوصية العملية لمنصتنا |
|---|---|---|---|
| `theme.schema.json` | أنواع الحقول الستة، `conditions`، `source`، `multilanguage`، `collection` بحدود | تسمية موحّدة وتحقق حقيقي للقيم | JSON Schema بإصدار `schemaVersion`؛ كل `label` كائن `{ar,en}`؛ `format` المجهول **خطأ**؛ أنواع إضافية `font, spacing, range, product-ref` |
| التحقق | مدقق CLI بمسارات أخطاء دقيقة | يفحص شكل الملف لا قيم التاجر | مدقق واحد مشترك بين CI ولوحة الأدمن والخادم؛ ويُفحص كل `value` عند الحفظ |
| الإعدادات | قيم الثيم منفصلة عن الكود | ترقية الثيم قد تكسر القيم | `settings_data` منفصل عن الـ schema، مع `migrations` بين الإصدارات |
| Section Builder | إضافة، ترتيب، إخفاء، تكرار، تسمية، حذف | بناء لكل الصفحات | `{instanceId, sectionType, order, hidden, settings}`؛ بدائل للسحب بلوحة المفاتيح (أعلى/أسفل)؛ تراجع وإعادة |
| تصنيف الأقسام | خاصة بالثيم وعامة | حفظ المحتوى عند تبديل الثيم | أقسام عامة محمولة بين الثيمات، والقسم غير المدعوم يُحفظ معطّلًا ولا يُحذف |
| الألوان والخطوط | تبويب واحد بسيط ومتغيرات CSS | حماية التباين | توليد tokens داخل `[data-fs-theme]`؛ منع أو تحذير عند تباين أقل من 4.5:1؛ خطوط من قائمة بيضاء |
| المسودات | نسخ متعددة ومعاينة مستقلة | عزل ومشاركة آمنة | `theme_versions` بحالات `draft, scheduled, published, archived`؛ رابط معاينة موقّع وقصير العمر مع `noindex` |
| النشر الموجّه | دولة، مدينة، لغة | قواعد تعارض واضحة | أولوية صريحة: الأكثر تحديدًا أولًا، ثم الافتراضي؛ يُؤجَّل للمرحلة الثانية |
| الجدولة | تاريخ تفعيل ظاهر بجانب النسخة | انتهاء وعودة تلقائية | `publish_at` و`revert_at` بتوقيت المتجر وتخزين UTC؛ مهمة Idempotent؛ إعادة الفحص لحظة التفعيل |
| Rollback | عدم حذف النسخة المنشورة | لا يوجد زر موثق | كل نشر ينتج لقطة **غير قابلة للتعديل** مع `SHA-256`؛ التبديل بمؤشر `active_version_id` داخل معاملة؛ زر رجوع فوري وسجل تدقيق |
| Hooks | `area:part.start/end` مع أولوية وإلغاء تسجيل | الفشل الصامت، والحقن قرب الدفع | سجل مُعلن يرفض الاسم المجهول؛ عزل خطأ كل hook؛ **لا hooks قابلة للكتابة** في الدفع وOTP |
| SDK | `module::entity.action`، `on/once/onlyWhen/sticky`، الواجهة المسمّاة | تسمية متضاربة و`onlyWhen` بلا payload | `fs.event.on/once/off/onlyWhen` تعيد `unsubscribe` وتمرر آخر payload؛ لاحقة فشل واحدة `.failed`؛ أنواع TypeScript |
| حماية النواة | سجل استبدال محدود، وقائمة بيضاء للـ component hooks | — | الثيم يقرأ أحداث السلة ولا يحقن أسعارًا؛ الخادم يعيد حساب كل مبلغ |
| الأنماط | ترتيب ITCSS وفصل RTL/LTR و`critical` | `!important` وصراع الأولوية | `@layer fs-settings, fs-generic, fs-elements, fs-components, fs-utilities, fs-custom, fs-core`؛ خصائص منطقية فقط |
| CSS/JS التاجر | محرر CSS مفيد للمتقدمين | الـ JS الحر خطر XSS وسرقة جلسات | CSS مُنقّى ومحصور بجذر الثيم؛ **لا JS حر** افتراضيًا، والبديل تطبيقات موقّعة ومعزولة |
| ترقية المحرّك | نواة كحزمة والثيم تطبيق صغير | النسخ (Forks) تتقادم | منع نسخ ملفات `fs-core/`؛ الامتداد عبر slots وtokens؛ فحص توافق الإصدارات |

**ملاحظة على `@layer`:** الطبقة المتأخرة تغلب السابقة، لذا وُضعت `fs-core` بعد `fs-custom` لتبقى النواة مقفلة، ويخصّصها التاجر عبر الـ tokens فقط. هذا لا يكفي وحده: `!important` يعكس ترتيب الطبقات، والـ CSS خارج أي طبقة يغلبها جميعًا. لذلك يُغلَّف CSS التاجر داخل `fs-custom` على الخادم، ويرفض `check-theme` استخدام `!important` ومحددات النواة.

## 4. ترتيب التنفيذ المقترح وما بقي مفتوحًا

1. `theme.schema.json` والمدقق المشترك (يعتمد عليهما كل ما يلي).
2. `theme_versions` باللقطات غير القابلة للتعديل، ثم المعاينة الموقّعة، والنشر، والـ Rollback.
3. Section Builder للرئيسية، ثم تعميمه على الصفحات.
4. `fs.event` وسجل الـ hooks المُعلن.
5. الجدولة مع `revert_at`، ثم النشر الموجّه.

**لم يُتحقق منه:** تفاصيل الأزرار الحالية في لوحة سلة، ووجود Rollback مباشر أو تاريخ انتهاء، والبنية الداخلية الكاملة لثيم رائد بنسخة Twig. التوصيات في القسم 3 قرارات هندسية مقترحة وليست وصفًا لسلة.

## 5. المصادر

- **[P:*]** `https://www.npmjs.com/package/@salla.sa/<name>` بالإصدارات المذكورة في القسم 0.
- [S1] https://docs.salla.dev/421921m0 و https://docs.salla.dev/twilight/react/guide/settings
- [S2] https://docs.salla.dev/422552m0
- [S3] https://docs.salla.dev/twilight/react/guide/layout-and-components
- [S4] https://docs.salla.dev/twilight-engine/layouts-overview
- [S5] https://docs.salla.dev/422556m0
- [S6] https://docs.salla.dev/422580m0
- [S7] https://github.com/aminovski10/athhar-twilight (مجتمعي، غير رسمي)
- [S8] https://docs.salla.dev/doc-422611 و https://docs.salla.dev/888746f0
- [S9] https://docs.salla.dev/doc-422610 و https://docs.salla.dev/422629m0
- [S10] https://help.salla.sa/article/-%D9%85%D8%AA%D8%AC%D8%B1-%D8%A7%D9%84%D8%AB%D9%8A%D9%85%D8%A7%D8%AA/r82be2jrf9wgyxahtnz9ug0d
- [S11] https://help.salla.sa/article/162694828 و https://help.salla.sa/en/article/theme-store/rddasl45j3g2nlj4xekoj0sp
- [S12] https://help.salla.sa/article/%D8%AB%D9%8A%D9%85-%D9%81%D8%B1%D9%8A%D8%AF-1/rt3wu8nm9iixi88jnwf11mo5
- [S13] https://help.salla.sa/article/1255017559
- [S14] https://help.salla.sa/article/516372030
- [S15] https://help.salla.sa/en/article/theme-design-options/p3b5xvoo6g0l79a7y76qp25k
- [S16] https://help.salla.sa/en/article/store-menus-customizing-the-header-footer/uvxal63d0sypx3y239arb6je
- [S17] https://help.salla.sa/en/article/style-your-store-with-css/bg0cm6lq9ik467wpqbblq53m
- [S18] https://help.salla.sa/article/1042467793 و https://help.salla.sa/article/332527199
- [S19] https://help.salla.sa/en/article/managing-themes-customization-and-store-content-protection/noq1evfqv961rl0kmv3f2lek
- [S20] https://help.salla.sa/subcategory/%D8%AA%D8%AE%D8%B5%D9%8A%D8%B5-%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%A7%D9%84%D8%AB%D9%8A%D9%85/bpe2a8l5y2jebwisqe5wnjui
