# Empty state — حالة فارغة (`empty-state`)

- **Category:** Empty states / الحالات الفاضية (`empty`)
- **About (EN):** What the invoices page shows before the first invoice: a small drawing of invoices on a soft light, one plain sentence on what to do, and one button. Use it for any list that starts empty.
- **الوصف (AR):** اللي تعرضه صفحة الفواتير قبل أول فاتورة: رسمة صغيرة لفواتير فوق ضو ناعم، وجملة وحدة واضحة وش تسوي، وزر واحد. استخدمها لأي قائمة تبدأ فاضية.
- **Works with:** salla, zid
- **Goes well with:** `arrow-buttons`, `data-table`, `side-menu`

## Prompt (EN)
An empty state for the invoices page of a sales and invoicing tool, centred in a rounded glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop.
At the top, an inline SVG drawing about 160px wide: two invoice sheets, the back one tilted a little, the front one with a heading line, three text lines and a total line, and a round brand-coloured badge with a plus sign on its corner. Behind the drawing a soft round glow of the accent colour. The front sheet floats up and down by 4px every 6 seconds; the float stops under reduced motion. All shapes take their colours from the page's variables (surface fill, line strokes, brand badge).
Under it: the heading "No invoices yet", one line "Your first one takes about a minute: pick a customer, add what they bought and send it by email.", and one filled pill button "Create invoice" with a plus icon (light line on its top edge, soft coloured shadow, lifts 1px on hover, drops on press, the plus turns a quarter on hover).
Everything is centred. On a phone the card fills the width with 12px on each side and the button is 44px tall.

## الـ Prompt (AR)
حالة فارغة لصفحة الفواتير في برنامج مبيعات وفواتير، في النص داخل بطاقة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة.
فوق رسمة SVG داخل الصفحة عرضها تقريباً 160px: ورقتين فاتورة، اللي ورا مايلة شوي، واللي قدّام فيها خط عنوان وثلاث خطوط نص وخط مجموع، وعلى زاويتها شارة دائرية بلون الهوية فيها علامة زائد. ورا الرسمة توهّج دائري ناعم بلون الثانوي. الورقة اللي قدّام تطفو فوق وتحت 4px كل 6 ثواني؛ والطفو يوقف لما تكون الحركة مطفية. كل الأشكال تاخذ ألوانها من متغيرات الصفحة (تعبئة السطح، خطوط الحدود، شارة الهوية).
تحتها: العنوان «ما عندك فواتير للحين»، وسطر واحد «أول وحدة تاخذ دقيقة تقريباً: اختر العميل، وأضف اللي اشتراه، وأرسلها بالإيميل.»، وزر حبّة معبّى واحد «أنشئ فاتورة» بأيقونة زائد (خط ضو على حافته العلوية، ظل ملوّن ناعم، يرتفع 1px وقت المرور وينزل وقت الضغط، والزائد يلف ربع لفّة وقت المرور).
كل شي في النص. على الجوال البطاقة تاخذ العرض مع 12px من كل جهة والزر طوله 44px.

## Why It Works (EN)
- An empty page is the first thing a new customer sees, so it says what to do next instead of "No data".
- There is one button, so the next step is never a guess.
- The drawing shows the thing that will fill the page (invoices), so the person pictures the result before they start.

## ليش يشتغل (AR)
- الصفحة الفاضية أول شي يشوفه العميل الجديد، فتقول له وش يسوي بعدها بدل «لا توجد بيانات».
- فيه زر واحد بس، فالخطوة الجاية ما تكون تخمين.
- الرسمة توري الشي اللي بيعبّي الصفحة (الفواتير)، فالشخص يتخيّل النتيجة قبل ما يبدأ.

