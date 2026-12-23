# Border beam card — بطاقة بإطار ضوئي (`border-trace-card`)

- **Category:** Effects / المؤثرات (`effects`)
- **About (EN):** A card with a beam of light that runs round its border, for the one thing on a page you want noticed: a new feature, the plan you recommend, an offer. Use one per page.
- **الوصف (AR):** بطاقة يدور على إطارها شعاع ضو، للشي الوحيد في الصفحة اللي تبيه ينلاحظ: ميزة جديدة، أو الباقة اللي تنصح فيها، أو عرض. واحدة بس في الصفحة.
- **Works with:** salla, zid
- **Goes well with:** `three-plans`, `shimmer-text`, `hero-center`

## Prompt (EN)
A feature card for a sales and invoicing tool, centred on a soft coloured backdrop, with a beam of light running round its border.
The card is about 440px wide, rounded, with a solid surface fill and a faint one-pixel border. Inside: a small pill "New" with a sparkle icon, an icon in a soft circle (a document with a lightning bolt), the heading "E-invoices that send themselves", one line "Sijill sends each e-invoice the moment it's paid and keeps a copy ready for your accountant.", then a filled pill button "Turn it on" (light line on its top edge, soft coloured shadow, lift and press) and a quiet "How it works" link with an arrow that points the other way in Arabic.
The beam: a 1.5px ring drawn on a pseudo-element over the border, filled with a conic gradient that is transparent for most of the turn and then fades through the accent colour into the brand colour, cut into a ring with a mask (content-box excluded from the full box). Its start angle is an @property angle animated from 0 to 360 degrees in 6 seconds, linear, forever. A blurred copy of the same gradient sits just behind the card, so the beam leaves a soft glow on the backdrop. Both stop under reduced motion. On a phone the card fills the width and the button is 44px tall.

## الـ Prompt (AR)
بطاقة ميزة لبرنامج مبيعات وفواتير، في النص على خلفية ملوّنة ناعمة، ويدور على إطارها شعاع ضو.
البطاقة عرضها تقريباً 440px، مدوّرة، بتعبئة سطح صلبة وحد خفيف بعرض بكسل. داخلها: حبّة صغيرة «جديد» بأيقونة لمعة، وأيقونة في دائرة ناعمة (مستند عليه برق)، والعنوان «فواتير إلكترونية ترسل نفسها»، وسطر واحد «سجل يرسل كل فاتورة إلكترونية أول ما تندفع ويحفظ نسخة جاهزة لمحاسبك.»، وبعدها زر حبّة معبّى «شغّلها» (خط ضو على حافته العلوية، ظل ملوّن ناعم، يرتفع وينضغط) ورابط هادي «كيف تشتغل» بسهم يأشر للجهة الثانية بالعربي.
الشعاع: حلقة سماكتها 1.5px مرسومة على pseudo-element فوق الإطار، معبّاة بتدرّج conic شفاف أغلب اللفّة وبعدين يتدرّج من اللون الثانوي للون الهوية، ومقصوصة على شكل حلقة بقناع (content-box مستثنى من الصندوق كامل). زاوية بدايته @property متحركة من 0 لـ 360 درجة في 6 ثواني، linear، على طول. ونسخة مضبّبة من نفس التدرّج ورا البطاقة على طول، فالشعاع يترك توهّج ناعم على الخلفية. الاثنين يوقفون لما تكون الحركة مطفية. على الجوال البطاقة تاخذ العرض والزر طوله 44px.

## Why It Works (EN)
- Movement at the edge of the eye pulls attention, so the beam finds the reader even when they are skimming.
- The beam is small and slow (one lap in 6 seconds), so the card feels alive without making the words harder to read.
- It works because nothing else on the page moves like it; two beams and neither one means anything.

## ليش يشتغل (AR)
- الحركة على طرف النظر تشد الانتباه، فالشعاع يلقى القارئ حتى لو كان يتصفّح بسرعة.
- الشعاع صغير وبطيء (لفّة كل 6 ثواني)، فالبطاقة تحس إنها حية بدون ما تصعّب قراءة الكلام.
- يشتغل لأن ما فيه شي ثاني في الصفحة يتحرك مثله؛ شعاعين وما يصير لأي واحد معنى.

