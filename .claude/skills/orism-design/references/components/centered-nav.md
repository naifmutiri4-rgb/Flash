# Centered navbar — Navbar بالشعار في النص (`centered-nav`)

- **Category:** Navigation / التنقّل (`navigation`)
- **About (EN):** A store navbar with the logo in the middle: shop categories on one side, search, account and a cart with its count on the other, and a thin delivery strip above. Use it at the top of a store, over the hero.
- **الوصف (AR):** Navbar لمتجر والشعار في النص: أقسام المتجر في جهة، والبحث والحساب والسلة بعددها في الجهة الثانية، وفوقه شريط رفيع عن التوصيل. استخدمه أعلى المتجر، فوق الـ Hero.
- **Works with:** salla, zid
- **Goes well with:** `hero-split`, `hero-phone`, `big-footer`

## Prompt (EN)
A navbar for a home tech store called Zawiya, made to sit at the very top of the page above a hero.
Above it, a thin strip in a pale tint of the brand colour with a small truck icon: "Order before 4 pm for same-day delivery in Riyadh", and on wide screens a second note "Delivery on us over 200 SAR".
Under the strip, a glass bar (see-through fill, blur behind, one-pixel light edge, rounded) split in three equal parts:
Start: five category links (New, Audio, Lighting, Smart home, Offers). The current one ("Audio") is in the main text colour with a short glowing line under it; the others are quiet and darken on hover. "Offers" carries a tiny "Sale" chip.
Middle: the logo, a small corner-shaped mark and the name "Zawiya", centred.
End: round icon buttons for search and account, and a cart button with a small brand-coloured count badge ("2"). Each icon button has a hover background, presses down to 94%, and has an aria-label.
On a phone the category links fold into a menu button (three lines) on the start side that opens them in a glass panel under the bar (details and summary, no script); search and account hide; the logo stays centred and the cart stays on the end side.

## الـ Prompt (AR)
Navbar لمتجر أجهزة منزلية اسمه «زاوية»، مصنوع يجلس أعلى الصفحة فوق الـ Hero.
فوقه شريط رفيع بلون فاتح من الهوية وفيه أيقونة شاحنة صغيرة: «اطلب قبل 4 العصر ويوصلك نفس اليوم في الرياض»، وعلى الشاشات العريضة ملاحظة ثانية «التوصيل علينا فوق 200 ر.س».
تحت الشريط، شريط زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل، مدوّر) مقسوم لثلاث أجزاء متساوية:
البداية: خمس روابط أقسام (جديد، صوتيات، إنارة، بيت ذكي، عروض). الحالي («صوتيات») بلون النص الأساسي وتحته خط قصير يضوي؛ والباقي هادي ويغمق وقت المرور. «عروض» معها قطعة صغيرة «تخفيض».
النص: الشعار، علامة صغيرة على شكل زاوية واسم «زاوية»، في المنتصف.
النهاية: أزرار أيقونات دائرية للبحث والحساب، وزر سلة عليه شارة عدد صغيرة بلون الهوية («2»). كل زر أيقونة له خلفية وقت المرور، وينضغط لـ 94%، وله aria-label.
على الجوال تنطوي روابط الأقسام في زر قائمة (ثلاث خطوط) في جهة البداية يفتحها في لوح زجاج تحت الشريط (details وsummary بدون سكربت)؛ والبحث والحساب يختفون؛ والشعار يبقى في النص والسلة في جهة النهاية.

## Why It Works (EN)
- The logo in the middle gives the store a calm, balanced front, the way a shop sign sits over the door.
- The cart count is always in sight, so people can keep browsing knowing what they have already picked.
- The delivery strip answers "when will it arrive?" on every page, before anyone has to look for it.

