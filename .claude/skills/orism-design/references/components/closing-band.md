# Call to action — دعوة للبدء (`closing-band`)

- **Category:** Calls to action / دعوة للبدء (`cta`)
- **About (EN):** A closing panel in the brand colour with one metal button, three small promises, and two glass notifications from the product floating on the side. Use it as the last section before the footer.
- **الوصف (AR):** لوح ختامي بلون الهوية فيه زر معدني واحد، وثلاث وعود صغيرة، وإشعارين زجاج من البرنامج طايرين على الجنب. استخدمه آخر قسم قبل الفوتر.
- **Works with:** salla, zid
- **Goes well with:** `faq-list`, `small-footer`, `stats-band`

## Prompt (EN)
A closing call-to-action section for a software product called Sijill: a large rounded panel filled with the brand colour, with a soft glow of the accent colour in one corner and a faint light line along its top edge, sitting on a soft backdrop with space around it.
Start side, in the colour that sits on the brand: a big heading "Your next invoice could go out in a minute", one line under it, then a metal button "Start now" (filled with the on-brand colour, brand-coloured text, and a 2px chrome ring of a conic gradient that turns slowly with an animated @property angle; it lifts 1px on hover, drops 1px on press, and the ring stops when reduced motion is on) and a quiet "Talk to us" link beside it. Under them three small promises with check icons: "Set up in ten minutes", "Arabic and English invoices", "Cancel any time".
End side: two glass notifications stacked and slightly offset (see-through on-brand tint, blur behind, a light edge): "Invoice 2041 paid, 1,240 SAR, now" with a green dot, and "Daily report is ready, 12,400 SAR yesterday, 7:00".
On a phone the panel stacks: words and buttons first, buttons full width, notifications under them.

## الـ Prompt (AR)
قسم ختامي يدعو للبدء لبرنامج اسمه «سجل»: لوح كبير مدوّر معبّى بلون الهوية، في زاويته ضو ناعم بلون الـ accent وعلى حافته العلوية خط ضو خفيف، على خلفية ناعمة وحوله مساحة.
جهة البداية، باللون اللي ينكتب فوق الهوية: عنوان كبير «فاتورتك الجاية تطلع في دقيقة»، وسطر تحته، وبعدها زر معدني «ابدأ الحين» (معبّى باللون اللي فوق الهوية ونصّه بلون الهوية، وحوله حلقة كروم عرضها 2px من تدرّج دائري conic يدور على مهل بزاوية @property متحركة؛ يرتفع 1px وقت المرور وينزل 1px وقت الضغط، والحلقة توقف لما تكون الحركة مطفية) وجنبه رابط هادي «كلّمنا». وتحتهم ثلاث وعود صغيرة بعلامة صح: «تجهّزه في عشر دقايق»، «فواتير بالعربي والإنجليزي»، «تلغي متى ما تبي».
جهة النهاية: إشعارين زجاج فوق بعض ومزاحين شوي (تعبئة شفافة، ضباب وراها، وحافة ضو): «فاتورة 2041 مدفوعة، 1,240 ر.س، الحين» بنقطة خضرا، و«تقرير اليوم جاهز، 12,400 ر.س أمس، 7:00».
على الجوال ينرص اللوح: الكلام والأزرار أول، والأزرار بعرض الشاشة، والإشعارات تحتهم.

## Why It Works (EN)
- After a page of light sections, one solid panel in the brand colour tells people this is the moment to act.
- The metal ring is the only moving thing on the panel, so the button is found without being looked for.
- The two notifications show what the next morning looks like once they sign up, which sells better than another claim.

## ليش يشتغل (AR)
- بعد صفحة من الأقسام الفاتحة، لوح واحد معبّى بلون الهوية يقول للناس إن هذي لحظة القرار.
- حلقة المعدن هي الشي الوحيد اللي يتحرك في اللوح، فالزر ينلقى بدون ما أحد يدوّره.
- الإشعارين يورّون شكل الصباح الجاي بعد ما يسجّلون، وهذا يبيع أكثر من أي وعد زيادة.

## HTML (AR — RTL)
```html
<section class="o-cta">
  <div class="o-cta__panel">
    <div class="o-cta__copy">
      <h2>فاتورتك الجاية تطلع في دقيقة</h2>
      <p>جهّز متجرك الليلة، وأرسل أول فاتورة بكرة من سجل.</p>
      <div class="o-cta__acts">
        <a class="o-cta__go" href="#">ابدأ الحين</a>
        <a class="o-cta__talk" href="#">كلّمنا</a>
      </div>
      <ul class="o-cta__promises">
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>تجهّزه في عشر دقايق</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>فواتير بالعربي والإنجليزي</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>تلغي متى ما تبي</li>
      </ul>
    </div>
    <div class="o-cta__stack" aria-hidden="true">
      <div class="o-cta__note">
        <i class="o-cta__ok"></i>
        <p><b>فاتورة 2041 مدفوعة</b><span>1,240 ر.س</span></p>
        <small>الحين</small>
      </div>
      <div class="o-cta__note o-cta__note--back">
        <span class="o-cta__chart"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
        <p><b>تقرير اليوم جاهز</b><span>12,400 ر.س أمس</span></p>
        <small>7:00</small>
      </div>
    </div>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-cta">
  <div class="o-cta__panel">
    <div class="o-cta__copy">
      <h2>Your next invoice could go out in a minute</h2>
      <p>Set up your shop tonight and send tomorrow's first invoice from Sijill.</p>
      <div class="o-cta__acts">
        <a class="o-cta__go" href="#">Start now</a>
        <a class="o-cta__talk" href="#">Talk to us</a>
      </div>
      <ul class="o-cta__promises">
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Set up in ten minutes</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Arabic and English invoices</li>
        <li><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Cancel any time</li>
      </ul>
    </div>
    <div class="o-cta__stack" aria-hidden="true">
      <div class="o-cta__note">
        <i class="o-cta__ok"></i>
        <p><b>Invoice 2041 paid</b><span>1,240 SAR</span></p>
        <small>now</small>
      </div>
      <div class="o-cta__note o-cta__note--back">
        <span class="o-cta__chart"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span>
        <p><b>Daily report is ready</b><span>12,400 SAR yesterday</span></p>
        <small>7:00</small>
      </div>
    </div>
  </div>
</section>
```

