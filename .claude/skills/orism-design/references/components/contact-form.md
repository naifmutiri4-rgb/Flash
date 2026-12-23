# Contact form — نموذج تواصل (`contact-form`)

- **Category:** Whole forms / نماذج كاملة (`forms`)
- **About (EN):** A contact section with the ways to reach the team on one side and a glass form on the other: name, email, the shop's size as chips, the message, and one metal button to send. Use it on a contact or "book a demo" page.
- **الوصف (AR):** قسم تواصل فيه طرق الوصول للفريق في جهة، ونموذج زجاج في الجهة الثانية: الاسم، والإيميل، وحجم المتجر كحبوب، والرسالة، وزر معدني واحد للإرسال. استخدمه في صفحة التواصل أو «احجز عرض».
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `faq-list`, `small-footer`

## Prompt (EN)
A contact section for a software company on a soft coloured backdrop, in two columns.
Start column: a small pill label "Contact", the heading "Talk to someone who knows shops", one line under it, a small pill with a green pulsing dot "We reply in about 2 hours", and a list of three ways to reach us, each with a line icon in a rounded tile: Email (sales@example.com), Office (Olaya, Riyadh), Hours (Sunday to Thursday, 9 am to 6 pm).
End column: a glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) holding the form. Name and email side by side, each a label above a 48px field with a soft border that gets a brand-tinted ring on focus. Then "How many branches?" with three chips made of real radio buttons (1, 2 to 3, 4 or more); the picked chip fills with the brand colour. Then a message box four lines tall. Then one full-width send button with a dark fill and a 2px metal ring (a conic gradient of light and dark turning slowly with an animated @property angle, stopped under reduced motion) and an arrow that slides forward on hover (pointing the other way in Arabic).
Show it filled in: "Faisal Alharbi", "faisal@example.com", "2 to 3" picked, and a short message.
On a phone the columns stack and the name and email fields stack too.

## الـ Prompt (AR)
قسم تواصل لشركة برمجيات على خلفية ملوّنة ناعمة، في عمودين.
عمود البداية: عنوان صغير في حبّة «تواصل»، وعنوان «كلّم أحد يفهم في المحلات»، وسطر تحته، وحبّة صغيرة فيها نقطة خضرا تنبض «نرد خلال ساعتين تقريباً»، وقائمة بثلاث طرق للتواصل، لكل وحدة أيقونة خطوط في مربع مدوّر: الإيميل (sales@example.com)، والمكتب (العليا، الرياض)، والدوام (من الأحد للخميس، 9 الصبح لـ 6 المغرب).
عمود النهاية: بطاقة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) فيها النموذج. الاسم والإيميل جنب بعض، كل واحد عنوانه فوق خانة 48px بحد ناعم ياخذ حلقة بلون الهوية الفاتح وقت التركيز. بعدها «كم فرع عندك؟» وثلاث حبوب مصنوعة من أزرار radio حقيقية (1، من 2 لـ 3، 4 وأكثر)؛ الحبّة المختارة تتعبّى بلون الهوية. بعدها خانة رسالة طولها أربع سطور. وبعدها زر إرسال واحد بعرض البطاقة، تعبئته غامقة وحوله حلقة معدن 2px (تدرّج دائري conic بين فاتح وغامق يدور على مهل بزاوية @property متحركة، ويوقف لما تكون الحركة مطفية)، وفيه سهم يتقدّم وقت المرور (ويأشّر للجهة الثانية بالعربي).
اعرضه متعبّي: «فيصل الحربي»، «faisal@example.com»، و«من 2 لـ 3» مختارة، ورسالة قصيرة.
على الجوال العمودين ينرصون، وخانتين الاسم والإيميل تنرص بعد.

## Why It Works (EN)
- The reply time sits at the top, so people know when they'll hear back before they write a word.
- The shop's size is three chips instead of a dropdown: one tap, and the team knows which plan to talk about.
- The send button is the only metal thing on the page, so the eye ends on it once the form is filled.

