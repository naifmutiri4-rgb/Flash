# Mobile tab bar — Tab bar للجوال (`mobile-tab-bar`)

- **Category:** Navigation / التنقّل (`navigation`)
- **About (EN):** A floating glass tab bar for a store on the phone: five tabs, a lit pill that slides to the one you tap, and a count on the cart. Use it as the main navigation of a store on small screens.
- **الوصف (AR):** Tab bar زجاجي طاير لمتجر على الجوال: خمس تبويبات، وحبّة مضوية تتزحلق للي تضغط عليه، وعدد على السلة. استخدمه كتنقّل أساسي للمتجر على الشاشات الصغيرة.
- **Works with:** salla, zid
- **Goes well with:** `centered-nav`, `product-grid`, `order-tracking`

## Prompt (EN)
A floating tab bar for the phone version of a home tech store called Zawiya, shown on a phone screen over the store's home page (a header with the name and a search field, a "Picked for you" heading and a two by two grid of products: Sada headphones 449 SAR, Noor smart lamp 189 SAR, Nagham desk speaker 329 SAR, Waqt smart watch 699 SAR).
The bar floats 12px above the bottom of the screen with space at the sides: a rounded glass pill (see-through fill, blur behind, one-pixel light edge, soft shadow) so the products show through as they pass under it.
Five equal tabs, each an icon over a short label: Home, Search, Cart, Orders, Account. The cart icon has a small brand-coloured count badge ("2").
The open tab sits on a soft pill with a short bar of light above it, like a lamp; its icon and label take the brand colour. Tapping another tab slides the pill and the light across to it in 250 ms (built with radio inputs and :has(), no script); the slide is instant when reduced motion is on. Each tab is at least 48px tall and shows a focus ring.

## الـ Prompt (AR)
Tab bar طاير لنسخة الجوال من متجر أجهزة منزلية اسمه «زاوية»، معروض على شاشة جوال فوق الصفحة الرئيسية للمتجر (فوق الاسم وحقل بحث، وعنوان «اخترناها لك» وشبكة 2 في 2 من المنتجات: سماعة صدى 449 ر.س، مصباح نور 189 ر.س، سماعة نغم المكتبية 329 ر.س، ساعة وقت 699 ر.س).
الشريط طاير 12px فوق أسفل الشاشة وحوله مساحة من الجنبين: حبّة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل، وظل ناعم) عشان المنتجات تبان من خلالها وهي تمر تحتها.
خمس تبويبات متساوية، كل واحد أيقونة فوق كلمة قصيرة: الرئيسية، ابحث، السلة، طلباتي، حسابي. أيقونة السلة عليها شارة عدد صغيرة بلون الهوية («2»).
التبويب المفتوح فوق حبّة ناعمة وفوقها خط ضو قصير مثل اللمبة؛ وأيقونته وكلمته بلون الهوية. لما تضغط تبويب ثاني تتزحلق الحبّة والضو له في 250ms (مبني بـ radio و:has() بدون سكربت)؛ والتزحلق يصير فوري لما تكون الحركة مطفية. كل تبويب ارتفاعه 48px على الأقل وله حلقة تركيز.

## Why It Works (EN)
- It sits where the thumb already rests, so moving around the store never needs a stretch to the top of the screen.
- The pill slides instead of jumping, so the eye follows it and always knows which tab is open.
- The products show through the glass as they scroll under it, so the bar takes no space away from the page.

## ليش يشتغل (AR)
- يجلس وين الإبهام أصلاً مرتاح، فالتنقّل في المتجر ما يحتاج تمدّ يدك لفوق الشاشة.
- الحبّة تتزحلق بدل ما تنط، فالعين تلحقها وتعرف دايم أي تبويب مفتوح.
- المنتجات تبان من ورا الزجاج وهي تمر تحته، فالشريط ما ياخذ مساحة من الصفحة.

## HTML (AR — RTL)
```html
<div class="o-mtb">
  <div class="o-mtb__screen">
    <div class="o-mtb__page" aria-hidden="true">
      <p class="o-mtb__brand"><b>زاوية</b><span>9:41</span></p>
      <p class="o-mtb__search"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>دوّر سماعات، إضاءة…</p>
      <p class="o-mtb__title">اخترناها لك</p>
      <div class="o-mtb__grid">
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor"/><rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor"/></svg></span><b>سماعة صدى</b><small>449 ر.س</small></div>
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l3 8H5z" fill="currentColor"/><path d="M12 11v8M8 21h8"/></svg></span><b>مصباح نور</b><small>189 ر.س</small></div>
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="14.5" r="3.5" fill="currentColor"/><circle cx="12" cy="7" r="1.2" fill="currentColor"/></svg></span><b>سماعة نغم</b><small>329 ر.س</small></div>
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 2h6v4H9zM9 18h6v4H9z" fill="currentColor"/><rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M12 9.5V12l1.8 1.2"/></svg></span><b>ساعة وقت</b><small>699 ر.س</small></div>
      </div>
    </div>
    <nav class="o-mtb__bar" aria-label="المتجر">
      <span class="o-mtb__marker" aria-hidden="true"></span>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-home" checked><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg><span>الرئيسية</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-search"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg><span>ابحث</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-cart"><span class="o-mtb__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><i>2</i></span><span>السلة</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-orders"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg><span>طلباتي</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-account"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span>حسابي</span></label>
    </nav>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-mtb">
  <div class="o-mtb__screen">
    <div class="o-mtb__page" aria-hidden="true">
      <p class="o-mtb__brand"><b>Zawiya</b><span>9:41</span></p>
      <p class="o-mtb__search"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>Search headphones, lamps…</p>
      <p class="o-mtb__title">Picked for you</p>
      <div class="o-mtb__grid">
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor"/><rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor"/></svg></span><b>Sada headphones</b><small>449 SAR</small></div>
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l3 8H5z" fill="currentColor"/><path d="M12 11v8M8 21h8"/></svg></span><b>Noor smart lamp</b><small>189 SAR</small></div>
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="14.5" r="3.5" fill="currentColor"/><circle cx="12" cy="7" r="1.2" fill="currentColor"/></svg></span><b>Nagham speaker</b><small>329 SAR</small></div>
        <div><span class="o-mtb__pic"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 2h6v4H9zM9 18h6v4H9z" fill="currentColor"/><rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M12 9.5V12l1.8 1.2"/></svg></span><b>Waqt smart watch</b><small>699 SAR</small></div>
      </div>
    </div>
    <nav class="o-mtb__bar" aria-label="Store">
      <span class="o-mtb__marker" aria-hidden="true"></span>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-home" checked><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg><span>Home</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-search"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg><span>Search</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-cart"><span class="o-mtb__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><i>2</i></span><span>Cart</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-orders"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg><span>Orders</span></label>
      <label class="o-mtb__tab"><input type="radio" name="o-mtb-tab" id="o-mtb-account"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span>Account</span></label>
    </nav>
  </div>
</div>
```

