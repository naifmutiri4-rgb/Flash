# Sign up — فتح حساب (`sign-up-card`)

- **Category:** Whole forms / نماذج كاملة (`forms`)
- **About (EN):** A sign-up section: on one side what you get in three lines, on the other a glass form with a password strength meter and one metal-ringed button. Use it as the page people land on after "Start now".
- **الوصف (AR):** قسم فتح حساب: في جهة وش بتاخذ في ثلاث سطور، وفي الجهة الثانية نموذج زجاج فيه مقياس قوة كلمة المرور وزر واحد حوله حلقة معدن. استخدمه كالصفحة اللي يوصلها الناس بعد «ابدأ الحين».
- **Works with:** salla, zid
- **Goes well with:** `sign-in-card`, `code-input`, `three-plans`

## Prompt (EN)
A sign-up section on a soft wash of brand and accent light, two columns.
Start side: a small pill "Sijill", a big heading "Open your shop's account in two minutes", one quiet line, then three rows each with a tick in a soft circle and a bold first phrase: "Your first invoice today: send it from your phone, with your logo on it.", "Every branch in one place: sales and stock side by side.", "Your accountant sees what they need: and nothing they don't." Under them a row of three overlapping round avatars with initials and "1,200 shops in Riyadh and Jeddah use Sijill".
End side: a glass card (see-through fill, blur behind, one-pixel light edge, soft shadow). Heading "Create your account", then four fields with labels above, 48px tall: "Your name" ("Khalid Alshehri"), "Shop name" ("Zawiya Home Tech"), "Email" ("khalid@example.com"), "Password" (hidden dots, the focused one: brand border and soft glow). Under the password a strength meter of four short bars, three lit (the first two in the warning colour fading into the good colour) and the words "Strong enough" in the good colour with a tick.
A "I agree to the terms and privacy policy" checkbox with links, ticked with a drawn tick.
The one main button, full width: "Create account", dark fill with a 2px chrome ring made of a conic gradient that turns slowly (6 seconds a turn, animated @property angle), lifting on hover and dropping on press; the ring stops when reduced motion is on. Under it "Already have an account? Sign in".
The strength meter needs a small script to score the password. On a phone the columns stack, the form first and the three lines after it.

## الـ Prompt (AR)
قسم فتح حساب على خلفية ضو ناعمة من لون الهوية واللون الثاني، بعمودين.
جهة البداية: حبّة صغيرة «سجل»، وعنوان كبير «افتح حساب متجرك في دقيقتين»، وسطر هادي، وبعدها ثلاث سطور كل واحد بعلامة صح في دائرة ناعمة وأول جملة عريضة: «أول فاتورة اليوم: أرسلها من جوالك وعليها شعارك.»، «كل الفروع في مكان واحد: المبيعات والمخزون جنب بعض.»، «المحاسب يشوف اللي يحتاجه: وما يشوف غيره.» وتحتها صف من ثلاث صور دائرية متداخلة بالحروف الأولى و«1,200 متجر في الرياض وجدة يستخدمون سجل».
جهة النهاية: بطاقة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم). عنوان «افتح حسابك»، وأربع حقول عناوينها فوقها وطولها 48px: «اسمك» («خالد الشهري»)، «اسم المتجر» («زاوية للتقنية المنزلية»)، «الإيميل» («khalid@example.com»)، «كلمة المرور» (نقاط مخفية، وهو اللي عليه التركيز: حد بلون الهوية وتوهّج ناعم). تحت كلمة المرور مقياس قوة من أربع خطوط قصيرة، ثلاث منها مضيئة (الأولين بلون التنبيه ويتدرّجون للون الجيد) وكلمة «قوية كفاية» باللون الجيد مع علامة صح.
مربع «أوافق على الشروط وسياسة الخصوصية» بروابط، وعليه علامة صح مرسومة.
الزر الرئيسي الوحيد بعرض البطاقة: «افتح الحساب»، تعبئة غامقة وحوله حلقة كروم 2px من تدرّج دائري (conic) يدور على مهل (لفّة كل 6 ثواني بزاوية @property متحركة)، يرتفع وقت المرور وينزل وقت الضغط؛ والحلقة توقف لما تكون الحركة مطفية. تحته «عندك حساب؟ سجّل دخولك».
مقياس القوة يحتاج سكربت صغير يقيّم كلمة المرور. على الجوال تنرص الأعمدة، النموذج أول والسطور الثلاثة بعده.

## Why It Works (EN)
- The three lines beside the form answer "what do I get?" at the moment people decide whether to type, so they don't leave to find out.
- The strength meter fills as people type and says in words when it is enough, so nobody guesses at rules.
- Only four fields: anything else (branches, logo, tax number) can wait until they are inside.

## ليش يشتغل (AR)
- السطور الثلاثة جنب النموذج تجاوب «وش بآخذ؟» في اللحظة اللي يقرر فيها الشخص يكتب أو لا، فما يطلع يدوّر.
- مقياس القوة يتعبّى مع الكتابة ويقول بالكلام متى صارت كافية، فما أحد يخمّن الشروط.
- أربع حقول بس: أي شي ثاني (الفروع، الشعار، الرقم الضريبي) يقدر ينتظر لين يدخل.

