# OTP input — خانات رمز التحقق (`code-input`)

- **Category:** Form fields / حقول الإدخال (`fields`)
- **About (EN):** Six glass boxes for a one-time code, the box you are on lit up with a blinking caret, a resend timer and one button. Use it after sign in or checkout, when you send a code by text message.
- **الوصف (AR):** ست خانات زجاج لرمز التحقق (OTP)، والخانة اللي أنت عليها مضيئة وفيها مؤشر يومض، مع عدّاد لإعادة الإرسال وزر واحد. استخدمها بعد تسجيل الدخول أو الدفع لما ترسل رمز برسالة نصية.
- **Works with:** salla, zid
- **Goes well with:** `sign-in-card`, `sign-up-card`, `fields-with-errors`

## Prompt (EN)
A code check card in glass (see-through fill, blur behind, one-pixel light edge, soft shadow), centred on a soft coloured backdrop. At the top a round icon of a phone with a message bubble, sitting on a soft tinted circle. Heading "Check your phone", and under it "We sent a 6-digit code to +966 55 *** 4821" with the number kept left-to-right.
Six code boxes in a row, always left-to-right even in Arabic: square-ish glass boxes (about 52 by 60px) with large tabular digits. The first four hold 4, 8, 2, 1. The fifth is the active one: brand-coloured border, a soft glow of the brand and accent colours around it, lifted 2px, with a thin caret that blinks. The sixth is empty. Each box is a real one-character input with inputmode numeric and autocomplete one-time-code on the first.
Under the boxes a quiet line "Didn't get it? Resend in 0:24", then a full-width filled "Verify" button with a light line on its top edge and a press effect, and a quiet "Change number" link.
Wire with a small script: typing a digit moves to the next box, backspace goes back, pasting a 6-digit code fills all boxes, and the timer counts down. On a phone the boxes shrink to fit the width. The caret blink stops when reduced motion is on.

## الـ Prompt (AR)
بطاقة تحقق من الرمز من زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) في نص خلفية ملوّنة ناعمة. فوق أيقونة جوال عليه فقاعة رسالة، على دائرة ملوّنة خفيفة. عنوان «شيّك على جوالك» وتحته «أرسلنا رمز من 6 أرقام على +966 55 *** 4821» والرقم يبقى من اليسار لليمين.
ست خانات للرمز في صف، دايم من اليسار لليمين حتى بالعربي: خانات زجاج شبه مربعة (حوالي 52 في 60px) بأرقام كبيرة بعرض ثابت. الأربع الأولى فيها 4، 8، 2، 1. الخامسة هي النشطة: حدّها بلون الهوية، وحولها توهّج ناعم من لون الهوية واللون الثاني، ومرفوعة 2px، وفيها مؤشر رفيع يومض. السادسة فاضية. كل خانة حقل حقيقي بحرف واحد، inputmode رقمي، والأولى عليها autocomplete one-time-code.
تحت الخانات سطر هادي «ما وصلك؟ تقدر تعيد الإرسال بعد 0:24»، وبعدها زر معبّى بعرض البطاقة «تحقق» فوقه خط ضو وينضغط، ورابط هادي «غيّر الرقم».
اربطها بسكربت صغير: كتابة رقم تنقلك للخانة اللي بعدها، والمسح يرجعك، ولصق رمز من 6 أرقام يعبّي كل الخانات، والعدّاد ينقص. على الجوال تصغر الخانات على قد العرض. وميض المؤشر يوقف لما تكون الحركة مطفية.

## Why It Works (EN)
- One box per digit shows how long the code is and how much is left, so nobody wonders if they missed a number.
- The lit box with its caret says "type here" without a word, and the filled boxes stay calm so the eye moves on.
- The timer tells people when they can ask again, so they wait instead of pressing resend five times.

## ليش يشتغل (AR)
- خانة لكل رقم توضّح طول الرمز وكم باقي، فما أحد يحتار إذا نسى رقم.
- الخانة المضيئة بمؤشرها تقول «اكتب هنا» بدون كلمة، والخانات المعبّاة تبقى هادية فالعين تكمّل.
- العدّاد يقول للشخص متى يقدر يطلب مرة ثانية، فينتظر بدل ما يضغط «أعد الإرسال» خمس مرات.

