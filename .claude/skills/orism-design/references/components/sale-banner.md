# Promo banner — بانر عرض (`sale-banner`)

- **Category:** Announcement bars / شريط الإعلان (`announcement`)
- **About (EN):** A sale banner: the offer in big type, a code chip with a light passing over it, a glass countdown, a metal-ringed "Shop the sale" button, and the products on a lit stage with a glass price tag. Use it at the top of the home page while a sale is on.
- **الوصف (AR):** بانر تخفيضات: العرض بخط كبير، وحبّة الكود يمر عليها ضو، وعدّاد تنازلي من زجاج، وزر «تسوّق العرض» بحلقة معدن، والمنتجات على منصّة مضاءة عليها بطاقة سعر من زجاج. استخدمه أعلى الصفحة الرئيسية وقت التخفيضات.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `product-grid`, `hero-numbers`

## Prompt (EN)
A sale banner for a home tech store: one big rounded panel on a soft coloured backdrop, text on the start side and a picture on the end side.
Text side: a small glass pill "Weekend sale" with a pulsing dot; a huge heading "15% off all home tech" where "15% off" sits fully lit and a short band of light passes across it every few seconds (the resting look is the finished one, so a screenshot never catches it half way); one line "Until Saturday night. Delivery on us over 200 SAR."; a code chip with a dashed border, "Use code" quietly and "ZAWIYA15" bold, with a small copy icon, and a soft light that sweeps across it every few seconds; a countdown of three small glass boxes ("2 days", "14 h", "36 min", the numbers big); and a main button "Shop the sale" with an arrow, filled with the brand colour and wearing a 2px chrome ring that turns slowly (conic gradient on an animated @property angle).
Picture side: a soft radial spotlight with flat drawings of wireless headphones and a smart watch, overlapping, a soft shadow under them, and a small glass price tag floating under the headphones, clear of the watch: "Sada headphones", "449 SAR" with "549" struck through.
All motion stops when reduced motion is on. On a phone everything stacks, the picture first and shorter, and the countdown stays on one line.

## الـ Prompt (AR)
بانر تخفيضات لمتجر أجهزة منزلية ذكية: لوح واحد كبير مدوّر على خلفية ملوّنة ناعمة، الكلام في جهة البداية والصورة في جهة النهاية.
جهة الكلام: حبّة زجاج صغيرة «تخفيضات الويكند» فيها نقطة تنبض؛ وعنوان ضخم «خصم 15% على كل الأجهزة» و«خصم 15%» مضاء كامل ويمر عليه شريط ضو قصير كل كم ثانية (الشكل وهو واقف هو الشكل النهائي، فأي لقطة ما تمسكه في النص)؛ وسطر «لين ليلة السبت. والتوصيل علينا فوق 200 ر.س.»؛ وحبّة كود بحد متقطع، فيها «استخدم الكود» هادي و«ZAWIYA15» عريض، وأيقونة نسخ صغيرة، وضو ناعم يمر عليها كل كم ثانية؛ وعدّاد تنازلي من ثلاث مربعات زجاج صغيرة («2 يوم»، «14 ساعة»، «36 دقيقة»، والأرقام كبيرة)؛ وزر رئيسي «تسوّق العرض» بسهم، معبّى بلون الهوية وحوله حلقة كروم عرضها 2px تدور على مهل (تدرّج conic بزاوية @property متحركة).
جهة الصورة: بقعة ضو دائرية ناعمة فيها رسمات مسطّحة لسماعة لاسلكية وساعة ذكية فوق بعض شوي، وتحتهم ظل ناعم، وبطاقة سعر صغيرة من زجاج طايرة تحت السماعة بعيد عن الساعة: «سماعة صدى»، «449 ر.س» و«549» مشطوب.
كل الحركة توقف لما تكون الحركة مطفية. على الجوال كل شي ينرص تحت بعض، الصورة أول وأقصر، والعدّاد يبقى في سطر واحد.

## Why It Works (EN)
- The discount is the biggest thing in the banner and the code sits right under it, so people know what they get and how in one look.
- The countdown gives a real reason to act now, and it counts days and hours, not seconds, so it nudges without nagging.
- The price tag on the picture shows the saving on a real product, which is more convincing than any percent.

## ليش يشتغل (AR)
- الخصم أكبر شي في البانر والكود تحته مباشرة، فالناس تعرف وش لهم وكيف ياخذونه بنظرة وحدة.
- العدّاد يعطي سبب حقيقي تتحرك الحين، ويعد أيام وساعات مو ثواني، فيدف بدون إزعاج.
- بطاقة السعر على الصورة تورّي التوفير على منتج حقيقي، وهذا أقنع من أي نسبة.

