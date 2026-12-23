# Status badges — شارات الحالة (`badges-set`)

- **Category:** Badges and avatars / الشارات والصور الرمزية (`badges`)
- **About (EN):** Four invoice status badges (Paid, Pending, Overdue, Draft), each a soft pill with a dot, where the live ones pulse, shown alone and in a list of invoices. Use them in any table where a row has a state.
- **الوصف (AR):** أربع شارات لحالة الفاتورة (مدفوعة، معلّقة، متأخرة، مسودة)، كل وحدة حبّة ناعمة فيها نقطة، والحالات الحية تنبض، معروضة لحالها وداخل قائمة فواتير. استخدمها في أي جدول صفوفه لها حالة.
- **Works with:** salla, zid
- **Goes well with:** `data-table`, `three-alerts`, `dropdown-menu`

## Prompt (EN)
A set of four status badges for invoices, on a soft coloured backdrop. First the four badges alone in a centred row, then a small rounded glass card (see-through fill, blur behind, one-pixel light edge, soft shadow) listing four invoices that use them.
Each badge is a pill: a 6px dot and a word, the text and dot in a status colour, a soft tint of that colour as the fill and a faint border of it. Paid uses the good-news colour, Pending the heads-up colour, Overdue the problem colour. Draft is quiet grey with a dashed border and a hollow dot. The dots of Pending and Overdue send out a soft ring that grows and fades every 2 seconds, like something live; the pulse stops under reduced motion.
The list rows: invoice number and customer name on two lines (Invoice 2041, Noura Alqahtani), the amount on the end side (1,250 SAR), then the badge. Rows: 2041 Noura Alqahtani 1,250 SAR Paid; 2042 Faisal Alharbi 860 SAR Pending; 2043 Sara Alotaibi 2,400 SAR Overdue; 2044 Khalid Alshehri 315 SAR Draft.
On a phone the amount moves under the name and the badge stays on the end side.

## الـ Prompt (AR)
مجموعة من أربع شارات لحالة الفواتير، على خلفية ملوّنة ناعمة. أول شي الشارات الأربع لحالها في صف بالنص، وبعدها بطاقة زجاج صغيرة مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) فيها أربع فواتير تستخدمها.
كل شارة حبّة: نقطة 6px وكلمة، النص والنقطة بلون الحالة، وتعبئة ناعمة من نفس اللون وإطار خفيف منه. «مدفوعة» بلون الخبر الحلو، و«معلّقة» بلون التنبيه، و«متأخرة» بلون المشكلة. «مسودة» رمادي هادي بإطار متقطّع ونقطة فاضية. نقطة «معلّقة» و«متأخرة» تطلع منها حلقة ناعمة تكبر وتختفي كل ثانيتين، كأنها شي حي؛ والنبض يوقف لما تكون الحركة مطفية.
صفوف القائمة: رقم الفاتورة واسم العميل على سطرين (فاتورة 2041، نورة القحطاني)، والمبلغ في جهة النهاية (1,250 ر.س)، وبعده الشارة. الصفوف: 2041 نورة القحطاني 1,250 ر.س مدفوعة؛ 2042 فيصل الحربي 860 ر.س معلّقة؛ 2043 سارة العتيبي 2,400 ر.س متأخرة؛ 2044 خالد الشهري 315 ر.س مسودة.
على الجوال المبلغ ينزل تحت الاسم والشارة تبقى في جهة النهاية.

## Why It Works (EN)
- Each badge has a word, a colour and a dot, so the state is clear even for someone who can't tell red from green.
- Only Pending and Overdue pulse, because those are the ones still changing and the ones someone has to chase.
- Draft is dashed and grey, so an invoice nobody has sent yet never looks like money on its way.

## ليش يشتغل (AR)
- كل شارة فيها كلمة ولون ونقطة، فالحالة واضحة حتى للي ما يفرّق بين الأحمر والأخضر.
- بس «معلّقة» و«متأخرة» ينبضون، لأنهم الحالات اللي لسّا تتغير واللي أحد لازم يتابعها.
- المسودة بإطار متقطّع ورمادي، فالفاتورة اللي ما انرسلت ما تبان أبداً كأنها فلوس في الطريق.

