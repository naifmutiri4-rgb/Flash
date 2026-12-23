# Breadcrumbs — مسار التنقّل (Breadcrumbs) (`breadcrumb-trail`)

- **Category:** Menus and paths / القوائم والمسارات (`menus`)
- **About (EN):** A glass pill that shows where a product sits in the store, from home down to the page you are on, with chevrons that turn round in Arabic. Use it at the top of product and category pages.
- **الوصف (AR):** حبّة زجاج توري وين المنتج في المتجر، من الرئيسية لين الصفحة اللي أنت فيها، وأسهمها تنقلب بالعربي. استخدمها فوق صفحات المنتجات والأقسام.
- **Works with:** salla, zid
- **Goes well with:** `top-bar`, `product-buy-box`, `product-grid`

## Prompt (EN)
A breadcrumb trail at the top of a product page in an online home tech store, Zawiya, on a soft coloured backdrop. It sits in a rounded glass pill (see-through fill, blur behind, one-pixel light edge, soft shadow): a home icon link, then "Audio", "Headphones", and last "Sada wireless headphones" as plain bold text with aria-current page. Between steps, small chevron icons that point the other way in Arabic. Each link has a soft rounded hover background and a clear focus ring. The last step has a tiny product mark (a soft circle with a headphones icon) in front of it.
Under the pill, a little of the page for context: the product name as a heading and one quiet line ("449 SAR, same-day delivery in Riyadh").
Use a nav with aria-label "Breadcrumb" and an ordered list. On a phone, "Audio" and "Headphones" fold into one "…" button (44px), and every link is 44px tall.

## الـ Prompt (AR)
مسار تنقّل (breadcrumbs) فوق صفحة منتج في متجر أجهزة منزلية اسمه «زاوية»، على خلفية ملوّنة ناعمة. موجود داخل حبّة زجاج مدوّرة (تعبئة شفافة، ضباب وراها، حافة ضو بعرض بكسل، وظل ناعم): رابط بأيقونة البيت، وبعده «الصوتيات»، و«السماعات»، وآخر شي «سماعة صدى اللاسلكية» نص عريض عادي مع aria-current page. بين الخطوات أيقونات أسهم صغيرة تأشر للجهة الثانية بالعربي. كل رابط له خلفية مدوّرة ناعمة وقت المرور وحلقة تركيز واضحة. وقبل آخر خطوة علامة منتج صغيرة (دائرة ناعمة فيها أيقونة سماعة).
تحت الحبّة شوية من الصفحة للسياق: اسم المنتج كعنوان وسطر هادي واحد («449 ر.س، توصيل نفس اليوم في الرياض»).
استخدم nav لها aria-label «مسار التنقّل» وقائمة مرتبة. على الجوال «الصوتيات» و«السماعات» ينطوون في زر «…» واحد (44px)، وكل رابط طوله 44px.

## Why It Works (EN)
- Each step is a link, so a shopper who landed from a search can climb to "Headphones" and see the rest in one tap.
- The last step is plain bold text, not a link, so "you are here" needs no extra words.
- On a phone the middle steps fold into one "…" button, so the trail never wraps onto two lines or pushes the title down.

## ليش يشتغل (AR)
- كل خطوة رابط، فاللي جاء من البحث يقدر يطلع لـ«السماعات» ويشوف الباقي بضغطة.
- آخر خطوة نص عريض مو رابط، فـ«أنت هنا» ما تحتاج كلام زيادة.
- على الجوال الخطوات اللي في النص تنطوي في زر «…» واحد، فالمسار ما ينكسر على سطرين ولا يدفّ العنوان لتحت.

