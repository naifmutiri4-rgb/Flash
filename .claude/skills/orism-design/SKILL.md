---
name: orism-design
description: "Complete Orism Design library (learn.orism.ai/design): 81 RTL/LTR HTML+CSS components (including 12 Salla & Zid e-commerce components), 8 full-page templates, 6 design systems (Glass, Metal, Editorial, Souq, Pulse, Cloud), 12 Arabic/English color palettes, and 5 multi-screen UI/UX flows. Use when designing or building websites, landing pages, SaaS/store UIs, Salla/Zid theme sections, or choosing Orism color palettes, design systems, and UX patterns. استخدمها عند تصميم أو بناء مواقع، صفحات هبوط، متاجر سلة وزد، أنظمة تصميم، لوحات ألوان، أو مكوّنات واجهة من مكتبة Orism Design."
---

# Orism Design — مكتبة التصميم الكاملة

Complete offline mirror of **learn.orism.ai/design** (bilingual Arabic RTL & English LTR, zero-JS HTML + CSS using `--o-*` custom properties and CSS logical properties, compatible with any website as well as **Salla** and **Zid** store themes).

## How to Use This Skill

1. Always load `references/base-and-platforms.md` via `get_skill_resources` when writing production HTML/CSS (for the shared base CSS, default `--o-*` variables, and Salla/Zid theme rules).
2. Pick a **Design System** (`references/design-systems.md`) or **Color Palette** (`references/palettes.md`) first so all components share consistent `--o-*` CSS variables in both Light and Dark mode.
3. Load only the specific component(s), template, or UI/UX flow you need using `get_skill_resources`:
   - Base CSS & Salla/Zid rules: `references/base-and-platforms.md`
   - 12 Color Palettes: `references/palettes.md`
   - 6 Design Systems: `references/design-systems.md`
   - 8 Full-Page Templates: `references/templates.md`
   - 5 Multi-Screen UI/UX Flows: `references/uiux-flows.md`
   - Any of the 81 Components: `references/components/<id>.md`

---

## 1. Design Systems (6) — `references/design-systems.md`

| ID | Name (AR / EN) | Summary |
|---|---|---|
| `glass` | زجاج / Glass | ألواح زجاج مطفي طايرة فوق ضو ملوّن ناعم. نفس شكل اورسم: هادي وخفيف، لمنتجات يستخدمها الناس كل يوم. |
| `metal` | معدن / Metal | جرافيت وكروم مصقول، والداكن أول. حلقة ضو تدور حول الزر الرئيسي. للتقنية والسيارات والساعات والإطلاقات. |
| `ink` | تحرير / Editorial | أبيض ورقي، عناوين Serif، ولون أحمر واحد. للصفحات اللي تنقرأ: مدونات، تقارير، مجلات، ومكاتب محاماة. |
| `souq` | سوق / Souq | رملي دافي وطيني وزيتوني، بزوايا كبيرة وودودة. معمول للمتاجر: أكل، بيت، هدايا، وأشياء مصنوعة باليد. |
| `pulse` | نبض / Pulse | أبيض حاد، بنفسجي كهربائي ولمعة ليموني. شكل البرامج الحديثة: لوحات تحكم، SaaS، وتقنية مالية. |
| `cloud` | غيمة / Cloud | ألوان باستيل، زوايا مدوّرة وكلام ناعم. للتعليم والصحة والأطفال والخدمات اللي لازم تحس إنها لطيفة. |

## 2. Color Palettes (12) — `references/palettes.md`

| ID | Name (AR / EN) | Brand (Light) | Accent (Light) |
|---|---|---|---|
| `mono` | حبر / Ink | `#0A0A0A` | `#7A7A7A` |
| `lapis` | لازورد / Lapis | `#2B3FE0` | `#7C4DFF` |
| `dusk` | غروب / Dusk | `#C2410C` | `#DB2777` |
| `oasis` | واحة / Oasis | `#0F766E` | `#65A30D` |
| `rose` | ورد الطائف / Taif Rose | `#BE185D` | `#F97362` |
| `plum` | برقوق / Plum | `#6D28D9` | `#C026D3` |
| `saffron` | زعفران / Saffron | `#8E5606` | `#EA580C` |
| `glacier` | جليد / Glacier | `#0369A1` | `#0891B2` |
| `ember` | جمر / Ember | `#C22121` | `#EA580C` |
| `lavender` | خزامى / Lavender | `#7C3AED` | `#3B82F6` |
| `sea` | رمل وبحر / Sand and Sea | `#0E7490` | `#C2853A` |
| `midnight` | منتصف الليل / Midnight | `#4F46E5` | `#0891B2` |

