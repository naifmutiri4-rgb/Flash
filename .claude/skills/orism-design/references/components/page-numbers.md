# Pagination — ترقيم الصفحات (`page-numbers`)

- **Category:** Menus and paths / القوائم والمسارات (`menus`)
- **About (EN):** Page numbers in a glass pill, with a filled marker that slides to the page you pick and a line saying what you are looking at. Use it under a long table or a product grid.
- **الوصف (AR):** أرقام الصفحات في حبّة زجاج، وعلامة معبّاة تنزلق للصفحة اللي تختارها، وسطر يقول وش اللي تشوفه. استخدمه تحت جدول طويل أو شبكة منتجات.
- **Works with:** salla, zid
- **Goes well with:** `data-table`, `product-grid`, `order-history`

## Prompt (EN)
Pagination for a long list of invoices, centred on a soft coloured backdrop. On top, one quiet line: "Showing 21 to 40 of 468 invoices" with the numbers in the text colour.
Under it, a rounded glass pill (see-through fill, blur behind, one-pixel light edge, soft shadow) holding: a round "previous" button with a chevron, page numbers 1 to 5 in 40px circles, a "…", the last page 24, and a round "next" button. Chevrons point the other way in Arabic.
The current page sits on a filled circle in the brand colour (light line on its top edge, soft coloured shadow) that slides to whichever number is picked in about 300ms with a soft ease, instead of jumping. Show page 2 picked. Other numbers have a soft hover background and a clear focus ring.
In a real site the numbers are links with aria-current page inside a nav labelled "Pagination"; for a no-script demo they can be radio buttons styled with :checked and :has(). On a phone the circles grow to 44px, pages 4 and 5 hide, and the pill still fits on one line.

## الـ Prompt (AR)
ترقيم صفحات لقائمة فواتير طويلة، في النص على خلفية ملوّنة ناعمة. فوق، سطر هادي واحد: «تعرض 21 إلى 40 من 468 فاتورة» والأرقام بلون النص.
تحته حبّة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم) فيها: زر «السابق» دائري بسهم، وأرقام الصفحات من 1 لين 5 في دوائر 40px، و«…»، وآخر صفحة 24، وزر «التالي» دائري. الأسهم تأشر للجهة الثانية بالعربي.
الصفحة الحالية فوق دائرة معبّاة بلون الهوية (خط ضو على حافتها العلوية، وظل ملوّن ناعم) تنزلق لأي رقم ينختار في تقريباً 300ms بحركة ناعمة، بدل ما تنط. اعرض الصفحة 2 مختارة. باقي الأرقام لها خلفية ناعمة وقت المرور وحلقة تركيز واضحة.
في الموقع الحقيقي الأرقام روابط مع aria-current page داخل nav اسمها «ترقيم الصفحات»؛ وللعرض بدون سكربت تقدر تكون أزرار radio مصمّمة بـ :checked و:has(). على الجوال الدوائر تكبر لـ 44px، والصفحتين 4 و5 يختفون، والحبّة تبقى في سطر واحد.

## Why It Works (EN)
- The marker slides instead of jumping, so the eye follows it and knows the click landed.
- "21 to 40 of 468 invoices" answers how far along you are better than the numbers alone.
- The first and last pages stay in view with "…" between, so the list is short and the ends are always one tap away.

## ليش يشتغل (AR)
- العلامة تنزلق بدل ما تنط، فالعين تتبعها وتعرف إن الضغطة وصلت.
- «21 إلى 40 من 468 فاتورة» يجاوب وين وصلت أحسن من الأرقام بروحها.
- أول صفحة وآخر صفحة دايماً ظاهرين وبينهم «…»، فالقائمة قصيرة والأطراف على بعد ضغطة.