## HTML (AR — RTL)
```html
<div class="o-crumbs">
  <nav class="o-crumbs__nav" aria-label="مسار التنقّل">
    <ol>
      <li><a class="o-crumbs__home" href="#" aria-label="الرئيسية في زاوية"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z"/></svg></a></li>
      <li class="o-crumbs__more"><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><a href="#" aria-label="خطوات أكثر">…</a></li>
      <li class="o-crumbs__mid"><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><a href="#">الصوتيات</a></li>
      <li class="o-crumbs__mid"><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><a href="#">السماعات</a></li>
      <li><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><span class="o-crumbs__here" aria-current="page"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v5H4zM17 15h3v5h-3z"/></svg></i>سماعة صدى اللاسلكية</span></li>
    </ol>
  </nav>
  <div class="o-crumbs__page">
    <h2>سماعة صدى اللاسلكية</h2>
    <p>449 ر.س، توصيل نفس اليوم في الرياض</p>
  </div>
</div>
```

## HTML (EN — LTR)
```html
<div class="o-crumbs">
  <nav class="o-crumbs__nav" aria-label="Breadcrumb">
    <ol>
      <li><a class="o-crumbs__home" href="#" aria-label="Zawiya home"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z"/></svg></a></li>
      <li class="o-crumbs__more"><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><a href="#" aria-label="More steps">…</a></li>
      <li class="o-crumbs__mid"><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><a href="#">Audio</a></li>
      <li class="o-crumbs__mid"><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><a href="#">Headphones</a></li>
      <li><svg class="o-crumbs__sep" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg><span class="o-crumbs__here" aria-current="page"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v5H4zM17 15h3v5h-3z"/></svg></i>Sada wireless headphones</span></li>
    </ol>
  </nav>
  <div class="o-crumbs__page">
    <h2>Sada wireless headphones</h2>
    <p>449 SAR, same-day delivery in Riyadh</p>
  </div>
</div>
```

## CSS
```css
.o-crumbs { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 28px; padding: 64px 32px; background: var(--o-backdrop); }
.o-crumbs__nav { max-width: 100%; padding: 5px; border: 1px solid var(--o-edge); border-radius: 999px; background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-crumbs__nav ol { display: flex; align-items: center; }
.o-crumbs__nav li { display: flex; align-items: center; min-width: 0; }
.o-crumbs__sep { flex: none; margin-inline: 2px; color: var(--o-quiet); opacity: 0.7; }
.o-crumbs__nav:dir(rtl) .o-crumbs__sep { transform: scaleX(-1); }
.o-crumbs__nav a { display: flex; align-items: center; min-height: 34px; padding: 0 12px; border-radius: 999px; color: var(--o-quiet); font-size: 14px; font-weight: 500; white-space: nowrap; transition: background-color 0.2s ease, color 0.2s ease; }
.o-crumbs__nav a:hover { background: color-mix(in srgb, var(--o-text) 7%, transparent); color: var(--o-text); }
.o-crumbs__nav a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 1px; }
.o-crumbs__home { width: 34px; justify-content: center; padding: 0; }
.o-crumbs__here { display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 34px; padding-inline: 8px 14px; border-radius: 999px; background: var(--o-surface); color: var(--o-text); font-size: 14px; font-weight: 600; box-shadow: 0 1px 2px color-mix(in srgb, var(--o-text) 10%, transparent), inset 0 0 0 1px var(--o-edge); }
.o-crumbs__here i { display: grid; place-items: center; flex: none; width: 22px; height: 22px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); }
.o-crumbs__here { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.o-crumbs__nav li.o-crumbs__more { display: none; }
.o-crumbs__page { display: grid; justify-items: center; gap: 6px; text-align: center; }
.o-crumbs__page h2 { font-size: 30px; text-wrap: balance; }
.o-crumbs__page p { color: var(--o-quiet); font-size: 15px; }
@media (prefers-reduced-motion: reduce) { .o-crumbs__nav a { transition: none; } }
@container (max-width: 520px) {
  .o-crumbs { padding: 48px 12px; gap: 24px; }
  .o-crumbs__nav li.o-crumbs__mid { display: none; }
  .o-crumbs__nav li.o-crumbs__more { display: flex; }
  .o-crumbs__nav a, .o-crumbs__here { min-height: 44px; }
  .o-crumbs__home, .o-crumbs__more a { width: 44px; justify-content: center; padding: 0; }
  .o-crumbs__page h2 { font-size: 24px; }
}
```
