# Glass navbar — شريط تنقّل زجاجي (`top-bar`)

- **Category:** Navigation / التنقّل (`navigation`)
- **About (EN):** A floating navbar in frosted glass: the logo, the links in a pill with a light over the page you are on, and one button. Use it on a page with colour or pictures behind it.
- **الوصف (AR):** شريط تنقّل طاير من زجاج مطفي: الشعار، والروابط في حبّة عليها ضو فوق الصفحة اللي أنت فيها، وزر واحد. استخدمه في صفحة وراها لون أو صور.
- **Works with:** salla, zid
- **Goes well with:** `hero-center`, `small-footer`

## Prompt (EN)
A floating navbar in frosted glass, sitting 16px from the top of the page with space around it. On the start side: a small logo mark and the brand name "Sijill". In the middle: four links (Product, Pricing, Customers, Help) inside a rounded pill made of see-through glass with a blur behind it and a one-pixel light edge. The current link has a soft filled background and a short bar of light just above it, like a lamp. On the end side: a quiet "Sign in" text link and one filled pill button "Start now". The whole bar is glass too, rounded, with a soft shadow, so the page's colour shows through it. On a phone the middle links fold away and a menu button (three lines) opens them in a glass panel under the bar, built with details and summary, no script.

## الـ Prompt (AR)
شريط تنقّل طاير من زجاج مطفي، بعيد عن أعلى الصفحة 16px وحوله مساحة. في جهة البداية: علامة شعار صغيرة واسم العلامة «سجل». في النص: أربع روابط (المنتج، الأسعار، العملاء، المساعدة) داخل حبّة مدوّرة من زجاج شفاف وراه ضباب وحافة ضو بعرض بكسل. الرابط الحالي له خلفية معبّاة ناعمة وخط ضو قصير فوقه مثل اللمبة. في جهة النهاية: رابط هادي «تسجيل الدخول» وزر حبّة معبّى واحد «ابدأ الحين». الشريط كله زجاج بعد، مدوّر وبظل ناعم، فلون الصفحة يبان من خلاله. على الجوال تنطوي الروابط اللي في النص، وزر قائمة (ثلاث خطوط) يفتحها في لوح زجاج تحت الشريط، مبني بـ details وsummary بدون سكربت.

## Why It Works (EN)
- The glass lets the page show through, so the bar feels part of it instead of a lid on top.
- The small light over the current link answers "where am I?" without a second line of text.
- Only one filled button, so "Start now" is the obvious next step and "Sign in" stays quiet.

## ليش يشتغل (AR)
- الزجاج يخلّي الصفحة تبان من وراه، فيحس الواحد إن الشريط جزء منها مو غطا فوقها.
- الضو الصغير فوق الرابط الحالي يجاوب «وين أنا؟» بدون سطر زيادة.
- زر واحد بس معبّى، فـ«ابدأ الحين» هي الخطوة الواضحة و«تسجيل الدخول» تبقى هادية.

## HTML (AR — RTL)
```html
<header class="o-gnav">
  <nav class="o-gnav__bar" aria-label="الرئيسية">
    <a class="o-gnav__logo" href="#"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-gnav__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>سجل</b></a>
    <ul class="o-gnav__links">
      <li><a href="#" aria-current="page">المنتج</a></li>
      <li><a href="#">الأسعار</a></li>
      <li><a href="#">العملاء</a></li>
      <li><a href="#">المساعدة</a></li>
    </ul>
    <div class="o-gnav__end">
      <a class="o-gnav__in" href="#">تسجيل الدخول</a>
      <a class="o-gnav__go" href="#">ابدأ الحين</a>
      <details class="o-gnav__menu">
        <summary aria-label="القائمة"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary>
        <ul>
          <li><a href="#" aria-current="page">المنتج</a></li>
          <li><a href="#">الأسعار</a></li>
          <li><a href="#">العملاء</a></li>
          <li><a href="#">المساعدة</a></li>
          <li><a href="#">تسجيل الدخول</a></li>
        </ul>
      </details>
    </div>
  </nav>
</header>
```

