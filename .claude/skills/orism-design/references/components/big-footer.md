# Footer with columns — فوتر بأعمدة (`big-footer`)

- **Category:** Footers / نهاية الصفحة (`footers`)
- **About (EN):** A full store footer: a glass strip with the three promises buyers care about, the logo with a sign up for new arrivals, three columns of links, and the payment methods at the bottom. Use it at the end of every page of an online store.
- **الوصف (AR):** فوتر متجر كامل: شريط زجاج فيه الوعود الثلاث اللي تهم المشتري، والشعار مع اشتراك لوصول المنتجات الجديدة، وثلاث أعمدة روابط، وطرق الدفع تحت. استخدمه في آخر كل صفحة في المتجر.
- **Works with:** salla, zid
- **Goes well with:** `testimonial-trio`, `accordion-cards`, `newsletter-band`

## Prompt (EN)
A full footer for an online home tech store in Riyadh, on a soft coloured backdrop.
At the top, a glass strip (see-through fill, blur behind, one-pixel light edge) with three promises side by side, each a small icon in a round tile plus two lines: "Same-day delivery" / "In Riyadh, order before 4 pm"; "Returns within 14 days" / "We pick it up from your door"; "Delivery on us" / "On orders over 200 SAR".
Below, four columns. The first, wider: a logo mark and the name "Zawiya", one line about the store, and a small sign up: an email field with a round arrow button inside it, "New arrivals first, once a week". Then three link columns with small quiet headings: Shop (Headphones, Lighting, Power banks, Smart watches, Air purifiers), Help (Track an order, Delivery, Returns, Contact us), Zawiya (About us, Our showroom, Careers, Blog). Links are quiet and turn to the main text colour on hover.
At the bottom, after a thin line: "© 2026 Zawiya, Riyadh" with Privacy and Terms links, and on the end side the payment methods as small text chips with a border (mada, Apple Pay, Visa, Mastercard), not logos.
On a phone the promises stack, the first column goes full width, the link columns sit two by two, and the bottom row stacks.

## الـ Prompt (AR)
فوتر كامل لمتجر أجهزة منزلية أونلاين في الرياض، على خلفية ملوّنة ناعمة.
فوق شريط زجاج (تعبئة شفافة، ضباب وراه، حافة ضو بعرض بكسل) فيه ثلاث وعود جنب بعض، كل واحد أيقونة صغيرة في دائرة وسطرين: «توصيل نفس اليوم» / «في الرياض، اطلب قبل 4 العصر»؛ «استرجاع خلال 14 يوم» / «نستلمه من بابك»؛ «التوصيل علينا» / «للطلبات فوق 200 ر.س».
تحته أربع أعمدة. الأول أعرض: علامة الشعار واسم «زاوية»، وسطر عن المتجر، واشتراك صغير: خانة إيميل داخلها زر دائري بسهم، و«الجديد يوصلك أول، مرة في الأسبوع». بعدها ثلاث أعمدة روابط بعناوين صغيرة هادية: تسوّق (سماعات، إضاءة، شواحن، ساعات ذكية، منقّيات هواء)، مساعدة (تتبّع طلب، التوصيل، الاسترجاع، تواصل معنا)، زاوية (من نحن، المعرض، الوظايف، المدونة). الروابط هادية وتصير بلون النص الرئيسي وقت المرور.
تحت، بعد خط رفيع: «© 2026 زاوية، الرياض» مع روابط الخصوصية والشروط، وفي جهة النهاية طرق الدفع كحبوب نص صغيرة بإطار (مدى، Apple Pay، Visa، Mastercard)، مو شعارات.
على الجوال الوعود تنرص فوق بعض، والعمود الأول ياخذ العرض كامل، وأعمدة الروابط تصير اثنين اثنين، والصف الأخير ينرص.

## Why It Works (EN)
- The delivery, returns and shipping promises sit on top, so the last thing a doubtful buyer reads is a reason to stay.
- Links are grouped by what people come for (shop, help, the store itself), so nobody hunts for "returns".
- The payment methods at the bottom answer "can I pay with mada?" before anyone has to ask.

## ليش يشتغل (AR)
- وعود التوصيل والاسترجاع والشحن فوق، فآخر شي يقرأه المشتري المتردد سبب يخليه يكمل.
- الروابط مقسومة على حسب اللي يجي له الناس (تسوّق، مساعدة، المتجر نفسه)، فمحد يدوّر على «الاسترجاع».
- طرق الدفع تحت تجاوب «أقدر أدفع بمدى؟» قبل ما أحد يسأل.