## ليش يشتغل (AR)
- الشعار في النص يعطي المتجر واجهة هادية ومتوازنة، مثل لوحة المحل فوق الباب.
- عدد السلة قدّام العين دايم، فالواحد يكمّل تصفّح وهو عارف وش اختار.
- شريط التوصيل يجاوب «متى يوصل؟» في كل صفحة، قبل ما أحد يدوّر.

## HTML (AR — RTL)
```html
<header class="o-snav">
  <p class="o-snav__strip"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg><span>اطلب قبل 4 العصر ويوصلك نفس اليوم في الرياض</span><span class="o-snav__also">التوصيل علينا فوق 200 ر.س</span></p>
  <nav class="o-snav__bar" aria-label="المتجر">
    <div class="o-snav__start">
      <details class="o-snav__menu">
        <summary aria-label="الأقسام"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></summary>
        <ul>
          <li><a href="#">جديد</a></li>
          <li><a href="#" aria-current="page">صوتيات</a></li>
          <li><a href="#">إنارة</a></li>
          <li><a href="#">بيت ذكي</a></li>
          <li><a href="#">عروض</a></li>
        </ul>
      </details>
      <ul class="o-snav__links">
        <li><a href="#">جديد</a></li>
        <li><a href="#" aria-current="page">صوتيات</a></li>
        <li><a href="#">إنارة</a></li>
        <li><a href="#">بيت ذكي</a></li>
        <li><a href="#">عروض<em>تخفيض</em></a></li>
      </ul>
    </div>
    <a class="o-snav__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path class="o-snav__corner" d="M8 7.5V16h8.5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg><b>زاوية</b></a>
    <div class="o-snav__end">
      <a class="o-snav__icon o-snav__wide" href="#" aria-label="ابحث"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg></a>
      <a class="o-snav__icon o-snav__wide" href="#" aria-label="حسابي"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg></a>
      <a class="o-snav__icon o-snav__cart" href="#" aria-label="السلة، منتجين"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span>2</span></a>
    </div>
  </nav>
</header>
```

## HTML (EN — LTR)
```html
<header class="o-snav">
  <p class="o-snav__strip"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg><span>Order before 4 pm for same-day delivery in Riyadh</span><span class="o-snav__also">Delivery on us over 200 SAR</span></p>
  <nav class="o-snav__bar" aria-label="Store">
    <div class="o-snav__start">
      <details class="o-snav__menu">
        <summary aria-label="Categories"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></summary>
        <ul>
          <li><a href="#">New</a></li>
          <li><a href="#" aria-current="page">Audio</a></li>
          <li><a href="#">Lighting</a></li>
          <li><a href="#">Smart home</a></li>
          <li><a href="#">Offers</a></li>
        </ul>
      </details>
      <ul class="o-snav__links">
        <li><a href="#">New</a></li>
        <li><a href="#" aria-current="page">Audio</a></li>
        <li><a href="#">Lighting</a></li>
        <li><a href="#">Smart home</a></li>
        <li><a href="#">Offers<em>Sale</em></a></li>
      </ul>
    </div>
    <a class="o-snav__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path class="o-snav__corner" d="M8 7.5V16h8.5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg><b>Zawiya</b></a>
    <div class="o-snav__end">
      <a class="o-snav__icon o-snav__wide" href="#" aria-label="Search"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg></a>
      <a class="o-snav__icon o-snav__wide" href="#" aria-label="Account"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg></a>
      <a class="o-snav__icon o-snav__cart" href="#" aria-label="Cart, 2 items"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span>2</span></a>
    </div>
  </nav>
</header>
```

