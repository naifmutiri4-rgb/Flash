# Team grid — شبكة الفريق (`team-grid`)

- **Category:** Team / الفريق (`team`)
- **About (EN):** The people behind the product as cards with initials avatars, their role and one true line about each, plus a glass card for open jobs. Use it on an about page, where trust comes from seeing who you are dealing with.
- **الوصف (AR):** الناس اللي ورا المنتج على شكل بطاقات فيها صورة بالحروف الأولى، ودور كل واحد، وسطر صادق عنه، ومعها بطاقة زجاج للوظايف المفتوحة. استخدمها في صفحة «من نحن»، الثقة تجي لما تشوف مع مين تتعامل.
- **Works with:** salla, zid
- **Goes well with:** `big-quote`, `profile-card`, `small-footer`

## Prompt (EN)
A team section on a soft coloured backdrop: a small pill label "Team", the heading "The people behind Sijill", one line under it, then a grid of six cards in three columns.
Five cards are people. Each: a 72px round avatar with the person's initials in white on a brand-to-accent gradient (each card turns the gradient a different way) with a soft glow under it, the name, the role in a quiet tone, one honest line about them, and two small 36px round icon buttons (email, profile link) with aria-labels. Cards are plain surfaces with a thin border; on hover a card lifts 4px and its avatar grows a little.
The sixth card is glass (see-through fill, blur behind, one-pixel light edge, soft shadow): a plus icon in a round tile, "We're hiring", "Two open roles: backend engineer, and customer success in Jeddah", and a filled button "See open roles".
People: Noura Alqahtani (co-founder, CEO), Faisal Alharbi (co-founder, engineering), Sara Alotaibi (head of design), Khalid Alshehri (customer success), Reem Alzahrani (shop onboarding).
On a phone the grid goes to two columns, then one on very narrow screens.

## الـ Prompt (AR)
قسم فريق على خلفية ملوّنة ناعمة: عنوان صغير في حبّة «الفريق»، وعنوان «الناس اللي ورا سجل»، وسطر تحته، وبعدها شبكة ست بطاقات في ثلاث أعمدة.
خمس بطاقات لأشخاص. كل وحدة فيها: صورة دائرية 72px بالحروف الأولى من الاسم بالأبيض على تدرّج من لون الهوية للون الثاني (كل بطاقة التدرّج فيها باتجاه مختلف) وتحتها توهّج ناعم، والاسم، والدور بلون هادي، وسطر صادق عن الشخص، وزرّين أيقونة دائريين صغار 36px (إيميل، ورابط الملف) ولكل واحد aria-label. البطاقات أسطح عادية بحد رفيع؛ وقت المرور ترتفع البطاقة 4px وتكبر صورتها شوي.
البطاقة السادسة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم): أيقونة زائد في مربع دائري، و«نوظّف الحين»، و«وظيفتين مفتوحة: مهندس backend، ونجاح العملاء في جدة»، وزر معبّى «شوف الوظايف».
الأشخاص: نورة القحطاني (شريكة مؤسسة، الرئيسة التنفيذية)، فيصل الحربي (شريك مؤسس، الهندسة)، سارة العتيبي (رئيسة التصميم)، خالد الشهري (نجاح العملاء)، ريم الزهراني (تجهيز المتاجر).
على الجوال الشبكة تصير عمودين، وعمود واحد في الشاشات الضيقة جداً.

## Why It Works (EN)
- One honest line per person ("ran her family's shop for six years") says more than a long bio nobody reads.
- Initials on a gradient look intentional in black and white and in any palette, and there is no photo to go stale.
- The hiring card sits in the grid like one of the team, so the next person is invited in, not sent to a footer link.

## ليش يشتغل (AR)
- سطر صادق لكل شخص («مسكت محل أهلها ست سنين») يقول أكثر من نبذة طويلة محد يقرأها.
- الحروف الأولى على تدرّج تطلع مقصودة بالأبيض والأسود وبأي ألوان، وما فيه صورة تقدم.
- بطاقة التوظيف قاعدة في الشبكة كأنها واحد من الفريق، فالشخص الجاي ينعزم يدخل، مو يترسل لرابط في الفوتر.

