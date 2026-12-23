# FAQ accordion — أسئلة شائعة (`faq-list`)

- **Category:** FAQ / الأسئلة (`faq`)
- **About (EN):** Questions that open one by one: the plus turns into a cross and the open question lifts off the page in glass, with a small card beside them for anyone still unsure. Use it under pricing, where the last doubts live.
- **الوصف (AR):** أسئلة تنفتح وحدة وحدة: علامة الزائد تصير إكس، والسؤال المفتوح يرتفع عن الصفحة بزجاج، وجنبها بطاقة صغيرة للي باقي عنده سؤال. استخدمه تحت الأسعار، هناك تكون آخر الشكوك.
- **Works with:** salla, zid
- **Goes well with:** `three-plans`, `compare-table`, `small-footer`

## Prompt (EN)
An FAQ section on a soft coloured backdrop, in two columns.
Start column: a small pill label "FAQ", the heading "Questions shops ask before they start", one line under it, and a small glass card: a round avatar with the initials "RA" on a gradient, "Still asking? Reem from the Sijill team answers in about 2 hours", and a button "Chat with Reem".
End column: five questions, each a details and summary pair (no script). Each question is a row with the question in medium weight and a round 32px button holding a plus sign at the end. When a question opens, its plus turns 45 degrees into a cross and fills with the brand colour, and the whole item lifts 2px and becomes a glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) with the answer fading in under the question. Closed items are separated by thin lines. The first question is open. Hover tints a row; a clear focus ring shows on the keyboard.
On a phone the columns stack: heading first, then the help card, then the questions.

## الـ Prompt (AR)
قسم أسئلة شائعة على خلفية ملوّنة ناعمة، في عمودين.
عمود البداية: عنوان صغير في حبّة «أسئلة شائعة»، وعنوان «أسئلة تسألها المتاجر قبل ما تبدأ»، وسطر تحته، وبطاقة زجاج صغيرة: صورة دائرية فيها الحرفين «ر ز» على تدرّج، و«باقي عندك سؤال؟ ريم من فريق سجل ترد خلال ساعتين تقريباً»، وزر «كلّم ريم».
عمود النهاية: خمس أسئلة، كل واحد details وsummary (بدون سكربت). كل سؤال صف فيه السؤال بخط متوسط وزر دائري 32px فيه علامة زائد في آخره. لما ينفتح السؤال تلف علامة الزائد 45 درجة وتصير إكس وتتعبّى بلون الهوية، والسؤال كله يرتفع 2px ويصير بطاقة زجاج (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) والجواب يظهر بتلاشي تحت السؤال. الأسئلة المسكّرة بينها خطوط رفيعة. أول سؤال مفتوح. المرور يلوّن الصف شوي، وحلقة تركيز واضحة تبان مع الكيبورد.
على الجوال العمودين ينرصون: العنوان أول، بعده بطاقة المساعدة، وبعدها الأسئلة.

## Why It Works (EN)
- Only the questions show at first, so a person scans five lines and opens the one that is theirs.
- The open answer rises in glass, so it is clear which question you are reading even on a long list.
- A real person to ask sits beside the list, so a question that isn't there has somewhere to go.

## ليش يشتغل (AR)
- الأسئلة بس هي اللي تبان أول، فالواحد يمر على خمس سطور ويفتح اللي يخصّه.
- الجواب المفتوح يرتفع بزجاج، فواضح أي سؤال تقرأ حتى لو القائمة طويلة.
- جنب القائمة شخص حقيقي تسأله، فالسؤال اللي مو موجود له مكان يروح له.

