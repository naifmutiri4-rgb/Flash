import json,re,os
# Rebuilds fs-classes-guide.txt from the registry, the CSS files and examples.json: python3 fs-docs/classes-guide/build.py
D=os.path.dirname(os.path.abspath(__file__))+'/';R=os.path.abspath(D+'../..')+'/'
ex=json.load(open(D+'examples.json'));T=json.load(open(R+'fs-guards/class-registry.json'))['tiers']
ex['fs-admin-pagination']='''<nav class="fs-admin-pagination" aria-label="الصفحات">
  <button type="button" class="fs-admin-app__button" disabled>السابق</button>
  <span class="fs-admin-pagination__info">صفحة 1 من 5</span>
  <button type="button" class="fs-admin-app__button">التالي</button>
</nav>
'''
ex['fs-admin-rollback']='''<div class="fs-admin-rollback">
  <p class="fs-admin-main__muted">شرح قصير</p>
  <ol class="fs-admin-rollback__list">
    <li class="fs-admin-rollback__item fs-admin-rollback__item--live">
      <div class="fs-admin-rollback__text"><strong>اسم التصميم</strong>
        <p class="fs-admin-rollback__hash">SHA-256 …</p>
      </div>
    </li>
  </ol>
</div>
'''
W='''fs-app|الغلاف الذي يضم الموقع كله، ومعه الأزرار والحقول المشتركة
fs-container|يضبط عرض المحتوى في وسط الصفحة
fs-layout|يقسم الصفحة إلى محتوى وعمود جانبي
fs-grid|شبكة أعمدة عامة
fs-responsive|يظهر أو يخفي محتوى حسب حجم الشاشة
fs-header|رأس الموقع: الشعار والقائمة والبحث والسلة
fs-footer|ذيل الموقع: الروابط والتواصل ووسائل الدفع
fs-navbar|قائمة الروابط على الكمبيوتر
fs-mobile-nav|قائمة الجوال الجانبية والشريط السفلي
fs-sidebar|قائمة روابط جانبية
fs-auth|إطار صفحات الدخول والتسجيل
fs-login|نموذج الدخول برقم الجوال
fs-register|إكمال بيانات العميل الجديد
fs-otp|إدخال رمز التحقق
fs-account|صفحة حساب العميل
fs-cart|صفحة السلة
fs-cart-item|منتج واحد داخل السلة
fs-cart-summary|ملخص السلة والإجمالي
fs-cart-quantity|زر زيادة الكمية وإنقاصها
fs-checkout|صفحة إتمام الطلب
fs-checkout-form|نموذج بيانات الطلب
fs-checkout-summary|ملخص الطلب بجانب النموذج
fs-coupon|حقل كود الخصم
fs-price-calculator|تفصيل السعر: المجموع والشحن والضريبة
fs-payment|صفحة الدفع
fs-payment-methods|اختيار طريقة الدفع
fs-payment-status|حالة الدفع: ناجح أو معلق أو فاشل
fs-order-confirmation|صفحة تأكيد الطلب
fs-order-history|قائمة طلبات العميل
fs-order-tracking|مراحل الطلب ورقم التتبع
fs-subscription|اشتراكات العميل
fs-subscription-status|حالة الاشتراك والمدة الباقية
fs-subscription-renewal|تجديد الاشتراك
fs-modal|النافذة المنبثقة
fs-notification|رسالة نجاح أو تنبيه
fs-error|رسالة خطأ مع زر إعادة المحاولة
fs-loading|شكل التحميل المؤقت
fs-shipping|اختيار طريقة الشحن
fs-address|عناوين العميل
fs-wallet|محفظة العميل
fs-loyalty|نقاط الولاء
fs-hero|الواجهة الكبيرة أول الصفحة
fs-section|قسم في الصفحة
fs-section-title|عنوان القسم ورابطه
fs-slider|بنرات متحركة
fs-carousel|صف عناصر يتحرك بالسحب
fs-custom-section|قسم حر: صورة ونص وزر
fs-card|بطاقة عامة
fs-product-card|بطاقة المنتج
fs-product-image|صورة المنتج
fs-product-gallery|صور صفحة المنتج
fs-product-layout|ترتيب صفحة المنتج
fs-product-description|وصف المنتج
fs-product-options|خيارات المنتج: المقاس واللون والمدة
fs-category-card|بطاقة التصنيف
fs-category-grid|شبكة التصنيفات
fs-plan-card|بطاقة الباقة
fs-plan-comparison|جدول مقارنة الباقات
fs-platform-card|بطاقة خدمة أو علامة
fs-platform-logo|شعار الخدمة أو العلامة
fs-banner|بنر إعلاني
fs-promo-banner|شريط عرض مع كود خصم
fs-testimonials|آراء العملاء
fs-faq|الأسئلة الشائعة
fs-features|المميزات والخطوات والأرقام
fs-landing|قسم صفحة هبوط لحملة
fs-button-style|شكل الأزرار
fs-badge|شارة صغيرة: جديد أو خصم
fs-icon|أيقونة
fs-typography|تنسيق النصوص الطويلة
fs-background|خلفية ملونة
fs-gradient|خلفية متدرجة
fs-animation|حركة ظهور
fs-transition|انتقال ناعم
fs-hover|تأثير مرور المؤشر
fs-shadow|ظل
fs-border|حد
fs-search|مربع البحث ونتائجه
fs-filters|تصفية المنتجات وترتيبها
fs-wishlist|المفضلة وزر القلب
fs-reviews|تقييمات المنتج
fs-rating|النجوم
fs-admin-app|غلاف اللوحة، ومعه الأزرار والأيقونات
fs-admin-sidebar|القائمة الجانبية
fs-admin-topbar|الشريط العلوي
fs-admin-main|مساحة محتوى الصفحة
fs-admin-stats|قسم أداء المتجر في الرئيسية
fs-admin-kpi|رقم واحد: المبيعات أو الطلبات
fs-admin-chart|الرسم البياني
fs-admin-toolbar|شريط البحث والأزرار فوق الجدول
fs-admin-filters|تصفية القوائم
fs-admin-table|الجداول
fs-admin-pagination|التنقل بين الصفحات
fs-admin-status-badge|شارة الحالة: مدفوع أو ملغي
fs-admin-form|النماذج
fs-admin-field|حقل واحد مع عنوانه وخطئه
fs-admin-uploader|رفع الصور والملفات
fs-admin-editor|محرر النصوص
fs-admin-modal|النافذة المنبثقة
fs-admin-products|شاشة المنتجات
fs-admin-orders|شاشة الطلبات
fs-admin-customers|شاشة العملاء
fs-admin-coupons|شاشة الكوبونات
fs-admin-shipping|شاشة الشحن
fs-admin-payments|شاشة الدفع
fs-admin-settings|شاشة الإعدادات
fs-admin-theme-customizer|تخصيص الثيم مع المعاينة
fs-admin-color-picker|اختيار اللون
fs-admin-section-builder|ترتيب أقسام الصفحة
fs-admin-theme-review|مراجعة الثيمات واعتمادها
fs-admin-guard-log|سجل فحص الثيمات
fs-admin-rollback|الرجوع لتصميم سابق'''
W=dict(l.split('|') for l in W.split('\n'))
names=[c for t in T.values() for g in t['groups'].values() for c in g]
assert set(names)==set(W)==set(ex),(set(names)^set(W),set(names)^set(ex))
css={};src=[]
for r in ('fs-core','fs-custom','fs-tokens','fs-admin/styles'):
    for d,_,f in os.walk(R+r):
        if '/tests' in d: continue
        for x in sorted(f):
            if x.endswith('.css'):
                p=os.path.relpath(os.path.join(d,x),R);src.append(p)
                for m in re.finditer(r'\.(fs-[a-z0-9]+(?:-[a-z0-9]+)*)((?:__|--)[a-z0-9-]+(?:--[a-z0-9-]+)?)?',open(R+p).read()):
                    e=css.setdefault(m[1],(set(),set()));e[0].add(p); m[2] and e[1].add(m[2])
