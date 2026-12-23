# Action list — قائمة إجراءات (`action-list`)

- **Category:** Tables and lists / الجداول والقوائم (`tables`)
- **About (EN):** An account page as a grouped list: each row an icon, a name, its current value and a chevron that nudges forward on hover, with one row flagged and sign out kept apart. Use it for account, settings or "more" pages.
- **الوصف (AR):** صفحة حساب على شكل قائمة مجمّعة: كل سطر فيه أيقونة واسم وقيمته الحالية وسهم يتقدّم وقت المرور، وسطر واحد عليه تنبيه، وتسجيل الخروج بعيد لحاله. استخدمها لصفحة الحساب أو الإعدادات أو «المزيد».
- **Works with:** salla, zid
- **Goes well with:** `settings-switches`, `profile-card`, `side-menu`

## Prompt (EN)
An account page as a grouped action list, on a soft coloured backdrop, in a glass card (see-through fill, blur behind, one-pixel light edge, soft shadow).
Top: a round avatar with initials, "Noura Alqahtani", a quiet "noura@example.com" and a small "Owner" pill.
Group "Your shop": "Shop details" (value "Zawiya Home Tech"), "Branches" ("3 branches"), "Team" ("5 people").
Group "Money": "Plan" ("Growth"), "Payment methods" ("Mada and cards"), "E-invoices" with a small heads-up pill "1 to fix".
Each row is a 56px link: a small rounded icon tile, the name, the value in quiet text at the end, and a chevron that slides 2px forward on hover (it points the other way in Arabic). Rows tint on hover, press down slightly, and show a clear focus ring. Rows in a group are separated by thin lines that start after the icon.
Last, apart, a single "Sign out" row in the problem colour with a door icon and no chevron.
On a phone the card fills the width and long values cut off with an ellipsis.

## الـ Prompt (AR)
صفحة حساب على شكل قائمة إجراءات مجمّعة، على خلفية ملوّنة ناعمة، داخل بطاقة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم).
فوق: صورة دائرية بالحروف الأولى، و«نورة القحطاني»، و«noura@example.com» هادي، وحبّة صغيرة «المالك».
مجموعة «متجرك»: «بيانات المتجر» (القيمة «زاوية للتقنية المنزلية»)، «الفروع» («3 فروع»)، «الفريق» («5 أشخاص»).
مجموعة «الفلوس»: «الباقة» («نمو»)، «طرق الدفع» («مدى والبطاقات»)، «الفواتير الإلكترونية» معها حبّة تنبيه صغيرة «تعديل واحد».
كل سطر رابط طوله 56px: مربع أيقونة صغير مدوّر، والاسم، والقيمة بنص هادي في النهاية، وسهم يتقدّم 2px وقت المرور (ويأشر للجهة الثانية بالعربي). السطور تتلوّن وقت المرور، وتنضغط شوي، ولها حلقة تركيز واضحة. السطور داخل المجموعة بينها خطوط رفيعة تبدأ بعد الأيقونة.
وآخر شي، لحاله، سطر «تسجيل الخروج» بلون المشكلة بأيقونة باب وبدون سهم.
على الجوال تاخذ البطاقة العرض كله والقيم الطويلة تنقص بثلاث نقاط.

## Why It Works (EN)
- Each row shows its current value ("3 branches", "Growth"), so people find what they want without opening every page.
- Rows are grouped under short headings, so a long list reads as a few small ones.
- Sign out sits alone in the problem colour, far from the rows people tap every day, so nobody hits it by mistake.

## ليش يشتغل (AR)
- كل سطر يعرض قيمته الحالية («3 فروع»، «نمو»)، فالشخص يلقى اللي يبيه بدون ما يفتح كل صفحة.
- السطور مجمّعة تحت عناوين قصيرة، فالقائمة الطويلة تنقرأ كأنها كم قائمة صغيرة.
- تسجيل الخروج لحاله بلون المشكلة، بعيد عن السطور اللي ينضغط عليها كل يوم، فما أحد يضغطه بالغلط.