## 3. Full-Page Templates (8) — `references/templates.md`

| ID | Template (AR / EN) | Sections |
|---|---|---|
| `shop-landing` | صفحة هبوط لخدمة SaaS / SaaS landing page | 8 |
| `store-home` | الصفحة الرئيسية للمتجر / Store home page | 9 |
| `product-page` | صفحة المنتج / Product page | 8 |
| `product-launch` | صفحة إطلاق / Product launch | 10 |
| `pricing-page` | صفحة الأسعار / Pricing page | 6 |
| `about-us` | صفحة من نحن / About page | 7 |
| `waitlist` | صفحة قائمة الانتظار / Waitlist page | 5 |
| `blog-home` | الصفحة الرئيسية للمدونة / Blog home | 4 |

## 4. UI/UX Flows (5) — `references/uiux-flows.md`

| ID | Flow (AR / EN) | Moments |
|---|---|---|
| `checkout-in-three` | إتمام الطلب في ثلاث شاشات / A checkout in three screens | 3 |
| `one-list-four-states` | قائمة وحدة، أربع حالات / One list, four states | 4 |
| `sign-in-with-a-code` | دخول برمز / Sign in with a code | 3 |
| `sign-up-moments` | تسجيل في ثلاث لحظات / A sign-up in three moments | 3 |
| `undo-or-ask` | تراجع، أو اسأل أول / Undo, or ask first | 3 |

## 5. Components Catalog (81) — `references/components/<id>.md`

### أقسام الصفحة / Page sections

| ID | Component (AR / EN) | Category |
|---|---|---|
| `centered-nav` | Navbar بالشعار في النص / Centered navbar | التنقّل |
| `mobile-tab-bar` | Tab bar للجوال / Mobile tab bar | التنقّل |
| `top-bar` | شريط تنقّل زجاجي / Glass navbar | التنقّل |
| `sale-banner` | بانر عرض / Promo banner | شريط الإعلان |
| `shipping-bar` | شريط الإعلانات / Announcement bar | شريط الإعلان |
| `hero-center` | Hero في المنتصف / Centered hero | واجهات البداية |
| `hero-numbers` | Hero بالأرقام / Hero with stats | واجهات البداية |
| `hero-phone` | Hero مع جوال / Hero with phone | واجهات البداية |
| `hero-split` | Hero مقسوم / Split hero | واجهات البداية |
| `logo-row` | سحابة شعارات / Logo cloud | شعارات وأرقام |
| `stats-band` | إحصائيات / Stats | شعارات وأرقام |
| `bento-features` | شبكة Bento / Bento grid | المزايا |
| `three-reasons` | بطاقات المزايا / Feature cards | المزايا |
| `steps-row` | كيف يشتغل / How it works | كيف تشتغل |
| `big-quote` | رأي عميل مميّز / Featured testimonial | آراء العملاء |
| `testimonial-trio` | بطاقات آراء العملاء / Testimonial cards | آراء العملاء |
| `billing-toggle` | أسعار شهري وسنوي / Pricing with toggle | الأسعار |
| `compare-table` | مقارنة الباقات / Plan comparison | الأسعار |
| `three-plans` | بطاقات الأسعار / Pricing cards | الأسعار |
| `accordion-cards` | بطاقات الأسئلة / FAQ cards | الأسئلة |
| `faq-list` | أسئلة شائعة / FAQ accordion | الأسئلة |
| `team-grid` | شبكة الفريق / Team grid | الفريق |
| `newsletter-band` | اشتراك في النشرة / Newsletter signup | النشرة |
| `closing-band` | دعوة للبدء / Call to action | دعوة للبدء |
| `big-footer` | فوتر بأعمدة / Footer with columns | نهاية الصفحة |
| `small-footer` | فوتر بسيط / Minimal footer | نهاية الصفحة |

### قطع الواجهة / UI pieces