L='='*70;o=[]
def P(*a):o.append('\n'.join(a))
P('دليل كلاسات FS','112 كلاسًا: 41 ثابتة، و41 حرة، و30 للأدمن','',
'الفهرس:','  أ. القواعد','  ب. كلاسات ثابتة تمشي عليها','  ج. كلاسات حرة تعدّلها بكيفك','  د. كلاسات لوحة الأدمن','  هـ. التعديل بـ CSS','  و. التعديل بـ JS','  ز. أكواد CSS كاملة',
'','ابحث باسم الكلاس وتوصل له مباشرة، مثل: fs-product-card','',L,'أ. القواعد',L,'',
'1. كل كلاس يبدأ بـ fs-، وكلاسات الأدمن بـ fs-admin-.',
'2. الجزء الداخلي بشرطتين سفليتين: fs-product-card__title',
'3. الشكل المختلف بشرطتين: fs-button-style--primary',
'4. الحالة في data-fs-state وقيمها: ready و loading و empty و error.',
'5. الثابتة: استخدمها كما هي ولا تغيّر أسماءها ولا ترتيب HTML داخلها، لأن السلة والدفع والدخول تعتمد عليها.',
'6. الحرة: غيّر شكلها وترتيبها، لكن لا تخفِ السعر أو الخيارات أو التوفر أو زر الشراء.',
'7. الأدمن معزول: لا تستخدم كلاساته في الموقع، ولا تحمّل ملفي CSS في نفس الصفحة.',
'8. لا تشِل أي خاصية تبدأ بـ data-fs-، لأن JS يشتغل عليها.',
'9. ممنوع style="" وonclick="" داخل HTML، وممنوع !important.',
'10. استخدم margin-inline وpadding-inline بدل left وright، عشان العربي والإنجليزي يضبطون.',
'','في الأمثلة: علامة … تعني محتوى اختصرناه، و«يتكرر» تعني إن العنصر يتكرر بنفس الشكل.')
H=[('ب. كلاسات ثابتة تمشي عليها',['core','core-extension']),('ج. كلاسات حرة تعدّلها بكيفك',['custom','custom-extension']),('د. كلاسات لوحة الأدمن',['admin'])]
n=0
for h,ts in H:
    P('',L,h+f' ({sum(T[t]["count"] for t in ts)})',L)
    for t in ts:
        for g in T[t]['groups'].values():
            for c in g:
                n+=1;f,pt=css.get(c,(set(),set()))
                a=sorted(x for x in pt if x.startswith('__'));b=sorted(x for x in pt if x.startswith('--'))
                P('',f'--- .{c} ---',W[c],'الأجزاء: '+(' '.join(a) or 'لا يوجد'),'الأشكال: '+(' '.join(b) or 'لا يوجد'),'ملف CSS: '+' '.join(sorted(f)),'مثال HTML:',ex[c].rstrip())