## HTML (AR — RTL)
```html
<div class="o-acts">
  <nav class="o-acts__card" aria-label="الحساب">
    <header class="o-acts__me">
      <span class="o-acts__face" aria-hidden="true">نق</span>
      <p><b>نورة القحطاني</b><span>noura@example.com</span></p>
      <em>المالك</em>
    </header>
    <p class="o-acts__group">متجرك</p>
    <ul class="o-acts__list">
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><b>بيانات المتجر</b><span class="o-acts__val">زاوية للتقنية المنزلية</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg></span><b>الفروع</b><span class="o-acts__val">3 فروع</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 6M17.5 14.5a5 5 0 0 1 3 5"/></svg></span><b>الفريق</b><span class="o-acts__val">5 أشخاص</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
    </ul>
    <p class="o-acts__group">الفلوس</p>
    <ul class="o-acts__list">
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg></span><b>الباقة</b><span class="o-acts__val">نمو</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg></span><b>طرق الدفع</b><span class="o-acts__val">مدى والبطاقات</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg></span><b>الفواتير الإلكترونية</b><span class="o-acts__val"><em class="o-acts__flag">تعديل واحد</em></span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
    </ul>
    <a class="o-acts__row o-acts__out" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 16l-4-4 4-4M6 12h10"/></svg></span><b>تسجيل الخروج</b></a>
  </nav>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-acts">
  <nav class="o-acts__card" aria-label="Account">
    <header class="o-acts__me">
      <span class="o-acts__face" aria-hidden="true">NA</span>
      <p><b>Noura Alqahtani</b><span>noura@example.com</span></p>
      <em>Owner</em>
    </header>
    <p class="o-acts__group">Your shop</p>
    <ul class="o-acts__list">
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span><b>Shop details</b><span class="o-acts__val">Zawiya Home Tech</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg></span><b>Branches</b><span class="o-acts__val">3 branches</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 6M17.5 14.5a5 5 0 0 1 3 5"/></svg></span><b>Team</b><span class="o-acts__val">5 people</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
    </ul>
    <p class="o-acts__group">Money</p>
    <ul class="o-acts__list">
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg></span><b>Plan</b><span class="o-acts__val">Growth</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg></span><b>Payment methods</b><span class="o-acts__val">Mada and cards</span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
      <li><a class="o-acts__row" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg></span><b>E-invoices</b><span class="o-acts__val"><em class="o-acts__flag">1 to fix</em></span><svg class="o-acts__chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></li>
    </ul>
    <a class="o-acts__row o-acts__out" href="#"><span class="o-acts__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 16l-4-4 4-4M6 12h10"/></svg></span><b>Sign out</b></a>
  </nav>
</div>
```

## CSS
```css
.o-acts { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-acts__card { display: grid; width: 100%; max-width: 440px; padding: 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-acts__me { display: flex; align-items: center; gap: 12px; padding: 14px 12px 16px; }
.o-acts__face { display: grid; place-items: center; flex: none; width: 48px; height: 48px; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 15px; font-weight: 700; box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-acts__me p { display: grid; flex: 1; min-width: 0; }
.o-acts__me b { font-size: 16px; font-weight: 600; }
.o-acts__me p span { overflow: hidden; color: var(--o-quiet); font-size: 13.5px; text-overflow: ellipsis; }
.o-acts__me em { flex: none; padding: 3px 10px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-surface); font-size: 12px; font-style: normal; font-weight: 600; }
.o-acts__group { padding: 12px 12px 6px; color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-acts__list { padding: 4px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 70%, transparent); }
.o-acts__list li + li { position: relative; }
.o-acts__list li + li::before { content: ""; position: absolute; inset-block-start: 0; inset-inline: 56px 10px; height: 1px; background: var(--o-line); }
.o-acts__row { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 8px 10px; border-radius: calc(var(--o-radius-m) - 4px); transition: background-color 0.15s ease, transform 0.15s ease; }
.o-acts__row:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); }
.o-acts__row:active { transform: scale(0.99); }
.o-acts__row:focus-visible { outline: 2px solid var(--o-brand); outline-offset: -2px; }
.o-acts__ico { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-text) 7%, transparent); color: var(--o-text); }
.o-acts__row b { flex: none; font-size: 15px; font-weight: 500; }
.o-acts__val { flex: 1; min-width: 0; overflow: hidden; color: var(--o-quiet); font-size: 14px; text-align: end; text-overflow: ellipsis; white-space: nowrap; }
.o-acts__flag { display: inline-block; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--o-warn) 14%, transparent); color: var(--o-warn); font-size: 12.5px; font-style: normal; font-weight: 600; }
.o-acts__chev { flex: none; color: var(--o-quiet); transition: translate 0.2s ease, color 0.2s ease; }
.o-acts__chev:dir(rtl) { transform: scaleX(-1); }
.o-acts__row:hover .o-acts__chev { translate: 2px 0; color: var(--o-text); }
.o-acts__row:dir(rtl):hover .o-acts__chev { translate: -2px 0; }
.o-acts__out { margin-block-start: 12px; color: var(--o-bad); }
.o-acts__out .o-acts__ico { background: color-mix(in srgb, var(--o-bad) 12%, transparent); color: var(--o-bad); }
.o-acts__out:hover { background: color-mix(in srgb, var(--o-bad) 8%, transparent); }
@media (prefers-reduced-motion: reduce) { .o-acts__row, .o-acts__chev { transition: none; } }
@container (max-width: 480px) { .o-acts { padding: 40px 16px; } }
```
