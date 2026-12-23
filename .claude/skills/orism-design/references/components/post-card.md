# Blog cards — بطاقات المدونة (`post-card`)

- **Category:** Cards / البطاقات (`cards`)
- **About (EN):** Three article cards with covers drawn in CSS (a glass report, an invoice, a stock alert floating on a gradient), a topic, the reading time, the title, a line of summary and the author. Use it for a blog, a help centre or "latest updates".
- **الوصف (AR):** ثلاث بطاقات مقالات أغلفتها مرسومة بالـ CSS (تقرير زجاج، فاتورة، تنبيه مخزون طايرين على تدرّج)، ومعها الموضوع، ووقت القراءة، والعنوان، وسطر ملخّص، والكاتب. استخدمها للمدونة أو مركز المساعدة أو «آخر التحديثات».
- **Works with:** salla, zid
- **Goes well with:** `newsletter-band`, `profile-card`, `small-footer`

## Prompt (EN)
A blog section on a soft coloured backdrop. A heading row: "From the Sijill blog" on the start side and a quiet "All posts" link with an arrow on the end side (the arrow points the other way in Arabic).
Below, three article cards in a row. Each card is one link: a cover on top (16 by 10, rounded, filled with a gradient from the brand colour to the accent colour), and on the cover a small object drawn in HTML and CSS floating in a frosted card: a daily sales report with five bars, an invoice "Invoice 2041" with a QR block and a "Paid" pill, and a stock alert "Low stock: Sada headphones, 3 left". Under the cover: a topic pill and "6 min read", the title (two lines at most), one line of summary, and the author: a small round avatar with initials, the name and the date.
On hover the card lifts 4px, its shadow grows, and the object on the cover scales up a little. A clear focus ring shows on the keyboard.
On a phone the cards stack in one column.

## الـ Prompt (AR)
قسم مدونة على خلفية ملوّنة ناعمة. صف عنوان: «من مدونة سجل» في جهة البداية، ورابط هادي «كل المقالات» بسهم في جهة النهاية (السهم يأشّر للجهة الثانية بالعربي).
تحته ثلاث بطاقات مقالات في صف. كل بطاقة رابط واحد: غلاف فوق (16 في 10، مدوّر، معبّى بتدرّج من لون الهوية للون الثاني)، وعلى الغلاف شي صغير مرسوم بالـ HTML والـ CSS طاير داخل بطاقة مطفية: تقرير مبيعات يومي بخمس أعمدة، وفاتورة «فاتورة 2041» فيها مربع QR وحبّة «مدفوعة»، وتنبيه مخزون «مخزون قليل: سماعة صدى، باقي 3». تحت الغلاف: حبّة الموضوع و«قراءة 6 دقايق»، والعنوان (سطرين بالكثير)، وسطر ملخّص، والكاتب: صورة دائرية صغيرة بالحروف الأولى، والاسم، والتاريخ.
وقت المرور ترتفع البطاقة 4px ويكبر ظلها، والشي اللي على الغلاف يكبر شوي. وحلقة تركيز واضحة تبان مع الكيبورد.
على الجوال البطاقات تنرص في عمود واحد.

## Why It Works (EN)
- Each cover shows the thing the article is about, so the picture works as a second title and nothing needs a stock photo.
- The reading time sits next to the topic, so people pick an article by how much time they have.
- The whole card is one link and lifts on hover, so it is an easy target on a phone and clearly pressable on a computer.

## ليش يشتغل (AR)
- كل غلاف يوري الشي اللي يتكلم عنه المقال، فالصورة تشتغل كعنوان ثاني وما نحتاج صور جاهزة.
- وقت القراءة جنب الموضوع، فالواحد يختار المقال على حسب وقته.
- البطاقة كلها رابط واحد وترتفع وقت المرور، فسهل تنضغط على الجوال وواضح إنها تنضغط على الكمبيوتر.