## HTML (AR — RTL)
```html
<footer class="o-bigfoot">
  <ul class="o-bigfoot__promises">
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></i><span><b>توصيل نفس اليوم</b>في الرياض، اطلب قبل 4 العصر</span></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h11a5 5 0 0 1 0 10H9"/><path d="m8 4-4 4 4 4"/></svg></i><span><b>استرجاع خلال 14 يوم</b>نستلمه من بابك</span></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></i><span><b>التوصيل علينا</b>للطلبات فوق 200 ر.س</span></li>
  </ul>
  <div class="o-bigfoot__main">
    <div class="o-bigfoot__brand">
      <a class="o-bigfoot__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path class="o-bigfoot__mark" d="M8 7v9h9" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>زاوية</b></a>
      <p>أجهزة منزلية وإكسسوارات، منتقاة باليد في الرياض وتوصلك نفس اليوم.</p>
      <form class="o-bigfoot__form" action="#">
        <label for="o-bigfoot-email">الجديد يوصلك أول، مرة في الأسبوع</label>
        <div><input id="o-bigfoot-email" type="email" placeholder="إيميلك"><button type="submit" aria-label="اشترك"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
      </form>
    </div>
    <nav class="o-bigfoot__col" aria-label="تسوّق">
      <h3>تسوّق</h3>
      <ul><li><a href="#">سماعات</a></li><li><a href="#">إضاءة</a></li><li><a href="#">شواحن</a></li><li><a href="#">ساعات ذكية</a></li><li><a href="#">منقّيات هواء</a></li></ul>
    </nav>
    <nav class="o-bigfoot__col" aria-label="مساعدة">
      <h3>مساعدة</h3>
      <ul><li><a href="#">تتبّع طلب</a></li><li><a href="#">التوصيل</a></li><li><a href="#">الاسترجاع</a></li><li><a href="#">تواصل معنا</a></li></ul>
    </nav>
    <nav class="o-bigfoot__col" aria-label="زاوية">
      <h3>زاوية</h3>
      <ul><li><a href="#">من نحن</a></li><li><a href="#">المعرض</a></li><li><a href="#">الوظايف</a></li><li><a href="#">المدونة</a></li></ul>
    </nav>
  </div>
  <div class="o-bigfoot__base">
    <p>© 2026 زاوية، الرياض<a href="#">الخصوصية</a><a href="#">الشروط</a></p>
    <ul class="o-bigfoot__pay" aria-label="طرق الدفع"><li>مدى</li><li>Apple Pay</li><li>Visa</li><li>Mastercard</li></ul>
  </div>
</footer>
```

## HTML (EN — LTR)
```html
<footer class="o-bigfoot">
  <ul class="o-bigfoot__promises">
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></i><span><b>Same-day delivery</b>In Riyadh, order before 4 pm</span></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h11a5 5 0 0 1 0 10H9"/><path d="m8 4-4 4 4 4"/></svg></i><span><b>Returns within 14 days</b>We pick it up from your door</span></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg></i><span><b>Delivery on us</b>On orders over 200 SAR</span></li>
  </ul>
  <div class="o-bigfoot__main">
    <div class="o-bigfoot__brand">
      <a class="o-bigfoot__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path class="o-bigfoot__mark" d="M8 7v9h9" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Zawiya</b></a>
      <p>Home tech and accessories, picked by hand in Riyadh and delivered the same day.</p>
      <form class="o-bigfoot__form" action="#">
        <label for="o-bigfoot-email">New arrivals first, once a week</label>
        <div><input id="o-bigfoot-email" type="email" placeholder="Your email"><button type="submit" aria-label="Sign up"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
      </form>
    </div>
    <nav class="o-bigfoot__col" aria-label="Shop">
      <h3>Shop</h3>
      <ul><li><a href="#">Headphones</a></li><li><a href="#">Lighting</a></li><li><a href="#">Power banks</a></li><li><a href="#">Smart watches</a></li><li><a href="#">Air purifiers</a></li></ul>
    </nav>
    <nav class="o-bigfoot__col" aria-label="Help">
      <h3>Help</h3>
      <ul><li><a href="#">Track an order</a></li><li><a href="#">Delivery</a></li><li><a href="#">Returns</a></li><li><a href="#">Contact us</a></li></ul>
    </nav>
    <nav class="o-bigfoot__col" aria-label="Zawiya">
      <h3>Zawiya</h3>
      <ul><li><a href="#">About us</a></li><li><a href="#">Our showroom</a></li><li><a href="#">Careers</a></li><li><a href="#">Blog</a></li></ul>
    </nav>
  </div>
  <div class="o-bigfoot__base">
    <p>© 2026 Zawiya, Riyadh<a href="#">Privacy</a><a href="#">Terms</a></p>
    <ul class="o-bigfoot__pay" aria-label="Ways to pay"><li>mada</li><li>Apple Pay</li><li>Visa</li><li>Mastercard</li></ul>
  </div>
</footer>
```

