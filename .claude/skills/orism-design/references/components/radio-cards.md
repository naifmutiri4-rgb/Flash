# Radio cards — بطاقات اختيار (`radio-cards`)

- **Category:** Switches and choices / المفاتيح والاختيارات (`choices`)
- **About (EN):** Three choices as cards, each with an icon, a short promise and a price; the picked one lights its border with a glow and fills its dot. Use it where a choice needs a line of detail, like delivery, a plan or a payment method.
- **الوصف (AR):** ثلاث خيارات على شكل بطاقات، لكل وحدة أيقونة ووعد قصير وسعر؛ والمختارة يضوي حدّها بتوهّج وتتعبّى نقطتها. استخدمها لما يحتاج الخيار سطر تفاصيل، مثل التوصيل أو الباقة أو طريقة الدفع.
- **Works with:** salla, zid
- **Goes well with:** `checkout-steps`, `order-summary`, `shipping-bar`

## Prompt (EN)
A delivery choice at checkout, on a soft coloured backdrop. A heading "How should we deliver?" and a quiet line "Your order is 449 SAR, so standard delivery is on us."
Three cards in a row, each a real radio button wrapped in a label, all the same height: an icon tile at the top start, a round radio dot at the top end, then the option name in semibold, one quiet line, and the price at the bottom.
"Same day / Order before 2pm in Riyadh, at your door tonight / 25 SAR" (a lightning icon).
"Standard / 2 to 4 days anywhere in Saudi Arabia / On us" (a truck icon), picked.
"Pick up / From our Olaya store, ready in 2 hours / On us" (a store icon).
Cards are surfaces with a thin border and rounded corners; on hover the border darkens and the card lifts 1px. The picked card takes a faint brand tint, its 1.5px border is a gradient from the brand colour to the accent colour, it has a soft glow of the accent colour under it, its dot fills with the brand colour with a ring around it, and its icon tile takes the brand tint. The change takes about 200ms. Focus shows a clear ring.
No script: :checked and :has(). On a phone the cards stack into a list, each card a row with the price at the end.

## الـ Prompt (AR)
اختيار التوصيل في صفحة الدفع، على خلفية ملوّنة ناعمة. عنوان «كيف نوصّل طلبك؟» وسطر هادي «طلبك 449 ر.س، فالتوصيل العادي علينا».
ثلاث بطاقات في صف، كل وحدة زر radio حقيقي داخل label، وكلها بنفس الارتفاع: مربع أيقونة فوق في جهة البداية، ونقطة اختيار دائرية فوق في جهة النهاية، وبعدها اسم الخيار بخط شبه عريض، وسطر هادي، والسعر تحت.
«نفس اليوم / اطلب قبل 2 الظهر في الرياض، ويوصلك الليلة / 25 ر.س» (أيقونة برق).
«عادي / من 2 إلى 4 أيام في أي مكان بالسعودية / علينا» (أيقونة شاحنة)، مختارة.
«استلام / من فرعنا في العليا، جاهز خلال ساعتين / علينا» (أيقونة متجر).
البطاقات أسطح بحد رفيع وزوايا مدوّرة؛ وقت المرور يغمق الحد وترتفع البطاقة 1px. البطاقة المختارة تاخذ لون هوية خفيف، حدّها 1.5px تدرّج من لون الهوية للون الثاني، وتحتها توهّج ناعم باللون الثاني، ونقطتها تتعبّى بلون الهوية وحولها حلقة، ومربع الأيقونة ياخذ لون الهوية الخفيف. التغيير ياخذ حوالي 200ms. التركيز يبيّن حلقة واضحة.
بدون سكربت: :checked و:has(). على الجوال تنرص البطاقات كقائمة، كل بطاقة سطر والسعر في نهايته.

## Why It Works (EN)
- The whole card is the button, so the target is big and easy to hit on a phone.
- Each card answers "when" and "how much" in the same places, so comparing them is one glance across.
- The picked card changes in three ways at once (lit border, filled dot, tinted icon), so the choice is clear even in black and white.

## ليش يشتغل (AR)
- البطاقة كلها هي الزر، فالهدف كبير وسهل تضغطه على الجوال.
- كل بطاقة تجاوب «متى» و«بكم» في نفس الأماكن، فالمقارنة نظرة وحدة.
- البطاقة المختارة تتغيّر بثلاث طرق مع بعض (حد مضيء، نقطة معبّاة، أيقونة ملوّنة)، فالاختيار واضح حتى بالأبيض والأسود.

