# Feature cards — بطاقات المزايا (`three-reasons`)

- **Category:** Features / المزايا (`features`)
- **About (EN):** Three glass feature cards, each with a lit icon, a short title, one line of why, and a small piece of the product at the bottom that proves it. Use it under a hero to answer "why this one?" in three beats.
- **الوصف (AR):** ثلاث بطاقات مزايا من زجاج، كل وحدة فيها أيقونة عليها ضو، وعنوان قصير، وسطر يقول ليش، وقطعة صغيرة من البرنامج تحت تثبت الكلام. استخدمها تحت الـ Hero عشان تجاوب «ليش هذا بالذات؟» في ثلاث نقاط.
- **Works with:** salla, zid
- **Goes well with:** `hero-split`, `bento-features`, `three-plans`

## Prompt (EN)
A features section for a software product called Sijill, on a soft coloured backdrop.
Centred on top: a small glass pill "Why Sijill" and a heading "Built for the way small shops work".
Then three glass cards in a row (see-through fill, blur behind, one-pixel light edge). Each card: an icon in a rounded square tile filled with a gradient from the brand colour to the accent colour, with a light line on its top edge and a soft coloured shadow, a bold title, one quiet line, and at the bottom a small piece of the product on a slightly darker strip:
"Invoice from your phone": a row with a green dot, "Invoice 2041 sent" and "4 s".
"Arabic and English, both ways": a small two-option switch "عربي / English" with English picked.
"Your accountant, without the back and forth": a round avatar "FA", "Faisal Alharbi" and "Accountant, read only".
On hover a card lifts 2px and a soft light of the accent colour fades in from its top edge.
On a phone the cards stack in one column.

## الـ Prompt (AR)
قسم مزايا لبرنامج اسمه «سجل»، على خلفية ملوّنة ناعمة.
فوق في النص: حبّة زجاج صغيرة «ليش سجل» وعنوان «مصنوع على طريقة شغل المتاجر الصغيرة».
بعدها ثلاث بطاقات زجاج في صف (تعبئة شفافة، ضباب وراها، وحافة ضو بعرض بكسل). في كل بطاقة: أيقونة داخل مربع مدوّر معبّى بتدرّج من لون الهوية للون الـ accent، فوقه خط ضو وتحته ظل ملوّن ناعم، وعنوان عريض، وسطر هادي، وتحت قطعة صغيرة من البرنامج على شريط أغمق شوي:
«فوترة من جوالك»: سطر بنقطة خضرا، و«فاتورة 2041 انرسلت» و«4 ث».
«عربي وإنجليزي، بالاتجاهين»: مفتاح صغير بخيارين «عربي / English» والإنجليزي هو المختار.
«محاسبك، بدون رايح جاي»: صورة دائرية «فح»، و«فيصل الحربي» و«محاسب، اطّلاع بس».
وقت المرور ترتفع البطاقة 2px ويطلع من حافتها العلوية ضو ناعم بلون الـ accent.
على الجوال تنرص البطاقات في عمود واحد.

## Why It Works (EN)
- Three is enough to feel complete and few enough to remember; a fourth reason would push one of these out of people's heads.
- Every card ends in a small real piece of the product, so the claim above it is shown, not just said.
- The cards light up from the top under the pointer, which invites reading one at a time.

## ليش يشتغل (AR)
- ثلاث تكفي عشان تحس إنها كاملة وقليلة عشان تنحفظ؛ السبب الرابع يطلّع واحد من هذي من الراس.
- كل بطاقة تخلص بقطعة حقيقية صغيرة من البرنامج، فالكلام اللي فوقها ينشاف مو بس ينقال.
- البطاقات تضوي من فوق تحت المؤشر، وهذا يشجّع الواحد يقراها وحدة وحدة.