## CSS
```css
@property --o-cta-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-cta { padding: 56px 40px; background: var(--o-backdrop); }
.o-cta__panel { position: relative; display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: center; gap: 40px; max-width: 1000px; margin-inline: auto; padding: 64px 56px; overflow: hidden; border-radius: calc(var(--o-radius-l) + 10px); background: radial-gradient(60% 90% at 100% 0%, color-mix(in srgb, var(--o-accent) 45%, transparent), transparent 70%), radial-gradient(50% 80% at 0% 110%, color-mix(in srgb, var(--o-on-brand) 10%, transparent), transparent 70%), var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 22%, transparent), 0 0 0 1px color-mix(in srgb, var(--o-text) 10%, transparent), 0 30px 60px -30px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-cta__panel:dir(rtl) { background: radial-gradient(60% 90% at 0% 0%, color-mix(in srgb, var(--o-accent) 45%, transparent), transparent 70%), radial-gradient(50% 80% at 100% 110%, color-mix(in srgb, var(--o-on-brand) 10%, transparent), transparent 70%), var(--o-brand); }
.o-cta h2 { color: var(--o-on-brand); font-size: clamp(30px, 4.6cqw, 50px); letter-spacing: -0.035em; line-height: 1.05; text-wrap: balance; }
.o-cta h2:dir(rtl) { letter-spacing: 0; line-height: 1.25; }
.o-cta__copy > p { max-width: 28em; margin-block-start: 16px; color: color-mix(in srgb, var(--o-on-brand) 78%, transparent); font-size: 17px; line-height: 1.55; }
.o-cta__acts { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; margin-block-start: 30px; }
.o-cta__go { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 0 30px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(180deg, var(--o-on-brand), color-mix(in srgb, var(--o-on-brand) 88%, var(--o-brand))) padding-box, conic-gradient(from var(--o-cta-a), color-mix(in srgb, var(--o-on-brand) 40%, var(--o-brand)), var(--o-on-brand), color-mix(in srgb, var(--o-on-brand) 25%, var(--o-brand)), color-mix(in srgb, var(--o-on-brand) 90%, var(--o-brand)), color-mix(in srgb, var(--o-on-brand) 40%, var(--o-brand))) border-box; color: var(--o-brand); font-size: 15.5px; font-weight: 700; box-shadow: 0 12px 26px -12px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-cta-turn 6s linear infinite; transition: transform 0.15s ease; }
@keyframes o-cta-turn { to { --o-cta-a: 360deg; } }
.o-cta__go:hover { transform: translateY(-1px); }
.o-cta__go:active { transform: translateY(1px); }
.o-cta__talk { display: inline-flex; align-items: center; min-height: 44px; color: color-mix(in srgb, var(--o-on-brand) 85%, transparent); font-size: 15px; font-weight: 600; text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--o-on-brand) 35%, transparent); text-underline-offset: 5px; }
.o-cta__talk:hover { color: var(--o-on-brand); text-decoration-color: currentColor; }
.o-cta a:focus-visible { outline: 2px solid var(--o-on-brand); outline-offset: 3px; }
.o-cta__promises { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-block-start: 26px; color: color-mix(in srgb, var(--o-on-brand) 80%, transparent); font-size: 14px; }
.o-cta__promises li { display: flex; align-items: center; gap: 7px; }
.o-cta__stack { position: relative; display: grid; gap: 12px; }
.o-cta__note { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--o-on-brand) 22%, transparent); border-radius: var(--o-radius-l); background: color-mix(in srgb, var(--o-on-brand) 12%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 25%, transparent), 0 18px 34px -18px color-mix(in srgb, var(--o-text) 55%, transparent); color: var(--o-on-brand); }
.o-cta__note--back { margin-inline-start: 36px; opacity: 0.8; }
.o-cta__ok { flex: none; width: 10px; height: 10px; margin-inline: 4px; border-radius: 50%; background: var(--o-ok); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-ok) 25%, transparent); }
.o-cta__chart { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-on-brand) 16%, transparent); }
.o-cta__note p { display: grid; flex: 1; font-size: 14px; line-height: 1.35; }
.o-cta__note p span { color: color-mix(in srgb, var(--o-on-brand) 72%, transparent); font-size: 13px; }
.o-cta__note small { align-self: start; color: color-mix(in srgb, var(--o-on-brand) 65%, transparent); font-size: 12px; }
@media (prefers-reduced-motion: reduce) { .o-cta__go { animation: none; transition: none; } }
@container (max-width: 800px) {
  .o-cta { padding: 32px 16px; }
  .o-cta__panel { grid-template-columns: minmax(0, 1fr); gap: 32px; padding: 40px 22px; }
  .o-cta h2 { font-size: clamp(28px, 8.6cqw, 38px); }
  .o-cta__copy > p { font-size: 16px; }
  .o-cta__go { flex: 1 1 100%; }
  .o-cta__talk { margin-inline: auto; }
  .o-cta__note--back { margin-inline-start: 20px; }
}
```