P('',L,'هـ. التعديل بـ CSS',L,'','الأسهل: غيّر المتغيرات، وكل الموقع يتغير معها. مكانها fs-tokens/custom.css','',
'''.fs-app {
  --fs-custom-color-primary: #6550b9;      /* لون الأزرار */
  --fs-custom-color-on-primary: #ffffff;   /* لون النص فوق الأزرار */
  --fs-custom-color-background: #ffffff;
  --fs-custom-color-surface: #faf9fb;
  --fs-custom-color-text: #211f26;
  --fs-custom-radius-md: 10px;             /* زوايا البطاقات */
}''','','لتغيير كلاس حر داخل ثيم خاص بك (اسم الثيم هنا mytheme):','',
'''[data-fs-theme="mytheme"] .fs-product-card {
  border: 1px solid var(--fs-custom-color-border);
  border-radius: 20px;
}
[data-fs-theme="mytheme"] .fs-product-card__title { font-size: 1.125rem; }''','',
'الثيم لا يقدر يغيّر الكلاسات الثابتة مباشرة، لكنها تأخذ ألوانها وخطوطها من نفس المتغيرات فتتغير معها.','',
'ألوان الأدمن متغيراتها تبدأ بـ --fs-admin- ومكانها fs-admin/styles/tokens.css')
P('',L,'و. التعديل بـ JS',L,'','شكل HTML لكل كلاس تبنيه دالة JS باسمه. مثال: .fs-product-card تبنيه productCard في fs-custom/products/product-card.js',
'','تقدر تعدّل: دوال fs-custom/ ما عدا المجلدات schema وclient وshared.','لا تعدّل: fs-core/ وfs-server/ وfs-storefront/ لأنها السلة والدفع والحماية.','الثيمات CSS فقط، ولا تقبل JS.','','مثال دالة:','',
'''import { html } from '../../fs-core/shared/html.js';

export function myNote({ title, text }, ctx) {
  return html`<div class="fs-card"><h3 class="fs-card__title">${title}</h3><p class="fs-card__text">${text}</p></div>`;
}''','','استخدم html`...` دائمًا، لأنها تحمي من إدخال أكواد ضارة في النصوص.','','أزرار جاهزة، ضع الخاصية على الزر ويشتغل:','','ACTIONS','','نماذج جاهزة:  FORMS','','أحداث تقدر تسمعها:','',
'fs:cart:updated          السلة تغيّرت','fs:cart:item-added       انضاف منتج','fs:cart:failed           فشلت عملية السلة','fs:auth:logged-in        دخل العميل','fs:auth:logged-out       خرج العميل','fs:order:created         انشأ طلب','fs:payment:status        تغيّرت حالة الدفع','fs:wishlist:updated      تغيّرت المفضلة','fs:theme:applied         تطبق الثيم','fs:error                 صار خطأ','','SDK',
'','السعر والخصم والإجمالي يحسبها الخادم دائمًا. أي رقم يرسله المتصفح ينرفض.')
P('',L,'ز. أكواد CSS كاملة',L)
for h,ps in (('حرة: عدّلها بكيفك',[p for p in src if p.startswith(('fs-custom','fs-tokens/custom'))]),('ثابتة: للاطلاع فقط',[p for p in src if p.startswith(('fs-core','fs-tokens/core'))]),('الأدمن',[p for p in src if p.startswith('fs-admin')])):
    P('',f'########## {h} ##########')
    for p in ps:P('',f'/* ===== {p} ===== */',open(R+p,encoding='utf-8').read().rstrip())
