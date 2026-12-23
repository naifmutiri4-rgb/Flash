# Sign in — تسجيل الدخول (`sign-in-card`)

- **Category:** Whole forms / نماذج كاملة (`forms`)
- **About (EN):** A sign-in card in glass on a soft wash of light: a quick way in by text message, email and password, and one metal-ringed button. Use it as the door to a dashboard or a customer account.
- **الوصف (AR):** بطاقة تسجيل دخول من زجاج على خلفية ضو ناعمة: دخول سريع برسالة نصية، وإيميل وكلمة مرور، وزر واحد حوله حلقة معدن. استخدمها كباب للوحة التحكم أو حساب العميل.
- **Works with:** salla, zid
- **Goes well with:** `sign-up-card`, `code-input`, `fields-with-errors`

## Prompt (EN)
A sign-in card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow), centred on a soft wash of brand and accent light.
At the top: a small logo mark and "Sijill", a heading "Welcome back", and a quiet line "Sign in to see today's sales."
A full-width glass button with a phone icon: "Send me a code by text". Then a thin line with "or" in the middle.
An "Email" field (label above, 48px tall, rounded) holding "noura@example.com", and a "Password" field holding hidden dots, with an eye button at its end to show it and a quiet "Forgot it?" link on the same line as the label. Fields get a brand-coloured border and a soft brand and accent glow on focus.
A "Keep me signed in" checkbox whose tick draws itself.
The one main button, full width, 48px: "Sign in", dark fill with a 2px chrome ring round it made of a conic gradient of light and dark that turns slowly (one turn in 6 seconds, using an animated @property angle); it lifts 1px on hover and drops on press; the ring stops when reduced motion is on. Nothing else on the card has a ring.
Under the card: "New to Sijill? Start now" with "Start now" as a link.
The show-password button needs a small script to switch the field type. On a phone the card fills the width with 16px of space round it.

## الـ Prompt (AR)
بطاقة تسجيل دخول من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم)، في نص خلفية ضو ناعمة من لون الهوية واللون الثاني.
فوق: علامة شعار صغيرة و«سجل»، وعنوان «هلا فيك مرة ثانية»، وسطر هادي «سجّل دخولك وشوف مبيعات اليوم».
زر زجاج بعرض البطاقة بأيقونة جوال: «أرسل لي رمز برسالة نصية». بعدها خط رفيع وفي نصه «أو».
حقل «الإيميل» (العنوان فوقه، طوله 48px، مدوّر) فيه «noura@example.com»، وحقل «كلمة المرور» فيه نقاط مخفية، وفي نهايته زر عين يعرضها، ورابط هادي «نسيتها؟» على نفس سطر العنوان. الحقول ياخذ حدّها لون الهوية مع توهّج ناعم من لون الهوية واللون الثاني وقت التركيز.
مربع «خلّني مسجّل دخول» علامته ترسم نفسها.
الزر الرئيسي الوحيد، بعرض البطاقة، 48px: «سجّل دخولك»، تعبئة غامقة وحوله حلقة كروم عرضها 2px من تدرّج دائري (conic) بين فاتح وغامق يدور على مهل (لفّة كل 6 ثواني بزاوية @property متحركة)؛ يرتفع 1px وقت المرور وينزل وقت الضغط؛ والحلقة توقف لما تكون الحركة مطفية. ما فيه شي ثاني في البطاقة عليه حلقة.
تحت البطاقة: «جديد على سجل؟ ابدأ الحين» و«ابدأ الحين» رابط.
زر عرض كلمة المرور يحتاج سكربت صغير يغيّر نوع الحقل. على الجوال تاخذ البطاقة العرض كله وحولها 16px.

## Why It Works (EN)
- The metal ring sits on one button only, so after typing, the eye lands on "Sign in" without searching.
- "Forgot it?" sits right by the password, where people are when they realise, not at the bottom of the card.
- The quick way in by code comes first for people on a phone, and the "or" line keeps email for those who prefer it.

## ليش يشتغل (AR)
- حلقة المعدن على زر واحد بس، فبعد الكتابة العين تنزل على «سجّل دخولك» بدون ما تدوّر.
- «نسيتها؟» جنب كلمة المرور، في المكان اللي ينتبه فيه الشخص، مو تحت البطاقة.
- الدخول السريع بالرمز أول للي على الجوال، وخط «أو» يخلّي الإيميل للي يفضّله.

## HTML (AR — RTL)
```html
<div class="o-signin">
  <form class="o-signin__card" action="#">
    <a class="o-signin__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-signin__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>سجل</b></a>
    <h3>هلا فيك مرة ثانية</h3>
    <p class="o-signin__lead">سجّل دخولك وشوف مبيعات اليوم.</p>
    <a class="o-signin__code" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>أرسل لي رمز برسالة نصية</a>
    <p class="o-signin__or"><span>أو</span></p>
    <div class="o-signin__f">
      <label for="o-signin-email">الإيميل</label>
      <input id="o-signin-email" type="email" value="noura@example.com" autocomplete="email">
    </div>
    <div class="o-signin__f">
      <div class="o-signin__row"><label for="o-signin-pass">كلمة المرور</label><a href="#">نسيتها؟</a></div>
      <div class="o-signin__pass">
        <input id="o-signin-pass" type="password" value="20262026" autocomplete="current-password">
        <button type="button" aria-label="اعرض كلمة المرور"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
      </div>
    </div>
    <label class="o-signin__keep"><input type="checkbox" checked><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5L17.5 8.5"/></svg>خلّني مسجّل دخول</label>
    <button class="o-signin__go" type="submit"><span>سجّل دخولك</span></button>
  </form>
  <p class="o-signin__new">جديد على سجل؟ <a href="#">ابدأ الحين</a></p>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-signin">
  <form class="o-signin__card" action="#">
    <a class="o-signin__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-signin__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>Sijill</b></a>
    <h3>Welcome back</h3>
    <p class="o-signin__lead">Sign in to see today's sales.</p>
    <a class="o-signin__code" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>Send me a code by text</a>
    <p class="o-signin__or"><span>or</span></p>
    <div class="o-signin__f">
      <label for="o-signin-email">Email</label>
      <input id="o-signin-email" type="email" value="noura@example.com" autocomplete="email">
    </div>
    <div class="o-signin__f">
      <div class="o-signin__row"><label for="o-signin-pass">Password</label><a href="#">Forgot it?</a></div>
      <div class="o-signin__pass">
        <input id="o-signin-pass" type="password" value="20262026" autocomplete="current-password">
        <button type="button" aria-label="Show password"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
      </div>
    </div>
    <label class="o-signin__keep"><input type="checkbox" checked><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5L17.5 8.5"/></svg>Keep me signed in</label>
    <button class="o-signin__go" type="submit"><span>Sign in</span></button>
  </form>
  <p class="o-signin__new">New to Sijill? <a href="#">Start now</a></p>
</div>
```