## HTML (AR — RTL)
```html
<section class="o-why">
  <p class="o-why__kicker">ليش سجل</p>
  <h2>مصنوع على طريقة شغل المتاجر الصغيرة</h2>
  <div class="o-why__grid">
    <article class="o-why__card">
      <span class="o-why__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 6.5h4M9.5 11h5M9.5 14.5h3"/></svg></span>
      <h3>فوترة من جوالك</h3>
      <p>سوّ الفاتورة وأرسلها وأنت عند الكاشير في أقل من دقيقة، ومعها رمز الـ QR حقّها.</p>
      <div class="o-why__proof"><i class="o-why__dot"></i><span>فاتورة 2041 انرسلت</span><b>4 ث</b></div>
    </article>
    <article class="o-why__card">
      <span class="o-why__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h9M7.5 3v2M5 5c0 4 3 7 7 8M10 5c-1 4-3 7-6 8"/><path d="m12 21 4.5-10L21 21M13.5 18h6"/></svg></span>
      <h3>عربي وإنجليزي، بالاتجاهين</h3>
      <p>كل فاتورة وتقرير بأي لغة، فعميلك ومحاسبك كل واحد يقرأ بلغته.</p>
      <div class="o-why__proof"><span class="o-why__seg"><span>عربي</span><span class="is-on">English</span></span></div>
    </article>
    <article class="o-why__card">
      <span class="o-why__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="m15.5 10 2 2 4-4"/></svg></span>
      <h3>محاسبك، بدون رايح جاي</h3>
      <p>عطه دخول خاص فيه يشوف الفواتير والتقارير، بدون ما يلمس مبيعاتك.</p>
      <div class="o-why__proof"><i class="o-why__face">فح</i><span><b>فيصل الحربي</b><small>محاسب، اطّلاع بس</small></span></div>
    </article>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-why">
  <p class="o-why__kicker">Why Sijill</p>
  <h2>Built for the way small shops work</h2>
  <div class="o-why__grid">
    <article class="o-why__card">
      <span class="o-why__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 6.5h4M9.5 11h5M9.5 14.5h3"/></svg></span>
      <h3>Invoice from your phone</h3>
      <p>Make and send an invoice at the counter in under a minute, QR code and all.</p>
      <div class="o-why__proof"><i class="o-why__dot"></i><span>Invoice 2041 sent</span><b>4 s</b></div>
    </article>
    <article class="o-why__card">
      <span class="o-why__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h9M7.5 3v2M5 5c0 4 3 7 7 8M10 5c-1 4-3 7-6 8"/><path d="m12 21 4.5-10L21 21M13.5 18h6"/></svg></span>
      <h3>Arabic and English, both ways</h3>
      <p>Every invoice and report in either language, so your customer and your accountant each read their own.</p>
      <div class="o-why__proof"><span class="o-why__seg"><span>عربي</span><span class="is-on">English</span></span></div>
    </article>
    <article class="o-why__card">
      <span class="o-why__icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="m15.5 10 2 2 4-4"/></svg></span>
      <h3>Your accountant, without the back and forth</h3>
      <p>Give them their own sign-in to see invoices and reports, without touching your sales.</p>
      <div class="o-why__proof"><i class="o-why__face">FA</i><span><b>Faisal Alharbi</b><small>Accountant, read only</small></span></div>
    </article>
  </div>
</section>
```

## CSS
```css
.o-why { padding: 80px 40px; background: var(--o-backdrop); text-align: center; }
.o-why__kicker { display: inline-block; padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-why h2 { max-width: 15em; margin: 16px auto 0; font-size: clamp(30px, 4.4cqw, 46px); letter-spacing: -0.03em; text-wrap: balance; }
.o-why h2:dir(rtl) { letter-spacing: 0; line-height: 1.25; }
.o-why__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; max-width: 1000px; margin: 44px auto 0; text-align: start; }
.o-why__card { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 26px 24px 20px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: calc(var(--o-radius-l) + 2px); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transition: transform 0.25s ease; }
.o-why__card::before { content: ""; position: absolute; inset: 0 0 auto; height: 160px; background: radial-gradient(70% 100% at 50% 0%, color-mix(in srgb, var(--o-accent) 30%, transparent), transparent 70%); opacity: 0; transition: opacity 0.3s ease; pointer-events: none; }
.o-why__card:hover { transform: translateY(-2px); }
.o-why__card:hover::before { opacity: 1; }
.o-why__icon { position: relative; display: grid; place-items: center; width: 48px; height: 48px; margin-block-end: 8px; border-radius: 14px; background: linear-gradient(150deg, var(--o-brand) 30%, color-mix(in srgb, var(--o-accent) 65%, var(--o-brand))); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), 0 10px 24px -8px color-mix(in srgb, var(--o-brand) 60%, transparent), 0 0 0 5px color-mix(in srgb, var(--o-brand) 8%, transparent); }
.o-why__card h3 { position: relative; font-size: 19px; text-wrap: balance; }
.o-why__card > p { position: relative; flex: 1; color: var(--o-quiet); font-size: 15px; line-height: 1.55; }
.o-why__proof { position: relative; display: flex; align-items: center; gap: 10px; min-height: 52px; margin-block-start: 10px; padding: 10px 12px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-text) 4%, var(--o-surface)); font-size: 13.5px; }
.o-why__dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--o-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-ok) 22%, transparent); }
.o-why__proof > b { margin-inline-start: auto; color: var(--o-quiet); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.o-why__seg { display: inline-flex; padding: 3px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 8%, transparent); font-size: 13px; font-weight: 600; }
.o-why__seg span { padding: 5px 14px; border-radius: 999px; color: var(--o-quiet); }
.o-why__seg .is-on { background: var(--o-surface); color: var(--o-text); box-shadow: 0 1px 3px color-mix(in srgb, var(--o-text) 18%, transparent); }
.o-why__face { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 12px; font-style: normal; font-weight: 700; }
.o-why__proof > span:not(.o-why__seg) { display: grid; line-height: 1.3; }
.o-why__proof small { color: var(--o-quiet); font-size: 12.5px; }
@media (prefers-reduced-motion: reduce) { .o-why__card, .o-why__card::before { transition: none; } }
@container (max-width: 820px) {
  .o-why { padding: 56px 16px; }
  .o-why__grid { grid-template-columns: minmax(0, 1fr); max-width: 460px; }
}
```