## HTML (AR — RTL)
```html
<section class="o-team">
  <p class="o-team__kicker">الفريق</p>
  <h2>الناس اللي ورا سجل</h2>
  <p class="o-team__lead">12 شخص في الرياض، أغلبهم مسكوا محلات قبل ما يبنون نظام لها.</p>
  <ul class="o-team__grid">
    <li class="o-team__card">
      <span class="o-team__av">ن ق</span>
      <h3>نورة القحطاني</h3>
      <p class="o-team__role">شريكة مؤسسة، الرئيسة التنفيذية</p>
      <p class="o-team__line">مسكت محل العطور حق أهلها ست سنين.</p>
      <div class="o-team__links"><a href="#" aria-label="إيميل نورة"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="ملف نورة"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--2">ف ح</span>
      <h3>فيصل الحربي</h3>
      <p class="o-team__role">شريك مؤسس، الهندسة</p>
      <p class="o-team__line">بنى محرك الفوترة الإلكترونية في ليلة رمضانية طويلة.</p>
      <div class="o-team__links"><a href="#" aria-label="إيميل فيصل"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="ملف فيصل"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--3">س ع</span>
      <h3>سارة العتيبي</h3>
      <p class="o-team__role">رئيسة التصميم</p>
      <p class="o-team__line">تسوي فواتير عملاءك يقرونها فعلاً.</p>
      <div class="o-team__links"><a href="#" aria-label="إيميل سارة"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="ملف سارة"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--4">خ ش</span>
      <h3>خالد الشهري</h3>
      <p class="o-team__role">نجاح العملاء</p>
      <p class="o-team__line">يرد على أغلب المحادثات في أقل من ساعتين.</p>
      <div class="o-team__links"><a href="#" aria-label="إيميل خالد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="ملف خالد"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--5">ر ز</span>
      <h3>ريم الزهراني</h3>
      <p class="o-team__role">تجهيز المتاجر</p>
      <p class="o-team__line">نقلت 800 متجر لسجل، بملفات الـ Excel وكل شي.</p>
      <div class="o-team__links"><a href="#" aria-label="إيميل ريم"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="ملف ريم"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card o-team__card--join">
      <span class="o-team__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span>
      <h3>نوظّف الحين</h3>
      <p class="o-team__line">وظيفتين مفتوحة: مهندس backend، ونجاح العملاء في جدة.</p>
      <a class="o-team__btn" href="#">شوف الوظايف</a>
    </li>
  </ul>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-team">
  <p class="o-team__kicker">Team</p>
  <h2>The people behind Sijill</h2>
  <p class="o-team__lead">Twelve people in Riyadh, most of whom ran a shop before they built one.</p>
  <ul class="o-team__grid">
    <li class="o-team__card">
      <span class="o-team__av">NA</span>
      <h3>Noura Alqahtani</h3>
      <p class="o-team__role">Co-founder, CEO</p>
      <p class="o-team__line">Ran her family's perfume shop for six years.</p>
      <div class="o-team__links"><a href="#" aria-label="Email Noura"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="Noura's profile"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--2">FA</span>
      <h3>Faisal Alharbi</h3>
      <p class="o-team__role">Co-founder, engineering</p>
      <p class="o-team__line">Built the e-invoice engine on a long Ramadan night.</p>
      <div class="o-team__links"><a href="#" aria-label="Email Faisal"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="Faisal's profile"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--3">SA</span>
      <h3>Sara Alotaibi</h3>
      <p class="o-team__role">Head of design</p>
      <p class="o-team__line">Makes invoices your customers actually read.</p>
      <div class="o-team__links"><a href="#" aria-label="Email Sara"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="Sara's profile"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--4">KA</span>
      <h3>Khalid Alshehri</h3>
      <p class="o-team__role">Customer success</p>
      <p class="o-team__line">Answers most chats in under two hours.</p>
      <div class="o-team__links"><a href="#" aria-label="Email Khalid"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="Khalid's profile"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card">
      <span class="o-team__av o-team__av--5">RA</span>
      <h3>Reem Alzahrani</h3>
      <p class="o-team__role">Shop onboarding</p>
      <p class="o-team__line">Has moved 800 shops to Sijill, spreadsheets and all.</p>
      <div class="o-team__links"><a href="#" aria-label="Email Reem"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a><a href="#" aria-label="Reem's profile"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></a></div>
    </li>
    <li class="o-team__card o-team__card--join">
      <span class="o-team__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span>
      <h3>We're hiring</h3>
      <p class="o-team__line">Two open roles: backend engineer, and customer success in Jeddah.</p>
      <a class="o-team__btn" href="#">See open roles</a>
    </li>
  </ul>
</section>
```