## CSS
```css
@property --o-signin-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-signin { display: grid; justify-items: center; gap: 18px; padding: 56px 32px 48px; background: var(--o-backdrop); }
.o-signin__card { display: grid; gap: 14px; width: 100%; max-width: 420px; padding: 32px 28px 28px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-signin__logo { display: inline-flex; align-items: center; gap: 9px; justify-self: start; margin-block-end: 8px; font-family: var(--o-font-head); font-size: 17px; letter-spacing: var(--o-head-track); }
.o-signin__logo b { font-weight: var(--o-head-weight); }
.o-signin__lines { fill: none; stroke: var(--o-page); }
.o-signin__card h3 { font-size: 26px; }
.o-signin__lead { margin-block: -8px 6px; color: var(--o-quiet); font-size: 15px; }
.o-signin__code { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: color-mix(in srgb, var(--o-surface) 75%, transparent); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--o-text) 40%, transparent); transition: background-color 0.2s ease, transform 0.15s ease; }
.o-signin__code:hover { background: var(--o-surface); }
.o-signin__code:active { transform: translateY(1px); }
.o-signin__or { display: flex; align-items: center; gap: 12px; color: var(--o-quiet); font-size: 13px; }
.o-signin__or::before, .o-signin__or::after { content: ""; flex: 1; height: 1px; background: var(--o-line); }
.o-signin__f { display: grid; gap: 6px; }
.o-signin__f label { font-size: 13.5px; font-weight: 600; }
.o-signin__row { display: flex; align-items: baseline; justify-content: space-between; }
.o-signin__row a { color: var(--o-quiet); font-size: 13.5px; font-weight: 500; }
.o-signin__row a:hover { color: var(--o-text); }
.o-signin__f input { width: 100%; height: 48px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); font-size: 15.5px; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-signin__f input:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-signin__f input:focus { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 8px 24px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-signin__f input[type="email"] { direction: ltr; text-align: start; }
.o-signin__f input[type="email"]:dir(rtl) { text-align: end; }
.o-signin__pass { position: relative; }
.o-signin__pass input { padding-inline-end: 48px; letter-spacing: 0.12em; }
.o-signin__pass button { position: absolute; inset-block: 4px; inset-inline-end: 4px; display: grid; place-items: center; width: 40px; padding: 0; border: 0; border-radius: calc(var(--o-radius-m) - 4px); background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-signin__pass button:hover { background: color-mix(in srgb, var(--o-text) 7%, transparent); color: var(--o-text); }
.o-signin__pass button:active { transform: scale(0.94); }
.o-signin__keep { position: relative; display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 14px; cursor: pointer; }
.o-signin__keep input { flex: none; width: 20px; height: 20px; margin: 0; border: 2px solid color-mix(in srgb, var(--o-text) 30%, transparent); border-radius: 6px; background: var(--o-surface); cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 0.2s ease, border-color 0.2s ease; }
.o-signin__keep input:checked { border-color: var(--o-brand); background: var(--o-brand); }
.o-signin__keep svg { position: absolute; inset-inline-start: 0; stroke: var(--o-on-brand); stroke-dasharray: 18; stroke-dashoffset: 18; pointer-events: none; transition: stroke-dashoffset 0.3s ease; }
.o-signin__keep:has(:checked) svg { stroke-dashoffset: 0; }
.o-signin__go { min-height: 50px; margin-block-start: 4px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-signin-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); font-size: 15.5px; font-weight: 600; cursor: pointer; box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 25%, transparent), 0 10px 24px -10px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-signin-turn 6s linear infinite; transition: transform 0.15s ease; }
.o-signin__go:hover { transform: translateY(-1px); }
.o-signin__go:active { transform: translateY(1px); }
.o-signin a:focus-visible, .o-signin button:focus-visible, .o-signin__keep input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-signin__new { color: var(--o-quiet); font-size: 14.5px; }
.o-signin__new a { color: var(--o-text); font-weight: 600; text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--o-text) 30%, transparent); text-underline-offset: 3px; }
@keyframes o-signin-turn { to { --o-signin-a: 360deg; } }
@media (prefers-reduced-motion: reduce) { .o-signin__go { animation: none; } .o-signin__go, .o-signin__code, .o-signin__f input, .o-signin__keep input, .o-signin__keep svg, .o-signin__pass button { transition: none; } }
@container (max-width: 480px) { .o-signin { padding: 40px 16px 36px; } .o-signin__card { padding: 26px 18px 22px; } }
```