## HTML (AR — RTL)
```html
<div class="o-pages">
  <p class="o-pages__info">تعرض <b>21</b> إلى <b>40</b> من <b>468</b> فاتورة</p>
  <nav class="o-pages__bar" aria-label="ترقيم الصفحات">
    <a class="o-pages__step" href="#" aria-label="الصفحة السابقة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a>
    <div class="o-pages__track">
      <span class="o-pages__pill" aria-hidden="true"></span>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-1"><label for="o-pages-1">1</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-2" checked><label for="o-pages-2">2</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-3"><label for="o-pages-3">3</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-4"><label class="o-pages__far" for="o-pages-4">4</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-5"><label class="o-pages__far" for="o-pages-5">5</label>
    </div>
    <span class="o-pages__gap" aria-hidden="true">…</span>
    <a class="o-pages__last" href="#">24</a>
    <a class="o-pages__step" href="#" aria-label="الصفحة التالية"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a>
  </nav>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-pages">
  <p class="o-pages__info">Showing <b>21</b> to <b>40</b> of <b>468</b> invoices</p>
  <nav class="o-pages__bar" aria-label="Pagination">
    <a class="o-pages__step" href="#" aria-label="Previous page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a>
    <div class="o-pages__track">
      <span class="o-pages__pill" aria-hidden="true"></span>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-1"><label for="o-pages-1">1</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-2" checked><label for="o-pages-2">2</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-3"><label for="o-pages-3">3</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-4"><label class="o-pages__far" for="o-pages-4">4</label>
      <input class="o-pages__r" type="radio" name="o-pages-at" id="o-pages-5"><label class="o-pages__far" for="o-pages-5">5</label>
    </div>
    <span class="o-pages__gap" aria-hidden="true">…</span>
    <a class="o-pages__last" href="#">24</a>
    <a class="o-pages__step" href="#" aria-label="Next page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a>
  </nav>
</div>
```

## CSS
```css
.o-pages { --o-pages-cell: 40px; display: grid; justify-items: center; gap: 16px; padding: 64px 24px; background: var(--o-backdrop); }
.o-pages__info { color: var(--o-quiet); font-size: 14px; }
.o-pages__info b { color: var(--o-text); font-weight: 600; font-variant-numeric: tabular-nums; }
.o-pages__bar { display: flex; align-items: center; gap: 4px; padding: 5px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-pages__track { position: relative; display: flex; }
.o-pages__r { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.o-pages__bar :where(label, a, .o-pages__gap) { position: relative; z-index: 1; display: grid; place-items: center; width: var(--o-pages-cell); height: var(--o-pages-cell); border-radius: 50%; color: var(--o-quiet); font-size: 14.5px; font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; transition: color 0.25s ease, background-color 0.2s ease, transform 0.15s ease; }
.o-pages__bar :where(label, a):hover { background: color-mix(in srgb, var(--o-text) 7%, transparent); color: var(--o-text); }
.o-pages__bar a:active, .o-pages__bar label:active { transform: scale(0.94); }
.o-pages__gap { cursor: default; }
.o-pages__step { color: var(--o-text); }
.o-pages__bar:dir(rtl) .o-pages__step svg { transform: scaleX(-1); }
.o-pages__r:checked + label { color: var(--o-on-brand); background: none; }
.o-pages__r:focus-visible + label, .o-pages__bar a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-pages__pill { position: absolute; inset-block-start: 0; inset-inline-start: 0; width: var(--o-pages-cell); height: var(--o-pages-cell); border-radius: 50%; background: var(--o-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 30%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 15%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); transition: inset-inline-start 0.3s cubic-bezier(0.3, 0.9, 0.3, 1.1); }
.o-pages__track:has(.o-pages__r:nth-of-type(2):checked) .o-pages__pill { inset-inline-start: var(--o-pages-cell); }
.o-pages__track:has(.o-pages__r:nth-of-type(3):checked) .o-pages__pill { inset-inline-start: calc(var(--o-pages-cell) * 2); }
.o-pages__track:has(.o-pages__r:nth-of-type(4):checked) .o-pages__pill { inset-inline-start: calc(var(--o-pages-cell) * 3); }
.o-pages__track:has(.o-pages__r:nth-of-type(5):checked) .o-pages__pill { inset-inline-start: calc(var(--o-pages-cell) * 4); }
.o-pages__r:checked + label:hover { background: none; color: var(--o-on-brand); }
@media (prefers-reduced-motion: reduce) { .o-pages__pill, .o-pages__bar :where(label, a) { transition: none; } }
@container (max-width: 480px) {
  .o-pages { --o-pages-cell: 44px; padding: 48px 12px; }
  .o-pages__bar { gap: 0; padding: 3px; }
  .o-pages__far { display: none; }
  .o-pages__bar .o-pages__gap { width: 28px; }
}
```