s='\n'.join(o)
A={'cart.add':'أضف للسلة','cart.increment':'زيادة الكمية','cart.decrement':'إنقاص الكمية','cart.remove':'حذف من السلة','coupon.remove':'إزالة كود الخصم','wishlist.toggle':'حفظ في المفضلة','nav.open':'فتح قائمة الجوال','modal.open':'فتح نافذة','modal.close':'إغلاق نافذة','copy':'نسخ','currency.set':'تغيير العملة','auth.resend':'إعادة إرسال الرمز','auth.change-phone':'تغيير رقم الجوال','toast.close':'إغلاق التنبيه'}
s=s.replace('ACTIONS','\n'.join(f'data-fs-action="{k}"   {v}' for k,v in A.items())).replace('FORMS','cart.add   coupon.apply   account.update   transfer.submit')
s=s.replace('\nSDK\n','\n'+open(D+'sdk.txt').read()+'\n')
s=re.sub(r'(data-fs-product-id="|/s/|/uploads/)[0-9a-f]{8}-[0-9a-f-]{20,}',r'\1ID',s)
s=s.replace('  أ. القواعد\n','  رحلة العميل خطوة بخطوة\n  أ. القواعد\n',1);i=s.index(L);s=s[:i].rstrip()+'\n'+open(D+'journey.txt',encoding='utf-8').read()+'\n'+s[i:]
open(D+'fs-classes-guide.txt','w',encoding='utf-8-sig').write(s);print(n,len(s)//1024,'KB')