## CSS
```css
.o-team { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-team__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-team h2 { margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); text-wrap: balance; }
.o-team__lead { max-width: 32em; margin: 12px auto 0; color: var(--o-quiet); font-size: 17px; text-wrap: pretty; }
.o-team__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; max-width: 960px; margin: 48px auto 0; }
.o-team__card { display: grid; justify-items: center; align-content: start; gap: 6px; padding: 32px 24px 24px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); transition: transform 0.25s ease, box-shadow 0.25s ease; }
.o-team__card:hover { transform: translateY(-4px); box-shadow: 0 22px 40px -26px color-mix(in srgb, var(--o-text) 50%, transparent); }
.o-team__av { display: grid; place-items: center; width: 72px; height: 72px; margin-block-end: 12px; border-radius: 50%; background: linear-gradient(135deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); color: var(--o-on-brand); font-size: 22px; font-weight: 700; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 0 0 5px color-mix(in srgb, var(--o-text) 5%, transparent), 0 14px 28px -12px color-mix(in srgb, var(--o-accent) 80%, transparent); transition: transform 0.3s cubic-bezier(0.3, 1.3, 0.5, 1); }
.o-team__card:hover .o-team__av { transform: scale(1.06); }
.o-team__av--2 { background: linear-gradient(220deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 80%, var(--o-brand))); }
.o-team__av--3 { background: linear-gradient(315deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 90%, var(--o-brand))); }
.o-team__av--4 { background: linear-gradient(45deg, color-mix(in srgb, var(--o-accent) 75%, var(--o-brand)), var(--o-brand)); }
.o-team__av--5 { background: linear-gradient(180deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); }
.o-team__card h3 { font-size: 17px; }
.o-team__role { color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-team__line { max-width: 22em; margin-block-start: 6px; font-size: 14.5px; line-height: 1.55; text-wrap: pretty; }
.o-team__links { display: flex; gap: 8px; margin-block-start: 14px; }
.o-team__links a { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--o-line); border-radius: 50%; color: var(--o-quiet); transition: color 0.2s ease, background-color 0.2s ease, transform 0.15s ease; }
.o-team__links a:hover { background: var(--o-soft); color: var(--o-brand); border-color: transparent; }
.o-team__links a:active { transform: scale(0.94); }
.o-team a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-team__card--join { align-content: center; border-color: var(--o-edge); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-team__plus { display: grid; place-items: center; width: 56px; height: 56px; margin-block-end: 12px; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-surface); box-shadow: 0 6px 16px -10px color-mix(in srgb, var(--o-text) 40%, transparent); transition: transform 0.3s cubic-bezier(0.3, 1.3, 0.5, 1); }
.o-team__card--join:hover .o-team__plus { transform: rotate(90deg); }
.o-team__btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; margin-block-start: 14px; padding-inline: 20px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-team__btn:hover { transform: translateY(-1px); }
.o-team__btn:active { transform: translateY(1px); }
@media (prefers-reduced-motion: reduce) { .o-team__card, .o-team__av, .o-team__plus, .o-team__btn, .o-team__links a { transition: none; } }
@container (max-width: 760px) {
  .o-team { padding: 56px 16px; }
  .o-team__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-block-start: 32px; }
  .o-team__card { padding: 24px 14px 18px; }
  .o-team__av { width: 60px; height: 60px; font-size: 19px; }
}
@container (max-width: 400px) {
  .o-team__grid { grid-template-columns: minmax(0, 1fr); }
  .o-team__card { grid-template-columns: auto minmax(0, 1fr); justify-items: start; column-gap: 16px; text-align: start; padding: 18px; }
  .o-team__av { grid-row: span 4; margin: 0; }
  .o-team__links { margin-block-start: 8px; }
  .o-team__card--join { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center; }
  .o-team__plus { margin-block-end: 4px; }
}
```
