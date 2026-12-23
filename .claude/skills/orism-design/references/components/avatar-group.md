# Avatar group — مجموعة صور الفريق (Avatars) (`avatar-group`)

- **Category:** Badges and avatars / الشارات والصور الرمزية (`badges`)
- **About (EN):** A team card with overlapping avatars, each in a ring of the card's colour, a "+3" for the rest, and a green dot for who is online. The stack spreads out when you point at it. Use it to show who has access to something.
- **الوصف (AR):** بطاقة فريق فيها صور متداخلة، كل وحدة في حلقة بلون البطاقة، و«+3» للباقين، ونقطة خضرا للي متصل. الصور تتباعد لما تأشر عليها. استخدمها عشان توري مين يقدر يدخل على شي.
- **Works with:** salla, zid
- **Goes well with:** `team-grid`, `profile-card`, `activity-feed`

## Prompt (EN)
A small team card in rounded glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop, for a sales and invoicing tool.
At the top: the title "Olaya branch team", one quiet line "7 people can open invoices", and on the end side a glass "Invite" button with a plus icon.
Under it, an avatar group: four 44px circles with initials (Noura Alqahtani, Faisal Alharbi, Sara Alotaibi, Khalid Alshehri), each filled with a different soft tint made from the brand, accent and text colours, overlapping by 12px, each wrapped in a 3px ring of the card's colour, then a "+3" circle in a quiet fill. The first avatar sits on top of the others and has a small green "online" dot with its own ring. Beside the group: "Noura, Faisal and 5 others".
On hover or keyboard focus the avatars spread apart (overlap shrinks to 4px) in about 250ms and the one under the pointer lifts 3px. Each avatar is a link with an aria-label of the person's name. Motion stops under reduced motion. On a phone the Invite button moves under the title and is 44px tall.

