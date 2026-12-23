# Profile card — بطاقة الملف الشخصي (`profile-card`)

- **Category:** Cards / البطاقات (`cards`)
- **About (EN):** A glass profile card for a member of a shop's team: a lit cover, an avatar in a metal ring with an online dot, their role, three numbers from this month and two actions. Use it in a team page, a user menu or a hover card.
- **الوصف (AR):** بطاقة ملف شخصي زجاج لعضو في فريق المتجر: غلاف مضوّي، وصورة في حلقة معدن ومعها نقطة متصل، ودوره، وثلاث أرقام من هالشهر، وزرّين. استخدمها في صفحة الفريق أو قائمة المستخدم أو بطاقة تطلع وقت المرور.
- **Works with:** salla, zid
- **Goes well with:** `team-grid`, `stat-cards`, `post-card`

## Prompt (EN)
A profile card about 360px wide, centred on a soft coloured backdrop. The card is glass (see-through fill, blur behind, one-pixel light edge, soft shadow) with large rounded corners.
At the top, a 96px cover filled with a gradient from the brand colour to the accent colour with a soft light in one corner. An 84px round avatar with the initials "KA" in white on a gradient overlaps the bottom of the cover, wrapped in a 2px metal ring (a conic gradient of light and dark turning slowly with an animated @property angle, stopped under reduced motion), with a small green "online" dot at its lower edge.
Under it: the name "Khalid Alshehri" with a small verified check, "Branch manager, Olaya" in a quiet tone, and a small "Admin" pill. Then a row of three numbers split by thin lines: 312 invoices, 1,240 customers, 2 branches (all this month). Then two buttons side by side: a filled "Message" with a chat icon and an outline "View activity".
Buttons lift 1px on hover and drop 1px on press; focus rings are clear.

## الـ Prompt (AR)
بطاقة ملف شخصي عرضها تقريباً 360px، في نص خلفية ملوّنة ناعمة. البطاقة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) بزوايا مدوّرة كبيرة.
فوق غلاف ارتفاعه 96px معبّى بتدرّج من لون الهوية للون الثاني وفي زاويته ضو ناعم. صورة دائرية 84px فيها الحروف «خ ش» بالأبيض على تدرّج، راكبة على أسفل الغلاف، وحولها حلقة معدن 2px (تدرّج دائري conic بين فاتح وغامق يدور على مهل بزاوية @property متحركة، ويوقف لما تكون الحركة مطفية)، وعلى طرفها نقطة خضرا صغيرة تعني «متصل».
تحتها: الاسم «خالد الشهري» وجنبه علامة توثيق صغيرة، و«مدير فرع العليا» بلون هادي، وحبّة صغيرة «مشرف». بعدها صف ثلاث أرقام بينها خطوط رفيعة: 312 فاتورة، 1,240 عميل، فرعين (كلها هالشهر). وبعدها زرّين جنب بعض: «راسله» معبّى بأيقونة محادثة، و«شوف نشاطه» بإطار.
الأزرار ترتفع 1px وقت المرور وتنزل 1px وقت الضغط، وحلقات التركيز واضحة.

## Why It Works (EN)
- The avatar breaks out of the cover, so the face, not the decoration, is the first thing you see.
- Three numbers from this month tell you what the person does better than a job title can.
- One filled button ("Message") and one quiet one, so the likely next step is obvious.

## ليش يشتغل (AR)
- الصورة طالعة من الغلاف، فالوجه هو أول شي تشوفه مو الزينة.
- ثلاث أرقام من هالشهر تقول وش يسوي الشخص أحسن من المسمى الوظيفي.
- زر واحد معبّى («راسله») وواحد هادي، فالخطوة الجاية واضحة.