## HTML (AR — RTL)
```html
<section class="o-promo">
  <div class="o-promo__panel">
    <div class="o-promo__text">
      <p class="o-promo__tag"><span class="o-promo__dot" aria-hidden="true"></span>تخفيضات الويكند</p>
      <h2><span class="o-promo__shine">خصم <span dir="ltr">15%</span></span> على كل الأجهزة</h2>
      <p class="o-promo__lead">لين ليلة السبت. والتوصيل علينا فوق 200 ر.س.</p>
      <p class="o-promo__code"><span>استخدم الكود</span><b>ZAWIYA15</b><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg></p>
      <ul class="o-promo__count" aria-label="الوقت الباقي">
        <li><b>2</b>يوم</li>
        <li><b>14</b>ساعة</li>
        <li><b>36</b>دقيقة</li>
      </ul>
      <a class="o-promo__go" href="#">تسوّق العرض<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="o-promo__stage" aria-hidden="true">
      <svg class="o-promo__art" viewBox="0 0 200 160"><ellipse class="o-promo__sh" cx="100" cy="146" rx="70" ry="7"/><g transform="translate(14 8)"><path class="o-promo__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-promo__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-promo__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-promo__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-promo__f" x="87" y="67" width="9" height="26" rx="4.5"/></g><g transform="translate(112 44) scale(0.85)"><rect class="o-promo__m" x="47" y="8" width="26" height="110" rx="9"/><rect class="o-promo__d" x="35" y="36" width="50" height="54" rx="16"/><rect class="o-promo__f" x="41" y="42" width="38" height="42" rx="11"/><path class="o-promo__hand" d="M60 63V52M60 63l8 5" stroke-width="3" stroke-linecap="round"/></g></svg>
      <div class="o-promo__price">
        <p>سماعة صدى</p>
        <p><b>449</b> ر.س <s>549</s></p>
      </div>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-promo">
  <div class="o-promo__panel">
    <div class="o-promo__text">
      <p class="o-promo__tag"><span class="o-promo__dot" aria-hidden="true"></span>Weekend sale</p>
      <h2><span class="o-promo__shine">15% off</span> all home tech</h2>
      <p class="o-promo__lead">Until Saturday night. Delivery on us over 200 SAR.</p>
      <p class="o-promo__code"><span>Use code</span><b>ZAWIYA15</b><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg></p>
      <ul class="o-promo__count" aria-label="Time left">
        <li><b>2</b>days</li>
        <li><b>14</b>h</li>
        <li><b>36</b>min</li>
      </ul>
      <a class="o-promo__go" href="#">Shop the sale<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="o-promo__stage" aria-hidden="true">
      <svg class="o-promo__art" viewBox="0 0 200 160"><ellipse class="o-promo__sh" cx="100" cy="146" rx="70" ry="7"/><g transform="translate(14 8)"><path class="o-promo__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="7" stroke-linecap="round"/><rect class="o-promo__d" x="17" y="60" width="23" height="40" rx="11"/><rect class="o-promo__d" x="80" y="60" width="23" height="40" rx="11"/><rect class="o-promo__f" x="24" y="67" width="9" height="26" rx="4.5"/><rect class="o-promo__f" x="87" y="67" width="9" height="26" rx="4.5"/></g><g transform="translate(112 44) scale(0.85)"><rect class="o-promo__m" x="47" y="8" width="26" height="110" rx="9"/><rect class="o-promo__d" x="35" y="36" width="50" height="54" rx="16"/><rect class="o-promo__f" x="41" y="42" width="38" height="42" rx="11"/><path class="o-promo__hand" d="M60 63V52M60 63l8 5" stroke-width="3" stroke-linecap="round"/></g></svg>
      <div class="o-promo__price">
        <p>Sada headphones</p>
        <p><b>449</b> SAR <s>549</s></p>
      </div>
    </div>
  </div>
</section>
```