## HTML (EN — LTR)
```html
<header class="o-gnav">
  <nav class="o-gnav__bar" aria-label="Main">
    <a class="o-gnav__logo" href="#"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-gnav__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>Sijill</b></a>
    <ul class="o-gnav__links">
      <li><a href="#" aria-current="page">Product</a></li>
      <li><a href="#">Pricing</a></li>
      <li><a href="#">Customers</a></li>
      <li><a href="#">Help</a></li>
    </ul>
    <div class="o-gnav__end">
      <a class="o-gnav__in" href="#">Sign in</a>
      <a class="o-gnav__go" href="#">Start now</a>
      <details class="o-gnav__menu">
        <summary aria-label="Menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary>
        <ul>
          <li><a href="#" aria-current="page">Product</a></li>
          <li><a href="#">Pricing</a></li>
          <li><a href="#">Customers</a></li>
          <li><a href="#">Help</a></li>
          <li><a href="#">Sign in</a></li>
        </ul>
      </details>
    </div>
  </nav>
</header>
```

## CSS
```css
.o-gnav { padding: 28px 24px 56px; background: var(--o-backdrop); }
.o-gnav__bar { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px; max-width: 900px; margin-inline: auto; padding: 8px 8px 8px 18px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-gnav__bar:dir(rtl) { padding: 8px 18px 8px 8px; }
.o-gnav__logo { display: inline-flex; align-items: center; gap: 9px; font-family: var(--o-font-head); font-size: 17px; letter-spacing: var(--o-head-track); }
.o-gnav__lines { stroke: var(--o-page); fill: none; }
.o-gnav__logo b { font-weight: var(--o-head-weight); }
.o-gnav__links { display: flex; gap: 2px; padding: 4px; border: 1px solid var(--o-edge); border-radius: 999px; background: color-mix(in srgb, var(--o-surface) 40%, transparent); }
.o-gnav__links a { position: relative; display: block; padding: 7px 14px; border-radius: 999px; color: var(--o-quiet); font-size: 14px; font-weight: 500; transition: color 0.2s ease, background-color 0.2s ease; }
.o-gnav__links a:hover { color: var(--o-text); }
.o-gnav__links a[aria-current="page"] { background: var(--o-surface); color: var(--o-text); box-shadow: 0 1px 2px color-mix(in srgb, var(--o-text) 10%, transparent); }
.o-gnav__links a[aria-current="page"]::before { content: ""; position: absolute; inset-block-start: -5px; inset-inline: 30%; height: 3px; border-radius: 0 0 4px 4px; background: var(--o-brand); box-shadow: 0 0 12px 2px color-mix(in srgb, var(--o-brand) 55%, transparent), 0 6px 14px 4px color-mix(in srgb, var(--o-brand) 22%, transparent); }
.o-gnav__end { display: flex; align-items: center; gap: 6px; }
.o-gnav__in { padding: 8px 12px; color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-gnav__in:hover { color: var(--o-text); }
.o-gnav__go { padding: 10px 18px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 14px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 25%, transparent), 0 6px 16px -6px color-mix(in srgb, var(--o-brand) 60%, transparent); transition: transform 0.15s ease; }
.o-gnav__go:hover { transform: translateY(-1px); }
.o-gnav__go:active { transform: translateY(1px); }
.o-gnav a:focus-visible, .o-gnav summary:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-gnav__menu { display: none; }
.o-gnav__menu summary { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 999px; cursor: pointer; list-style: none; }
.o-gnav__menu summary::-webkit-details-marker { display: none; }
.o-gnav__menu summary:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-gnav__menu ul { position: absolute; inset-inline: 0; inset-block-start: calc(100% + 8px); z-index: 2; display: grid; gap: 2px; padding: 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: var(--o-shadow); }
.o-gnav__menu ul a { display: block; padding: 12px 14px; border-radius: var(--o-radius-m); font-weight: 500; }
.o-gnav__menu ul a:hover, .o-gnav__menu ul a[aria-current="page"] { background: color-mix(in srgb, var(--o-text) 7%, transparent); }
@media (prefers-reduced-motion: reduce) { .o-gnav__links a, .o-gnav__go { transition: none; } }
@container (max-width: 720px) {
  .o-gnav { padding: 16px 12px 40px; }
  .o-gnav__links, .o-gnav__in { display: none; }
  .o-gnav__menu { display: block; }
  .o-gnav__go { padding: 10px 16px; }
}
@container (max-width: 380px) { .o-gnav__go { display: none; } }
```