## HTML (AR — RTL)
```html
<div class="o-badge">
  <div class="o-badge__set">
    <span class="o-badge__b o-badge__b--ok">مدفوعة</span>
    <span class="o-badge__b o-badge__b--warn o-badge__b--live">معلّقة</span>
    <span class="o-badge__b o-badge__b--bad o-badge__b--live">متأخرة</span>
    <span class="o-badge__b o-badge__b--draft">مسودة</span>
  </div>
  <ul class="o-badge__list">
    <li><p><b>فاتورة 2041</b>نورة القحطاني</p><span class="o-badge__amt">1,250 ر.س</span><span class="o-badge__b o-badge__b--ok">مدفوعة</span></li>
    <li><p><b>فاتورة 2042</b>فيصل الحربي</p><span class="o-badge__amt">860 ر.س</span><span class="o-badge__b o-badge__b--warn o-badge__b--live">معلّقة</span></li>
    <li><p><b>فاتورة 2043</b>سارة العتيبي</p><span class="o-badge__amt">2,400 ر.س</span><span class="o-badge__b o-badge__b--bad o-badge__b--live">متأخرة</span></li>
    <li><p><b>فاتورة 2044</b>خالد الشهري</p><span class="o-badge__amt">315 ر.س</span><span class="o-badge__b o-badge__b--draft">مسودة</span></li>
  </ul>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-badge">
  <div class="o-badge__set">
    <span class="o-badge__b o-badge__b--ok">Paid</span>
    <span class="o-badge__b o-badge__b--warn o-badge__b--live">Pending</span>
    <span class="o-badge__b o-badge__b--bad o-badge__b--live">Overdue</span>
    <span class="o-badge__b o-badge__b--draft">Draft</span>
  </div>
  <ul class="o-badge__list">
    <li><p><b>Invoice 2041</b>Noura Alqahtani</p><span class="o-badge__amt">1,250 SAR</span><span class="o-badge__b o-badge__b--ok">Paid</span></li>
    <li><p><b>Invoice 2042</b>Faisal Alharbi</p><span class="o-badge__amt">860 SAR</span><span class="o-badge__b o-badge__b--warn o-badge__b--live">Pending</span></li>
    <li><p><b>Invoice 2043</b>Sara Alotaibi</p><span class="o-badge__amt">2,400 SAR</span><span class="o-badge__b o-badge__b--bad o-badge__b--live">Overdue</span></li>
    <li><p><b>Invoice 2044</b>Khalid Alshehri</p><span class="o-badge__amt">315 SAR</span><span class="o-badge__b o-badge__b--draft">Draft</span></li>
  </ul>
</div>
```

## CSS
```css
.o-badge { display: grid; justify-items: center; gap: 28px; padding: 56px 32px; background: var(--o-backdrop); }
.o-badge__set { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.o-badge__set .o-badge__b { padding: 6px 13px 6px 11px; font-size: 14px; }
.o-badge__set .o-badge__b:dir(rtl) { padding: 6px 11px 6px 13px; }
.o-badge__b { --o-badge-c: var(--o-ok); display: inline-flex; align-items: center; gap: 7px; padding: 4px 10px 4px 9px; border: 1px solid color-mix(in srgb, var(--o-badge-c) 28%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--o-badge-c) 12%, transparent); color: var(--o-badge-c); font-size: 13px; font-weight: 600; line-height: 1.2; white-space: nowrap; }
.o-badge__b:dir(rtl) { padding: 4px 9px 4px 10px; }
.o-badge__b::before { content: ""; flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.o-badge__b--warn { --o-badge-c: var(--o-warn); }
.o-badge__b--bad { --o-badge-c: var(--o-bad); }
.o-badge__b--draft { --o-badge-c: var(--o-quiet); border-style: dashed; border-color: color-mix(in srgb, var(--o-quiet) 50%, transparent); background: color-mix(in srgb, var(--o-text) 4%, transparent); }
.o-badge__b--draft::before { background: none; box-shadow: inset 0 0 0 1.5px currentColor; }
.o-badge__b--live::before { animation: o-badge-pulse 2s ease-out infinite; }
@keyframes o-badge-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--o-badge-c) 55%, transparent); } 70%, 100% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--o-badge-c) 0%, transparent); } }
.o-badge__list { display: grid; width: 100%; max-width: 520px; padding: 6px 20px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-badge__list li { display: grid; grid-template-columns: minmax(0, 1fr) auto 104px; align-items: center; gap: 16px; padding-block: 13px; }
.o-badge__list li + li { border-block-start: 1px solid var(--o-line); }
.o-badge__list p { display: grid; color: var(--o-quiet); font-size: 13.5px; line-height: 1.4; }
.o-badge__list p b { color: var(--o-text); font-size: 14.5px; font-weight: 600; }
.o-badge__amt { font-size: 14.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-badge__list .o-badge__b { justify-self: end; }
@media (prefers-reduced-motion: reduce) { .o-badge__b--live::before { animation: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--o-badge-c) 25%, transparent); } }
@container (max-width: 480px) {
  .o-badge { padding: 40px 12px; gap: 24px; }
  .o-badge__list { padding: 4px 16px; }
  .o-badge__list li { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "who badge" "amt badge"; row-gap: 2px; }
  .o-badge__list p { grid-area: who; }
  .o-badge__amt { grid-area: amt; font-size: 13.5px; }
  .o-badge__list .o-badge__b { grid-area: badge; }
}
```