## HTML (AR — RTL)
```html
<section class="o-faq">
  <div class="o-faq__intro">
    <p class="o-faq__kicker">أسئلة شائعة</p>
    <h2>أسئلة تسألها المتاجر قبل ما تبدأ</h2>
    <p class="o-faq__lead">أجوبة قصيرة عن الفواتير والباقات ونقل متجرك لسجل.</p>
    <div class="o-faq__help">
      <span class="o-faq__avatar" aria-hidden="true">ر ز</span>
      <p><b>باقي عندك سؤال؟</b> ريم من فريق سجل ترد خلال ساعتين تقريباً.</p>
      <a class="o-faq__chat" href="#">كلّم ريم</a>
    </div>
  </div>
  <div class="o-faq__list">
    <details class="o-faq__item" open>
      <summary>هل فواتيري إلكترونية؟<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">إيه. كل فاتورة يطلعها سجل فاتورة إلكترونية ومعها رمز QR، جاهزة لأنظمة الفوترة الإلكترونية في السعودية. ترسلها بالواتساب أو الإيميل بضغطة وحدة.</p>
    </details>
    <details class="o-faq__item">
      <summary>أقدر أنقل عملائي ومخزوني من نظام ثاني؟<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">إيه. ارفع ملف Excel وسجل يرتّب العملاء والمنتجات وكميات المخزون في دقايق.</p>
    </details>
    <details class="o-faq__item">
      <summary>وش يصير لما أغيّر باقتي؟<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">الباقة الجديدة تبدأ على طول، وتدفع الفرق بس للأيام الباقية من الشهر.</p>
    </details>
    <details class="o-faq__item">
      <summary>يشتغل مع أكثر من فرع؟<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">إيه. كل فرع له مخزونه ومبيعاته، والتقرير اليومي يجمعها لك.</p>
    </details>
    <details class="o-faq__item">
      <summary>المحاسب يقدر يشوف الأرقام؟<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">في باقة أعمال المحاسب ياخذ دخول خاص فيه، يشوف الفواتير والتقارير، وما يقدر يغيّر أسعارك.</p>
    </details>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-faq">
  <div class="o-faq__intro">
    <p class="o-faq__kicker">FAQ</p>
    <h2>Questions shops ask before they start</h2>
    <p class="o-faq__lead">Short answers about invoices, plans and moving your shop to Sijill.</p>
    <div class="o-faq__help">
      <span class="o-faq__avatar" aria-hidden="true">RA</span>
      <p><b>Still asking?</b> Reem from the Sijill team answers in about 2 hours.</p>
      <a class="o-faq__chat" href="#">Chat with Reem</a>
    </div>
  </div>
  <div class="o-faq__list">
    <details class="o-faq__item" open>
      <summary>Are my invoices e-invoices?<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">Yes. Every invoice Sijill makes is an e-invoice with its QR code, ready for the Saudi e-invoicing rules. You send it by WhatsApp or email in one tap.</p>
    </details>
    <details class="o-faq__item">
      <summary>Can I bring my customers and stock from another system?<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">Yes. Upload a spreadsheet and Sijill sorts your customers, products and stock counts in a few minutes.</p>
    </details>
    <details class="o-faq__item">
      <summary>What happens when I change plans?<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">The new plan starts right away, and you only pay the difference for the days left in the month.</p>
    </details>
    <details class="o-faq__item">
      <summary>Does it work across several branches?<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">Yes. Each branch has its own stock and sales, and the daily report adds them up for you.</p>
    </details>
    <details class="o-faq__item">
      <summary>Can my accountant see the numbers?<span class="o-faq__plus" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>
      <p class="o-faq__a">On the Business plan your accountant gets their own sign in, sees invoices and reports, and can't change your prices.</p>
    </details>
  </div>
</section>
```

## CSS
```css
.o-faq { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 56px; align-items: start; padding: 80px 48px; background: var(--o-backdrop); }
.o-faq__intro { display: grid; justify-items: start; gap: 16px; }
.o-faq__kicker { padding: 5px 12px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); color: var(--o-quiet); font-size: 13px; font-weight: 600; }
.o-faq h2 { font-size: clamp(28px, 3.8cqw, 40px); text-wrap: balance; }
.o-faq__lead { color: var(--o-quiet); font-size: 16.5px; text-wrap: pretty; }
.o-faq__help { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px 14px; align-items: center; margin-block-start: 12px; padding: 18px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-faq__help p { color: var(--o-quiet); font-size: 14.5px; }
.o-faq__help b { color: var(--o-text); font-weight: 600; }
.o-faq__avatar { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); color: var(--o-on-brand); font-size: 14px; font-weight: 700; box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-surface) 70%, transparent); }
.o-faq__chat { grid-column: 1 / -1; display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-faq__chat:hover { transform: translateY(-1px); }
.o-faq__chat:active { transform: translateY(1px); }
.o-faq__list { display: grid; gap: 6px; }
.o-faq__item { border: 1px solid transparent; border-block-end-color: var(--o-line); border-radius: 0; transition: transform 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, border-radius 0.25s ease; }
.o-faq__item:has(+ .o-faq__item[open]) { border-block-end-color: transparent; }
.o-faq__item summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px; padding: 14px 18px; border-radius: var(--o-radius-m); font-size: 16.5px; font-weight: 600; cursor: pointer; list-style: none; transition: background-color 0.2s ease; }
.o-faq__item summary::-webkit-details-marker { display: none; }
.o-faq__item:not([open]) summary:hover { background: color-mix(in srgb, var(--o-text) 4%, transparent); }
.o-faq__item summary:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-faq__plus { display: grid; flex: none; place-items: center; width: 32px; height: 32px; border: 1px solid var(--o-line); border-radius: 50%; background: var(--o-surface); color: var(--o-text); transition: transform 0.3s cubic-bezier(0.3, 1.3, 0.5, 1), background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease; }
.o-faq__item[open] { transform: translateY(-2px); border-color: var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-faq__item[open] .o-faq__plus { transform: rotate(45deg); border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.o-faq__a { padding: 0 18px 20px; padding-inline-end: 64px; color: var(--o-quiet); font-size: 15.5px; line-height: 1.6; text-wrap: pretty; }
.o-faq__item[open] .o-faq__a { animation: o-faq-in 0.3s ease both; }
@keyframes o-faq-in { from { opacity: 0; transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .o-faq__item, .o-faq__plus, .o-faq__chat, .o-faq__item summary { transition: none; } .o-faq__item[open] .o-faq__a { animation: none; } }
@container (max-width: 820px) {
  .o-faq { grid-template-columns: minmax(0, 1fr); gap: 28px; padding: 56px 16px; }
  .o-faq__help { margin-block-start: 4px; }
  .o-faq__item summary { padding-inline: 14px; font-size: 15.5px; }
  .o-faq__a { padding: 0 14px 18px; }
}
```
