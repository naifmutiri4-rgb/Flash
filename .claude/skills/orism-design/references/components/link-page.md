# Link in bio — صفحة روابط (`link-page`)

- **Category:** Cards / البطاقات (`cards`)
- **About (EN):** A "link in bio" page in one glass card: the logo, a one-line bio, five links as pressable glass rows with the first in a metal ring, and a row of contact icons. Use it as the link in an Instagram, TikTok or X profile.
- **الوصف (AR):** صفحة «رابط البايو» في بطاقة زجاج وحدة: الشعار، وسطر تعريف، وخمس روابط على شكل صفوف زجاج تنضغط وأولها في حلقة معدن، وصف أيقونات تواصل. استخدمها كرابط في حسابك على إنستقرام أو تيك توك أو X.
- **Works with:** salla, zid
- **Goes well with:** `profile-card`, `small-footer`, `contact-form`

## Prompt (EN)
A "link in bio" page as one glass card about 380px wide, centred on a soft coloured backdrop (see-through fill, blur behind, one-pixel light edge, soft shadow, large rounded corners).
At the top, centred: a 72px rounded-square logo mark, the name "Sijill" with a small verified check, the handle "@sijill" in a quiet tone, and a one-line bio "Invoices, stock and sales for small shops. Made in Riyadh."
Then five links stacked with 10px between them, each a 52px row with an icon in a small tile at the start, the label, and a small arrow at the end that slides forward on hover (pointing the other way in Arabic). The first, "Start with Sijill", has a dark fill and a 2px metal ring (a conic gradient of light and dark turning slowly with an animated @property angle, stopped under reduced motion). The others are glass rows that lift 1px on hover: "See the plans", "Watch a 2-minute tour", "Book a call with our team", "Help centre".
At the bottom, a row of four round 44px icon buttons (email, website, video, chat) with aria-labels.

## الـ Prompt (AR)
صفحة «رابط البايو» على شكل بطاقة زجاج وحدة عرضها تقريباً 380px، في نص خلفية ملوّنة ناعمة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم، وزوايا مدوّرة كبيرة).
فوق في الوسط: علامة شعار مربعة مدوّرة 72px، والاسم «سجل» وجنبه علامة توثيق صغيرة، والمعرّف «@sijill» بلون هادي، وسطر تعريف «الفواتير والمخزون والمبيعات للمحلات الصغيرة. من الرياض.»
بعدها خمس روابط فوق بعض بينها 10px، كل واحد صف ارتفاعه 52px في بدايته أيقونة داخل مربع صغير، وبعدها النص، وفي آخره سهم صغير يتقدّم وقت المرور (ويأشّر للجهة الثانية بالعربي). الأول «ابدأ مع سجل» تعبئته غامقة وحوله حلقة معدن 2px (تدرّج دائري conic بين فاتح وغامق يدور على مهل بزاوية @property متحركة، ويوقف لما تكون الحركة مطفية). الباقي صفوف زجاج ترتفع 1px وقت المرور: «شوف الباقات»، «جولة في دقيقتين»، «احجز مكالمة مع فريقنا»، «مركز المساعدة».
تحت صف أربع أزرار أيقونات دائرية 44px (إيميل، موقع، فيديو، محادثة) لكل واحد aria-label.

## Why It Works (EN)
- People arrive from a phone with one thumb, so every link is a full-width row 52px tall.
- The first link wears the metal ring, so the one thing you most want people to do is the one they see first.
- Each row has an icon at the start, so the list can be scanned by shape before it is read.

## ليش يشتغل (AR)
- الناس يجون من الجوال بإبهام واحد، فكل رابط صف بعرض الشاشة وارتفاعه 52px.
- أول رابط لابس حلقة المعدن، فأهم شي تبي الناس يسوونه هو أول شي يشوفونه.
- كل صف في بدايته أيقونة، فالقائمة تنقرأ بالشكل قبل الكلام.