## HTML (AR — RTL)
```html
<div class="o-empty">
  <section class="o-empty__card">
    <div class="o-empty__art" aria-hidden="true">
      <svg viewBox="0 0 160 124" width="160" height="124">
        <g class="o-empty__back"><rect class="o-empty__sheet" x="30" y="16" width="78" height="96" rx="10"/><path class="o-empty__ln" d="M44 38h40M44 50h50M44 62h30"/></g>
        <g class="o-empty__front"><rect class="o-empty__sheet" x="50" y="10" width="80" height="100" rx="10"/><path class="o-empty__head" d="M63 28h32"/><path class="o-empty__ln" d="M63 46h54M63 58h46M63 70h50"/><path class="o-empty__total" d="M63 90h24M101 90h16"/><circle class="o-empty__badge" cx="128" cy="96" r="16"/><path class="o-empty__plus" d="M128 89v14M121 96h14"/></g>
      </svg>
    </div>
    <h3>ما عندك فواتير للحين</h3>
    <p>أول وحدة تاخذ دقيقة تقريباً: اختر العميل، وأضف اللي اشتراه، وأرسلها بالإيميل.</p>
    <a class="o-empty__btn" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>أنشئ فاتورة</a>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-empty">
  <section class="o-empty__card">
    <div class="o-empty__art" aria-hidden="true">
      <svg viewBox="0 0 160 124" width="160" height="124">
        <g class="o-empty__back"><rect class="o-empty__sheet" x="30" y="16" width="78" height="96" rx="10"/><path class="o-empty__ln" d="M44 38h40M44 50h50M44 62h30"/></g>
        <g class="o-empty__front"><rect class="o-empty__sheet" x="50" y="10" width="80" height="100" rx="10"/><path class="o-empty__head" d="M63 28h32"/><path class="o-empty__ln" d="M63 46h54M63 58h46M63 70h50"/><path class="o-empty__total" d="M63 90h24M101 90h16"/><circle class="o-empty__badge" cx="128" cy="96" r="16"/><path class="o-empty__plus" d="M128 89v14M121 96h14"/></g>
      </svg>
    </div>
    <h3>No invoices yet</h3>
    <p>Your first one takes about a minute: pick a customer, add what they bought and send it by email.</p>
    <a class="o-empty__btn" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Create invoice</a>
  </section>
</div>
```

## CSS
```css
.o-empty { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-empty__card { display: grid; justify-items: center; gap: 10px; width: 100%; max-width: 440px; padding: 36px 32px 32px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); text-align: center; }
.o-empty__art { position: relative; display: grid; place-items: center; margin-block-end: 10px; }
.o-empty__art::before { content: ""; position: absolute; inset: 6px 10px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--o-accent) 32%, transparent), transparent); filter: blur(6px); }
.o-empty__art svg { position: relative; overflow: visible; }
.o-empty__sheet { fill: var(--o-surface); stroke: color-mix(in srgb, var(--o-text) 16%, transparent); stroke-width: 1.2; }
.o-empty__back { transform-origin: 69px 64px; transform: rotate(-8deg); opacity: 0.85; }
.o-empty__front { filter: drop-shadow(0 10px 14px color-mix(in srgb, var(--o-text) 18%, transparent)); animation: o-empty-float 6s ease-in-out infinite; }
.o-empty__ln, .o-empty__head, .o-empty__total { fill: none; stroke-linecap: round; }
.o-empty__ln { stroke: color-mix(in srgb, var(--o-text) 12%, transparent); stroke-width: 5; }
.o-empty__head { stroke: color-mix(in srgb, var(--o-text) 32%, transparent); stroke-width: 6; }
.o-empty__total { stroke: color-mix(in srgb, var(--o-text) 24%, transparent); stroke-width: 5; }
.o-empty__badge { fill: var(--o-brand); stroke: var(--o-surface); stroke-width: 3; }
.o-empty__plus { fill: none; stroke: var(--o-on-brand); stroke-width: 2.6; stroke-linecap: round; }
@keyframes o-empty-float { 50% { transform: translateY(-4px); } }
.o-empty__card h3 { font-size: 21px; }
.o-empty__card p { max-width: 30em; color: var(--o-quiet); font-size: 14.5px; line-height: 1.6; text-wrap: pretty; }
.o-empty__btn { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-block-start: 12px; padding-inline: 18px 22px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-empty__btn:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 12px 22px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-empty__btn:active { transform: translateY(1px); }
.o-empty__btn svg { transition: rotate 0.25s ease; }
.o-empty__btn:hover svg { rotate: 90deg; }
.o-empty__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-empty__front { animation: none; } .o-empty__btn, .o-empty__btn svg { transition: none; } }
@container (max-width: 480px) {
  .o-empty { padding: 40px 12px; }
  .o-empty__card { padding: 28px 20px 24px; }
}
```
