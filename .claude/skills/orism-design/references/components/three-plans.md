# Pricing cards — بطاقات الأسعار (`three-plans`)

- **Category:** Pricing / الأسعار (`pricing`)
- **About (EN):** Three plans side by side, the middle one lifted in glass with a metal ring round it. Use it when one plan suits most people and you want them to see it first.
- **الوصف (AR):** ثلاث باقات جنب بعض، والوسطى مرفوعة بزجاج وحولها حلقة معدن. استخدمها لما تكون فيه باقة تناسب أغلب الناس وتبيهم يشوفونها أول.
- **Works with:** salla, zid
- **Goes well with:** `billing-toggle`, `faq-list`

## Prompt (EN)
A pricing section on a soft coloured backdrop: a small pill label "Pricing", a heading "One price, everything your shop needs", one line under it, then three plan cards in a row.
Each card: the plan name, one line on who it is for, the price big and heavy ("49" with "SAR a month" small beside it), a full-width button, then a list of four features, each with a small check icon. The features sit at the same height in all three cards.
The side cards are plain surfaces with a thin border and an outline button. The middle card ("Growth") is taller, made of glass (see-through fill, blur behind, one-pixel light edge), carries a "Most chosen" pill at its top, has a filled button, and wears a 1.5px metal ring: a conic gradient of light and dark that turns slowly with an animated @property angle, and stops when reduced motion is on.
On a phone the cards stack and the middle one comes first.

## الـ Prompt (AR)
قسم أسعار على خلفية ملوّنة ناعمة: عنوان صغير في حبّة «الأسعار»، وعنوان «سعر واحد، وكل اللي يحتاجه متجرك»، وسطر تحته، وبعدها ثلاث بطاقات باقات في صف.
كل بطاقة: اسم الباقة، وسطر لمين هي، والسعر كبير وثقيل («49» وجنبه «ر.س في الشهر» صغير)، وزر بعرض البطاقة، وبعدها قائمة أربع مزايا كل وحدة بعلامة صح صغيرة. المزايا على نفس الارتفاع في البطاقات الثلاث.
البطاقات الجانبية أسطح عادية بحد رفيع وزر بإطار. البطاقة الوسطى («نمو») أطول ومن زجاج (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل)، فوقها حبّة «الأكثر اختياراً»، وزرها معبّى، وحولها حلقة معدن عرضها 1.5px: تدرّج دائري (conic) بين فاتح وغامق يدور على مهل بزاوية @property متحركة، ويوقف لما تكون الحركة مطفية.
على الجوال تنرص البطاقات فوق بعض والوسطى تصير أول وحدة.

## Why It Works (EN)
- The middle card is taller, made of glass and ringed in metal, so the eye lands on it before reading a word.
- Each plan says who it is for in one line, so people pick by their situation, not by squinting at features.
- The lists line up across the three cards, so comparing them is a straight glance from left to right.

## ليش يشتغل (AR)
- البطاقة الوسطى أطول ومن زجاج وحولها حلقة معدن، فالعين تنزل عليها قبل ما تقرأ كلمة.
- كل باقة تقول لمين هي في سطر واحد، فالناس تختار على حسب وضعها مو بالتدقيق في المزايا.
- القوائم على نفس الخط في البطاقات الثلاث، فالمقارنة نظرة وحدة من جهة للثانية.