## HTML (AR — RTL)
```html
<div class="o-otp">
  <form class="o-otp__card" action="#">
    <span class="o-otp__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 8.5h6M9 11.5h4"/></svg></span>
    <h3>شيّك على جوالك</h3>
    <p class="o-otp__lead">أرسلنا رمز من 6 أرقام على <bdi dir="ltr">+966 55 *** 4821</bdi></p>
    <fieldset class="o-otp__boxes" dir="ltr">
      <legend>رمز التحقق</legend>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="الرقم 1" value="4"></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 2" value="8"></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 3" value="2"></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 4" value="1"></span>
      <span class="o-otp__box is-active"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 5" placeholder=" "></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 6" placeholder=" "></span>
    </fieldset>
    <p class="o-otp__again">ما وصلك؟ تقدر تعيد الإرسال بعد <b dir="ltr">0:24</b></p>
    <button class="o-otp__go" type="submit">تحقق</button>
    <a class="o-otp__change" href="#">غيّر الرقم</a>
  </form>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-otp">
  <form class="o-otp__card" action="#">
    <span class="o-otp__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 8.5h6M9 11.5h4"/></svg></span>
    <h3>Check your phone</h3>
    <p class="o-otp__lead">We sent a 6-digit code to <bdi dir="ltr">+966 55 *** 4821</bdi></p>
    <fieldset class="o-otp__boxes" dir="ltr">
      <legend>Verification code</legend>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="Digit 1" value="4"></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 2" value="8"></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 3" value="2"></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 4" value="1"></span>
      <span class="o-otp__box is-active"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 5" placeholder=" "></span>
      <span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 6" placeholder=" "></span>
    </fieldset>
    <p class="o-otp__again">Didn't get it? Resend in <b dir="ltr">0:24</b></p>
    <button class="o-otp__go" type="submit">Verify</button>
    <a class="o-otp__change" href="#">Change number</a>
  </form>
</div>
```

## CSS
```css
.o-otp { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-otp__card { display: grid; justify-items: center; gap: 12px; width: 100%; max-width: 440px; padding: 32px 28px 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); text-align: center; }
.o-otp__icon { display: grid; place-items: center; width: 56px; height: 56px; margin-block-end: 4px; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-soft); color: var(--o-brand); box-shadow: 0 10px 30px -8px color-mix(in srgb, var(--o-accent) 60%, transparent); }
.o-otp__card h3 { font-size: 22px; }
.o-otp__lead { max-width: 30ch; color: var(--o-quiet); font-size: 14.5px; }
.o-otp__lead bdi { color: var(--o-text); font-weight: 600; white-space: nowrap; }
.o-otp__boxes { display: flex; justify-content: center; gap: 10px; width: 100%; margin: 12px 0 4px; padding: 0; border: 0; }
.o-otp__boxes legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.o-otp__box { position: relative; flex: 1 1 0; max-width: 52px; }
.o-otp__box input { width: 100%; height: 60px; padding: 0; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 72%, transparent); font-family: var(--o-font-head); font-size: 26px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; caret-color: var(--o-brand); outline: none; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 2px 6px -2px color-mix(in srgb, var(--o-text) 14%, transparent); transition: border-color 0.2s ease, box-shadow 0.2s ease, translate 0.2s ease; }
.o-otp__box input:not(:placeholder-shown) { border-color: color-mix(in srgb, var(--o-text) 22%, transparent); }
.o-otp__box input:hover { border-color: color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-otp__box input:focus, .o-otp:not(:focus-within) .is-active input { border-color: var(--o-brand); translate: 0 -2px; box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 10px 26px -8px color-mix(in srgb, var(--o-accent) 75%, transparent); }
.o-otp:not(:focus-within) .is-active::after { content: ""; position: absolute; inset-inline-start: calc(50% - 1px); inset-block: 18px; width: 2px; border-radius: 2px; background: var(--o-brand); translate: 0 -2px; animation: o-otp-blink 1.1s steps(1) infinite; }
.o-otp__again { color: var(--o-quiet); font-size: 14px; }
.o-otp__again b { color: var(--o-text); font-variant-numeric: tabular-nums; }
.o-otp__go { width: 100%; min-height: 48px; margin-block-start: 6px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-otp__go:hover { transform: translateY(-1px); }
.o-otp__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-otp__change { padding: 8px 12px; color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-otp__change:hover { color: var(--o-text); }
.o-otp__go:focus-visible, .o-otp__change:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-otp-blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .o-otp .is-active::after { animation: none !important; } .o-otp__box input, .o-otp__go { transition: none; } }
@container (max-width: 440px) { .o-otp { padding: 40px 16px; } .o-otp__card { padding: 28px 18px 20px; } .o-otp__boxes { gap: 7px; } .o-otp__box input { height: 54px; font-size: 22px; } }
```