## HTML (AR — RTL)
```html
<section class="o-posts">
  <div class="o-posts__head">
    <h2>من مدونة سجل</h2>
    <a class="o-posts__all" href="#">كل المقالات<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="o-posts__grid">
    <a class="o-post" href="#">
      <div class="o-post__cover" aria-hidden="true">
        <div class="o-post__obj o-post__report"><small>مبيعات اليوم</small><b>12,400 ر.س</b><span class="o-post__bars"><i></i><i></i><i></i><i></i><i></i></span></div>
      </div>
      <p class="o-post__meta"><span>أدلّة</span>قراءة 6 دقايق</p>
      <h3>قفّل يومك في دقيقتين، مو أربعين</h3>
      <p class="o-post__sum">التقرير اليومي، تجهّزه مرة وحدة، ويحسب لك كل فرع.</p>
      <p class="o-post__by"><span class="o-post__av">س ع</span><b>سارة العتيبي</b><time>10 نوفمبر 2026</time></p>
    </a>
    <a class="o-post" href="#">
      <div class="o-post__cover o-post__cover--2" aria-hidden="true">
        <div class="o-post__obj o-post__invoice"><span><b>فاتورة 2041</b><small>نورة القحطاني</small></span><svg viewBox="0 0 7 7" width="34" height="34" fill="currentColor"><path d="M0 0h3v3H0zM4 0h3v3H4zM0 4h3v3H0zM4 4h1v1H4zM6 4h1v1H6zM5 5h1v1H5zM4 6h1v1H4zM6 6h1v1H6z"/></svg><em>مدفوعة</em></div>
      </div>
      <p class="o-post__meta"><span>الفوترة الإلكترونية</span>قراءة 4 دقايق</p>
      <h3>الفوترة الإلكترونية، مشروحة لصاحب المحل</h3>
      <p class="o-post__sum">وش يدخل في كل فاتورة، ووش يعبّيه سجل عنك.</p>
      <p class="o-post__by"><span class="o-post__av o-post__av--2">ف ح</span><b>فيصل الحربي</b><time>6 نوفمبر 2026</time></p>
    </a>
    <a class="o-post" href="#">
      <div class="o-post__cover o-post__cover--3" aria-hidden="true">
        <div class="o-post__obj o-post__alert"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg></i><span><b>مخزون قليل</b><small>سماعة صدى، باقي 3</small></span></div>
      </div>
      <p class="o-post__meta"><span>المخزون</span>قراءة 5 دقايق</p>
      <h3>تنبيهات مخزون تنبّهك قبل ما يفضى الرف</h3>
      <p class="o-post__sum">حدّد رقم لكل منتج، وسجل يرسل لك أول ما توصله.</p>
      <p class="o-post__by"><span class="o-post__av o-post__av--3">خ ش</span><b>خالد الشهري</b><time>2 نوفمبر 2026</time></p>
    </a>
  </div>
</section>
```

## HTML (EN — LTR)
```html
<section class="o-posts">
  <div class="o-posts__head">
    <h2>From the Sijill blog</h2>
    <a class="o-posts__all" href="#">All posts<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
  <div class="o-posts__grid">
    <a class="o-post" href="#">
      <div class="o-post__cover" aria-hidden="true">
        <div class="o-post__obj o-post__report"><small>Today's sales</small><b>12,400 SAR</b><span class="o-post__bars"><i></i><i></i><i></i><i></i><i></i></span></div>
      </div>
      <p class="o-post__meta"><span>Guides</span>6 min read</p>
      <h3>Close the day in two minutes, not forty</h3>
      <p class="o-post__sum">The daily report, set up once, does the counting for every branch.</p>
      <p class="o-post__by"><span class="o-post__av">SA</span><b>Sara Alotaibi</b><time>10 Nov 2026</time></p>
    </a>
    <a class="o-post" href="#">
      <div class="o-post__cover o-post__cover--2" aria-hidden="true">
        <div class="o-post__obj o-post__invoice"><span><b>Invoice 2041</b><small>Noura Alqahtani</small></span><svg viewBox="0 0 7 7" width="34" height="34" fill="currentColor"><path d="M0 0h3v3H0zM4 0h3v3H4zM0 4h3v3H0zM4 4h1v1H4zM6 4h1v1H6zM5 5h1v1H5zM4 6h1v1H4zM6 6h1v1H6z"/></svg><em>Paid</em></div>
      </div>
      <p class="o-post__meta"><span>E-invoices</span>4 min read</p>
      <h3>E-invoices, explained for a shop owner</h3>
      <p class="o-post__sum">What goes on every invoice, and what Sijill fills in for you.</p>
      <p class="o-post__by"><span class="o-post__av o-post__av--2">FA</span><b>Faisal Alharbi</b><time>6 Nov 2026</time></p>
    </a>
    <a class="o-post" href="#">
      <div class="o-post__cover o-post__cover--3" aria-hidden="true">
        <div class="o-post__obj o-post__alert"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg></i><span><b>Low stock</b><small>Sada headphones, 3 left</small></span></div>
      </div>
      <p class="o-post__meta"><span>Stock</span>5 min read</p>
      <h3>Stock alerts that warn you before the shelf is empty</h3>
      <p class="o-post__sum">Pick a number per product, and Sijill messages you when you reach it.</p>
      <p class="o-post__by"><span class="o-post__av o-post__av--3">KA</span><b>Khalid Alshehri</b><time>2 Nov 2026</time></p>
    </a>
  </div>
</section>
```