## ليش يشتغل (AR)
- وقت الرد فوق، فالواحد يعرف متى بيجيه الرد قبل ما يكتب كلمة.
- حجم المتجر ثلاث حبوب بدل قائمة منسدلة: ضغطة وحدة، والفريق يعرف وش الباقة اللي يكلّمك عنها.
- زر الإرسال هو الشي المعدني الوحيد في الصفحة، فالعين تنتهي عنده لما يتعبّى النموذج.

## HTML (AR — RTL)
```html
<section class="o-contact">
  <div class="o-contact__intro">
    <p class="o-contact__kicker">تواصل</p>
    <h2>كلّم أحد يفهم في المحلات</h2>
    <p class="o-contact__lead">قل لنا عن متجرك ونوريك كيف يركب عليه سجل، من الفواتير للمخزون.</p>
    <p class="o-contact__reply"><i aria-hidden="true"></i>نرد خلال ساعتين تقريباً</p>
    <ul class="o-contact__ways">
      <li><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></span><div><small>الإيميل</small><a href="#">sales@example.com</a></div></li>
      <li><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span><div><small>المكتب</small><b>العليا، الرياض</b></div></li>
      <li><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><div><small>الدوام</small><b>من الأحد للخميس، 9 الصبح لـ 6 المغرب</b></div></li>
    </ul>
  </div>
  <form class="o-contact__form" action="#">
    <div class="o-contact__pair">
      <div class="o-contact__field"><label for="o-contact-name">اسمك</label><input id="o-contact-name" type="text" autocomplete="name" value="فيصل الحربي"></div>
      <div class="o-contact__field"><label for="o-contact-email">إيميل العمل</label><input id="o-contact-email" type="email" autocomplete="email" dir="ltr" value="faisal@example.com"></div>
    </div>
    <fieldset class="o-contact__chips">
      <legend>كم فرع عندك؟</legend>
      <label><input type="radio" name="o-contact-size" value="1">1</label>
      <label><input type="radio" name="o-contact-size" value="2" checked>من 2 لـ 3</label>
      <label><input type="radio" name="o-contact-size" value="4">4 وأكثر</label>
    </fieldset>
    <div class="o-contact__field"><label for="o-contact-msg">رسالتك</label><textarea id="o-contact-msg" rows="4">عندنا ثلاث فروع في الرياض ونبي تقرير مبيعات يومي واحد لها كلها. تقدرون تورونا كيف ينتقل المخزون بين الفروع؟</textarea></div>
    <button class="o-contact__send" type="submit"><span>أرسل الرسالة<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
  </form>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-contact">
  <div class="o-contact__intro">
    <p class="o-contact__kicker">Contact</p>
    <h2>Talk to someone who knows shops</h2>
    <p class="o-contact__lead">Tell us about your shop and we'll show you how Sijill fits it, invoices to stock.</p>
    <p class="o-contact__reply"><i aria-hidden="true"></i>We reply in about 2 hours</p>
    <ul class="o-contact__ways">
      <li><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></span><div><small>Email</small><a href="#">sales@example.com</a></div></li>
      <li><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span><div><small>Office</small><b>Olaya, Riyadh</b></div></li>
      <li><span aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><div><small>Hours</small><b>Sunday to Thursday, 9 am to 6 pm</b></div></li>
    </ul>
  </div>
  <form class="o-contact__form" action="#">
    <div class="o-contact__pair">
      <div class="o-contact__field"><label for="o-contact-name">Your name</label><input id="o-contact-name" type="text" autocomplete="name" value="Faisal Alharbi"></div>
      <div class="o-contact__field"><label for="o-contact-email">Work email</label><input id="o-contact-email" type="email" autocomplete="email" dir="ltr" value="faisal@example.com"></div>
    </div>
    <fieldset class="o-contact__chips">
      <legend>How many branches?</legend>
      <label><input type="radio" name="o-contact-size" value="1">1</label>
      <label><input type="radio" name="o-contact-size" value="2" checked>2 to 3</label>
      <label><input type="radio" name="o-contact-size" value="4">4 or more</label>
    </fieldset>
    <div class="o-contact__field"><label for="o-contact-msg">Message</label><textarea id="o-contact-msg" rows="4">We have three branches in Riyadh and want one daily sales report for all of them. Can you show us how stock moves between branches?</textarea></div>
    <button class="o-contact__send" type="submit"><span>Send message<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
  </form>
</section>
```