## CSS
```css
@property --o-promo-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-promo { padding: 48px 40px; background: var(--o-backdrop); }
.o-promo__panel { position: relative; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); align-items: center; gap: 24px; max-width: 1020px; margin-inline: auto; padding: 48px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 6px); background: radial-gradient(55% 75% at 78% 50%, color-mix(in srgb, var(--o-accent) 30%, transparent), transparent 70%), var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-promo__panel:dir(rtl) { background: radial-gradient(55% 75% at 22% 50%, color-mix(in srgb, var(--o-accent) 30%, transparent), transparent 70%), var(--o-glass); }
.o-promo__text { display: grid; justify-items: start; gap: 16px; }
.o-promo__tag { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-text); font-size: 13px; font-weight: 600; }
.o-promo__dot { position: relative; width: 7px; height: 7px; border-radius: 50%; background: var(--o-bad); }
.o-promo__dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-bad); animation: o-promo-ping 2s ease-out infinite; }
@keyframes o-promo-ping { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(3); } }
.o-promo h2 { font-size: clamp(36px, 5.4cqw, 58px); text-wrap: balance; }
.o-promo__shine { background: linear-gradient(110deg, var(--o-text) 42%, color-mix(in srgb, var(--o-accent) 55%, var(--o-glow)) 50%, var(--o-text) 58%) 100% 0 / 260% 100% no-repeat; -webkit-background-clip: text; background-clip: text; color: transparent; animation: o-promo-word 9s 2s ease-in-out infinite; }
.o-promo__shine span { color: transparent; }
@keyframes o-promo-word { 0%, 88% { background-position: 100% 0; } 100% { background-position: 0 0; } }
.o-promo__lead { max-width: 30em; color: var(--o-quiet); font-size: 16.5px; }
.o-promo__code { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; overflow: hidden; border: 1.5px dashed color-mix(in srgb, var(--o-text) 35%, transparent); border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-surface) 70%, transparent); font-size: 14px; }
.o-promo__code span { color: var(--o-quiet); }
.o-promo__code b { font-size: 16px; letter-spacing: 0.08em; }
.o-promo__code svg { color: var(--o-quiet); }
.o-promo__code::after { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: 45%; background: linear-gradient(100deg, transparent, color-mix(in srgb, var(--o-surface) 80%, transparent), transparent); translate: -120% 0; animation: o-promo-sweep 6s 1s ease-in-out infinite; pointer-events: none; }
@keyframes o-promo-sweep { 0% { translate: -120% 0; } 22%, 100% { translate: 260% 0; } }
.o-promo__code:dir(rtl)::after { animation-name: o-promo-sweep-r; }
@keyframes o-promo-sweep-r { 0% { translate: 120% 0; } 22%, 100% { translate: -260% 0; } }
.o-promo__count { display: flex; gap: 8px; }
.o-promo__count li { display: grid; justify-items: center; min-width: 64px; padding: 8px 10px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-promo__count b { color: var(--o-text); font-family: var(--o-font-head); font-size: 24px; font-weight: var(--o-head-weight); line-height: 1.15; font-variant-numeric: tabular-nums; }
.o-promo__go { display: inline-flex; align-items: center; gap: 10px; min-height: 52px; margin-block-start: 4px; padding-inline: 26px 22px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(var(--o-brand), var(--o-brand)) padding-box, conic-gradient(from var(--o-promo-a), var(--o-page), color-mix(in srgb, var(--o-text) 70%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-on-brand); font-size: 16px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); animation: o-promo-turn 6s linear infinite; transition: transform 0.15s ease; }
.o-promo__go:dir(rtl) { padding-inline: 26px 22px; }
.o-promo__go svg { transition: transform 0.2s ease; }
.o-promo__go:dir(rtl) svg { transform: scaleX(-1); }
.o-promo__go:hover { transform: translateY(-1px); }
.o-promo__go:hover svg { transform: translateX(3px); }
.o-promo__go:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-promo__go:active { transform: translateY(1px); }
.o-promo__go:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-promo-turn { to { --o-promo-a: 360deg; } }
.o-promo__stage { position: relative; display: grid; place-items: center; min-height: 300px; }
.o-promo__art { width: 100%; max-width: 380px; height: auto; }
.o-promo__art:dir(rtl) { transform: scaleX(-1); }
.o-promo__sh { fill: color-mix(in srgb, var(--o-text) 14%, transparent); }
.o-promo__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-promo__f { fill: color-mix(in srgb, var(--o-text) 45%, var(--o-surface)); }
.o-promo__m { fill: color-mix(in srgb, var(--o-text) 55%, var(--o-surface)); }
.o-promo__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-promo__hand { fill: none; stroke: color-mix(in srgb, var(--o-text) 90%, var(--o-surface)); }
.o-promo__price { position: absolute; inset-block-end: 6px; inset-inline-start: 0; padding: 10px 14px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); color: var(--o-quiet); font-size: 13px; font-weight: 600; rotate: -3deg; }
.o-promo__price:dir(rtl) { rotate: 3deg; }
.o-promo__price b { color: var(--o-text); font-size: 20px; font-variant-numeric: tabular-nums; }
.o-promo__price s { margin-inline-start: 2px; font-weight: 500; }
@media (prefers-reduced-motion: reduce) { .o-promo__go, .o-promo__dot::after, .o-promo__code::after, .o-promo__shine { animation: none; } .o-promo__code::after { display: none; } .o-promo__shine { background-position: 0 0; } .o-promo__go, .o-promo__go svg { transition: none; } }
@container (max-width: 760px) {
  .o-promo { padding: 24px 12px; }
  .o-promo__panel { grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 24px 20px 28px; background: radial-gradient(80% 45% at 50% 18%, color-mix(in srgb, var(--o-accent) 30%, transparent), transparent 70%), var(--o-glass); }
  .o-promo__panel:dir(rtl) { background: radial-gradient(80% 45% at 50% 18%, color-mix(in srgb, var(--o-accent) 30%, transparent), transparent 70%), var(--o-glass); }
  .o-promo__stage { order: -1; min-height: 0; padding-block: 4px 30px; }
  .o-promo__art { max-width: 260px; }
  .o-promo__price { inset-block-end: 0; padding: 7px 11px; }
  .o-promo__price b { font-size: 17px; }
  .o-promo__count li { min-width: 0; flex: 1; }
  .o-promo__count { justify-self: stretch; }
  .o-promo__go { justify-self: stretch; justify-content: center; }
}
```