## HTML (AR — RTL)
```html
<div class="o-bio">
  <div class="o-bio__card">
    <span class="o-bio__logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path class="o-bio__lines" d="M7 8h10M7 12h10M7 16h6" fill="none" stroke-width="2" stroke-linecap="round"/></svg></span>
    <h3>سجل<svg viewBox="0 0 24 24" width="17" height="17" role="img" aria-label="موثّق"><path class="o-bio__seal" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="o-bio__tick" d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></h3>
    <p class="o-bio__handle" dir="ltr">@sijill</p>
    <p class="o-bio__about">الفواتير والمخزون والمبيعات للمحلات الصغيرة. من الرياض.</p>
    <ul class="o-bio__links">
      <li><a class="o-bio__link o-bio__link--main" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></i>ابدأ مع سجل<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></i>شوف الباقات<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z" fill="currentColor"/></svg></i>جولة في دقيقتين<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></i>احجز مكالمة مع فريقنا<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg></i>مركز المساعدة<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
    </ul>
    <ul class="o-bio__social">
      <li><a href="#" aria-label="إيميل"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a></li>
      <li><a href="#" aria-label="الموقع"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg></a></li>
      <li><a href="#" aria-label="الفيديوهات"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10 5-3v10l-5-3z"/></svg></a></li>
      <li><a href="#" aria-label="كلّمنا"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></a></li>
    </ul>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-bio">
  <div class="o-bio__card">
    <span class="o-bio__logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path class="o-bio__lines" d="M7 8h10M7 12h10M7 16h6" fill="none" stroke-width="2" stroke-linecap="round"/></svg></span>
    <h3>Sijill<svg viewBox="0 0 24 24" width="17" height="17" role="img" aria-label="Verified"><path class="o-bio__seal" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="o-bio__tick" d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></h3>
    <p class="o-bio__handle" dir="ltr">@sijill</p>
    <p class="o-bio__about">Invoices, stock and sales for small shops. Made in Riyadh.</p>
    <ul class="o-bio__links">
      <li><a class="o-bio__link o-bio__link--main" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></i>Start with Sijill<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></i>See the plans<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z" fill="currentColor"/></svg></i>Watch a 2-minute tour<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></i>Book a call with our team<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
      <li><a class="o-bio__link" href="#"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg></i>Help centre<svg class="o-bio__arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>
    </ul>
    <ul class="o-bio__social">
      <li><a href="#" aria-label="Email"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></a></li>
      <li><a href="#" aria-label="Website"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg></a></li>
      <li><a href="#" aria-label="Videos"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10 5-3v10l-5-3z"/></svg></a></li>
      <li><a href="#" aria-label="Chat with us"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></a></li>
    </ul>
  </div>
</div>
```

## CSS
```css
@property --o-bio-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-bio { display: grid; place-items: center; padding: 56px 24px; background: var(--o-backdrop); }
.o-bio__card { display: grid; justify-items: center; width: 100%; max-width: 380px; padding: 32px 20px 24px; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 8px); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow), 0 30px 60px -36px color-mix(in srgb, var(--o-text) 45%, transparent); text-align: center; }
.o-bio__logo { display: grid; place-items: center; width: 72px; height: 72px; border-radius: 22px; background: linear-gradient(150deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 80%, var(--o-brand))); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 0 0 5px color-mix(in srgb, var(--o-text) 5%, transparent), 0 14px 28px -12px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-bio__lines { stroke: var(--o-on-brand); }
.o-bio__card h3 { display: inline-flex; align-items: center; gap: 6px; margin-block-start: 16px; font-size: 21px; }
.o-bio__seal { fill: var(--o-brand); }
.o-bio__tick { stroke: var(--o-on-brand); }
.o-bio__handle { margin-block-start: 2px; color: var(--o-quiet); font-size: 14px; }
.o-bio__about { max-width: 26em; margin-block-start: 10px; font-size: 14.5px; line-height: 1.55; text-wrap: balance; }
.o-bio__links { display: grid; gap: 10px; justify-self: stretch; margin-block-start: 22px; }
.o-bio__link { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 16px 6px 6px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: color-mix(in srgb, var(--o-surface) 60%, transparent); font-size: 15px; font-weight: 600; text-align: start; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--o-text) 30%, transparent); transition: transform 0.15s ease, background-color 0.2s ease; }
.o-bio__link:dir(rtl) { padding: 6px 6px 6px 16px; }
.o-bio__link:hover { transform: translateY(-1px); background: color-mix(in srgb, var(--o-surface) 85%, transparent); }
.o-bio__link:active { transform: translateY(1px); }
.o-bio__link i { display: grid; flex: none; place-items: center; width: 38px; height: 38px; border-radius: calc(var(--o-radius-btn) - 4px); background: var(--o-soft); color: var(--o-brand); }
.o-bio__arrow { flex: none; margin-inline-start: auto; color: var(--o-quiet); transition: transform 0.2s ease; }
.o-bio__link:dir(rtl) .o-bio__arrow { transform: scaleX(-1); }
.o-bio__link:hover .o-bio__arrow { transform: translateX(3px); }
.o-bio__link:dir(rtl):hover .o-bio__arrow { transform: scaleX(-1) translateX(3px); }
.o-bio__link--main { border: 2px solid transparent; background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-bio-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 25%, transparent), 0 12px 24px -12px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-bio-turn 6s linear infinite; }
@keyframes o-bio-turn { to { --o-bio-a: 360deg; } }
.o-bio__link--main:hover { background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-bio-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; }
.o-bio__link--main i { background: color-mix(in srgb, var(--o-page) 16%, transparent); color: var(--o-page); }
.o-bio__link--main .o-bio__arrow { color: var(--o-page); }
.o-bio__social { display: flex; gap: 10px; margin-block-start: 22px; }
.o-bio__social a { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid var(--o-edge); border-radius: 50%; background: color-mix(in srgb, var(--o-surface) 60%, transparent); color: var(--o-text); transition: transform 0.15s ease, background-color 0.2s ease; }
.o-bio__social a:hover { background: var(--o-soft); color: var(--o-brand); }
.o-bio__social a:active { transform: scale(0.94); }
.o-bio a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-bio__link--main { animation: none; } .o-bio__link, .o-bio__arrow, .o-bio__social a { transition: none; } }
@container (max-width: 420px) { .o-bio { padding: 32px 14px; } .o-bio__card { padding: 28px 14px 20px; } }
```