## الـ Prompt (AR)
بطاقة فريق صغيرة من زجاج مدوّر (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة، لبرنامج مبيعات وفواتير.
فوق: العنوان «فريق فرع العليا»، وسطر هادي «7 أشخاص يقدرون يفتحون الفواتير»، وفي جهة النهاية زر زجاج «ادعُ» بأيقونة زائد.
تحته مجموعة صور: أربع دوائر 44px فيها الحروف الأولى (نورة القحطاني، فيصل الحربي، سارة العتيبي، خالد الشهري)، كل وحدة معبّاة بلون ناعم مختلف مصنوع من ألوان الهوية والثانوي والنص، متداخلة بـ 12px، وحول كل وحدة حلقة 3px بلون البطاقة، وبعدها دائرة «+3» بتعبئة هادية. أول صورة فوق الباقين وعليها نقطة خضرا صغيرة «متصل» ولها حلقتها. جنب المجموعة: «نورة وفيصل و5 غيرهم».
وقت المرور أو تركيز الكيبورد الصور تتباعد (التداخل يصير 4px) في تقريباً 250ms والصورة اللي تحت المؤشر ترتفع 3px. كل صورة رابط له aria-label باسم الشخص. الحركة توقف لما تكون مطفية. على الجوال زر «ادعُ» ينزل تحت العنوان وطوله 44px.

## Why It Works (EN)
- Overlapping saves room and still shows real faces, so "seven people" feels like a team rather than a number.
- The ring in the card's own colour cuts each avatar out of the one behind it, so the stack reads cleanly at any size.
- Pointing at the stack spreads it and lifts the avatar under the pointer, so each person can be picked out without a separate list.

## ليش يشتغل (AR)
- التداخل يوفّر مكان ويوري وجوه حقيقية، فـ«سبعة أشخاص» تحس إنهم فريق مو رقم.
- الحلقة بلون البطاقة نفسها تفصل كل صورة عن اللي وراها، فالمجموعة تنقرا بوضوح بأي حجم.
- لما تأشر على المجموعة تتباعد وترتفع الصورة اللي تحت المؤشر، فتقدر تميّز كل شخص بدون قائمة ثانية.

## HTML (AR — RTL)
```html
<div class="o-avs">
  <section class="o-avs__card">
    <div class="o-avs__top">
      <div><h3>فريق فرع العليا</h3><p>7 أشخاص يقدرون يفتحون الفواتير</p></div>
      <a class="o-avs__invite" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>ادعُ</a>
    </div>
    <div class="o-avs__row">
      <ul class="o-avs__stack">
        <li><a class="o-avs__a o-avs__a--1" href="#" aria-label="نورة القحطاني، متصلة">ن<i class="o-avs__on" aria-hidden="true"></i></a></li>
        <li><a class="o-avs__a o-avs__a--2" href="#" aria-label="فيصل الحربي">ف</a></li>
        <li><a class="o-avs__a o-avs__a--3" href="#" aria-label="سارة العتيبي">س</a></li>
        <li><a class="o-avs__a o-avs__a--4" href="#" aria-label="خالد الشهري">خ</a></li>
        <li><a class="o-avs__a o-avs__more" href="#" aria-label="3 أشخاص ثانيين"><span dir="ltr">+3</span></a></li>
      </ul>
      <p>نورة وفيصل و5 غيرهم</p>
    </div>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-avs">
  <section class="o-avs__card">
    <div class="o-avs__top">
      <div><h3>Olaya branch team</h3><p>7 people can open invoices</p></div>
      <a class="o-avs__invite" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Invite</a>
    </div>
    <div class="o-avs__row">
      <ul class="o-avs__stack">
        <li><a class="o-avs__a o-avs__a--1" href="#" aria-label="Noura Alqahtani, online">NA<i class="o-avs__on" aria-hidden="true"></i></a></li>
        <li><a class="o-avs__a o-avs__a--2" href="#" aria-label="Faisal Alharbi">FA</a></li>
        <li><a class="o-avs__a o-avs__a--3" href="#" aria-label="Sara Alotaibi">SA</a></li>
        <li><a class="o-avs__a o-avs__a--4" href="#" aria-label="Khalid Alshehri">KA</a></li>
        <li><a class="o-avs__a o-avs__more" href="#" aria-label="3 more people"><span dir="ltr">+3</span></a></li>
      </ul>
      <p>Noura, Faisal and 5 others</p>
    </div>
  </section>
</div>
```

## CSS
```css
.o-avs { display: grid; place-items: center; padding: 64px 32px; background: var(--o-backdrop); }
.o-avs__card { --o-avs-ring: var(--o-surface); display: grid; gap: 22px; width: 100%; max-width: 460px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-avs__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.o-avs__top h3 { font-size: 18px; }
.o-avs__top p { margin-block-start: 4px; color: var(--o-quiet); font-size: 14px; }
.o-avs__invite { display: inline-flex; align-items: center; gap: 6px; flex: none; min-height: 38px; padding-inline: 12px 16px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: color-mix(in srgb, var(--o-surface) 70%, transparent); font-size: 14px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--o-text) 40%, transparent); transition: transform 0.15s ease, background-color 0.2s ease; }
.o-avs__invite:hover { background: var(--o-surface); transform: translateY(-1px); }
.o-avs__invite:active { transform: translateY(1px); }
.o-avs__invite svg { transition: rotate 0.25s ease; }
.o-avs__invite:hover svg { rotate: 90deg; }
.o-avs__row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.o-avs__row > p { color: var(--o-quiet); font-size: 14px; }
.o-avs__stack { display: flex; }
.o-avs__stack li { position: relative; }
.o-avs__stack li:nth-child(1) { z-index: 5; }
.o-avs__stack li:nth-child(2) { z-index: 4; }
.o-avs__stack li:nth-child(3) { z-index: 3; }
.o-avs__stack li:nth-child(4) { z-index: 2; }
.o-avs__stack li:nth-child(5) { z-index: 1; }
.o-avs__stack li:has(:hover, :focus-visible) { z-index: 6; }
.o-avs__stack li + li { margin-inline-start: -12px; transition: margin 0.25s cubic-bezier(0.2, 0.8, 0.2, 1); }
.o-avs__stack:is(:hover, :focus-within) li + li { margin-inline-start: -4px; }
.o-avs__a { position: relative; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; color: var(--o-text); font-size: 13.5px; font-weight: 700; letter-spacing: 0.02em; box-shadow: 0 0 0 3px var(--o-avs-ring), 0 4px 10px -4px color-mix(in srgb, var(--o-text) 35%, transparent); transition: translate 0.2s ease; }
.o-avs__a:hover, .o-avs__a:focus-visible { translate: 0 -3px; }
.o-avs__a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 4px; }
.o-avs__a--1 { background: linear-gradient(140deg, color-mix(in srgb, var(--o-accent) 50%, var(--o-surface)), color-mix(in srgb, var(--o-accent) 25%, var(--o-surface))); }
.o-avs__a--2 { background: linear-gradient(140deg, var(--o-text), color-mix(in srgb, var(--o-text) 75%, var(--o-accent))); color: var(--o-page); }
.o-avs__a--3 { background: linear-gradient(140deg, color-mix(in srgb, var(--o-brand) 22%, var(--o-surface)), var(--o-soft)); }
.o-avs__a--4 { background: linear-gradient(140deg, color-mix(in srgb, var(--o-accent) 80%, var(--o-text)), var(--o-accent)); color: var(--o-page); }
.o-avs__more { background: color-mix(in srgb, var(--o-text) 7%, var(--o-surface)); color: var(--o-quiet); font-size: 13px; }
.o-avs__on { position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 11px; height: 11px; border-radius: 50%; background: var(--o-ok); box-shadow: 0 0 0 2.5px var(--o-avs-ring); }
.o-avs a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-avs__stack li + li, .o-avs__a, .o-avs__invite, .o-avs__invite svg { transition: none; } }
@container (max-width: 480px) {
  .o-avs { padding: 48px 12px; }
  .o-avs__card { padding: 20px; }
  .o-avs__top { flex-direction: column; }
  .o-avs__invite { min-height: 44px; }
}
```
