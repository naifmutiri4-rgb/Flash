# Star rating — تقييم بالنجوم (`star-rating`)

- **Category:** Switches and choices / المفاتيح والاختيارات (`choices`)
- **About (EN):** A star rating input in a glass card: five big stars that fill up to the one you hover, glow when picked and put a word to the score, with a note field and a send button. Use it after delivery to ask for a review.
- **الوصف (AR):** تقييم بالنجوم داخل بطاقة زجاج: خمس نجوم كبيرة تتعبّى لين النجمة اللي تمرّ عليها، وتتوهّج لما تختار، وتعطي الرقم كلمة، ومعها حقل ملاحظة وزر إرسال. استخدمه بعد التوصيل عشان تطلب تقييم.
- **Works with:** salla, zid
- **Goes well with:** `review-card`, `order-history`, `contact-form`

## Prompt (EN)
A star rating form for a home tech store, in a glass card (see-through fill, blur, one-pixel light edge, soft shadow) on a soft coloured backdrop.
Top: a small rounded product picture (a soft lit stage with flat headphones), the question "How are your Sada headphones?" and a quiet line "Delivered 6 Nov".
Middle: five big stars (40px) built on radio inputs (1 to 5), centred. Stars are outlined when empty and filled with the brand colour when on. Hovering a star fills it and every star before it, and that preview wins over the saved choice while the pointer is there. The picked stars carry a soft glow of the brand colour, and the star you just picked pops (scale up and back, 250ms). Under the stars a word for the score changes with the choice using CSS :has, no script: 1 "Not for me", 2 "Could be better", 3 "It's fine", 4 "Really good", 5 "Love it". Show 4 picked.
Below: a text area "Tell other shoppers what you think (optional)" and one filled "Send review" button with a light line on its top edge, lifting on hover and dropping on press.
Everything has a visible focus ring; the arrow keys move between stars because they are radios. On a phone the stars stay 40px and the card fills the width.

## الـ Prompt (AR)
نموذج تقييم بالنجوم لمتجر أجهزة منزلية ذكية، داخل بطاقة زجاج (تعبئة شفافة، ضباب، حافة ضو بعرض بكسل، ظل ناعم) على خلفية ملوّنة ناعمة.
فوق: صورة منتج صغيرة مدوّرة (منصّة مضاءة ناعمة وسماعة مسطّحة)، والسؤال «وش رأيك في سماعة صدى؟» وسطر هادي «وصلت 6 نوفمبر».
في النص: خمس نجوم كبيرة (40px) مبنية على radio (من 1 لـ 5)، في المنتصف. النجوم مفرّغة لما تكون فاضية ومعبّاة بلون الهوية لما تشتغل. المرور على نجمة يعبّيها هي وكل اللي قبلها، وهالمعاينة تغلب الاختيار المحفوظ طول ما الماوس فوقها. النجوم المختارة عليها توهّج ناعم بلون الهوية، والنجمة اللي توك اخترتها تنط (تكبر وترجع، 250ms). تحت النجوم كلمة للتقييم تتغيّر مع الاختيار بـ CSS :has بدون سكربت: 1 «ما عجبتني»، 2 «تبي لها شغل»، 3 «عادية»، 4 «حلوة مرّة»، 5 «حبيتها». ورِّ 4 مختارة.
تحت: مربع نص «قل للمتسوّقين رأيك (لو تبي)» وزر واحد معبّى «أرسل التقييم» فوقه خط ضو، يرتفع وقت المرور وينزل وقت الضغط.
كل شي له حلقة تركيز واضحة؛ والأسهم في الكيبورد تتنقّل بين النجوم لأنها radio. على الجوال النجوم تبقى 40px والبطاقة تاخذ العرض كله.

## Why It Works (EN)
- The stars fill as the pointer moves, so people see their answer before they commit to it.
- A word under the stars ("Really good") turns a number into a feeling, which makes people more careful with the score they give.
- The product's picture and name sit on top, so nobody wonders which order they are rating.