## CSS
```css
.o-bigfoot { display: grid; gap: 48px; padding: 32px 40px 28px; background: var(--o-backdrop); }
.o-bigfoot__promises { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-bigfoot__promises li { display: flex; align-items: center; gap: 12px; padding: 12px 14px; }
.o-bigfoot__promises li + li { border-inline-start: 1px solid var(--o-line); }
.o-bigfoot__promises i { display: grid; flex: none; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); }
.o-bigfoot__promises span { display: grid; gap: 2px; color: var(--o-quiet); font-size: 13.5px; }
.o-bigfoot__promises b { color: var(--o-text); font-size: 15px; font-weight: 600; }
.o-bigfoot__main { display: grid; grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); gap: 32px; padding-inline: 8px; }
.o-bigfoot__brand { display: grid; align-content: start; gap: 14px; max-width: 340px; }
.o-bigfoot__logo { display: inline-flex; align-items: center; gap: 10px; justify-self: start; font-family: var(--o-font-head); font-size: 20px; letter-spacing: var(--o-head-track); }
.o-bigfoot__logo b { font-weight: var(--o-head-weight); }
.o-bigfoot__mark { stroke: var(--o-page); }
.o-bigfoot__brand > p { color: var(--o-quiet); font-size: 14.5px; line-height: 1.6; }
.o-bigfoot__form { display: grid; gap: 8px; margin-block-start: 6px; }
.o-bigfoot__form label { font-size: 13.5px; font-weight: 600; }
.o-bigfoot__form div { display: flex; align-items: center; gap: 6px; padding: 4px; padding-inline-start: 16px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-bigfoot__form div:focus-within { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent); }
.o-bigfoot__form input { flex: 1; min-width: 0; min-height: 36px; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 14.5px; outline: none; }
.o-bigfoot__form input::placeholder { color: var(--o-quiet); }
.o-bigfoot__form button { display: grid; flex: none; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--o-brand); color: var(--o-on-brand); cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-bigfoot__form button:dir(rtl) svg { transform: scaleX(-1); }
.o-bigfoot__form button:hover { transform: translateX(2px); }
.o-bigfoot__form button:dir(rtl):hover { transform: translateX(-2px); }
.o-bigfoot__form button:active { transform: scale(0.94); }
.o-bigfoot__col h3 { margin-block-end: 14px; color: var(--o-quiet); font-family: var(--o-font-body); font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
.o-bigfoot__col ul { display: grid; gap: 10px; }
.o-bigfoot__col a { color: color-mix(in srgb, var(--o-text) 78%, var(--o-quiet)); font-size: 14.5px; transition: color 0.2s ease; }
.o-bigfoot__col a:hover { color: var(--o-text); }
.o-bigfoot a:focus-visible, .o-bigfoot button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; border-radius: 4px; }
.o-bigfoot__base { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 8px 0; border-block-start: 1px solid var(--o-line); }
.o-bigfoot__base p { display: flex; flex-wrap: wrap; gap: 6px 20px; color: var(--o-quiet); font-size: 13.5px; }
.o-bigfoot__base p a:hover { color: var(--o-text); }
.o-bigfoot__pay { display: flex; flex-wrap: wrap; gap: 6px; }
.o-bigfoot__pay li { display: grid; place-items: center; min-width: 52px; height: 30px; padding-inline: 10px; border: 1px solid var(--o-line); border-radius: 7px; background: var(--o-surface); color: var(--o-text); font-size: 13px; font-weight: 700; letter-spacing: -0.01em; box-shadow: 0 1px 0 color-mix(in srgb, var(--o-text) 6%, transparent); }
@media (prefers-reduced-motion: reduce) { .o-bigfoot__form button, .o-bigfoot__form div, .o-bigfoot__col a { transition: none; } }
@container (max-width: 820px) {
  .o-bigfoot { gap: 36px; padding: 20px 16px 24px; }
  .o-bigfoot__promises { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .o-bigfoot__promises li + li { border-inline-start: 0; border-block-start: 1px solid var(--o-line); }
  .o-bigfoot__main { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 20px; padding-inline: 4px; }
  .o-bigfoot__brand { grid-column: 1 / -1; max-width: none; }
  .o-bigfoot__base { flex-direction: column; align-items: flex-start; padding-inline: 4px; }
}
```