## HTML (AR — RTL)
```html
<section class="o-signup">
  <div class="o-signup__wrap">
    <div class="o-signup__pitch">
      <p class="o-signup__kicker">سجل</p>
      <h2>افتح حساب متجرك في دقيقتين</h2>
      <p class="o-signup__lead">الفواتير والمخزون والمبيعات لكل فرع، من أول يوم.</p>
      <ul class="o-signup__gets">
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i><p><b>أول فاتورة اليوم.</b> أرسلها من جوالك وعليها شعارك.</p></li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i><p><b>كل الفروع في مكان واحد.</b> المبيعات والمخزون جنب بعض.</p></li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i><p><b>المحاسب يشوف اللي يحتاجه.</b> وما يشوف غيره.</p></li>
      </ul>
      <div class="o-signup__proof">
        <span class="o-signup__faces" aria-hidden="true"><i>سع</i><i>عد</i><i>رز</i></span>
        <p>1,200 متجر في الرياض وجدة يستخدمون سجل</p>
      </div>
    </div>
    <form class="o-signup__card" action="#">
      <h3>افتح حسابك</h3>
      <div class="o-signup__two">
        <div class="o-signup__f"><label for="o-signup-name">اسمك</label><input id="o-signup-name" type="text" value="خالد الشهري" autocomplete="name"></div>
        <div class="o-signup__f"><label for="o-signup-shop">اسم المتجر</label><input id="o-signup-shop" type="text" value="زاوية للتقنية المنزلية" autocomplete="organization"></div>
      </div>
      <div class="o-signup__f"><label for="o-signup-email">الإيميل</label><input id="o-signup-email" type="email" value="khalid@example.com" autocomplete="email"></div>
      <div class="o-signup__f is-focus"><label for="o-signup-pass">كلمة المرور</label><input id="o-signup-pass" type="password" value="2026202620" autocomplete="new-password" aria-describedby="o-signup-strength">
        <div class="o-signup__meter" id="o-signup-strength"><span class="o-signup__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>قوية كفاية</b></div>
      </div>
      <label class="o-signup__agree"><input type="checkbox" checked><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5L17.5 8.5"/></svg><span>أوافق على <a href="#">الشروط</a> و<a href="#">سياسة الخصوصية</a></span></label>
      <button class="o-signup__go" type="submit">افتح الحساب</button>
      <p class="o-signup__have">عندك حساب؟ <a href="#">سجّل دخولك</a></p>
    </form>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-signup">
  <div class="o-signup__wrap">
    <div class="o-signup__pitch">
      <p class="o-signup__kicker">Sijill</p>
      <h2>Open your shop's account in two minutes</h2>
      <p class="o-signup__lead">Invoices, stock and sales for every branch, from the first day.</p>
      <ul class="o-signup__gets">
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i><p><b>Your first invoice today.</b> Send it from your phone, with your logo on it.</p></li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i><p><b>Every branch in one place.</b> Sales and stock side by side.</p></li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i><p><b>Your accountant sees what they need.</b> And nothing they don't.</p></li>
      </ul>
      <div class="o-signup__proof">
        <span class="o-signup__faces" aria-hidden="true"><i>SA</i><i>OA</i><i>RZ</i></span>
        <p>1,200 shops in Riyadh and Jeddah use Sijill</p>
      </div>
    </div>
    <form class="o-signup__card" action="#">
      <h3>Create your account</h3>
      <div class="o-signup__two">
        <div class="o-signup__f"><label for="o-signup-name">Your name</label><input id="o-signup-name" type="text" value="Khalid Alshehri" autocomplete="name"></div>
        <div class="o-signup__f"><label for="o-signup-shop">Shop name</label><input id="o-signup-shop" type="text" value="Zawiya Home Tech" autocomplete="organization"></div>
      </div>
      <div class="o-signup__f"><label for="o-signup-email">Email</label><input id="o-signup-email" type="email" value="khalid@example.com" autocomplete="email"></div>
      <div class="o-signup__f is-focus"><label for="o-signup-pass">Password</label><input id="o-signup-pass" type="password" value="2026202620" autocomplete="new-password" aria-describedby="o-signup-strength">
        <div class="o-signup__meter" id="o-signup-strength"><span class="o-signup__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Strong enough</b></div>
      </div>
      <label class="o-signup__agree"><input type="checkbox" checked><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5L17.5 8.5"/></svg><span>I agree to the <a href="#">terms</a> and <a href="#">privacy policy</a></span></label>
      <button class="o-signup__go" type="submit">Create account</button>
      <p class="o-signup__have">Already have an account? <a href="#">Sign in</a></p>
    </form>
  </div>
</section>
```