## CSS
```css
.o-posts { padding: 72px 40px; background: var(--o-backdrop); }
.o-posts__head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; max-width: 980px; margin-inline: auto; }
.o-posts h2 { font-size: clamp(28px, 4cqw, 40px); }
.o-posts__all { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; color: var(--o-quiet); font-size: 15px; font-weight: 600; white-space: nowrap; transition: color 0.2s ease; }
.o-posts__all svg { transition: transform 0.2s ease; }
.o-posts__all:dir(rtl) svg { transform: scaleX(-1); }
.o-posts__all:hover { color: var(--o-text); }
.o-posts__all:hover svg { transform: translateX(3px); }
.o-posts__all:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-posts__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; max-width: 980px; margin: 32px auto 0; }
.o-post { display: flex; flex-direction: column; gap: 10px; padding: 10px 10px 20px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); transition: transform 0.25s ease, box-shadow 0.25s ease; }
.o-post:hover { transform: translateY(-4px); box-shadow: 0 24px 44px -28px color-mix(in srgb, var(--o-text) 55%, transparent); }
.o-post:focus-visible, .o-posts__all:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-post > :not(.o-post__cover) { margin-inline: 10px; }
.o-post__cover { display: grid; place-items: center; aspect-ratio: 16 / 10; margin-block-end: 8px; overflow: hidden; border-radius: calc(var(--o-radius-l) - 6px); background: radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, var(--o-accent) 70%, var(--o-brand)), var(--o-brand)); }
.o-post__cover--2 { background: radial-gradient(120% 90% at 80% 100%, color-mix(in srgb, var(--o-accent) 70%, var(--o-brand)), var(--o-brand)); }
.o-post__cover--3 { background: linear-gradient(160deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 75%, var(--o-brand))); }
.o-post__obj { color: var(--o-text); border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 86%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 18px 36px -16px color-mix(in srgb, var(--o-text) 60%, transparent); transition: transform 0.35s cubic-bezier(0.3, 1.3, 0.5, 1); }
.o-post:hover .o-post__obj { transform: scale(1.05) rotate(-1deg); }
.o-post__report { display: grid; gap: 2px; width: 62%; padding: 12px 14px; }
.o-post__report small, .o-post__invoice small, .o-post__alert small { color: var(--o-quiet); font-size: 13px; }
.o-post__report b { font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; }
.o-post__bars { display: flex; align-items: flex-end; gap: 6px; height: 40px; margin-block-start: 8px; }
.o-post__bars i { flex: 1; border-radius: 3px 3px 1px 1px; background: color-mix(in srgb, var(--o-brand) 30%, var(--o-surface)); }
.o-post__bars i:nth-child(1) { height: 40%; }
.o-post__bars i:nth-child(2) { height: 65%; }
.o-post__bars i:nth-child(3) { height: 50%; }
.o-post__bars i:nth-child(4) { height: 80%; }
.o-post__bars i:nth-child(5) { height: 100%; background: var(--o-brand); }
.o-post__invoice { display: grid; grid-template-columns: 1fr auto; gap: 10px 14px; align-items: center; width: 66%; padding: 12px 14px; }
.o-post__invoice span { display: grid; gap: 2px; }
.o-post__invoice b { font-size: 15px; font-weight: 700; }
.o-post__invoice em { grid-column: 1 / -1; justify-self: start; padding: 2px 10px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 16%, transparent); color: var(--o-text); font-size: 13px; font-style: normal; font-weight: 600; }
.o-post__alert { display: flex; align-items: center; gap: 10px; width: 82%; padding: 12px; }
.o-post__alert i { display: grid; flex: none; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: color-mix(in srgb, var(--o-warn) 18%, transparent); color: var(--o-text); }
.o-post__alert span { display: grid; gap: 1px; }
.o-post__alert b { font-size: 14.5px; font-weight: 700; }
.o-post__meta { display: flex; align-items: center; gap: 10px; color: var(--o-quiet); font-size: 13px; }
.o-post__meta span { padding: 3px 10px; border-radius: 999px; background: var(--o-soft); color: var(--o-brand); font-weight: 600; }
.o-post h3 { font-size: 18.5px; line-height: 1.3; text-wrap: balance; }
.o-post__sum { color: var(--o-quiet); font-size: 14.5px; line-height: 1.55; }
.o-post__by { display: flex; align-items: center; gap: 8px; margin-block-start: auto; padding-block-start: 8px; font-size: 13.5px; }
.o-post__by b { font-weight: 600; }
.o-post__by time { margin-inline-start: auto; color: var(--o-quiet); }
.o-post__av { display: grid; flex: none; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 85%, var(--o-brand))); color: var(--o-on-brand); font-size: 13px; font-weight: 700; }
.o-post__av--2 { background: linear-gradient(220deg, var(--o-brand), color-mix(in srgb, var(--o-accent) 80%, var(--o-brand))); }
.o-post__av--3 { background: linear-gradient(45deg, color-mix(in srgb, var(--o-accent) 75%, var(--o-brand)), var(--o-brand)); }
@media (prefers-reduced-motion: reduce) { .o-post, .o-post__obj, .o-posts__all, .o-posts__all svg { transition: none; } }
@container (max-width: 760px) {
  .o-posts { padding: 56px 16px; }
  .o-posts__grid { grid-template-columns: minmax(0, 1fr); gap: 16px; max-width: 440px; margin-block-start: 24px; }
  .o-posts__head { max-width: 440px; }
  .o-posts__all { min-height: 44px; }
}
```