## HTML (AR — RTL)
```html
<section class="o-plans">
  <p class="o-plans__kicker">الأسعار</p>
  <h2>سعر واحد، وكل اللي يحتاجه متجرك</h2>
  <p class="o-plans__lead">الفواتير والمخزون والمبيعات في مكان واحد. غيّر باقتك متى ما كبر متجرك.</p>
  <div class="o-plans__grid">
    <article class="o-plan">
      <h3>بداية</h3>
      <p class="o-plan__for">لمتجر توه يفتح أبوابه.</p>
      <p class="o-plan__price"><b>49</b><span>ر.س في الشهر</span></p>
      <a class="o-plan__btn" href="#">اختر بداية</a>
      <ul>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>100 فاتورة في الشهر</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>فرع واحد</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>تقرير مبيعات يومي</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>مساعدة بالإيميل</li>
      </ul>
    </article>
    <article class="o-plan o-plan--pick">
      <span class="o-plan__tag">الأكثر اختياراً</span>
      <h3>نمو</h3>
      <p class="o-plan__for">لمتجر عنده فريق وطلبات ثابتة.</p>
      <p class="o-plan__price"><b>129</b><span>ر.س في الشهر</span></p>
      <a class="o-plan__btn" href="#">اختر نمو</a>
      <ul>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>فواتير بلا حد</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>إلى ثلاث فروع</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>تنبيهات المخزون</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>مساعدة بالمحادثة</li>
      </ul>
    </article>
    <article class="o-plan">
      <h3>أعمال</h3>
      <p class="o-plan__for">لأكثر من فرع ومعهم محاسب.</p>
      <p class="o-plan__price"><b>299</b><span>ر.س في الشهر</span></p>
      <a class="o-plan__btn" href="#">اختر أعمال</a>
      <ul>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>كل اللي في نمو</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>فروع بلا حد</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>دخول للمحاسب</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>شخص يعرف متجرك</li>
      </ul>
    </article>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-plans">
  <p class="o-plans__kicker">Pricing</p>
  <h2>One price, everything your shop needs</h2>
  <p class="o-plans__lead">Invoices, stock and sales in one place. Change plans whenever your shop grows.</p>
  <div class="o-plans__grid">
    <article class="o-plan">
      <h3>Starter</h3>
      <p class="o-plan__for">For a shop just opening its doors.</p>
      <p class="o-plan__price"><b>49</b><span>SAR a month</span></p>
      <a class="o-plan__btn" href="#">Choose Starter</a>
      <ul>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>100 invoices a month</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>One branch</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Daily sales report</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Help by email</li>
      </ul>
    </article>
    <article class="o-plan o-plan--pick">
      <span class="o-plan__tag">Most chosen</span>
      <h3>Growth</h3>
      <p class="o-plan__for">For a shop with a team and steady orders.</p>
      <p class="o-plan__price"><b>129</b><span>SAR a month</span></p>
      <a class="o-plan__btn" href="#">Choose Growth</a>
      <ul>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Unlimited invoices</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Up to three branches</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Stock alerts</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Help by chat</li>
      </ul>
    </article>
    <article class="o-plan">
      <h3>Business</h3>
      <p class="o-plan__for">For several branches and an accountant.</p>
      <p class="o-plan__price"><b>299</b><span>SAR a month</span></p>
      <a class="o-plan__btn" href="#">Choose Business</a>
      <ul>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Everything in Growth</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Unlimited branches</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Accountant access</li>
        <li><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>A person who knows your shop</li>
      </ul>
    </article>
  </div>
</section>
```

## CSS
```css
@property --o-plans-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-plans { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-plans__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-plans h2 { max-width: 16em; margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); text-wrap: balance; }
.o-plans__lead { max-width: 34em; margin: 14px auto 0; color: var(--o-quiet); font-size: 17px; }
.o-plans__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; align-items: center; max-width: 980px; margin: 48px auto 0; text-align: start; }
.o-plan { position: relative; display: grid; gap: 10px; padding: 28px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); }
.o-plan h3 { font-size: 19px; }
.o-plan__for { min-height: 3em; color: var(--o-quiet); font-size: 14.5px; }
.o-plan__price { display: flex; align-items: baseline; gap: 8px; margin-block: 4px 6px; }
.o-plan__price b { font-family: var(--o-font-head); font-size: 46px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-plan__price span { color: var(--o-quiet); font-size: 14px; }
.o-plan__btn { display: flex; align-items: center; justify-content: center; min-height: 44px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); font-size: 15px; font-weight: 600; transition: border-color 0.2s ease, transform 0.15s ease; }
.o-plan__btn:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-plan__btn:active { transform: translateY(1px); }
.o-plan__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-plan ul { display: grid; gap: 10px; margin-block-start: 14px; padding-block-start: 18px; border-block-start: 1px solid var(--o-line); font-size: 14.5px; }
.o-plan li { display: flex; align-items: center; gap: 10px; }
.o-plan li i { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); }
.o-plan--pick { padding-block: 40px; border-color: transparent; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-plan--pick::before { content: ""; position: absolute; inset: -1px; padding: 1.5px; border-radius: inherit; background: conic-gradient(from var(--o-plans-a), var(--o-edge), color-mix(in srgb, var(--o-text) 75%, transparent), var(--o-edge), color-mix(in srgb, var(--o-brand) 85%, transparent), var(--o-edge)); -webkit-mask: linear-gradient(var(--o-text) 0 0) content-box, linear-gradient(var(--o-text) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--o-text) 0 0) content-box exclude, linear-gradient(var(--o-text) 0 0); pointer-events: none; animation: o-plans-turn 7s linear infinite; }
@keyframes o-plans-turn { to { --o-plans-a: 360deg; } }
.o-plan--pick .o-plan__btn { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 25%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-plan--pick .o-plan__btn:hover { transform: translateY(-1px); }
.o-plan__tag { position: absolute; z-index: 1; inset-block-start: -13px; inset-inline-start: 50%; translate: -50% 0; padding: 5px 12px; border-radius: 999px; background: var(--o-text); color: var(--o-page); font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.o-plan__tag:dir(rtl) { translate: 50% 0; }
@media (prefers-reduced-motion: reduce) { .o-plan--pick::before { animation: none; } .o-plan__btn { transition: none; } }
@container (max-width: 760px) {
  .o-plans { padding: 56px 18px; }
  .o-plans__grid { grid-template-columns: minmax(0, 1fr); max-width: 420px; gap: 24px; }
  .o-plan--pick { order: -1; padding-block: 32px; }
  .o-plan__for { min-height: 0; }
}
```
