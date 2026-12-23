# Animated checklist — قائمة مهام متحركة (`check-list`)

- **Category:** Switches and choices / المفاتيح والاختيارات (`choices`)
- **About (EN):** A setup checklist whose ticks draw themselves and whose done items get a line drawn through them, with a bar of five lights and a live count. Use it for onboarding, a packing list or any short list of steps.
- **الوصف (AR):** قائمة تجهيز علامات الصح فيها ترسم نفسها والمهام اللي خلصت ينرسم عليها خط، مع شريط من خمس أضواء وعدّاد حي. استخدمها للبداية مع منتج جديد، أو قائمة تغليف، أو أي خطوات قصيرة.
- **Works with:** salla, zid
- **Goes well with:** `settings-switches`, `progress-steps`, `empty-state`

## Prompt (EN)
A setup checklist card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow) on a soft coloured backdrop. Heading "Get your shop ready", a quiet line "Five steps and Sijill is ready for your first sale."
Under it a bar of five short rounded segments, one per step; a segment lights in the brand colour with a soft glow when its step is done.
Five rows, each a real checkbox inside its label: a 24px rounded box and the step name with one quiet line. Checked: the box fills with the brand colour and pops slightly, a tick draws itself inside it (stroke-dashoffset, about 300ms), and a thin line draws through the step name from the start side while the text turns quiet.
Steps: "Add your shop details" (done), "Connect your branches" (done), "Import your products" (done), "Send your first invoice / Takes about a minute" (not done, and this row is the next one: it has a soft filled background and an arrow at its end), "Invite your accountant" (not done).
At the bottom: "3 of 5 done", where the number is a CSS counter of the checked boxes, so it changes as people tick.
No script: :checked and :has() light the segments. In Arabic the line through the words draws from the right. Motion stops when reduced motion is on. On a phone the card fills the width.

## الـ Prompt (AR)
بطاقة قائمة تجهيز من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) على خلفية ملوّنة ناعمة. عنوان «جهّز متجرك» وسطر هادي «خمس خطوات وسجل جاهز لأول بيعة».
تحته شريط من خمس قطع قصيرة مدوّرة، قطعة لكل خطوة؛ القطعة تضيء بلون الهوية مع توهّج ناعم لما تخلص خطوتها.
خمس سطور، كل واحد checkbox حقيقي داخل الـ label حقه: مربع مدوّر 24px واسم الخطوة وسطر هادي. وهو مختار: المربع يتعبّى بلون الهوية وينطّ شوي، وعلامة صح ترسم نفسها داخله (stroke-dashoffset، حوالي 300ms)، وخط رفيع ينرسم على اسم الخطوة من جهة البداية والنص يصير هادي.
الخطوات: «أضف بيانات متجرك» (خلصت)، «اربط فروعك» (خلصت)، «استورد منتجاتك» (خلصت)، «أرسل أول فاتورة / تاخذ دقيقة تقريباً» (ما خلصت، وهذا السطر هو اللي بعده: بخلفية معبّاة ناعمة وسهم في نهايته)، «ادعُ المحاسب حقك» (ما خلصت).
تحت: «3 من 5 خلصت»، والرقم عدّاد CSS للمربعات المختارة، فيتغيّر مع كل علامة.
بدون سكربت: :checked و:has() يضوّون القطع. بالعربي الخط على الكلام ينرسم من اليمين. الحركة توقف لما تكون الحركة مطفية. على الجوال تاخذ البطاقة العرض كله.

## Why It Works (EN)
- Each light in the bar belongs to one step, so people see what is left, not just a percentage.
- The drawn tick and the line through the words reward each step; small pleasures keep people going to the end.
- Done steps fade but stay readable, so people can still see what they already did.

## ليش يشتغل (AR)
- كل ضو في الشريط لخطوة وحدة، فالشخص يشوف وش باقي مو بس نسبة.
- علامة الصح المرسومة والخط على الكلام يكافئون كل خطوة؛ والمتعة الصغيرة تخلّي الناس يكمّلون للآخر.
- الخطوات اللي خلصت تبهت بس تبقى تنقرأ، فالشخص يقدر يشوف وش سوّى.

