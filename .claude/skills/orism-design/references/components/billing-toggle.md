# Pricing with toggle — أسعار شهري وسنوي (`billing-toggle`)

- **Category:** Pricing / الأسعار (`pricing`)
- **About (EN):** Three plans in one glass panel with a monthly and yearly switch: the marker slides, the prices roll to the yearly ones and a note points at the two months people save. Use it when a yearly plan is the deal you want people to take.
- **الوصف (AR):** ثلاث باقات في لوح زجاج واحد ومعها مفتاح شهري وسنوي: المؤشّر يتحرّك، والأسعار تتدحرج للسنوي، وملاحظة تأشّر على الشهرين اللي يوفّرها العميل. استخدمه لما تبي الناس تختار الدفع السنوي.
- **Works with:** salla, zid
- **Goes well with:** `compare-table`, `faq-list`, `three-plans`

## Prompt (EN)
A pricing section on a soft coloured backdrop. At the top: a small pill label "Pricing", the heading "Pay yearly, keep two months", one line under it.
Under the heading, a switch made of two real radio buttons inside a glass pill: "Monthly" and "Yearly". A glass marker with a light top edge slides under the picked option (built with :has() on the section, no script). "Yearly" is picked from the start. Beside the switch, a small curved arrow points at "Yearly" with the note "2 months on us"; the note fades when Monthly is picked.
Then one wide glass panel split into three columns, Starter, Growth and Business. Each column: the plan name, one line on who it is for, a big price, a line saying how it is billed, a full-width button and three short features with small check icons. Monthly prices are 49, 129 and 299 SAR; yearly they show as 41, 108 and 249 SAR a month, billed 490, 1,290 and 2,990 SAR once a year, with the old monthly price crossed out small beside them. When the switch changes, the numbers roll up or down like a counter (a short 300ms move), and the billing line cross-fades.
The middle column has a soft tint, a "Most chosen" pill and a filled button; the others have outline buttons.
On a phone the columns stack inside the panel with a line between them, Growth stays in the middle, and the switch stays centred with the note under it.

## الـ Prompt (AR)
قسم أسعار على خلفية ملوّنة ناعمة. فوق: عنوان صغير في حبّة «الأسعار»، وعنوان «ادفع سنوي، وخلّ لك شهرين»، وسطر تحته.
تحت العنوان مفتاح من زرّين radio حقيقيين داخل حبّة زجاج: «شهري» و«سنوي». مؤشّر زجاج بحافة ضو فوق يتحرّك تحت الخيار المختار (مبني بـ :has() على القسم، بدون سكربت). «سنوي» مختار من البداية. جنب المفتاح سهم صغير منحني يأشّر على «سنوي» ومعه ملاحظة «شهرين علينا»، والملاحظة تخفت لما يختار «شهري».
بعدها لوح زجاج عريض واحد مقسوم ثلاث أعمدة: بداية، نمو، أعمال. كل عمود فيه: اسم الباقة، وسطر لمين هي، وسعر كبير، وسطر يقول كيف ينحسب الدفع، وزر بعرض العمود، وثلاث مزايا قصيرة بعلامة صح صغيرة. الأسعار الشهرية 49 و129 و299 ر.س؛ وبالسنوي تطلع 41 و108 و249 ر.س في الشهر، تندفع 490 و1,290 و2,990 ر.س مرة في السنة، وجنبها السعر الشهري القديم صغير وعليه خط. لما يتغيّر المفتاح تتدحرج الأرقام فوق أو تحت مثل العدّاد (حركة قصيرة 300ms)، وسطر الدفع يتبدّل بتلاشي.
العمود الأوسط فيه لون خفيف وحبّة «الأكثر اختياراً» وزر معبّى، والباقي أزرارها بإطار.
على الجوال تنرص الأعمدة فوق بعض داخل اللوح وبينها خط، ونمو يبقى في النص، والمفتاح يبقى في الوسط والملاحظة تحته.

## Why It Works (EN)
- The yearly side is picked from the start, so the first price anyone reads is the lower one.
- The price rolls instead of jumping, so the eye sees that the number changed and by how much.
- The saving is said as "2 months on us", which people grasp faster than a percentage.