## ليش يشتغل (AR)
- النجوم تتعبّى مع حركة الماوس، فالناس تشوف جوابها قبل ما تثبّته.
- الكلمة تحت النجوم («حلوة مرّة») تحوّل الرقم لإحساس، وهذا يخلّي الناس تدقق في التقييم اللي تعطيه.
- صورة المنتج واسمه فوق، فمحد يتساءل أي طلب يقيّم.

## HTML (AR — RTL)
```html
<div class="o-stars">
  <form class="o-stars__card" action="#">
    <div class="o-stars__head">
      <span class="o-stars__pic" aria-hidden="true"><svg viewBox="0 0 120 120"><path class="o-stars__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-stars__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-stars__d" x="79" y="60" width="27" height="44" rx="13"/></svg></span>
      <div>
        <h3>وش رأيك في سماعة صدى؟</h3>
        <p>وصلت 6 نوفمبر</p>
      </div>
    </div>
    <fieldset class="o-stars__set">
      <legend class="o-stars__hide">تقييمك</legend>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-5" class="o-stars__v5" value="5"><span class="o-stars__hide">5 نجوم</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-4" class="o-stars__v4" value="4" checked><span class="o-stars__hide">4 نجوم</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-3" class="o-stars__v3" value="3"><span class="o-stars__hide">3 نجوم</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-2" class="o-stars__v2" value="2"><span class="o-stars__hide">نجمتين</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-1" class="o-stars__v1" value="1"><span class="o-stars__hide">نجمة وحدة</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
    </fieldset>
    <p class="o-stars__word" aria-hidden="true">
      <span class="o-stars__w o-stars__w--0">اختر نجمة</span>
      <span class="o-stars__w o-stars__w--1">ما عجبتني</span>
      <span class="o-stars__w o-stars__w--2">تبي لها شغل</span>
      <span class="o-stars__w o-stars__w--3">عادية</span>
      <span class="o-stars__w o-stars__w--4">حلوة مرّة</span>
      <span class="o-stars__w o-stars__w--5">حبيتها</span>
    </p>
    <textarea class="o-stars__note" name="o-stars-note" rows="3" aria-label="تقييمك" placeholder="قل للمتسوّقين رأيك (لو تبي)"></textarea>
    <button class="o-stars__send" type="submit">أرسل التقييم</button>
  </form>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-stars">
  <form class="o-stars__card" action="#">
    <div class="o-stars__head">
      <span class="o-stars__pic" aria-hidden="true"><svg viewBox="0 0 120 120"><path class="o-stars__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-stars__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-stars__d" x="79" y="60" width="27" height="44" rx="13"/></svg></span>
      <div>
        <h3>How are your Sada headphones?</h3>
        <p>Delivered 6 Nov</p>
      </div>
    </div>
    <fieldset class="o-stars__set">
      <legend class="o-stars__hide">Your rating</legend>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-5" class="o-stars__v5" value="5"><span class="o-stars__hide">5 stars</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-4" class="o-stars__v4" value="4" checked><span class="o-stars__hide">4 stars</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-3" class="o-stars__v3" value="3"><span class="o-stars__hide">3 stars</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-2" class="o-stars__v2" value="2"><span class="o-stars__hide">2 stars</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
      <label class="o-stars__s"><input type="radio" name="o-stars-rate" id="o-stars-1" class="o-stars__v1" value="1"><span class="o-stars__hide">1 star</span><svg viewBox="0 0 24 24" width="40" height="40" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/></svg></label>
    </fieldset>
    <p class="o-stars__word" aria-hidden="true">
      <span class="o-stars__w o-stars__w--0">Tap a star</span>
      <span class="o-stars__w o-stars__w--1">Not for me</span>
      <span class="o-stars__w o-stars__w--2">Could be better</span>
      <span class="o-stars__w o-stars__w--3">It's fine</span>
      <span class="o-stars__w o-stars__w--4">Really good</span>
      <span class="o-stars__w o-stars__w--5">Love it</span>
    </p>
    <textarea class="o-stars__note" name="o-stars-note" rows="3" aria-label="Your review" placeholder="Tell other shoppers what you think (optional)"></textarea>
    <button class="o-stars__send" type="submit">Send review</button>
  </form>
</div>
```