| ID | Component (AR / EN) | Category |
|---|---|---|
| `arrow-buttons` | مجموعة أزرار / Button set | الأزرار |
| `contact-bubble` | زر المحادثة / Chat button | الأزرار |
| `code-input` | خانات رمز التحقق / OTP input | حقول الإدخال |
| `fields-with-errors` | حقول مع تحقق / Input with validation | حقول الإدخال |
| `file-drop` | رفع الملفات / File upload | حقول الإدخال |
| `quantity-stepper` | عدّاد الكمية / Quantity stepper | حقول الإدخال |
| `range-slider` | شريط تمرير / Range slider | حقول الإدخال |
| `search-field` | بحث مع اقتراحات / Search with suggestions | حقول الإدخال |
| `select-field` | قائمة منسدلة / Select | حقول الإدخال |
| `check-list` | قائمة مهام متحركة / Animated checklist | المفاتيح والاختيارات |
| `radio-cards` | بطاقات اختيار / Radio cards | المفاتيح والاختيارات |
| `settings-switches` | مفاتيح الإعدادات / Settings switches | المفاتيح والاختيارات |
| `star-rating` | تقييم بالنجوم / Star rating | المفاتيح والاختيارات |
| `contact-form` | نموذج تواصل / Contact form | نماذج كاملة |
| `sign-in-card` | تسجيل الدخول / Sign in | نماذج كاملة |
| `sign-up-card` | فتح حساب / Sign up | نماذج كاملة |
| `segmented-choice` | أزرار مقسّمة / Segmented control | التبويبات |
| `slide-tabs` | تبويبات متحركة / Animated tabs | التبويبات |
| `breadcrumb-trail` | مسار التنقّل (Breadcrumbs) / Breadcrumbs | القوائم والمسارات |
| `dropdown-menu` | قائمة منسدلة / Dropdown menu | القوائم والمسارات |
| `page-numbers` | ترقيم الصفحات / Pagination | القوائم والمسارات |
| `side-menu` | القائمة الجانبية (Sidebar) / Sidebar | القوائم والمسارات |
| `cookie-note` | بانر الكوكيز / Cookie banner | التنبيهات |
| `three-alerts` | تنبيهات / Alerts | التنبيهات |
| `toast-stack` | إشعارات متراكبة / Toast stack | التنبيهات |
| `dialog-confirm` | نافذة تأكيد / Confirm dialog | النوافذ والتلميحات |
| `tooltip-hint` | تلميح (Tooltip) / Tooltip | النوافذ والتلميحات |
| `progress-steps` | خطوات التقدّم / Progress steps | التحميل والتقدّم |
| `skeleton-card` | هيكل التحميل (Skeleton) / Skeleton loader | التحميل والتقدّم |
| `spinners` | مؤشرات التحميل / Loaders | التحميل والتقدّم |
| `avatar-group` | مجموعة صور الفريق (Avatars) / Avatar group | الشارات والصور الرمزية |
| `badges-set` | شارات الحالة / Status badges | الشارات والصور الرمزية |
| `link-page` | صفحة روابط / Link in bio | البطاقات |
| `post-card` | بطاقات المدونة / Blog cards | البطاقات |
| `profile-card` | بطاقة الملف الشخصي / Profile card | البطاقات |
| `stat-cards` | بطاقات المؤشرات / KPI cards | البطاقات |
| `action-list` | قائمة إجراءات / Action list | الجداول والقوائم |
| `activity-feed` | سجل النشاط / Activity feed | الجداول والقوائم |
| `data-table` | جدول بيانات / Data table | الجداول والقوائم |
| `empty-state` | حالة فارغة / Empty state | الحالات الفاضية |
| `border-trace-card` | بطاقة بإطار ضوئي / Border beam card | المؤثرات |
| `logo-marquee` | شعارات متحركة / Logo marquee | المؤثرات |
| `shimmer-text` | نص لامع / Shimmer text | المؤثرات |

### للمتاجر / For a store

| ID | Component (AR / EN) | Category |
|---|---|---|
| `category-chips` | حبوب التصنيفات / Category pills | المنتجات |
| `product-buy-box` | تفاصيل المنتج / Product details | المنتجات |
| `product-card` | بطاقة منتج / Product card | المنتجات |
| `product-grid` | شبكة منتجات / Product grid | المنتجات |
| `cart-lines` | درج السلة / Cart drawer | السلة وإتمام الطلب |
| `checkout-steps` | خطوات الدفع / Checkout steps | السلة وإتمام الطلب |
| `discount-code` | كود الخصم / Discount code | السلة وإتمام الطلب |
| `order-summary` | ملخّص الطلب / Order summary | السلة وإتمام الطلب |
| `order-history` | سجل الطلبات / Order history | الطلبات |
| `order-tracking` | تتبّع الطلب / Order tracking | الطلبات |
| `review-card` | بطاقة تقييم / Review card | التقييمات والثقة |
| `trust-badges` | شارات الثقة / Trust badges | التقييمات والثقة |