## ليش يشتغل (AR)
- السنوي مختار من البداية، فأول سعر يقرأه الواحد هو الأقل.
- السعر يتدحرج بدل ما ينط، فالعين تلاحظ إن الرقم تغيّر وبكم تغيّر.
- التوفير مكتوب «شهرين علينا»، وهذي أسرع للفهم من نسبة مئوية.

## HTML (AR — RTL)
```html
<section class="o-bill">
  <p class="o-bill__kicker">الأسعار</p>
  <h2>ادفع سنوي، وخلّ لك شهرين</h2>
  <p class="o-bill__lead">كل باقة فيها الفواتير والمخزون وتقرير المبيعات اليومي. غيّر باقتك متى ما تبي.</p>
  <div class="o-bill__switch">
    <div class="o-bill__seg" role="radiogroup" aria-label="فترة الدفع">
      <span class="o-bill__marker" aria-hidden="true"></span>
      <label class="o-bill__opt"><input type="radio" name="o-bill-period" value="1">شهري</label>
      <label class="o-bill__opt"><input class="o-bill__yr" type="radio" name="o-bill-period" value="12" checked>سنوي</label>
    </div>
    <p class="o-bill__note"><svg viewBox="0 0 40 24" width="40" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M38 18C26 21 12 18 5 7"/><path d="M4 13 4.5 6.5 11 8"/></svg>شهرين علينا</p>
  </div>
  <div class="o-bill__panel">
    <article class="o-bill__plan">
      <h3>بداية</h3>
      <p class="o-bill__for">لمتجر توه يفتح أبوابه.</p>
      <p class="o-bill__price"><span class="o-bill__roll"><b>49</b><b>41</b></span><s>49</s><span class="o-bill__unit">ر.س في الشهر</span></p>
      <p class="o-bill__billed"><span class="o-bill__m">يندفع كل شهر</span><span class="o-bill__y">مرة في السنة بـ 490 ر.س</span></p>
      <a class="o-bill__btn" href="#">اختر بداية</a>
      <ul>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>100 فاتورة في الشهر</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>فرع واحد</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>الفوترة الإلكترونية</li>
      </ul>
    </article>
    <article class="o-bill__plan o-bill__plan--pick">
      <span class="o-bill__tag">الأكثر اختياراً</span>
      <h3>نمو</h3>
      <p class="o-bill__for">لمتجر عنده فريق وطلبات ثابتة.</p>
      <p class="o-bill__price"><span class="o-bill__roll"><b>129</b><b>108</b></span><s>129</s><span class="o-bill__unit">ر.س في الشهر</span></p>
      <p class="o-bill__billed"><span class="o-bill__m">يندفع كل شهر</span><span class="o-bill__y">مرة في السنة بـ 1,290 ر.س</span></p>
      <a class="o-bill__btn" href="#">اختر نمو</a>
      <ul>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>فواتير بلا حد</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>إلى ثلاث فروع</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>تنبيهات المخزون</li>
      </ul>
    </article>
    <article class="o-bill__plan">
      <h3>أعمال</h3>
      <p class="o-bill__for">لأكثر من فرع ومعهم محاسب.</p>
      <p class="o-bill__price"><span class="o-bill__roll"><b>299</b><b>249</b></span><s>299</s><span class="o-bill__unit">ر.س في الشهر</span></p>
      <p class="o-bill__billed"><span class="o-bill__m">يندفع كل شهر</span><span class="o-bill__y">مرة في السنة بـ 2,990 ر.س</span></p>
      <a class="o-bill__btn" href="#">اختر أعمال</a>
      <ul>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>فروع بلا حد</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>دخول للمحاسب</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>شخص يعرف متجرك</li>
      </ul>
    </article>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-bill">
  <p class="o-bill__kicker">Pricing</p>
  <h2>Pay yearly, keep two months</h2>
  <p class="o-bill__lead">Every plan has invoices, stock and the daily sales report. Switch plans whenever you like.</p>
  <div class="o-bill__switch">
    <div class="o-bill__seg" role="radiogroup" aria-label="Billing period">
      <span class="o-bill__marker" aria-hidden="true"></span>
      <label class="o-bill__opt"><input type="radio" name="o-bill-period" value="1">Monthly</label>
      <label class="o-bill__opt"><input class="o-bill__yr" type="radio" name="o-bill-period" value="12" checked>Yearly</label>
    </div>
    <p class="o-bill__note"><svg viewBox="0 0 40 24" width="40" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M38 18C26 21 12 18 5 7"/><path d="M4 13 4.5 6.5 11 8"/></svg>2 months on us</p>
  </div>
  <div class="o-bill__panel">
    <article class="o-bill__plan">
      <h3>Starter</h3>
      <p class="o-bill__for">For a shop just opening its doors.</p>
      <p class="o-bill__price"><span class="o-bill__roll"><b>49</b><b>41</b></span><s>49</s><span class="o-bill__unit">SAR a month</span></p>
      <p class="o-bill__billed"><span class="o-bill__m">Billed every month</span><span class="o-bill__y">490 SAR once a year</span></p>
      <a class="o-bill__btn" href="#">Choose Starter</a>
      <ul>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>100 invoices a month</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>One branch</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>E-invoices</li>
      </ul>
    </article>
    <article class="o-bill__plan o-bill__plan--pick">
      <span class="o-bill__tag">Most chosen</span>
      <h3>Growth</h3>
      <p class="o-bill__for">For a shop with a team and steady orders.</p>
      <p class="o-bill__price"><span class="o-bill__roll"><b>129</b><b>108</b></span><s>129</s><span class="o-bill__unit">SAR a month</span></p>
      <p class="o-bill__billed"><span class="o-bill__m">Billed every month</span><span class="o-bill__y">1,290 SAR once a year</span></p>
      <a class="o-bill__btn" href="#">Choose Growth</a>
      <ul>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Unlimited invoices</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Up to three branches</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Stock alerts</li>
      </ul>
    </article>
    <article class="o-bill__plan">
      <h3>Business</h3>
      <p class="o-bill__for">For several branches and an accountant.</p>
      <p class="o-bill__price"><span class="o-bill__roll"><b>299</b><b>249</b></span><s>299</s><span class="o-bill__unit">SAR a month</span></p>
      <p class="o-bill__billed"><span class="o-bill__m">Billed every month</span><span class="o-bill__y">2,990 SAR once a year</span></p>
      <a class="o-bill__btn" href="#">Choose Business</a>
      <ul>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Unlimited branches</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Accountant access</li>
        <li><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>A person who knows your shop</li>
      </ul>
    </article>
  </div>
</section>
```