## CSS
```css
.o-stars { display: grid; grid-template-columns: minmax(0, 440px); justify-content: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-stars__card { display: grid; gap: 14px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-stars__head { display: flex; align-items: center; gap: 14px; }
.o-stars__pic { display: grid; place-items: center; flex: none; width: 56px; height: 56px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 7%, var(--o-surface)) 80%); }
.o-stars__pic svg { width: 36px; height: 36px; }
.o-stars__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-stars__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-stars h3 { font-family: var(--o-font-body); font-size: 16.5px; font-weight: 600; letter-spacing: 0; }
.o-stars__head p { color: var(--o-quiet); font-size: 13.5px; }
.o-stars__hide { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-stars__set { display: flex; flex-direction: row-reverse; justify-content: center; gap: 4px; min-inline-size: 0; margin: 8px 0 0; padding: 0; border: 0; }
.o-stars__s { position: relative; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; color: color-mix(in srgb, var(--o-text) 22%, transparent); cursor: pointer; transition: color 0.15s ease; }
.o-stars__s svg { fill: transparent; stroke: currentColor; transition: fill 0.15s ease, filter 0.2s ease, transform 0.15s ease; }
.o-stars__s input { position: absolute; inset: 0; margin: 0; border-radius: 50%; appearance: none; cursor: pointer; }
.o-stars__s input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 0; }
.o-stars__set .o-stars__s:has(input:checked), .o-stars__set .o-stars__s:has(input:checked) ~ .o-stars__s { color: var(--o-brand); }
.o-stars__set .o-stars__s:has(input:checked) svg, .o-stars__set .o-stars__s:has(input:checked) ~ .o-stars__s svg { fill: currentColor; filter: drop-shadow(0 2px 8px color-mix(in srgb, var(--o-brand) 45%, transparent)); }
.o-stars__set .o-stars__s:has(input:checked) svg { animation: o-stars-pop 0.25s ease; }
@keyframes o-stars-pop { 50% { transform: scale(1.22); } }
.o-stars__set:hover .o-stars__s.o-stars__s { color: color-mix(in srgb, var(--o-text) 22%, transparent); }
.o-stars__set:hover .o-stars__s.o-stars__s svg { fill: transparent; filter: none; }
.o-stars__set .o-stars__s.o-stars__s:hover, .o-stars__set .o-stars__s.o-stars__s:hover ~ .o-stars__s { color: var(--o-brand); }
.o-stars__set .o-stars__s.o-stars__s:hover svg, .o-stars__set .o-stars__s.o-stars__s:hover ~ .o-stars__s svg { fill: currentColor; }
.o-stars__set .o-stars__s.o-stars__s:hover svg { transform: scale(1.1); }
.o-stars__word { min-height: 24px; text-align: center; font-size: 16px; font-weight: 600; }
.o-stars__w { display: none; }
.o-stars__w--0 { display: inline; color: var(--o-quiet); font-weight: 500; }
.o-stars__card:has(.o-stars__set input:checked) .o-stars__w--0 { display: none; }
.o-stars__card:has(.o-stars__v1:checked) .o-stars__w--1, .o-stars__card:has(.o-stars__v2:checked) .o-stars__w--2, .o-stars__card:has(.o-stars__v3:checked) .o-stars__w--3, .o-stars__card:has(.o-stars__v4:checked) .o-stars__w--4, .o-stars__card:has(.o-stars__v5:checked) .o-stars__w--5 { display: inline; }
.o-stars__note { width: 100%; min-height: 88px; padding: 12px 14px; resize: vertical; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); color: var(--o-text); font: inherit; font-size: 15px; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-stars__note::placeholder { color: var(--o-quiet); }
.o-stars__note:focus { outline: 0; border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 16%, transparent); }
.o-stars__send { min-height: 48px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font: inherit; font-size: 15.5px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-stars__send:hover { transform: translateY(-1px); }
.o-stars__send:active { transform: translateY(1px); }
.o-stars__send:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-stars__s, .o-stars__s svg, .o-stars__note, .o-stars__send { transition: none; } .o-stars__set .o-stars__s:has(input:checked) svg { animation: none; } }
@container (max-width: 480px) { .o-stars { padding: 32px 12px; } .o-stars__card { padding: 20px 16px; } .o-stars__set { gap: 0; } }
```
