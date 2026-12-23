# Minimal footer — فوتر بسيط (`small-footer`)

- **Category:** Footers / نهاية الصفحة (`footers`)
- **About (EN):** A one-line footer in a glass pill that mirrors the navbar: the logo and year, four links, and a live status light. Use it on a product site where the navbar already carries the menu.
- **الوصف (AR):** فوتر بسطر واحد في حبّة زجاج تشبه شريط التنقّل: الشعار والسنة، وأربع روابط، وضو حالة حي. استخدمه في موقع منتج شريط التنقّل فيه شايل القائمة.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `faq-list`, `contact-form`

## Prompt (EN)
A minimal footer on a soft coloured backdrop: one glass pill bar (see-through fill, blur behind, one-pixel light edge, soft shadow), the same shape as a floating glass navbar.
On the start side: a small logo mark, the name "Sijill" and "© 2026" in a quiet tone. In the middle: four quiet links (Pricing, Help, Privacy, Terms) that turn to the main text colour on hover. On the end side: a small pill "All systems working" with a green dot that pulses softly every 2 seconds (stopped under reduced motion).
On a phone the bar becomes a rounded card with three centred rows: logo and year, the links, then the status pill.

## الـ Prompt (AR)
فوتر بسيط على خلفية ملوّنة ناعمة: حبّة زجاج وحدة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم)، بنفس شكل شريط التنقّل الزجاجي الطاير.
في جهة البداية: علامة شعار صغيرة، واسم «سجل» و«© 2026» بلون هادي. في النص: أربع روابط هادية (الأسعار، المساعدة، الخصوصية، الشروط) تصير بلون النص الرئيسي وقت المرور. في جهة النهاية: حبّة صغيرة «كل الأنظمة شغّالة» ومعها نقطة خضرا تنبض بهدوء كل ثانيتين (وتوقف لما تكون الحركة مطفية).
على الجوال الحبّة تصير بطاقة مدوّرة فيها ثلاث صفوف في الوسط: الشعار والسنة، الروابط، وبعدها حبّة الحالة.

## Why It Works (EN)
- It repeats the navbar's glass pill, so the page opens and closes with the same shape and feels finished.
- Only the four links people look for at the bottom of a page (pricing, help, privacy, terms): nothing to scan past.
- The status light answers "is it working right now?" for a tool people run their shop on.

## ليش يشتغل (AR)
- يعيد نفس حبّة الزجاج حق شريط التنقّل، فالصفحة تبدأ وتخلص بنفس الشكل وتحس إنها مكتملة.
- بس الأربع روابط اللي يدوّرها الناس آخر الصفحة (الأسعار، المساعدة، الخصوصية، الشروط): ما فيه شي يتعدّاه.
- ضو الحالة يجاوب «هل هو شغّال الحين؟» لأداة الناس مشغّلين متاجرهم عليها.

## HTML (AR — RTL)
```html
<div class="o-minifoot">
  <footer class="o-minifoot__bar">
    <p class="o-minifoot__brand"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-minifoot__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>سجل</b><span>© 2026</span></p>
    <nav aria-label="الفوتر">
      <ul class="o-minifoot__links">
        <li><a href="#">الأسعار</a></li>
        <li><a href="#">المساعدة</a></li>
        <li><a href="#">الخصوصية</a></li>
        <li><a href="#">الشروط</a></li>
      </ul>
    </nav>
    <a class="o-minifoot__status" href="#"><i aria-hidden="true"></i>كل الأنظمة شغّالة</a>
  </footer>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-minifoot">
  <footer class="o-minifoot__bar">
    <p class="o-minifoot__brand"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-minifoot__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>Sijill</b><span>© 2026</span></p>
    <nav aria-label="Footer">
      <ul class="o-minifoot__links">
        <li><a href="#">Pricing</a></li>
        <li><a href="#">Help</a></li>
        <li><a href="#">Privacy</a></li>
        <li><a href="#">Terms</a></li>
      </ul>
    </nav>
    <a class="o-minifoot__status" href="#"><i aria-hidden="true"></i>All systems working</a>
  </footer>
</div>
```

## CSS
```css
.o-minifoot { padding: 96px 24px; background: var(--o-backdrop); }
.o-minifoot__bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; max-width: 900px; margin-inline: auto; padding: 8px; padding-inline-start: 18px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-minifoot__brand { display: inline-flex; align-items: center; gap: 9px; font-size: 14px; }
.o-minifoot__brand b { font-family: var(--o-font-head); font-size: 16px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-minifoot__brand span { color: var(--o-quiet); }
.o-minifoot__lines { stroke: var(--o-page); fill: none; }
.o-minifoot__links { display: flex; gap: 2px; }
.o-minifoot__links a { display: block; padding: 8px 12px; border-radius: 999px; color: var(--o-quiet); font-size: 14px; font-weight: 500; transition: color 0.2s ease, background-color 0.2s ease; }
.o-minifoot__links a:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-text); }
.o-minifoot__status { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); font-size: 13.5px; font-weight: 600; transition: border-color 0.2s ease; }
.o-minifoot__status:hover { border-color: color-mix(in srgb, var(--o-ok) 50%, var(--o-line)); }
.o-minifoot__status i { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--o-ok); box-shadow: 0 0 8px color-mix(in srgb, var(--o-ok) 70%, transparent); }
.o-minifoot__status i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-minifoot-pulse 2s ease-out infinite; }
@keyframes o-minifoot-pulse { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(2.8); } }
.o-minifoot a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-minifoot__status i::after { animation: none; opacity: 0; } .o-minifoot__links a, .o-minifoot__status { transition: none; } }
@container (max-width: 760px) {
  .o-minifoot { padding: 64px 16px; }
  .o-minifoot__bar { flex-direction: column; gap: 10px; padding: 20px 12px 16px; border-radius: var(--o-radius-l); }
  .o-minifoot__links { flex-wrap: wrap; justify-content: center; }
  .o-minifoot__links a { padding: 12px; }
  .o-minifoot__status { min-height: 44px; }
}
```