## CSS
```css
.o-bill { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-bill__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-bill h2 { max-width: 15em; margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); text-wrap: balance; }
.o-bill__lead { max-width: 34em; margin: 14px auto 0; color: var(--o-quiet); font-size: 17px; text-wrap: pretty; }
.o-bill__switch { position: relative; display: inline-flex; align-items: center; margin-block-start: 32px; }
.o-bill__seg { position: relative; display: grid; grid-template-columns: 1fr 1fr; padding: 4px; border: 1px solid var(--o-edge); border-radius: 999px; background: color-mix(in srgb, var(--o-surface) 45%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 2px color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-bill__marker { position: absolute; inset-block: 4px; inset-inline-start: 4px; width: calc(50% - 4px); border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-surface); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 80%, transparent), 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent), 0 6px 16px -8px color-mix(in srgb, var(--o-text) 35%, transparent); transition: inset-inline-start 0.3s cubic-bezier(0.3, 1.3, 0.5, 1); }
.o-bill:has(.o-bill__yr:checked) .o-bill__marker { inset-inline-start: 50%; }
.o-bill__opt { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; min-width: 112px; min-height: 40px; padding-inline: 20px; border-radius: 999px; color: var(--o-quiet); font-size: 15px; font-weight: 600; cursor: pointer; transition: color 0.2s ease; }
.o-bill__opt input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-bill__opt:has(:checked) { color: var(--o-text); }
.o-bill__opt:hover { color: var(--o-text); }
.o-bill__opt:has(:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-bill__note { position: absolute; inset-inline-start: calc(100% + 10px); inset-block-start: -14px; display: flex; align-items: flex-end; gap: 4px; color: var(--o-text); font-size: 14px; font-weight: 600; white-space: nowrap; transition: opacity 0.25s ease; }
.o-bill__note svg { flex: none; color: var(--o-quiet); }
.o-bill__note:dir(rtl) svg { transform: scaleX(-1); }
.o-bill:not(:has(.o-bill__yr:checked)) .o-bill__note { opacity: 0.4; }
.o-bill__panel { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 980px; margin: 44px auto 0; padding: 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); text-align: start; }
.o-bill__plan { position: relative; display: grid; align-content: start; gap: 10px; padding: 28px 26px; }
.o-bill__plan + .o-bill__plan { border-inline-start: 1px solid var(--o-line); }
.o-bill__plan--pick { border-radius: calc(var(--o-radius-l) - 6px); background: color-mix(in srgb, var(--o-surface) 72%, transparent); box-shadow: 0 0 0 1px var(--o-line), 0 10px 30px -14px color-mix(in srgb, var(--o-text) 35%, transparent); }
.o-bill__plan--pick, .o-bill__plan--pick + .o-bill__plan { border-inline-start-color: transparent; }
.o-bill__plan h3 { font-size: 19px; }
.o-bill__for { min-height: 3em; color: var(--o-quiet); font-size: 14.5px; }
.o-bill__price { display: flex; align-items: baseline; gap: 8px; margin-block-start: 4px; }
.o-bill__roll { display: inline-grid; height: 1.05em; overflow: clip; font-family: var(--o-font-head); font-size: 46px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1.05; font-variant-numeric: tabular-nums; }
.o-bill__roll b { display: block; height: 1.05em; font-weight: inherit; transition: transform 0.3s cubic-bezier(0.3, 1.2, 0.5, 1); }
.o-bill:has(.o-bill__yr:checked) .o-bill__roll b { transform: translateY(-100%); }
.o-bill__price s { display: none; color: var(--o-quiet); font-size: 15px; }
.o-bill:has(.o-bill__yr:checked) .o-bill__price s { display: inline; }
.o-bill__unit { color: var(--o-quiet); font-size: 14px; }
.o-bill__billed { display: grid; color: var(--o-quiet); font-size: 13.5px; }
.o-bill__billed span { grid-area: 1 / 1; transition: opacity 0.25s ease; }
.o-bill__y, .o-bill:has(.o-bill__yr:checked) .o-bill__m { opacity: 0; }
.o-bill:has(.o-bill__yr:checked) .o-bill__y { opacity: 1; }
.o-bill__btn { display: flex; align-items: center; justify-content: center; min-height: 44px; margin-block-start: 8px; border: 1px solid var(--o-line); border-radius: var(--o-radius-btn); background: var(--o-surface); font-size: 15px; font-weight: 600; transition: border-color 0.2s ease, transform 0.15s ease, box-shadow 0.15s ease; }
.o-bill__btn:hover { border-color: color-mix(in srgb, var(--o-text) 45%, var(--o-line)); }
.o-bill__btn:active { transform: translateY(1px); }
.o-bill__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-bill__plan--pick .o-bill__btn { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-bill__plan--pick .o-bill__btn:hover { transform: translateY(-1px); }
.o-bill__plan ul { display: grid; gap: 9px; margin-block-start: 12px; font-size: 14.5px; }
.o-bill__plan li { display: flex; align-items: center; gap: 10px; }
.o-bill__plan li svg { flex: none; color: var(--o-quiet); }
.o-bill__plan--pick li svg { color: var(--o-text); }
.o-bill__tag { position: absolute; inset-block-start: 28px; inset-inline-end: 22px; padding: 4px 10px; border-radius: 999px; background: var(--o-text); color: var(--o-page); font-size: 12.5px; font-weight: 600; }
@media (prefers-reduced-motion: reduce) { .o-bill__marker, .o-bill__roll b, .o-bill__billed span, .o-bill__note, .o-bill__btn, .o-bill__opt { transition: none; } }
@container (max-width: 820px) {
  .o-bill { padding: 56px 18px; }
  .o-bill__switch { flex-direction: column; gap: 10px; }
  .o-bill__note { position: static; align-items: center; }
  .o-bill__note svg { display: none; }
  .o-bill__panel { grid-template-columns: minmax(0, 1fr); max-width: 440px; margin-block-start: 28px; }
  .o-bill__plan + .o-bill__plan { border-inline-start: 0; border-block-start: 1px solid var(--o-line); }
  .o-bill__plan--pick, .o-bill__plan--pick + .o-bill__plan { border-block-start-color: transparent; }
  .o-bill__for { min-height: 0; }
}
```