## HTML (AR — RTL)
```html
<div class="o-todo">
  <section class="o-todo__card" aria-labelledby="o-todo-title">
    <h3 id="o-todo-title">جهّز متجرك</h3>
    <p class="o-todo__lead">خمس خطوات وسجل جاهز لأول بيعة.</p>
    <div class="o-todo__bar" aria-hidden="true"><i class="o-todo__seg o-todo__seg--1"></i><i class="o-todo__seg o-todo__seg--2"></i><i class="o-todo__seg o-todo__seg--3"></i><i class="o-todo__seg o-todo__seg--4"></i><i class="o-todo__seg o-todo__seg--5"></i></div>
    <ul class="o-todo__list">
      <li><label class="o-todo__i o-todo__i--1"><input type="checkbox" checked><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>أضف بيانات متجرك</b></span></label></li>
      <li><label class="o-todo__i o-todo__i--2"><input type="checkbox" checked><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>اربط فروعك</b></span></label></li>
      <li><label class="o-todo__i o-todo__i--3"><input type="checkbox" checked><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>استورد منتجاتك</b></span></label></li>
      <li><label class="o-todo__i o-todo__i--4 is-next"><input type="checkbox"><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>أرسل أول فاتورة</b><small>تاخذ دقيقة تقريباً</small></span><svg class="o-todo__go" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></label></li>
      <li><label class="o-todo__i o-todo__i--5"><input type="checkbox"><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>ادعُ المحاسب حقك</b></span></label></li>
    </ul>
    <p class="o-todo__count"><b class="o-todo__n"></b> من 5 خلصت</p>
  </section>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-todo">
  <section class="o-todo__card" aria-labelledby="o-todo-title">
    <h3 id="o-todo-title">Get your shop ready</h3>
    <p class="o-todo__lead">Five steps and Sijill is ready for your first sale.</p>
    <div class="o-todo__bar" aria-hidden="true"><i class="o-todo__seg o-todo__seg--1"></i><i class="o-todo__seg o-todo__seg--2"></i><i class="o-todo__seg o-todo__seg--3"></i><i class="o-todo__seg o-todo__seg--4"></i><i class="o-todo__seg o-todo__seg--5"></i></div>
    <ul class="o-todo__list">
      <li><label class="o-todo__i o-todo__i--1"><input type="checkbox" checked><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>Add your shop details</b></span></label></li>
      <li><label class="o-todo__i o-todo__i--2"><input type="checkbox" checked><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>Connect your branches</b></span></label></li>
      <li><label class="o-todo__i o-todo__i--3"><input type="checkbox" checked><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>Import your products</b></span></label></li>
      <li><label class="o-todo__i o-todo__i--4 is-next"><input type="checkbox"><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>Send your first invoice</b><small>Takes about a minute</small></span><svg class="o-todo__go" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></label></li>
      <li><label class="o-todo__i o-todo__i--5"><input type="checkbox"><svg class="o-todo__tick" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 12.5l3.2 3.2L17 9"/></svg><span class="o-todo__txt"><b>Invite your accountant</b></span></label></li>
    </ul>
    <p class="o-todo__count"><b class="o-todo__n"></b> of 5 done</p>
  </section>
</div>
```

## CSS
```css
.o-todo { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-todo__card { width: 100%; max-width: 460px; padding: 26px 24px 20px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); counter-reset: o-todo-done; }
.o-todo__card h3 { font-size: 21px; }
.o-todo__lead { margin-block-start: 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-todo__bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-block: 18px 12px; }
.o-todo__seg { height: 6px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 11%, transparent); transition: background-color 0.3s ease, box-shadow 0.3s ease; }
.o-todo__card:has(.o-todo__i--1 :checked) .o-todo__seg--1, .o-todo__card:has(.o-todo__i--2 :checked) .o-todo__seg--2, .o-todo__card:has(.o-todo__i--3 :checked) .o-todo__seg--3, .o-todo__card:has(.o-todo__i--4 :checked) .o-todo__seg--4, .o-todo__card:has(.o-todo__i--5 :checked) .o-todo__seg--5 { background: var(--o-brand); box-shadow: 0 0 10px color-mix(in srgb, var(--o-brand) 45%, transparent); }
.o-todo__list { display: grid; gap: 2px; }
.o-todo__i { position: relative; display: flex; align-items: center; gap: 14px; min-height: 52px; padding: 8px 10px; border-radius: var(--o-radius-m); cursor: pointer; transition: background-color 0.2s ease; }
.o-todo__i:hover { background: color-mix(in srgb, var(--o-text) 5%, transparent); }
.o-todo__i.is-next { background: color-mix(in srgb, var(--o-surface) 85%, transparent); box-shadow: inset 0 0 0 1px var(--o-edge), 0 6px 16px -10px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-todo__i input { flex: none; width: 24px; height: 24px; margin: 0; border: 2px solid color-mix(in srgb, var(--o-text) 30%, transparent); border-radius: 8px; background: var(--o-surface); cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 0.2s ease, border-color 0.2s ease, scale 0.2s cubic-bezier(0.3, 1.6, 0.5, 1); }
.o-todo__i:hover input:not(:checked) { border-color: color-mix(in srgb, var(--o-text) 55%, transparent); }
.o-todo__i input:checked { border-color: var(--o-brand); background: var(--o-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 3px 8px -3px color-mix(in srgb, var(--o-brand) 60%, transparent); counter-increment: o-todo-done; animation: o-todo-pop 0.3s ease; }
.o-todo__i input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-todo__tick { position: absolute; inset-inline-start: 10px; pointer-events: none; stroke: var(--o-on-brand); stroke-dasharray: 16; stroke-dashoffset: 16; transition: stroke-dashoffset 0.3s ease 0.05s; }
.o-todo__i:has(:checked) .o-todo__tick { stroke-dashoffset: 0; }
.o-todo__txt { display: grid; flex: 1; min-width: 0; }
.o-todo__txt b { justify-self: start; font-size: 15px; font-weight: 500; background: linear-gradient(currentColor, currentColor) 0 55% / 0% 1.5px no-repeat; transition: background-size 0.35s ease, color 0.3s ease; }
.o-todo__txt b:dir(rtl) { background-position: 100% 55%; }
.o-todo__i:has(:checked) .o-todo__txt b { color: var(--o-quiet); background-size: 100% 1.5px; }
.o-todo__txt small { color: var(--o-quiet); font-size: 13px; }
.o-todo__go { flex: none; color: var(--o-text); }
.o-todo__go:dir(rtl) { transform: scaleX(-1); }
.o-todo__count { margin-block-start: 14px; padding-block-start: 14px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 14px; }
.o-todo__n { color: var(--o-text); font-variant-numeric: tabular-nums; }
.o-todo__n::before { content: counter(o-todo-done); }
@keyframes o-todo-pop { 50% { scale: 1.15; } }
@media (prefers-reduced-motion: reduce) { .o-todo__i input { animation: none; } .o-todo__seg, .o-todo__i, .o-todo__i input, .o-todo__tick, .o-todo__txt b { transition: none; } }
@container (max-width: 480px) { .o-todo { padding: 40px 16px; } .o-todo__card { padding: 22px 14px 16px; } }
```