## CSS
```css
.o-mtb { --o-mtb-i: 0; display: grid; place-items: center; padding: 48px 24px; background: var(--o-backdrop); }
.o-mtb__screen { position: relative; width: 100%; max-width: 380px; height: 540px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: 40px; background: var(--o-page); box-shadow: 0 0 0 6px color-mix(in srgb, var(--o-text) 8%, transparent), 0 40px 70px -34px color-mix(in srgb, var(--o-text) 50%, transparent); }
.o-mtb__page { display: grid; gap: 14px; padding: 22px 18px; }
.o-mtb__brand { display: flex; align-items: center; justify-content: space-between; font-family: var(--o-font-head); font-size: 22px; }
.o-mtb__brand b { font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-mtb__brand span { color: var(--o-quiet); font-family: var(--o-font-body); font-size: 13px; font-weight: 600; }
.o-mtb__search { display: flex; align-items: center; gap: 8px; min-height: 44px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); color: var(--o-quiet); font-size: 14px; }
.o-mtb__title { margin-block-start: 4px; font-size: 16px; font-weight: 700; }
.o-mtb__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.o-mtb__grid > div { display: grid; gap: 3px; }
.o-mtb__pic { display: grid; place-items: center; aspect-ratio: 5 / 4; margin-block-end: 6px; border-radius: var(--o-radius-m); background: radial-gradient(70% 70% at 50% 40%, color-mix(in srgb, var(--o-accent) 22%, var(--o-surface)), color-mix(in srgb, var(--o-text) 5%, var(--o-surface))); color: color-mix(in srgb, var(--o-text) 80%, transparent); }
.o-mtb__grid b { font-size: 13.5px; font-weight: 600; }
.o-mtb__grid small { color: var(--o-quiet); font-size: 13px; }
.o-mtb__bar { position: absolute; inset-inline: 12px; inset-block-end: 12px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: 6px; border: 1px solid var(--o-edge); border-radius: 28px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 14px 30px -12px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-mtb__bar:has(#o-mtb-search:checked) { --o-mtb-i: 1; }
.o-mtb__bar:has(#o-mtb-cart:checked) { --o-mtb-i: 2; }
.o-mtb__bar:has(#o-mtb-orders:checked) { --o-mtb-i: 3; }
.o-mtb__bar:has(#o-mtb-account:checked) { --o-mtb-i: 4; }
.o-mtb__marker { position: absolute; inset-block: 6px; inset-inline-start: calc(6px + var(--o-mtb-i) * (100% - 12px) / 5); width: calc((100% - 12px) / 5); border-radius: 22px; background: color-mix(in srgb, var(--o-surface) 80%, transparent); box-shadow: 0 1px 3px color-mix(in srgb, var(--o-text) 14%, transparent); transition: inset-inline-start 0.25s cubic-bezier(0.3, 0.7, 0.3, 1); }
.o-mtb__marker::before { content: ""; position: absolute; inset-block-start: -7px; inset-inline: 32%; height: 3px; border-radius: 0 0 4px 4px; background: var(--o-brand); box-shadow: 0 0 12px 2px color-mix(in srgb, var(--o-brand) 55%, transparent), 0 6px 14px 4px color-mix(in srgb, var(--o-brand) 20%, transparent); }
.o-mtb__tab { position: relative; z-index: 1; display: grid; justify-items: center; align-content: center; gap: 3px; min-height: 56px; border-radius: 22px; color: var(--o-quiet); font-size: 11.5px; font-weight: 600; cursor: pointer; transition: color 0.2s ease, transform 0.15s ease; }
.o-mtb__tab input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-mtb__tab:hover { color: var(--o-text); }
.o-mtb__tab:active { transform: scale(0.94); }
.o-mtb__tab:has(input:checked) { color: var(--o-brand); }
.o-mtb__tab:has(input:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: -2px; }
.o-mtb__icon { position: relative; display: grid; }
.o-mtb__icon i { position: absolute; inset-block-start: -5px; inset-inline-end: -9px; display: grid; place-items: center; min-width: 18px; height: 18px; padding-inline: 4px; border: 2px solid var(--o-surface); border-radius: 999px; background: var(--o-brand); color: var(--o-on-brand); font-size: 10.5px; font-style: normal; font-weight: 700; line-height: 1; }
@media (prefers-reduced-motion: reduce) { .o-mtb__marker, .o-mtb__tab { transition: none; } }
@container (max-width: 420px) { .o-mtb { padding: 32px 12px; } .o-mtb__screen { height: 500px; } }
```