## HTML (AR — RTL)
```html
<div class="o-beam">
  <article class="o-beam__card">
    <span class="o-beam__glow" aria-hidden="true"></span>
    <div class="o-beam__body">
      <span class="o-beam__new"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>جديد</span>
      <i class="o-beam__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M12.5 10.5 10 15h4l-2.5 4.5"/></svg></i>
      <h3>فواتير إلكترونية ترسل نفسها</h3>
      <p>سجل يرسل كل فاتورة إلكترونية أول ما تندفع، ويحفظ نسخة جاهزة لمحاسبك.</p>
      <div class="o-beam__acts">
        <a class="o-beam__btn" href="#">شغّلها</a>
        <a class="o-beam__link" href="#">كيف تشتغل<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      </div>
    </div>
  </article>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-beam">
  <article class="o-beam__card">
    <span class="o-beam__glow" aria-hidden="true"></span>
    <div class="o-beam__body">
      <span class="o-beam__new"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>New</span>
      <i class="o-beam__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M12.5 10.5 10 15h4l-2.5 4.5"/></svg></i>
      <h3>E-invoices that send themselves</h3>
      <p>Sijill sends each e-invoice the moment it's paid and keeps a copy ready for your accountant.</p>
      <div class="o-beam__acts">
        <a class="o-beam__btn" href="#">Turn it on</a>
        <a class="o-beam__link" href="#">How it works<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      </div>
    </div>
  </article>
</div>
```

## CSS
```css
@property --o-beam-a { syntax: "<angle>"; inherits: true; initial-value: 0deg; }
.o-beam { display: grid; place-items: center; padding: 64px 32px; background: var(--o-backdrop); }
.o-beam__card { --o-beam-light: conic-gradient(from var(--o-beam-a), transparent 0 68%, color-mix(in srgb, var(--o-accent) 60%, transparent) 80%, var(--o-brand) 92%, transparent 97%); position: relative; isolation: isolate; width: 100%; max-width: 440px; border-radius: var(--o-radius-l); animation: o-beam-turn 6s linear infinite; }
.o-beam__card::before { content: ""; position: absolute; inset: 0; z-index: 2; padding: 1.5px; border-radius: inherit; background: var(--o-beam-light); -webkit-mask: linear-gradient(var(--o-text) 0 0) content-box, linear-gradient(var(--o-text) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--o-text) 0 0) content-box exclude, linear-gradient(var(--o-text) 0 0); pointer-events: none; }
.o-beam__glow { position: absolute; inset: -2px; z-index: -1; border-radius: inherit; background: var(--o-beam-light); filter: blur(14px); opacity: 0.45; }
@keyframes o-beam-turn { to { --o-beam-a: 360deg; } }
.o-beam__body { display: grid; justify-items: start; gap: 10px; padding: 28px; border: 1px solid var(--o-line); border-radius: inherit; background: var(--o-surface); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-beam__new { display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px 4px 9px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-soft); color: var(--o-brand); font-size: 12.5px; font-weight: 600; }
.o-beam__new:dir(rtl) { padding: 4px 9px 4px 11px; }
.o-beam__icon { display: grid; place-items: center; width: 48px; height: 48px; margin-block: 10px 4px; border-radius: 14px; background: linear-gradient(160deg, var(--o-soft), color-mix(in srgb, var(--o-accent) 14%, var(--o-surface))); color: var(--o-brand); box-shadow: inset 0 0 0 1px var(--o-edge), inset 0 1px 0 color-mix(in srgb, var(--o-surface) 80%, transparent); }
.o-beam__body h3 { font-size: 22px; text-wrap: balance; }
.o-beam__body p { color: var(--o-quiet); font-size: 15px; line-height: 1.6; }
.o-beam__acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-block-start: 12px; }
.o-beam__btn { display: inline-flex; align-items: center; min-height: 42px; padding: 0 20px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-beam__btn:hover { transform: translateY(-1px); }
.o-beam__btn:active { transform: translateY(1px); }
.o-beam__link { display: inline-flex; align-items: center; gap: 6px; color: var(--o-text); font-size: 15px; font-weight: 600; }
.o-beam__link svg { transition: transform 0.2s ease; }
.o-beam__link:dir(rtl) svg { transform: scaleX(-1); }
.o-beam__link:hover svg { transform: translateX(3px); }
.o-beam__link:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-beam a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-beam__card { animation: none; --o-beam-a: 200deg; } .o-beam__btn, .o-beam__link svg { transition: none; } }
@container (max-width: 480px) {
  .o-beam { padding: 48px 12px; }
  .o-beam__body { padding: 22px 20px; }
  .o-beam__btn { min-height: 44px; }
}
```