## HTML (AR — RTL)
```html
<div class="o-prof">
  <article class="o-prof__card">
    <div class="o-prof__cover" aria-hidden="true"></div>
    <div class="o-prof__av"><span>خ ش</span><i role="img" aria-label="متصل"></i></div>
    <h3>خالد الشهري<svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-label="موثّق"><path class="o-prof__seal" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="o-prof__tick" d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></h3>
    <p class="o-prof__role">مدير فرع العليا</p>
    <span class="o-prof__tag">مشرف</span>
    <dl class="o-prof__stats">
      <div><dt>فاتورة</dt><dd>312</dd></div>
      <div><dt>عميل</dt><dd>1,240</dd></div>
      <div><dt>فروع</dt><dd>2</dd></div>
    </dl>
    <p class="o-prof__note">هالشهر</p>
    <div class="o-prof__actions">
      <a class="o-prof__btn o-prof__btn--main" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>راسله</a>
      <a class="o-prof__btn" href="#">شوف نشاطه</a>
    </div>
  </article>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-prof">
  <article class="o-prof__card">
    <div class="o-prof__cover" aria-hidden="true"></div>
    <div class="o-prof__av"><span>KA</span><i role="img" aria-label="Online"></i></div>
    <h3>Khalid Alshehri<svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-label="Verified"><path class="o-prof__seal" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="o-prof__tick" d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></h3>
    <p class="o-prof__role">Branch manager, Olaya</p>
    <span class="o-prof__tag">Admin</span>
    <dl class="o-prof__stats">
      <div><dt>Invoices</dt><dd>312</dd></div>
      <div><dt>Customers</dt><dd>1,240</dd></div>
      <div><dt>Branches</dt><dd>2</dd></div>
    </dl>
    <p class="o-prof__note">This month</p>
    <div class="o-prof__actions">
      <a class="o-prof__btn o-prof__btn--main" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>Message</a>
      <a class="o-prof__btn" href="#">View activity</a>
    </div>
  </article>
</div>
```

## CSS
```css
@property --o-prof-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-prof { display: grid; place-items: center; padding: 56px 24px; background: var(--o-backdrop); }
.o-prof__card { display: grid; justify-items: center; width: 100%; max-width: 360px; padding: 8px 8px 22px; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 6px); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow), 0 30px 60px -36px color-mix(in srgb, var(--o-text) 45%, transparent); text-align: center; }
.o-prof__cover { justify-self: stretch; height: 96px; border-radius: var(--o-radius-l); background: radial-gradient(80% 140% at 85% 0%, color-mix(in srgb, var(--o-surface) 35%, transparent), transparent 60%), linear-gradient(120deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); }
.o-prof__av { position: relative; display: grid; place-items: center; width: 92px; height: 92px; margin-block: -46px 12px; padding: 4px; border-radius: 50%; background: var(--o-surface); }
.o-prof__av::before { content: ""; position: absolute; inset: 0; padding: 2px; border-radius: 50%; background: conic-gradient(from var(--o-prof-a), var(--o-page), color-mix(in srgb, var(--o-text) 80%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)); -webkit-mask: linear-gradient(var(--o-text) 0 0) content-box, linear-gradient(var(--o-text) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--o-text) 0 0) content-box exclude, linear-gradient(var(--o-text) 0 0); animation: o-prof-turn 7s linear infinite; }
@keyframes o-prof-turn { to { --o-prof-a: 360deg; } }
.o-prof__av span { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: linear-gradient(140deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); color: var(--o-on-brand); font-size: 26px; font-weight: 700; }
.o-prof__av i { position: absolute; inset-block-end: 6px; inset-inline-end: 6px; width: 16px; height: 16px; border: 3px solid var(--o-surface); border-radius: 50%; background: var(--o-ok); }
.o-prof__card h3 { display: inline-flex; align-items: center; gap: 6px; font-size: 20px; }
.o-prof__seal { fill: var(--o-brand); }
.o-prof__tick { stroke: var(--o-on-brand); }
.o-prof__role { margin-block-start: 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-prof__tag { margin-block-start: 10px; padding: 3px 10px; border-radius: 999px; background: var(--o-soft); color: var(--o-brand); font-size: 13px; font-weight: 600; }
.o-prof__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); justify-self: stretch; margin: 20px 14px 0; padding-block: 14px; border-block: 1px solid var(--o-line); }
.o-prof__stats div { display: flex; flex-direction: column-reverse; gap: 2px; }
.o-prof__stats div + div { border-inline-start: 1px solid var(--o-line); }
.o-prof__stats dt { color: var(--o-quiet); font-size: 13px; }
.o-prof__stats dd { margin: 0; font-family: var(--o-font-head); font-size: 22px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); font-variant-numeric: tabular-nums; }
.o-prof__note { margin-block-start: 8px; color: var(--o-quiet); font-size: 13px; }
.o-prof__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; justify-self: stretch; margin: 16px 14px 0; }
.o-prof__btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding-inline: 12px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); font-size: 14.5px; font-weight: 600; transition: transform 0.15s ease, border-color 0.2s ease; }
.o-prof__btn:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-prof__btn:active { transform: translateY(1px); }
.o-prof__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-prof__btn--main { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-prof__btn--main:hover { border-color: transparent; }
@media (prefers-reduced-motion: reduce) { .o-prof__av::before { animation: none; } .o-prof__btn { transition: none; } }
@container (max-width: 400px) { .o-prof { padding: 40px 16px; } }
```