## CSS
```css
@property --o-contact-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-contact { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 56px; align-items: center; padding: 80px 48px; background: var(--o-backdrop); }
.o-contact__intro { display: grid; justify-items: start; gap: 16px; }
.o-contact__kicker { padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-contact h2 { font-size: clamp(30px, 4cqw, 42px); text-wrap: balance; }
.o-contact__lead { color: var(--o-quiet); font-size: 16.5px; text-wrap: pretty; }
.o-contact__reply { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 12%, transparent); font-size: 13.5px; font-weight: 600; }
.o-contact__reply i { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--o-ok); }
.o-contact__reply i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-contact-pulse 2s ease-out infinite; }
@keyframes o-contact-pulse { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(2.8); } }
.o-contact__ways { display: grid; gap: 14px; margin-block-start: 12px; }
.o-contact__ways li { display: flex; align-items: center; gap: 14px; }
.o-contact__ways li > span { display: grid; flex: none; place-items: center; width: 42px; height: 42px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: var(--o-glass); color: var(--o-text); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); }
.o-contact__ways li div { display: grid; gap: 1px; }
.o-contact__ways small { color: var(--o-quiet); font-size: 13px; }
.o-contact__ways :is(a, b) { font-size: 15px; font-weight: 600; }
.o-contact__ways a:hover { text-decoration: underline; text-underline-offset: 3px; }
.o-contact__form { display: grid; gap: 18px; padding: 28px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-contact__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.o-contact__field { display: grid; gap: 7px; }
.o-contact label, .o-contact legend { font-size: 13.5px; font-weight: 600; }
.o-contact :is(input[type="text"], input[type="email"], textarea) { width: 100%; min-height: 48px; padding: 12px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); color: var(--o-text); font: inherit; font-size: 15px; box-shadow: inset 0 1px 2px color-mix(in srgb, var(--o-text) 5%, transparent); transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-contact textarea { resize: vertical; line-height: 1.55; }
.o-contact :is(input, textarea):hover { border-color: color-mix(in srgb, var(--o-text) 30%, var(--o-line)); }
.o-contact :is(input[type="text"], input[type="email"], textarea):focus { outline: none; border-color: color-mix(in srgb, var(--o-brand) 60%, var(--o-line)); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent); }
.o-contact__chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; border: 0; }
.o-contact__chips legend { width: 100%; margin-block-end: 7px; padding: 0; }
.o-contact__chips label { position: relative; display: inline-flex; align-items: center; min-height: 40px; padding-inline: 16px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); font-weight: 500; cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.15s ease; }
.o-contact__chips input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-contact__chips label:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-contact__chips label:active { transform: scale(0.97); }
.o-contact__chips label:has(:checked) { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 6px 14px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-contact__chips label:has(:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-contact__send { min-height: 52px; margin-block-start: 4px; padding: 0; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-contact-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 25%, transparent), 0 12px 26px -12px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-contact-turn 6s linear infinite; transition: transform 0.15s ease; }
@keyframes o-contact-turn { to { --o-contact-a: 360deg; } }
.o-contact__send span { display: inline-flex; align-items: center; gap: 10px; }
.o-contact__send svg { transition: transform 0.2s ease; }
.o-contact__send:dir(rtl) svg { transform: scaleX(-1); }
.o-contact__send:hover { transform: translateY(-1px); }
.o-contact__send:hover svg { transform: translateX(3px); }
.o-contact__send:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-contact__send:active { transform: translateY(1px); }
.o-contact__send:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-contact__send, .o-contact__reply i::after { animation: none; } .o-contact__send, .o-contact__send svg, .o-contact__chips label, .o-contact :is(input, textarea) { transition: none; } }
@container (max-width: 820px) {
  .o-contact { grid-template-columns: minmax(0, 1fr); gap: 32px; padding: 56px 16px; }
  .o-contact__form { padding: 20px; }
  .o-contact__pair { grid-template-columns: minmax(0, 1fr); }
  .o-contact__chips label { min-height: 44px; }
}
```