## CSS
```css
@property --o-signup-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-signup { padding: 72px 40px; background: var(--o-backdrop); }
.o-signup__wrap { display: grid; grid-template-columns: 1fr minmax(0, 440px); gap: 56px; align-items: center; max-width: 960px; margin: 0 auto; }
.o-signup__kicker { justify-self: start; display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-signup__pitch h2 { margin-block-start: 16px; font-size: clamp(32px, 4.4cqw, 46px); text-wrap: balance; }
.o-signup__lead { margin-block-start: 14px; color: var(--o-quiet); font-size: 17px; }
.o-signup__gets { display: grid; gap: 14px; margin-block-start: 28px; }
.o-signup__gets li { display: flex; align-items: flex-start; gap: 12px; font-size: 15.5px; }
.o-signup__gets i { display: grid; place-items: center; flex: none; width: 24px; height: 24px; margin-block-start: 1px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); }
.o-signup__gets b { font-weight: 600; }
.o-signup__gets p { color: var(--o-quiet); }
.o-signup__gets p b { color: var(--o-text); }
.o-signup__proof { display: flex; align-items: center; gap: 12px; margin-block-start: 28px; color: var(--o-quiet); font-size: 14px; }
.o-signup__faces { display: flex; }
.o-signup__faces i { display: grid; place-items: center; width: 34px; height: 34px; border: 2px solid var(--o-page); border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 11.5px; font-style: normal; font-weight: 700; }
.o-signup__faces i + i { margin-inline-start: -10px; }
.o-signup__card { display: grid; gap: 14px; padding: 30px 28px 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-signup__card h3 { margin-block-end: 2px; font-size: 22px; }
.o-signup__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.o-signup__f { display: grid; gap: 6px; min-width: 0; }
.o-signup__f label { font-size: 13.5px; font-weight: 600; }
.o-signup__f input { width: 100%; min-width: 0; height: 48px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); font-size: 15.5px; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-signup__f input:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-signup__f input:focus, .o-signup__card:not(:focus-within) .is-focus input { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 8px 24px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-signup__f input[type="email"] { direction: ltr; }
.o-signup__f input[type="email"]:dir(rtl) { text-align: end; }
.o-signup__f input[type="password"] { letter-spacing: 0.12em; }
.o-signup__meter { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-block-start: 4px; }
.o-signup__bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; flex: 1; max-width: 200px; }
.o-signup__bars i { height: 4px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 12%, transparent); }
.o-signup__bars i:nth-child(1) { background: var(--o-warn); }
.o-signup__bars i:nth-child(2) { background: color-mix(in srgb, var(--o-warn) 50%, var(--o-ok)); }
.o-signup__bars i:nth-child(3) { background: var(--o-ok); box-shadow: 0 0 8px color-mix(in srgb, var(--o-ok) 50%, transparent); }
.o-signup__meter b { display: inline-flex; align-items: center; gap: 4px; color: var(--o-ok); font-size: 13px; font-weight: 600; }
.o-signup__agree { position: relative; display: flex; align-items: flex-start; gap: 10px; font-size: 13.5px; cursor: pointer; }
.o-signup__agree span { color: var(--o-quiet); }
.o-signup__agree a { color: var(--o-text); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--o-text) 30%, transparent); text-underline-offset: 2px; }
.o-signup__agree input { flex: none; width: 20px; height: 20px; margin: 0; border: 2px solid color-mix(in srgb, var(--o-text) 30%, transparent); border-radius: 6px; background: var(--o-surface); cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 0.2s ease, border-color 0.2s ease; }
.o-signup__agree input:checked { border-color: var(--o-brand); background: var(--o-brand); }
.o-signup__agree svg { position: absolute; inset-inline-start: 0; inset-block-start: 0; stroke: var(--o-on-brand); stroke-dasharray: 18; stroke-dashoffset: 18; pointer-events: none; transition: stroke-dashoffset 0.3s ease; }
.o-signup__agree:has(:checked) svg { stroke-dashoffset: 0; }
.o-signup__go { min-height: 50px; margin-block-start: 4px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-signup-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); font-size: 15.5px; font-weight: 600; cursor: pointer; box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 25%, transparent), 0 10px 24px -10px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-signup-turn 6s linear infinite; transition: transform 0.15s ease; }
.o-signup__go:hover { transform: translateY(-1px); }
.o-signup__go:active { transform: translateY(1px); }
.o-signup__have { color: var(--o-quiet); font-size: 14px; text-align: center; }
.o-signup__have a { color: var(--o-text); font-weight: 600; }
.o-signup a:focus-visible, .o-signup button:focus-visible, .o-signup__agree input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-signup-turn { to { --o-signup-a: 360deg; } }
@media (prefers-reduced-motion: reduce) { .o-signup__go { animation: none; } .o-signup__go, .o-signup__f input, .o-signup__agree input, .o-signup__agree svg { transition: none; } }
@container (max-width: 820px) {
  .o-signup { padding: 48px 16px; }
  .o-signup__wrap { grid-template-columns: minmax(0, 1fr); gap: 36px; max-width: 480px; }
  .o-signup__card { order: -1; padding: 24px 18px 20px; }
}
@container (max-width: 420px) { .o-signup__two { grid-template-columns: minmax(0, 1fr); } }
```