## HTML (AR — RTL)
```html
<div class="o-rcard">
  <fieldset class="o-rcard__set">
    <legend><b>كيف نوصّل طلبك؟</b><span>طلبك 449 ر.س، فالتوصيل العادي علينا.</span></legend>
    <div class="o-rcard__grid">
      <label class="o-rcard__c">
        <input type="radio" name="o-rcard-ship">
        <span class="o-rcard__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/></svg></span>
        <span class="o-rcard__txt"><b>نفس اليوم</b><small>اطلب قبل 2 الظهر في الرياض، ويوصلك الليلة</small></span>
        <span class="o-rcard__price">25 ر.س</span>
      </label>
      <label class="o-rcard__c">
        <input type="radio" name="o-rcard-ship" checked>
        <span class="o-rcard__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5h11v9.5h-11zM13.5 10h4l3.5 3.5V16h-7.5"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg></span>
        <span class="o-rcard__txt"><b>عادي</b><small>من 2 إلى 4 أيام في أي مكان بالسعودية</small></span>
        <span class="o-rcard__price">علينا</span>
      </label>
      <label class="o-rcard__c">
        <input type="radio" name="o-rcard-ship">
        <span class="o-rcard__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span>
        <span class="o-rcard__txt"><b>استلام</b><small>من فرعنا في العليا، جاهز خلال ساعتين</small></span>
        <span class="o-rcard__price">علينا</span>
      </label>
    </div>
  </fieldset>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-rcard">
  <fieldset class="o-rcard__set">
    <legend><b>How should we deliver?</b><span>Your order is 449 SAR, so standard delivery is on us.</span></legend>
    <div class="o-rcard__grid">
      <label class="o-rcard__c">
        <input type="radio" name="o-rcard-ship">
        <span class="o-rcard__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/></svg></span>
        <span class="o-rcard__txt"><b>Same day</b><small>Order before 2pm in Riyadh, at your door tonight</small></span>
        <span class="o-rcard__price">25 SAR</span>
      </label>
      <label class="o-rcard__c">
        <input type="radio" name="o-rcard-ship" checked>
        <span class="o-rcard__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5h11v9.5h-11zM13.5 10h4l3.5 3.5V16h-7.5"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg></span>
        <span class="o-rcard__txt"><b>Standard</b><small>2 to 4 days anywhere in Saudi Arabia</small></span>
        <span class="o-rcard__price">On us</span>
      </label>
      <label class="o-rcard__c">
        <input type="radio" name="o-rcard-ship">
        <span class="o-rcard__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M10 20v-5h4v5"/></svg></span>
        <span class="o-rcard__txt"><b>Pick up</b><small>From our Olaya store, ready in 2 hours</small></span>
        <span class="o-rcard__price">On us</span>
      </label>
    </div>
  </fieldset>
</div>
```

## CSS
```css
.o-rcard { padding: 56px 32px; background: var(--o-backdrop); }
.o-rcard__set { max-width: 680px; margin: 0 auto; padding: 0; border: 0; }
.o-rcard__set legend { display: grid; gap: 4px; margin-block-end: 20px; padding: 0; }
.o-rcard__set legend b { font-family: var(--o-font-head); font-size: 24px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-rcard__set legend span { color: var(--o-quiet); font-size: 14.5px; }
.o-rcard__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.o-rcard__c { position: relative; display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto 1fr auto; gap: 14px 8px; padding: 18px; border: 1.5px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); cursor: pointer; transition: border-color 0.2s ease, transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease; }
.o-rcard__c:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); transform: translateY(-1px); }
.o-rcard__ico { display: grid; place-items: center; width: 40px; height: 40px; border-radius: var(--o-radius-s); background: color-mix(in srgb, var(--o-text) 6%, transparent); color: var(--o-quiet); transition: background-color 0.2s ease, color 0.2s ease; }
.o-rcard__c input { grid-column: 2; grid-row: 1; align-self: start; width: 22px; height: 22px; margin: 0; border: 2px solid color-mix(in srgb, var(--o-text) 30%, transparent); border-radius: 50%; background: var(--o-surface); cursor: pointer; -webkit-appearance: none; appearance: none; transition: border-color 0.2s ease, box-shadow 0.2s ease, border-width 0.2s ease; }
.o-rcard__c input:checked { border: 6px solid var(--o-brand); background: var(--o-on-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent); }
.o-rcard__c input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-rcard__ico { grid-column: 1; grid-row: 1; }
.o-rcard__txt { display: grid; grid-column: 1 / -1; gap: 4px; align-content: start; }
.o-rcard__txt b { font-size: 16px; font-weight: 600; }
.o-rcard__txt small { color: var(--o-quiet); font-size: 13.5px; line-height: 1.45; }
.o-rcard__price { grid-column: 1 / -1; padding-block-start: 12px; border-block-start: 1px solid var(--o-line); font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
.o-rcard__c:has(:checked) { border-color: transparent; background: linear-gradient(color-mix(in srgb, var(--o-brand) 4%, var(--o-surface)), color-mix(in srgb, var(--o-brand) 4%, var(--o-surface))) padding-box, linear-gradient(135deg, var(--o-brand), var(--o-accent)) border-box; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 14px 32px -14px color-mix(in srgb, var(--o-accent) 85%, transparent), 0 0 0 4px color-mix(in srgb, var(--o-brand) 8%, transparent); }
.o-rcard__c:has(:checked) .o-rcard__ico { background: var(--o-soft); color: var(--o-brand); }
.o-rcard__c:has(:checked) .o-rcard__price { border-color: var(--o-edge); }
@media (prefers-reduced-motion: reduce) { .o-rcard__c, .o-rcard__ico, .o-rcard__c input { transition: none; } }
@container (max-width: 640px) {
  .o-rcard { padding: 40px 16px; }
  .o-rcard__grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .o-rcard__c { grid-template-columns: auto 1fr auto; grid-template-rows: auto; align-items: center; gap: 12px; padding: 14px; }
  .o-rcard__c input { grid-column: 1; grid-row: 1; align-self: center; }
  .o-rcard__ico { display: none; }
  .o-rcard__txt { grid-column: 2; grid-row: 1; }
  .o-rcard__price { grid-column: 3; grid-row: 1; padding: 0; border: 0; white-space: nowrap; }
}
```