## CSS
```css
.o-snav { padding: 0 24px 28px; background: var(--o-backdrop); }
.o-snav__strip { margin-inline: -24px; display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 36px; padding: 6px 16px; background: var(--o-soft); color: var(--o-brand); font-size: 13px; font-weight: 600; }
.o-snav__also { padding-inline-start: 14px; margin-inline-start: 6px; border-inline-start: 1px solid color-mix(in srgb, var(--o-brand) 30%, transparent); font-weight: 500; }
.o-snav__bar { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 16px; max-width: 1040px; margin: 14px auto 0; padding: 8px 10px 8px 14px; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 4px); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-snav__bar:dir(rtl) { padding: 8px 14px 8px 10px; }
.o-snav__start { display: flex; align-items: center; }
.o-snav__links { display: flex; gap: 2px; }
.o-snav__links a { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 10px 11px; color: var(--o-quiet); font-size: 14.5px; font-weight: 500; white-space: nowrap; transition: color 0.2s ease; }
.o-snav__links a:hover { color: var(--o-text); }
.o-snav__links a[aria-current="page"] { color: var(--o-text); font-weight: 600; }
.o-snav__links a[aria-current="page"]::after { content: ""; position: absolute; inset-block-end: 3px; inset-inline: 30%; height: 2px; border-radius: 2px; background: var(--o-brand); box-shadow: 0 0 10px 1px color-mix(in srgb, var(--o-brand) 50%, transparent); }
.o-snav__links em { padding: 1px 6px; border-radius: 999px; background: color-mix(in srgb, var(--o-bad) 14%, transparent); color: var(--o-bad); font-size: 11px; font-style: normal; font-weight: 700; }
.o-snav__logo { display: inline-flex; align-items: center; gap: 9px; font-family: var(--o-font-head); font-size: 21px; letter-spacing: var(--o-head-track); }
.o-snav__logo b { font-weight: var(--o-head-weight); }
.o-snav__corner { stroke: var(--o-page); }
.o-snav__end { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
.o-snav__icon { position: relative; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 999px; color: var(--o-text); transition: background-color 0.2s ease, transform 0.15s ease; }
.o-snav__icon:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-snav__icon:active { transform: scale(0.94); }
.o-snav__cart { border: 1px solid var(--o-edge); background: var(--o-surface); box-shadow: 0 1px 2px color-mix(in srgb, var(--o-text) 10%, transparent); }
.o-snav__cart span { position: absolute; inset-block-start: -4px; inset-inline-end: -4px; display: grid; place-items: center; min-width: 19px; height: 19px; padding-inline: 5px; border: 2px solid var(--o-page); border-radius: 999px; background: var(--o-brand); color: var(--o-on-brand); font-size: 11px; font-weight: 700; line-height: 1; }
.o-snav a:focus-visible, .o-snav summary:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 999px; }
.o-snav__menu { display: none; }
.o-snav__menu summary { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 999px; cursor: pointer; list-style: none; }
.o-snav__menu summary::-webkit-details-marker { display: none; }
.o-snav__menu summary:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-snav__menu ul { position: absolute; inset-inline: 0; inset-block-start: calc(100% + 8px); z-index: 2; display: grid; gap: 2px; padding: 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: var(--o-shadow); }
.o-snav__menu ul a { display: block; padding: 12px 14px; border-radius: var(--o-radius-m); font-weight: 500; }
.o-snav__menu ul a:hover, .o-snav__menu ul a[aria-current="page"] { background: color-mix(in srgb, var(--o-text) 7%, transparent); }
@media (prefers-reduced-motion: reduce) { .o-snav__links a, .o-snav__icon { transition: none; } }
@container (max-width: 980px) { .o-snav__also { display: none; } .o-snav__links a { padding-inline: 8px; font-size: 14px; } .o-snav__links em { display: none; } }
@container (max-width: 860px) {
  .o-snav { padding: 0 12px 20px; }
  .o-snav__strip { margin-inline: -12px; font-size: 12.5px; text-align: center; }
  .o-snav__bar { padding: 6px; }
  .o-snav__bar:dir(rtl) { padding: 6px; }
  .o-snav__links, .o-snav__wide { display: none; }
  .o-snav__menu { display: block; }
  .o-snav__icon { width: 44px; height: 44px; }
  .o-snav__logo { font-size: 19px; }
}
```
