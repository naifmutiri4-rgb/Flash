# Orism Design — 5 UI/UX Flows (تدفقات UI/UX)

## A checkout in three screens — إتمام الطلب في ثلاث شاشات (`checkout-in-three`)

- **EN:** A home tech store's checkout as three screens: the cart drawer, the full price before the pay button, and what happens after paying.
- **AR:** إتمام الطلب في متجر أجهزة منزلية ذكية في ثلاث شاشات: درج السلة، والسعر كامل قبل زر الدفع، ووش يصير بعد الدفع.
- **Works with:** salla, zid

### Moments / Screens (اللحظات والشاشات)

#### 1. The cart — السلة
- **Why (EN):** Everything can still be changed on the line itself, delivery on us is said before the total, and there is one way forward.
- **لماذا (AR):** كل شي يتغيّر من نفس السطر، و«التوصيل علينا» ينقال قبل المجموع، وفيه طريق واحد للأمام.

**HTML (AR):**
```html
<div class="o-cart">
<aside class="o-cart__panel" aria-label="السلة">
<header class="o-cart__head">
<h2>سلتك <span>3 منتجات</span></h2>
<button class="o-cart__close" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</header>
<p class="o-cart__free"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>التوصيل علينا في هالطلب</p>
<ul class="o-cart__lines">
<li class="o-cart__line">
<span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="8" stroke-linecap="round"/><rect class="o-cart__d" x="15" y="60" width="25" height="42" rx="12"/><rect class="o-cart__d" x="80" y="60" width="25" height="42" rx="12"/></svg></span>
<div class="o-cart__text"><h3>سماعة صدى اللاسلكية</h3><p>ليلي</p>
<div class="o-cart__qty"><button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="الكمية"><button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
</div>
<div class="o-cart__end"><b>449 <small>ر.س</small></b><button class="o-cart__bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
</li>
<li class="o-cart__line">
<span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__glow" d="M40 64h40l16 38H24z"/><rect class="o-cart__d" x="38" y="98" width="44" height="9" rx="4.5"/><path class="o-cart__band" d="M60 98V62" stroke-width="5" stroke-linecap="round"/><path class="o-cart__d" d="M34 64h52L74 26H46z"/></svg></span>
<div class="o-cart__text"><h3>مصباح نور الذكي</h3><p>أبيض</p>
<div class="o-cart__qty"><button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="الكمية"><button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
</div>
<div class="o-cart__end"><b>189 <small>ر.س</small></b><button class="o-cart__bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
</li>
<li class="o-cart__line">
<span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><rect class="o-cart__d" x="36" y="14" width="48" height="92" rx="13"/><path class="o-cart__bolt" d="M66 36 51 62h11l-5 22 16-28H62z"/></svg></span>
<div class="o-cart__text"><h3>شاحن طاقة <span dir="ltr">20,000 mAh</span></h3><p>أسود</p>
<div class="o-cart__qty"><button type="button" aria-label="أنقص واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="الكمية"><button type="button" aria-label="زد واحد"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
</div>
<div class="o-cart__end"><b>129 <small>ر.س</small></b><button class="o-cart__bin" type="button" aria-label="احذف"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
</li>
</ul>
<footer class="o-cart__foot">
<p class="o-cart__sum"><span>المجموع</span><b>767 <small>ر.س</small></b></p>
<p class="o-cart__note">شامل الضريبة. التوصيل يتحسب عند الدفع.</p>
<a class="o-cart__go" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>إتمام الطلب</a>
<a class="o-cart__more" href="#">كمّل تسوّق</a>
</footer>
</aside>
</div>
```

**HTML (EN):**
```html
<div class="o-cart">
<aside class="o-cart__panel" aria-label="Cart">
<header class="o-cart__head">
<h2>Your cart <span>3 items</span></h2>
<button class="o-cart__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</header>
<p class="o-cart__free"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Delivery is on us for this order</p>
<ul class="o-cart__lines">
<li class="o-cart__line">
<span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="8" stroke-linecap="round"/><rect class="o-cart__d" x="15" y="60" width="25" height="42" rx="12"/><rect class="o-cart__d" x="80" y="60" width="25" height="42" rx="12"/></svg></span>
<div class="o-cart__text"><h3>Sada wireless headphones</h3><p>Midnight</p>
<div class="o-cart__qty"><button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
</div>
<div class="o-cart__end"><b>449 <small>SAR</small></b><button class="o-cart__bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
</li>
<li class="o-cart__line">
<span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path class="o-cart__glow" d="M40 64h40l16 38H24z"/><rect class="o-cart__d" x="38" y="98" width="44" height="9" rx="4.5"/><path class="o-cart__band" d="M60 98V62" stroke-width="5" stroke-linecap="round"/><path class="o-cart__d" d="M34 64h52L74 26H46z"/></svg></span>
<div class="o-cart__text"><h3>Noor smart lamp</h3><p>White</p>
<div class="o-cart__qty"><button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
</div>
<div class="o-cart__end"><b>189 <small>SAR</small></b><button class="o-cart__bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
</li>
<li class="o-cart__line">
<span class="o-cart__pic"><svg viewBox="0 0 120 120" aria-hidden="true"><rect class="o-cart__d" x="36" y="14" width="48" height="92" rx="13"/><path class="o-cart__bolt" d="M66 36 51 62h11l-5 22 16-28H62z"/></svg></span>
<div class="o-cart__text"><h3>20,000 mAh Taqa power bank</h3><p>Black</p>
<div class="o-cart__qty"><button type="button" aria-label="One less"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input type="text" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" aria-label="One more"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
</div>
<div class="o-cart__end"><b>129 <small>SAR</small></b><button class="o-cart__bin" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>
</li>
</ul>
<footer class="o-cart__foot">
<p class="o-cart__sum"><span>Subtotal</span><b>767 <small>SAR</small></b></p>
<p class="o-cart__note">VAT included. Delivery is worked out at checkout.</p>
<a class="o-cart__go" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Checkout</a>
<a class="o-cart__more" href="#">Keep shopping</a>
</footer>
</aside>
</div>
```

#### 2. The price, all of it — السعر كامل
- **Why (EN):** The code, delivery and VAT each have their own line, so the total is no surprise, and the button repeats the exact amount.
- **لماذا (AR):** الكود والتوصيل والضريبة كل واحد في سطر، فالإجمالي ما يفاجئ أحد، والزر يكرر المبلغ بالضبط.

**HTML (AR):**
```html
<div class="o-osum">
<section class="o-osum__card" aria-label="ملخّص الطلب">
<header class="o-osum__head">
<h2>ملخّص الطلب</h2>
<a href="#">عدّل السلة</a>
</header>
<div class="o-osum__items">
<div class="o-osum__stack" aria-hidden="true">
<span><svg viewBox="0 0 120 120"><path class="o-osum__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-osum__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-osum__d" x="79" y="60" width="27" height="44" rx="13"/></svg></span>
<span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-osum__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-osum__d" d="M32 64h56L75 24H45z"/></svg></span>
<span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-osum__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></span>
</div>
<div>
<p class="o-osum__count">3 منتجات</p>
<p class="o-osum__names">سماعة صدى، مصباح نور، شاحن طاقة</p>
</div>
</div>
<dl class="o-osum__lines">
<div><dt>المجموع</dt><dd>767 ر.س</dd></div>
<div class="o-osum__save"><dt>الخصم <span class="o-osum__code">ZAWIYA15</span></dt><dd><span dir="ltr">−115</span> ر.س</dd></div>
<div class="o-osum__save"><dt>التوصيل</dt><dd>علينا</dd></div>
<div class="o-osum__vat"><dt>شامل الضريبة</dt><dd>85 ر.س</dd></div>
</dl>
<div class="o-osum__total">
<p>الإجمالي</p>
<p><b>652</b> ر.س</p>
</div>
<p class="o-osum__saved"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>وفّرت 115 ر.س في هالطلب</p>
<a class="o-osum__pay" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>ادفع 652 ر.س</a>
<ul class="o-osum__ways" aria-label="طرق الدفع">
<li>مدى</li>
<li>Apple Pay</li>
<li>Visa</li>
<li>Mastercard</li>
</ul>
</section>
</div>
```

**HTML (EN):**
```html
<div class="o-osum">
<section class="o-osum__card" aria-label="Order summary">
<header class="o-osum__head">
<h2>Order summary</h2>
<a href="#">Edit cart</a>
</header>
<div class="o-osum__items">
<div class="o-osum__stack" aria-hidden="true">
<span><svg viewBox="0 0 120 120"><path class="o-osum__band" d="M27 72V58a33 33 0 0 1 66 0v14" stroke-width="9" stroke-linecap="round"/><rect class="o-osum__d" x="14" y="60" width="27" height="44" rx="13"/><rect class="o-osum__d" x="79" y="60" width="27" height="44" rx="13"/></svg></span>
<span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="38" y="98" width="44" height="10" rx="5"/><path class="o-osum__band" d="M60 98V62" stroke-width="6" stroke-linecap="round"/><path class="o-osum__d" d="M32 64h56L75 24H45z"/></svg></span>
<span><svg viewBox="0 0 120 120"><rect class="o-osum__d" x="34" y="12" width="52" height="96" rx="14"/><path class="o-osum__bolt" d="M67 34 50 62h12l-6 24 18-30H62z"/></svg></span>
</div>
<div>
<p class="o-osum__count">3 items</p>
<p class="o-osum__names">Sada headphones, Noor lamp, Taqa power bank</p>
</div>
</div>
<dl class="o-osum__lines">
<div><dt>Subtotal</dt><dd>767 SAR</dd></div>
<div class="o-osum__save"><dt>Discount <span class="o-osum__code">ZAWIYA15</span></dt><dd><span dir="ltr">−115</span> SAR</dd></div>
<div class="o-osum__save"><dt>Delivery</dt><dd>On us</dd></div>
<div class="o-osum__vat"><dt>Includes VAT</dt><dd>85 SAR</dd></div>
</dl>
<div class="o-osum__total">
<p>Total</p>
<p><b>652</b> SAR</p>
</div>
<p class="o-osum__saved"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/></svg>You save 115 SAR on this order</p>
<a class="o-osum__pay" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Pay 652 SAR</a>
<ul class="o-osum__ways" aria-label="Ways to pay">
<li>mada</li>
<li>Apple Pay</li>
<li>Visa</li>
<li>Mastercard</li>
</ul>
</section>
</div>
```

#### 3. After paying — بعد الدفع
- **Why (EN):** It says the payment worked, gives the order a number and a time, and says what can still be changed and until when.
- **لماذا (AR):** يقول إن الدفع تم، ويعطي الطلب رقم ووقت، ويقول وش تقدر تغيّر للحين ولين متى.

**HTML (AR):**
```html
<div class="o-track">
<section class="o-track__card" aria-label="تتبّع الطلب">
<div class="o-track__top">
<p class="o-track__no">طلب 1042</p>
<p class="o-track__live"><span class="o-track__ping" aria-hidden="true"></span>تم الدفع</p>
</div>
<h2>تم الدفع. يوصلك اليوم قبل 9 بالليل</h2>
<p class="o-track__to">الإيصال في إيميلك. التوصيل إلى العليا، الرياض.</p>
<ol class="o-track__line">
<li class="is-done"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><div><b>انطلب ودفعت، طلب 1042</b><p>اليوم، 11:02 الصبح، 652 ر.س</p></div></li>
<li class="is-now" aria-current="step"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg></span><div><b>نجهّزه في الرياض</b><p>تقدر تغيّر العنوان لين 1 الظهر</p></div></li>
<li><span class="o-track__dot"></span><div><b>في الطريق لك</b><p>من 4 العصر، مع خريطة مباشرة</p></div></li>
<li><span class="o-track__dot"></span><div><b>وصل</b><p>متوقع قبل 9 بالليل</p></div></li>
</ol>
</section>
</div>
```

**HTML (EN):**
```html
<div class="o-track">
<section class="o-track__card" aria-label="Order tracking">
<div class="o-track__top">
<p class="o-track__no">Order 1042</p>
<p class="o-track__live"><span class="o-track__ping" aria-hidden="true"></span>Paid</p>
</div>
<h2>Paid. It reaches you today by 9 pm</h2>
<p class="o-track__to">The receipt is in your email. To Al Olaya, Riyadh.</p>
<ol class="o-track__line">
<li class="is-done"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><div><b>Paid, order 1042</b><p>Today, 11:02 am, 652 SAR</p></div></li>
<li class="is-now" aria-current="step"><span class="o-track__dot"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg></span><div><b>Packing in Riyadh</b><p>You can still change the address until 1 pm</p></div></li>
<li><span class="o-track__dot"></span><div><b>Out for delivery</b><p>From 4 pm, with a live map</p></div></li>
<li><span class="o-track__dot"></span><div><b>Delivered</b><p>Expected by 9 pm</p></div></li>
</ol>
</section>
</div>
```

### Shared Flow CSS
```css
.o-cart { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-cart__panel { display: grid; gap: 16px; width: 100%; max-width: 460px; padding: 22px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-cart__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.o-cart h2 { font-size: 22px; }
.o-cart h2 span { margin-inline-start: 6px; color: var(--o-quiet); font-family: var(--o-font-body); font-size: 14px; font-weight: 500; letter-spacing: 0; }
.o-cart__close { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 1px solid var(--o-edge); border-radius: 50%; background: color-mix(in srgb, var(--o-surface) 60%, transparent); color: var(--o-text); cursor: pointer; transition: transform 0.15s ease, background-color 0.2s ease; }
.o-cart__close:hover { background: var(--o-surface); }
.o-cart__close:active { transform: scale(0.94); }
.o-cart__free { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-ok) 12%, transparent); color: var(--o-ok); font-size: 14px; font-weight: 600; }
.o-cart__lines { display: grid; }
.o-cart__line { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: start; padding-block: 14px; border-block-start: 1px solid var(--o-line); }
.o-cart__line:first-child { border-block-start: 0; padding-block-start: 4px; }
.o-cart__pic { display: grid; place-items: center; width: 76px; height: 76px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 6%, var(--o-surface)) 80%); }
.o-cart__pic svg { width: 54px; height: 54px; }
.o-cart__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-cart__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-cart__glow { fill: color-mix(in srgb, var(--o-accent) 28%, transparent); }
.o-cart__bolt { fill: var(--o-surface); }
.o-cart__text { display: grid; justify-items: start; gap: 2px; }
.o-cart h3 { font-family: var(--o-font-body); font-size: 15px; font-weight: 600; letter-spacing: 0; line-height: 1.35; }
.o-cart__text p { color: var(--o-quiet); font-size: 13px; }
.o-cart__qty { display: flex; align-items: center; margin-block-start: 8px; padding: 2px; border: 1px solid var(--o-line); border-radius: 999px; background: var(--o-surface); }
.o-cart__qty button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-text); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-cart__qty button:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-cart__qty button:active { transform: scale(0.94); }
.o-cart__qty input { width: 26px; padding: 0; border: 0; background: none; color: var(--o-text); font: inherit; font-size: 14px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.o-cart__end { display: grid; justify-items: end; align-content: space-between; height: 100%; gap: 8px; }
.o-cart__end b { font-size: 15px; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
.o-cart__end small, .o-cart__sum small { color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-cart__bin { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: color 0.2s ease, background-color 0.2s ease; }
.o-cart__bin:hover { background: color-mix(in srgb, var(--o-bad) 10%, transparent); color: var(--o-bad); }
.o-cart__foot { display: grid; gap: 8px; padding-block-start: 16px; border-block-start: 1px solid var(--o-line); }
.o-cart__sum { display: flex; align-items: baseline; justify-content: space-between; font-size: 15px; font-weight: 600; }
.o-cart__sum b { font-family: var(--o-font-head); font-size: 26px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); font-variant-numeric: tabular-nums; }
.o-cart__note { color: var(--o-quiet); font-size: 13px; }
.o-cart__go { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; margin-block-start: 8px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 16px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-cart__go:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-cart__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-cart__more { justify-self: center; padding: 8px 12px; color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-cart__more:hover { color: var(--o-text); }
.o-cart :where(a, button, input):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-cart__close, .o-cart__qty button, .o-cart__bin, .o-cart__go { transition: none; } }
@container (max-width: 480px) {
  .o-cart { padding: 24px 12px; }
  .o-cart__panel { padding: 18px 16px; }
  .o-cart__line { gap: 12px; }
  .o-cart__pic { width: 64px; height: 64px; }
  .o-cart__pic svg { width: 46px; height: 46px; }
  .o-cart__qty button { width: 44px; height: 44px; }
  .o-cart__bin { width: 44px; height: 44px; margin-inline-end: -10px; }
}

@property --o-osum-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-osum { display: grid; grid-template-columns: minmax(0, 440px); justify-content: center; align-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-osum__card { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; width: 100%; max-width: 440px; padding: 26px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-osum__head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.o-osum h2 { font-size: 21px; }
.o-osum__head a { color: var(--o-quiet); font-size: 14px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.o-osum__head a:hover { color: var(--o-text); }
.o-osum__items { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 55%, transparent); }
.o-osum__stack { display: flex; flex: none; }
.o-osum__stack span { display: grid; place-items: center; width: 46px; height: 46px; border: 2px solid var(--o-surface); border-radius: var(--o-radius-s); background: radial-gradient(60% 60% at 50% 45%, color-mix(in srgb, var(--o-accent) 26%, var(--o-surface)), color-mix(in srgb, var(--o-text) 7%, var(--o-surface)) 80%); box-shadow: 0 4px 10px -6px color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-osum__stack span + span { margin-inline-start: -12px; }
.o-osum__stack svg { width: 30px; height: 30px; }
.o-osum__d { fill: color-mix(in srgb, var(--o-text) 86%, var(--o-surface)); }
.o-osum__band { fill: none; stroke: color-mix(in srgb, var(--o-text) 70%, var(--o-surface)); }
.o-osum__bolt { fill: var(--o-surface); }
.o-osum__count { font-size: 14.5px; font-weight: 600; }
.o-osum__items > div:last-child { min-width: 0; }
.o-osum__names { overflow: hidden; color: var(--o-quiet); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.o-osum__lines { display: grid; gap: 12px; margin: 0; font-size: 15px; }
.o-osum__lines div { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.o-osum__lines dt { display: flex; align-items: center; gap: 8px; color: var(--o-quiet); }
.o-osum__lines dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-osum__save dd { color: var(--o-ok); }
.o-osum__code { padding: 3px 8px; border: 1px dashed color-mix(in srgb, var(--o-ok) 60%, transparent); border-radius: 6px; background: color-mix(in srgb, var(--o-ok) 10%, transparent); color: var(--o-ok); font-size: 12.5px; font-weight: 600; letter-spacing: 0.04em; }
.o-osum__vat { font-size: 13.5px; }
.o-osum__vat dd { color: var(--o-quiet); font-weight: 500; }
.o-osum__total { display: flex; align-items: baseline; justify-content: space-between; padding-block-start: 16px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 15px; font-weight: 600; }
.o-osum__total p:first-child { color: var(--o-text); font-size: 17px; }
.o-osum__total b { color: var(--o-text); font-family: var(--o-font-head); font-size: 34px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: 1; font-variant-numeric: tabular-nums; }
.o-osum__saved { display: flex; align-items: center; gap: 7px; margin-block-start: -8px; color: var(--o-ok); font-size: 13.5px; font-weight: 600; }
.o-osum__pay { display: flex; align-items: center; justify-content: center; gap: 9px; min-height: 54px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(var(--o-brand), var(--o-brand)) padding-box, conic-gradient(from var(--o-osum-a), var(--o-page), color-mix(in srgb, var(--o-text) 70%, var(--o-page)), color-mix(in srgb, var(--o-page) 85%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-on-brand); font-size: 16px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 10px 22px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); animation: o-osum-turn 6s linear infinite; transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-osum__pay:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 14px 26px -10px color-mix(in srgb, var(--o-brand) 75%, transparent); }
.o-osum__pay:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-brand) 75%, transparent); }
@keyframes o-osum-turn { to { --o-osum-a: 360deg; } }
.o-osum__ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.o-osum__ways li { padding: 4px 10px; border: 1px solid var(--o-line); border-radius: 6px; background: var(--o-surface); color: var(--o-quiet); font-size: 12.5px; font-weight: 600; }
.o-osum :where(a):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-osum__pay { animation: none; transition: none; } }
@container (max-width: 480px) { .o-osum { padding: 28px 12px; } .o-osum__card { padding: 20px 16px; } }

.o-track { display: grid; grid-template-columns: minmax(0, 460px); justify-content: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-track__card { display: grid; padding: 26px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-track__top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.o-track__no { color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-track__live { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: color-mix(in srgb, var(--o-ok) 13%, transparent); color: var(--o-ok); font-size: 13px; font-weight: 600; }
.o-track__ping { position: relative; width: 7px; height: 7px; border-radius: 50%; background: var(--o-ok); }
.o-track__ping::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--o-ok); animation: o-track-ping 2s ease-out infinite; }
@keyframes o-track-ping { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(3); } }
.o-track h2 { margin-block-start: 14px; font-size: 28px; text-wrap: balance; }
.o-track__to { margin-block-start: 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-track__line { display: grid; margin-block: 24px 6px; }
.o-track__line li { position: relative; display: flex; gap: 16px; padding-block-end: 22px; }
.o-track__line li:last-child { padding-block-end: 4px; }
.o-track__line li::before { content: ""; position: absolute; inset-block: 32px -2px; inset-inline-start: 15px; width: 2px; border-radius: 2px; background: color-mix(in srgb, var(--o-text) 14%, transparent); }
.o-track__line li:last-child::before { display: none; }
.o-track__line li.is-done::before { background: var(--o-brand); box-shadow: 0 0 8px color-mix(in srgb, var(--o-brand) 40%, transparent); }
.o-track__dot { position: relative; z-index: 1; display: grid; place-items: center; flex: none; width: 32px; height: 32px; border: 2px solid color-mix(in srgb, var(--o-text) 18%, transparent); border-radius: 50%; background: var(--o-surface); color: var(--o-quiet); }
.is-done .o-track__dot { border-color: var(--o-brand); background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent); }
.is-now .o-track__dot { border-color: var(--o-brand); color: var(--o-brand); box-shadow: 0 0 0 5px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 0 22px 3px color-mix(in srgb, var(--o-brand) 35%, transparent); animation: o-track-breathe 3s ease-in-out infinite; }
@keyframes o-track-breathe { 50% { box-shadow: 0 0 0 9px color-mix(in srgb, var(--o-brand) 7%, transparent), 0 0 30px 6px color-mix(in srgb, var(--o-brand) 22%, transparent); } }
.o-track__line div { padding-block-start: 4px; }
.o-track__line b { display: block; color: var(--o-quiet); font-size: 15px; font-weight: 600; }
.o-track__line p { color: var(--o-quiet); font-size: 13.5px; }
.is-done b { color: var(--o-text); }
.is-now b { color: var(--o-text); font-size: 16.5px; font-weight: 700; }
.is-now p { color: var(--o-text); }
.o-track__driver { display: flex; align-items: center; gap: 12px; margin-block-start: 14px; padding-block-start: 18px; border-block-start: 1px solid var(--o-line); }
.o-track__face { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 14px; font-weight: 700; }
.o-track__driver div { flex: 1; min-width: 0; }
.o-track__driver b { font-size: 15px; font-weight: 600; }
.o-track__driver p { color: var(--o-quiet); font-size: 13px; }
.o-track__btn { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border: 1px solid var(--o-edge); border-radius: 50%; background: color-mix(in srgb, var(--o-surface) 60%, transparent); color: var(--o-text); transition: transform 0.15s ease, background-color 0.2s ease; }
.o-track__btn:hover { background: var(--o-surface); }
.o-track__btn:active { transform: scale(0.94); }
.o-track__btn--call { border-color: transparent; background: var(--o-brand); color: var(--o-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-track__btn--call:hover { background: var(--o-brand); }
.o-track a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-track__ping::after, .is-now .o-track__dot { animation: none; } .o-track__btn { transition: none; } }
@container (max-width: 480px) { .o-track { padding: 28px 12px; } .o-track__card { padding: 20px 18px; } .o-track h2 { font-size: 24px; } }
```

## One list, four states — قائمة وحدة، أربع حالات (`one-list-four-states`)

- **EN:** The same invoices list in Sijill while it loads, when it is empty, when it fails and when it is full. Most pages only design the last one.
- **AR:** نفس قائمة الفواتير في سجل وهي تتحمّل، ولما تكون فاضية، ولما تفشل، ولما تمتلي. أغلب الصفحات تصمّم الأخيرة بس.
- **Works with:** salla, zid

### Moments / Screens (اللحظات والشاشات)

#### 1. Loading — تتحمّل
- **Why (EN):** Soft blocks in the shape of the real title, button and rows, with light sweeping across them, so the page doesn't jump when the invoices arrive.
- **لماذا (AR):** بلوكات ناعمة بشكل العنوان والزر والأسطر الحقيقية، ويمر عليها ضو، فالصفحة ما تنط لما توصل الفواتير.

**HTML (AR):**
```html
<div class="o-skel">
<section class="o-skel__card" aria-busy="true">
<p class="o-skel__sr" role="status">نحمّل الفواتير</p>
<div class="o-skel__head" aria-hidden="true"><i class="o-skel__b o-skel__title"></i><i class="o-skel__b o-skel__btn"></i></div>
<ul class="o-skel__list" aria-hidden="true">
<li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
<li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--b"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
<li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--c"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
</ul>
</section>
</div>
```

**HTML (EN):**
```html
<div class="o-skel">
<section class="o-skel__card" aria-busy="true">
<p class="o-skel__sr" role="status">Loading invoices</p>
<div class="o-skel__head" aria-hidden="true"><i class="o-skel__b o-skel__title"></i><i class="o-skel__b o-skel__btn"></i></div>
<ul class="o-skel__list" aria-hidden="true">
<li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
<li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--b"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
<li><i class="o-skel__b o-skel__face"></i><span><i class="o-skel__b o-skel__l1 o-skel__l1--c"></i><i class="o-skel__b o-skel__l2"></i></span><i class="o-skel__b o-skel__amt"></i></li>
</ul>
</section>
</div>
```

#### 2. Empty — فاضية
- **Why (EN):** It says why the list is empty, how long the first invoice takes, and offers the one thing to do next.
- **لماذا (AR):** تقول ليش القائمة فاضية، وكم تاخذ أول فاتورة، وتعرض الشي الوحيد اللي ينعمل بعدها.

**HTML (AR):**
```html
<div class="o-empty">
<section class="o-empty__card">
<div class="o-empty__art" aria-hidden="true">
<svg viewBox="0 0 160 124" width="160" height="124">
<g class="o-empty__back"><rect class="o-empty__sheet" x="30" y="16" width="78" height="96" rx="10"/><path class="o-empty__ln" d="M44 38h40M44 50h50M44 62h30"/></g>
<g class="o-empty__front"><rect class="o-empty__sheet" x="50" y="10" width="80" height="100" rx="10"/><path class="o-empty__head" d="M63 28h32"/><path class="o-empty__ln" d="M63 46h54M63 58h46M63 70h50"/><path class="o-empty__total" d="M63 90h24M101 90h16"/><circle class="o-empty__badge" cx="128" cy="96" r="16"/><path class="o-empty__plus" d="M128 89v14M121 96h14"/></g>
</svg>
</div>
<h3>ما عندك فواتير للحين</h3>
<p>أول وحدة تاخذ دقيقة تقريباً: اختر العميل، وأضف اللي اشتراه، وأرسلها بالإيميل.</p>
<a class="o-empty__btn" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>أنشئ فاتورة</a>
</section>
</div>
```

**HTML (EN):**
```html
<div class="o-empty">
<section class="o-empty__card">
<div class="o-empty__art" aria-hidden="true">
<svg viewBox="0 0 160 124" width="160" height="124">
<g class="o-empty__back"><rect class="o-empty__sheet" x="30" y="16" width="78" height="96" rx="10"/><path class="o-empty__ln" d="M44 38h40M44 50h50M44 62h30"/></g>
<g class="o-empty__front"><rect class="o-empty__sheet" x="50" y="10" width="80" height="100" rx="10"/><path class="o-empty__head" d="M63 28h32"/><path class="o-empty__ln" d="M63 46h54M63 58h46M63 70h50"/><path class="o-empty__total" d="M63 90h24M101 90h16"/><circle class="o-empty__badge" cx="128" cy="96" r="16"/><path class="o-empty__plus" d="M128 89v14M121 96h14"/></g>
</svg>
</div>
<h3>No invoices yet</h3>
<p>Your first one takes about a minute: pick a customer, add what they bought and send it by email.</p>
<a class="o-empty__btn" href="#"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Create invoice</a>
</section>
</div>
```

#### 3. It failed — فشلت
- **Why (EN):** Plain words and no error code. It says the invoices are safe, what went wrong, and gives one way to try again.
- **لماذا (AR):** كلام واضح بدون رمز خطأ. تقول إن الفواتير بأمان، ووش اللي صار، وتعطي طريقة وحدة للمحاولة مرة ثانية.

**HTML (AR):**
```html
<div class="o-alerts">
<div class="o-alerts__item o-alerts__item--bad" role="alert">
<i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6.5v7M12 17.5h.01"/></svg></i>
<div class="o-alerts__body">
<p class="o-alerts__title">ما قدرنا نحمّل فواتيرك</p>
<p>فواتيرك بأمان. الاتصال انقطع في الطريق، فجرّب مرة ثانية بعد شوي.</p>
<a class="o-alerts__act" href="#">جرّب مرة ثانية<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div>
</div>
</div>
```

**HTML (EN):**
```html
<div class="o-alerts">
<div class="o-alerts__item o-alerts__item--bad" role="alert">
<i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6.5v7M12 17.5h.01"/></svg></i>
<div class="o-alerts__body">
<p class="o-alerts__title">We couldn't load your invoices</p>
<p>Your invoices are safe. The connection dropped on the way, so try again in a moment.</p>
<a class="o-alerts__act" href="#">Try again<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div>
</div>
</div>
```

#### 4. Full — ممتلية
- **Why (EN):** The newest first, each status a coloured pill you read at a glance, the amounts lined up on the end side, one menu per row.
- **لماذا (AR):** الأحدث أول، وكل حالة حبّة ملوّنة تنقرأ بنظرة، والمبالغ على خط واحد في جهة النهاية، وقائمة وحدة لكل سطر.

**HTML (AR):**
```html
<section class="o-table">
<div class="o-table__card">
<div class="o-table__top">
<h3>الفواتير <span>48 هالشهر</span></h3>
<div class="o-table__filters" role="radiogroup" aria-label="فلتر حسب الحالة">
<label class="o-table__fl o-table__fl--all"><input type="radio" name="o-table-f" checked>الكل <em>48</em></label>
<label class="o-table__fl o-table__fl--paid"><input type="radio" name="o-table-f">مدفوعة <em>31</em></label>
<label class="o-table__fl o-table__fl--wait"><input type="radio" name="o-table-f">بانتظار الدفع <em>12</em></label>
<label class="o-table__fl o-table__fl--late"><input type="radio" name="o-table-f">متأخرة <em>5</em></label>
</div>
<a class="o-table__new" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>فاتورة جديدة</a>
</div>
<div class="o-table__scroll">
<table>
<thead>
<tr><th>الفاتورة</th><th>العميل</th><th class="o-table__num">المبلغ، ر.س</th><th>الحالة</th><th><span class="o-table__sr">الإجراءات</span></th></tr>
</thead>
<tbody>
<tr class="is-paid"><td><b>2052</b><small>12 نوفمبر</small></td><td><span class="o-table__who"><i>فح</i>فيصل الحربي</span></td><td class="o-table__num">898.00</td><td><span class="o-table__st">مدفوعة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
<tr class="is-wait"><td><b>2051</b><small>12 نوفمبر</small></td><td><span class="o-table__who"><i>نق</i>نورة القحطاني</span></td><td class="o-table__num">1,347.00</td><td><span class="o-table__st">بانتظار الدفع</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
<tr class="is-late"><td><b>2050</b><small>9 نوفمبر</small></td><td><span class="o-table__who"><i>عد</i>عمر الدوسري</span></td><td class="o-table__num">329.00</td><td><span class="o-table__st">متأخرة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
<tr class="is-paid"><td><b>2049</b><small>8 نوفمبر</small></td><td><span class="o-table__who"><i>سع</i>سارة العتيبي</span></td><td class="o-table__num">2,196.00</td><td><span class="o-table__st">مدفوعة</span></td><td><button class="o-table__more" type="button" aria-label="المزيد"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
</tbody>
</table>
</div>
<div class="o-table__foot">
<p>يعرض 4 من 48</p>
<div><a href="#" aria-label="الصفحة السابقة"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a><a href="#" aria-label="الصفحة التالية"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></div>
</div>
</div>
</section>
```

**HTML (EN):**
```html
<section class="o-table">
<div class="o-table__card">
<div class="o-table__top">
<h3>Invoices <span>48 this month</span></h3>
<div class="o-table__filters" role="radiogroup" aria-label="Filter by status">
<label class="o-table__fl o-table__fl--all"><input type="radio" name="o-table-f" checked>All <em>48</em></label>
<label class="o-table__fl o-table__fl--paid"><input type="radio" name="o-table-f">Paid <em>31</em></label>
<label class="o-table__fl o-table__fl--wait"><input type="radio" name="o-table-f">Waiting <em>12</em></label>
<label class="o-table__fl o-table__fl--late"><input type="radio" name="o-table-f">Overdue <em>5</em></label>
</div>
<a class="o-table__new" href="#"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New invoice</a>
</div>
<div class="o-table__scroll">
<table>
<thead>
<tr><th>Invoice</th><th>Customer</th><th class="o-table__num">Amount, SAR</th><th>Status</th><th><span class="o-table__sr">Actions</span></th></tr>
</thead>
<tbody>
<tr class="is-paid"><td><b>2052</b><small>12 Nov</small></td><td><span class="o-table__who"><i>FA</i>Faisal Alharbi</span></td><td class="o-table__num">898.00</td><td><span class="o-table__st">Paid</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
<tr class="is-wait"><td><b>2051</b><small>12 Nov</small></td><td><span class="o-table__who"><i>NA</i>Noura Alqahtani</span></td><td class="o-table__num">1,347.00</td><td><span class="o-table__st">Waiting</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
<tr class="is-late"><td><b>2050</b><small>9 Nov</small></td><td><span class="o-table__who"><i>OA</i>Omar Aldossary</span></td><td class="o-table__num">329.00</td><td><span class="o-table__st">Overdue</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
<tr class="is-paid"><td><b>2049</b><small>8 Nov</small></td><td><span class="o-table__who"><i>SA</i>Sara Alotaibi</span></td><td class="o-table__num">2,196.00</td><td><span class="o-table__st">Paid</span></td><td><button class="o-table__more" type="button" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></td></tr>
</tbody>
</table>
</div>
<div class="o-table__foot">
<p>Showing 4 of 48</p>
<div><a href="#" aria-label="Previous page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></a><a href="#" aria-label="Next page"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></div>
</div>
</div>
</section>
```

### Shared Flow CSS
```css
.o-skel { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-skel__card { display: grid; gap: 22px; width: 100%; max-width: 540px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-skel__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.o-skel__b { position: relative; display: block; overflow: hidden; height: 12px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 9%, transparent); }
.o-skel__b::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--o-glow) 30%, transparent) 50%, transparent); translate: -100% 0; animation: o-skel-sweep 1.6s ease-in-out infinite; }
.o-skel:dir(rtl) .o-skel__b::after { animation-name: o-skel-sweep-rtl; translate: 100% 0; }
@keyframes o-skel-sweep { to { translate: 100% 0; } }
@keyframes o-skel-sweep-rtl { to { translate: -100% 0; } }
.o-skel__head { display: flex; align-items: center; justify-content: space-between; }
.o-skel__title { width: 132px; height: 20px; border-radius: 8px; }
.o-skel__btn { width: 112px; height: 36px; }
.o-skel__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.o-skel__stats div { display: grid; gap: 12px; padding: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 45%, transparent); }
.o-skel__s1 { width: 55%; height: 10px; }
.o-skel__s2 { width: 80%; height: 22px; border-radius: 7px; }
.o-skel__list { display: grid; }
.o-skel__list li { display: flex; align-items: center; gap: 14px; padding-block: 12px; }
.o-skel__list li + li { border-block-start: 1px solid var(--o-line); }
.o-skel__face { flex: none; width: 36px; height: 36px; border-radius: 50%; }
.o-skel__list span { display: grid; flex: 1; gap: 8px; }
.o-skel__l1 { width: 46%; }
.o-skel__l1--b { width: 58%; }
.o-skel__l1--c { width: 38%; }
.o-skel__l2 { width: 26%; height: 10px; }
.o-skel__amt { flex: none; width: 72px; height: 24px; }
.o-skel__list li:nth-child(2) .o-skel__b::after { animation-delay: 0.12s; }
.o-skel__list li:nth-child(3) .o-skel__b::after { animation-delay: 0.24s; }
@media (prefers-reduced-motion: reduce) { .o-skel__b::after { animation: none; opacity: 0; } }
@container (max-width: 480px) {
  .o-skel { padding: 40px 12px; }
  .o-skel__card { padding: 18px; }
  .o-skel__stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .o-skel__stats div:nth-child(3) { display: none; }
}

.o-empty { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-empty__card { display: grid; justify-items: center; gap: 10px; width: 100%; max-width: 440px; padding: 36px 32px 32px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); text-align: center; }
.o-empty__art { position: relative; display: grid; place-items: center; margin-block-end: 10px; }
.o-empty__art::before { content: ""; position: absolute; inset: 6px 10px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--o-accent) 32%, transparent), transparent); filter: blur(6px); }
.o-empty__art svg { position: relative; overflow: visible; }
.o-empty__sheet { fill: var(--o-surface); stroke: color-mix(in srgb, var(--o-text) 16%, transparent); stroke-width: 1.2; }
.o-empty__back { transform-origin: 69px 64px; transform: rotate(-8deg); opacity: 0.85; }
.o-empty__front { filter: drop-shadow(0 10px 14px color-mix(in srgb, var(--o-text) 18%, transparent)); animation: o-empty-float 6s ease-in-out infinite; }
.o-empty__ln, .o-empty__head, .o-empty__total { fill: none; stroke-linecap: round; }
.o-empty__ln { stroke: color-mix(in srgb, var(--o-text) 12%, transparent); stroke-width: 5; }
.o-empty__head { stroke: color-mix(in srgb, var(--o-text) 32%, transparent); stroke-width: 6; }
.o-empty__total { stroke: color-mix(in srgb, var(--o-text) 24%, transparent); stroke-width: 5; }
.o-empty__badge { fill: var(--o-brand); stroke: var(--o-surface); stroke-width: 3; }
.o-empty__plus { fill: none; stroke: var(--o-on-brand); stroke-width: 2.6; stroke-linecap: round; }
@keyframes o-empty-float { 50% { transform: translateY(-4px); } }
.o-empty__card h3 { font-size: 21px; }
.o-empty__card p { max-width: 30em; color: var(--o-quiet); font-size: 14.5px; line-height: 1.6; text-wrap: pretty; }
.o-empty__btn { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-block-start: 12px; padding-inline: 18px 22px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-empty__btn:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), inset 0 -2px 0 color-mix(in srgb, var(--o-text) 18%, transparent), 0 12px 22px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-empty__btn:active { transform: translateY(1px); }
.o-empty__btn svg { transition: rotate 0.25s ease; }
.o-empty__btn:hover svg { rotate: 90deg; }
.o-empty__btn:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .o-empty__front { animation: none; } .o-empty__btn, .o-empty__btn svg { transition: none; } }
@container (max-width: 480px) {
  .o-empty { padding: 40px 12px; }
  .o-empty__card { padding: 28px 20px 24px; }
}

.o-alerts { display: grid; justify-items: center; gap: 14px; padding: 56px 32px; background: var(--o-backdrop); }
.o-alerts__item { --o-alerts-c: var(--o-ok); position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: start; width: 100%; max-width: 540px; padding-block: 16px; padding-inline: 20px 12px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: linear-gradient(90deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-alerts__item:dir(rtl) { background: linear-gradient(270deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); }
.o-alerts__item--warn { --o-alerts-c: var(--o-warn); }
.o-alerts__item--bad { --o-alerts-c: var(--o-bad); }
.o-alerts__item::before { content: ""; position: absolute; inset-block: 14px; inset-inline-start: 0; width: 3px; border-start-end-radius: 3px; border-end-end-radius: 3px; background: var(--o-alerts-c); box-shadow: 0 0 12px 1px color-mix(in srgb, var(--o-alerts-c) 70%, transparent), 0 0 28px 4px color-mix(in srgb, var(--o-alerts-c) 25%, transparent); }
.o-alerts__icon { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: color-mix(in srgb, var(--o-alerts-c) 15%, transparent); color: var(--o-alerts-c); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-alerts-c) 28%, transparent), 0 0 18px -4px color-mix(in srgb, var(--o-alerts-c) 45%, transparent); }
.o-alerts__body { display: grid; gap: 3px; padding-block-start: 1px; color: var(--o-quiet); font-size: 14px; line-height: 1.5; }
.o-alerts__title { color: var(--o-text); font-size: 15px; font-weight: 600; line-height: 1.35; }
.o-alerts__act { display: inline-flex; align-items: center; gap: 6px; justify-self: start; margin-block-start: 6px; color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-alerts__act svg { transition: transform 0.2s ease; }
.o-alerts__act:dir(rtl) svg { transform: scaleX(-1); }
.o-alerts__act:hover svg { transform: translateX(3px); }
.o-alerts__act:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-alerts__close { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-alerts__close:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-alerts__close:active { transform: scale(0.94); }
.o-alerts :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 8px; }
.o-alerts__close:focus-visible { border-radius: 50%; }
@media (prefers-reduced-motion: reduce) { .o-alerts__act svg, .o-alerts__close { transition: none; } }
@container (max-width: 480px) {
  .o-alerts { padding: 40px 16px; }
  .o-alerts__item { gap: 12px; padding-inline: 16px 6px; }
  .o-alerts__icon { width: 34px; height: 34px; }
  .o-alerts__close { width: 44px; height: 44px; margin-block: -8px; }
}

.o-table { padding: 56px 40px; background: var(--o-backdrop); }
.o-table__card { max-width: 960px; margin: 0 auto; overflow: hidden; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); box-shadow: var(--o-shadow); }
.o-table__top { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; padding: 18px 20px; }
.o-table__top h3 { display: flex; align-items: baseline; gap: 10px; margin-inline-end: auto; font-size: 20px; }
.o-table__top h3 span { color: var(--o-quiet); font-family: var(--o-font-body); font-size: 14px; font-weight: 400; letter-spacing: 0; }
.o-table__filters { display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: color-mix(in srgb, var(--o-text) 6%, transparent); box-shadow: inset 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent); }
.o-table__fl { position: relative; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; border-radius: 999px; color: var(--o-quiet); font-size: 13.5px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease; }
.o-table__fl input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.o-table__fl em { color: var(--o-quiet); font-size: 12px; font-style: normal; font-variant-numeric: tabular-nums; }
.o-table__fl:hover { color: var(--o-text); }
.o-table__fl:has(:checked) { background: var(--o-surface); color: var(--o-text); font-weight: 600; box-shadow: inset 0 0 0 1px var(--o-edge), 0 1px 2px color-mix(in srgb, var(--o-text) 12%, transparent), 0 4px 10px -6px color-mix(in srgb, var(--o-text) 35%, transparent); }
.o-table__fl:has(:focus-visible) { outline: 2px solid var(--o-brand); outline-offset: 1px; }
.o-table__new { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 16px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 14px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease; }
.o-table__new:hover { transform: translateY(-1px); }
.o-table__new:active { transform: translateY(1px); }
.o-table__bulk { display: none; align-items: center; gap: 4px; margin: 0 12px 10px; padding: 6px 6px 6px 14px; border-radius: var(--o-radius-m); background: var(--o-text); color: var(--o-page); font-size: 13.5px; animation: o-table-in 0.2s ease-out; }
.o-table__bulk:dir(rtl) { padding: 6px 14px 6px 6px; }
.o-table__card:has(tbody :checked) .o-table__bulk { display: flex; }
.o-table__bulk b { margin-inline-end: auto; font-weight: 600; }
.o-table__bulk a { padding: 7px 12px; border-radius: calc(var(--o-radius-m) - 4px); font-weight: 500; transition: background-color 0.2s ease; }
.o-table__bulk a:hover { background: color-mix(in srgb, var(--o-page) 14%, transparent); }
.o-table__scroll { max-height: 440px; overflow: auto; border-block-start: 1px solid var(--o-line); }
.o-table table { width: 100%; min-width: 760px; border-collapse: separate; border-spacing: 0; font-size: 14.5px; }
.o-table th { position: sticky; inset-block-start: 0; z-index: 1; padding: 11px 12px; border-block-end: 1px solid var(--o-line); background: color-mix(in srgb, var(--o-surface) 72%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); color: var(--o-quiet); font-size: 12.5px; font-weight: 600; text-align: start; white-space: nowrap; }
.o-table td { height: 58px; padding: 8px 12px; border-block-end: 1px solid var(--o-line); white-space: nowrap; transition: background-color 0.15s ease; }
.o-table tbody tr:last-child td { border-block-end: 0; }
.o-table td b { display: block; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-table td small { color: var(--o-quiet); font-size: 12.5px; }
.o-table tbody tr:hover td { background: color-mix(in srgb, var(--o-text) 3%, transparent); }
.o-table tbody tr:has(:checked) td { background: color-mix(in srgb, var(--o-brand) 6%, var(--o-surface)); }
.o-table__pick { position: relative; width: 44px; padding-inline: 18px 6px !important; }
.o-table tbody tr:has(:checked) .o-table__pick::before { content: ""; position: absolute; inset-block: 10px; inset-inline-start: 0; width: 3px; border-radius: 0 3px 3px 0; background: var(--o-brand); box-shadow: 0 0 10px 1px color-mix(in srgb, var(--o-brand) 55%, transparent); }
.o-table tbody tr:has(:checked) .o-table__pick:dir(rtl)::before { border-radius: 3px 0 0 3px; }
.o-table input[type="checkbox"] { display: block; width: 18px; height: 18px; margin: 0; accent-color: var(--o-brand); cursor: pointer; }
.o-table input[type="checkbox"]:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
.o-table__who { display: inline-flex; align-items: center; gap: 10px; font-weight: 500; }
.o-table__who i { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); font-size: 11px; font-style: normal; font-weight: 700; }
.o-table__num { font-variant-numeric: tabular-nums; text-align: end !important; }
td.o-table__num { font-weight: 600; }
.o-table__st { --o-table-c: var(--o-quiet); display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 8px; border-radius: 999px; background: color-mix(in srgb, var(--o-table-c) 12%, transparent); color: var(--o-table-c); font-size: 12.5px; font-weight: 600; }
.o-table__st::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.is-paid .o-table__st { --o-table-c: var(--o-ok); }
.is-wait .o-table__st { --o-table-c: var(--o-warn); }
.is-late .o-table__st { --o-table-c: var(--o-bad); }
.o-table__more { display: grid; place-items: center; width: 34px; height: 34px; margin-inline-start: auto; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.15s ease, transform 0.15s ease; }
.o-table__more:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-table__more:active { transform: scale(0.94); }
.o-table__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.o-table__card:has(.o-table__fl--paid :checked) tbody tr:not(.is-paid), .o-table__card:has(.o-table__fl--wait :checked) tbody tr:not(.is-wait), .o-table__card:has(.o-table__fl--late :checked) tbody tr:not(.is-late) { display: none; }
.o-table__foot { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; border-block-start: 1px solid var(--o-line); color: var(--o-quiet); font-size: 13.5px; }
.o-table__foot div { display: flex; gap: 6px; }
.o-table__foot a { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--o-line); border-radius: 50%; color: var(--o-text); transition: background-color 0.15s ease, transform 0.15s ease; }
.o-table__foot a:hover { background: color-mix(in srgb, var(--o-text) 6%, transparent); }
.o-table__foot a:active { transform: scale(0.94); }
.o-table__foot a:dir(rtl) svg { transform: scaleX(-1); }
.o-table a:focus-visible, .o-table button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@keyframes o-table-in { from { opacity: 0; translate: 0 -4px; } }
@media (prefers-reduced-motion: reduce) { .o-table__bulk { animation: none; } .o-table__fl, .o-table__new, .o-table__bulk a, .o-table td, .o-table input, .o-table__more, .o-table__foot a { transition: none; } }
@container (max-width: 720px) {
  .o-table { padding: 36px 12px; }
  .o-table__top { padding: 16px 14px; }
  .o-table__filters { order: 3; width: 100%; overflow-x: auto; scrollbar-width: none; }
  .o-table__bulk a:nth-of-type(n+2) { display: none; }
  .o-table__foot { padding: 10px 14px; }
  .o-table__foot a { width: 44px; height: 44px; }
}

.o-table table { min-width: 0; }
```

## Sign in with a code — دخول برمز (`sign-in-with-a-code`)

- **EN:** Signing in to Sijill: the password is one way in, and a six-digit code by text is the other, offered from the first screen.
- **AR:** الدخول على سجل: كلمة المرور طريقة، والرمز من ستة أرقام برسالة نصية طريقة ثانية، معروض من أول شاشة.
- **Works with:** salla, zid

### Moments / Screens (اللحظات والشاشات)

#### 1. Two ways in — طريقتين للدخول
- **Why (EN):** The code by text sits above the password from the start, not hidden behind "Forgot it?", so the person who can't remember never gets stuck.
- **لماذا (AR):** الرمز بالرسالة فوق كلمة المرور من البداية، مو مخبّى ورا «نسيتها؟»، فاللي ما يتذكّر ما يعلق أبد.

**HTML (AR):**
```html
<div class="o-signin">
<form class="o-signin__card" action="#">
<a class="o-signin__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-signin__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>سجل</b></a>
<h3>هلا فيك مرة ثانية</h3>
<p class="o-signin__lead">سجّل دخولك وشوف مبيعات اليوم.</p>
<a class="o-signin__code" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>أرسل لي رمز برسالة نصية</a>
<p class="o-signin__or"><span>أو</span></p>
<div class="o-signin__f">
<label for="o-signin-email">الإيميل</label>
<input id="o-signin-email" type="email" value="noura@example.com" autocomplete="email">
</div>
<div class="o-signin__f">
<div class="o-signin__row"><label for="o-signin-pass">كلمة المرور</label><a href="#">نسيتها؟</a></div>
<div class="o-signin__pass">
<input id="o-signin-pass" type="password" value="20262026" autocomplete="current-password">
<button type="button" aria-label="اعرض كلمة المرور"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
</div>
</div>
<label class="o-signin__keep"><input type="checkbox" checked><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5L17.5 8.5"/></svg>خلّني مسجّل دخول</label>
<button class="o-signin__go" type="submit"><span>سجّل دخولك</span></button>
</form>
<p class="o-signin__new">جديد على سجل؟ <a href="#">ابدأ الحين</a></p>
</div>
```

**HTML (EN):**
```html
<div class="o-signin">
<form class="o-signin__card" action="#">
<a class="o-signin__logo" href="#"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor"/><path class="o-signin__lines" d="M8 9h8M8 12.5h8M8 16h5" stroke-width="1.8" stroke-linecap="round"/></svg><b>Sijill</b></a>
<h3>Welcome back</h3>
<p class="o-signin__lead">Sign in to see today's sales.</p>
<a class="o-signin__code" href="#"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>Send me a code by text</a>
<p class="o-signin__or"><span>or</span></p>
<div class="o-signin__f">
<label for="o-signin-email">Email</label>
<input id="o-signin-email" type="email" value="noura@example.com" autocomplete="email">
</div>
<div class="o-signin__f">
<div class="o-signin__row"><label for="o-signin-pass">Password</label><a href="#">Forgot it?</a></div>
<div class="o-signin__pass">
<input id="o-signin-pass" type="password" value="20262026" autocomplete="current-password">
<button type="button" aria-label="Show password"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
</div>
</div>
<label class="o-signin__keep"><input type="checkbox" checked><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5L17.5 8.5"/></svg>Keep me signed in</label>
<button class="o-signin__go" type="submit"><span>Sign in</span></button>
</form>
<p class="o-signin__new">New to Sijill? <a href="#">Start now</a></p>
</div>
```

#### 2. The code — الرمز
- **Why (EN):** It says where the code went, six boxes show how much is left to type, and the resend countdown stops people asking twice too soon.
- **لماذا (AR):** يقول وين راح الرمز، وست خانات توضّح كم باقي تكتب، وعدّاد إعادة الإرسال يمنع الطلب مرتين بسرعة.

**HTML (AR):**
```html
<div class="o-otp">
<form class="o-otp__card" action="#">
<span class="o-otp__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 8.5h6M9 11.5h4"/></svg></span>
<h3>شيّك على جوالك</h3>
<p class="o-otp__lead">أرسلنا رمز من 6 أرقام على <bdi dir="ltr">+966 55 *** 4821</bdi></p>
<fieldset class="o-otp__boxes" dir="ltr">
<legend>رمز التحقق</legend>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="الرقم 1" value="4"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 2" value="8"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 3" value="2"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 4" value="1"></span>
<span class="o-otp__box is-active"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 5" placeholder=" "></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 6" placeholder=" "></span>
</fieldset>
<p class="o-otp__again">ما وصلك؟ تقدر تعيد الإرسال بعد <b dir="ltr">0:24</b></p>
<button class="o-otp__go" type="submit">تحقق</button>
<a class="o-otp__change" href="#">غيّر الرقم</a>
</form>
</div>
```

**HTML (EN):**
```html
<div class="o-otp">
<form class="o-otp__card" action="#">
<span class="o-otp__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 8.5h6M9 11.5h4"/></svg></span>
<h3>Check your phone</h3>
<p class="o-otp__lead">We sent a 6-digit code to <bdi dir="ltr">+966 55 *** 4821</bdi></p>
<fieldset class="o-otp__boxes" dir="ltr">
<legend>Verification code</legend>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="Digit 1" value="4"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 2" value="8"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 3" value="2"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 4" value="1"></span>
<span class="o-otp__box is-active"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 5" placeholder=" "></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 6" placeholder=" "></span>
</fieldset>
<p class="o-otp__again">Didn't get it? Resend in <b dir="ltr">0:24</b></p>
<button class="o-otp__go" type="submit">Verify</button>
<a class="o-otp__change" href="#">Change number</a>
</form>
</div>
```

#### 3. A wrong code — رمز غلط
- **Why (EN):** What was typed stays, the boxes turn red together, the message says what to check, and a new code is one tap away.
- **لماذا (AR):** اللي انكتب يبقى، والخانات تحمر كلها مع بعض، والرسالة تقول وش تتأكد منه، والرمز الجديد بضغطة.

**HTML (AR):**
```html
<div class="o-otp">
<form class="o-otp__card is-bad" action="#">
<span class="o-otp__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 8.5h6M9 11.5h4"/></svg></span>
<h3>شيّك على جوالك</h3>
<p class="o-otp__lead">أرسلنا رمز من 6 أرقام على <bdi dir="ltr">+966 55 *** 4821</bdi></p>
<fieldset class="o-otp__boxes" dir="ltr" aria-invalid="true" aria-describedby="o-otp-bad">
<legend>رمز التحقق</legend>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="الرقم 1" value="4"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 2" value="8"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 3" value="2"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 4" value="1"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 5" value="7"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="الرقم 6" value="3"></span>
</fieldset>
<p class="o-otp__bad" id="o-otp-bad" role="alert"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>الرمز ما يطابق. شيّك على آخر رسالة من سجل.</p>
<p class="o-otp__again"><a href="#">أرسل رمز جديد</a></p>
<button class="o-otp__go" type="submit">تحقق</button>
<a class="o-otp__change" href="#">غيّر الرقم</a>
</form>
</div>
```

**HTML (EN):**
```html
<div class="o-otp">
<form class="o-otp__card is-bad" action="#">
<span class="o-otp__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M9 8.5h6M9 11.5h4"/></svg></span>
<h3>Check your phone</h3>
<p class="o-otp__lead">We sent a 6-digit code to <bdi dir="ltr">+966 55 *** 4821</bdi></p>
<fieldset class="o-otp__boxes" dir="ltr" aria-invalid="true" aria-describedby="o-otp-bad">
<legend>Verification code</legend>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="Digit 1" value="4"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 2" value="8"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 3" value="2"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 4" value="1"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 5" value="7"></span>
<span class="o-otp__box"><input type="text" inputmode="numeric" maxlength="1" aria-label="Digit 6" value="3"></span>
</fieldset>
<p class="o-otp__bad" id="o-otp-bad" role="alert"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>That code doesn't match. Check the latest text from Sijill.</p>
<p class="o-otp__again"><a href="#">Send a new code</a></p>
<button class="o-otp__go" type="submit">Verify</button>
<a class="o-otp__change" href="#">Change number</a>
</form>
</div>
```

### Shared Flow CSS
```css
@property --o-signin-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.o-signin { display: grid; justify-items: center; gap: 18px; padding: 56px 32px 48px; background: var(--o-backdrop); }
.o-signin__card { display: grid; gap: 14px; width: 100%; max-width: 420px; padding: 32px 28px 28px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-signin__logo { display: inline-flex; align-items: center; gap: 9px; justify-self: start; margin-block-end: 8px; font-family: var(--o-font-head); font-size: 17px; letter-spacing: var(--o-head-track); }
.o-signin__logo b { font-weight: var(--o-head-weight); }
.o-signin__lines { fill: none; stroke: var(--o-page); }
.o-signin__card h3 { font-size: 26px; }
.o-signin__lead { margin-block: -8px 6px; color: var(--o-quiet); font-size: 15px; }
.o-signin__code { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: color-mix(in srgb, var(--o-surface) 75%, transparent); font-size: 15px; font-weight: 600; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--o-text) 40%, transparent); transition: background-color 0.2s ease, transform 0.15s ease; }
.o-signin__code:hover { background: var(--o-surface); }
.o-signin__code:active { transform: translateY(1px); }
.o-signin__or { display: flex; align-items: center; gap: 12px; color: var(--o-quiet); font-size: 13px; }
.o-signin__or::before, .o-signin__or::after { content: ""; flex: 1; height: 1px; background: var(--o-line); }
.o-signin__f { display: grid; gap: 6px; }
.o-signin__f label { font-size: 13.5px; font-weight: 600; }
.o-signin__row { display: flex; align-items: baseline; justify-content: space-between; }
.o-signin__row a { color: var(--o-quiet); font-size: 13.5px; font-weight: 500; }
.o-signin__row a:hover { color: var(--o-text); }
.o-signin__f input { width: 100%; height: 48px; padding-inline: 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); font-size: 15.5px; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-signin__f input:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-signin__f input:focus { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 12%, transparent), 0 8px 24px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-signin__f input[type="email"] { direction: ltr; text-align: start; }
.o-signin__f input[type="email"]:dir(rtl) { text-align: end; }
.o-signin__pass { position: relative; }
.o-signin__pass input { padding-inline-end: 48px; letter-spacing: 0.12em; }
.o-signin__pass button { position: absolute; inset-block: 4px; inset-inline-end: 4px; display: grid; place-items: center; width: 40px; padding: 0; border: 0; border-radius: calc(var(--o-radius-m) - 4px); background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-signin__pass button:hover { background: color-mix(in srgb, var(--o-text) 7%, transparent); color: var(--o-text); }
.o-signin__pass button:active { transform: scale(0.94); }
.o-signin__keep { position: relative; display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 14px; cursor: pointer; }
.o-signin__keep input { flex: none; width: 20px; height: 20px; margin: 0; border: 2px solid color-mix(in srgb, var(--o-text) 30%, transparent); border-radius: 6px; background: var(--o-surface); cursor: pointer; -webkit-appearance: none; appearance: none; transition: background-color 0.2s ease, border-color 0.2s ease; }
.o-signin__keep input:checked { border-color: var(--o-brand); background: var(--o-brand); }
.o-signin__keep svg { position: absolute; inset-inline-start: 0; stroke: var(--o-on-brand); stroke-dasharray: 18; stroke-dashoffset: 18; pointer-events: none; transition: stroke-dashoffset 0.3s ease; }
.o-signin__keep:has(:checked) svg { stroke-dashoffset: 0; }
.o-signin__go { min-height: 50px; margin-block-start: 4px; border: 2px solid transparent; border-radius: var(--o-radius-btn); background: linear-gradient(180deg, color-mix(in srgb, var(--o-text) 82%, var(--o-page)), var(--o-text)) padding-box, conic-gradient(from var(--o-signin-a), var(--o-page), color-mix(in srgb, var(--o-text) 75%, var(--o-page)), color-mix(in srgb, var(--o-page) 80%, var(--o-text)), color-mix(in srgb, var(--o-text) 92%, var(--o-page)), var(--o-page)) border-box; color: var(--o-page); font-size: 15.5px; font-weight: 600; cursor: pointer; box-shadow: 0 0 0 1px color-mix(in srgb, var(--o-text) 25%, transparent), 0 10px 24px -10px color-mix(in srgb, var(--o-text) 60%, transparent); animation: o-signin-turn 6s linear infinite; transition: transform 0.15s ease; }
.o-signin__go:hover { transform: translateY(-1px); }
.o-signin__go:active { transform: translateY(1px); }
.o-signin a:focus-visible, .o-signin button:focus-visible, .o-signin__keep input:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
.o-signin__new { color: var(--o-quiet); font-size: 14.5px; }
.o-signin__new a { color: var(--o-text); font-weight: 600; text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--o-text) 30%, transparent); text-underline-offset: 3px; }
@keyframes o-signin-turn { to { --o-signin-a: 360deg; } }
@media (prefers-reduced-motion: reduce) { .o-signin__go { animation: none; } .o-signin__go, .o-signin__code, .o-signin__f input, .o-signin__keep input, .o-signin__keep svg, .o-signin__pass button { transition: none; } }
@container (max-width: 480px) { .o-signin { padding: 40px 16px 36px; } .o-signin__card { padding: 26px 18px 22px; } }

.o-otp { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-otp__card { display: grid; justify-items: center; gap: 12px; width: 100%; max-width: 440px; padding: 32px 28px 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); text-align: center; }
.o-otp__icon { display: grid; place-items: center; width: 56px; height: 56px; margin-block-end: 4px; border: 1px solid var(--o-edge); border-radius: 50%; background: var(--o-soft); color: var(--o-brand); box-shadow: 0 10px 30px -8px color-mix(in srgb, var(--o-accent) 60%, transparent); }
.o-otp__card h3 { font-size: 22px; }
.o-otp__lead { max-width: 30ch; color: var(--o-quiet); font-size: 14.5px; }
.o-otp__lead bdi { color: var(--o-text); font-weight: 600; white-space: nowrap; }
.o-otp__boxes { display: flex; justify-content: center; gap: 10px; width: 100%; margin: 12px 0 4px; padding: 0; border: 0; }
.o-otp__boxes legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.o-otp__box { position: relative; flex: 1 1 0; max-width: 52px; }
.o-otp__box input { width: 100%; height: 60px; padding: 0; border: 1px solid var(--o-edge); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-surface) 72%, transparent); font-family: var(--o-font-head); font-size: 26px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; caret-color: var(--o-brand); outline: none; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 2px 6px -2px color-mix(in srgb, var(--o-text) 14%, transparent); transition: border-color 0.2s ease, box-shadow 0.2s ease, translate 0.2s ease; }
.o-otp__box input:not(:placeholder-shown) { border-color: color-mix(in srgb, var(--o-text) 22%, transparent); }
.o-otp__box input:hover { border-color: color-mix(in srgb, var(--o-text) 40%, transparent); }
.o-otp__box input:focus, .o-otp:not(:focus-within) .is-active input { border-color: var(--o-brand); translate: 0 -2px; box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 10px 26px -8px color-mix(in srgb, var(--o-accent) 75%, transparent); }
.o-otp:not(:focus-within) .is-active::after { content: ""; position: absolute; inset-inline-start: calc(50% - 1px); inset-block: 18px; width: 2px; border-radius: 2px; background: var(--o-brand); translate: 0 -2px; animation: o-otp-blink 1.1s steps(1) infinite; }
.o-otp__again { color: var(--o-quiet); font-size: 14px; }
.o-otp__again b { color: var(--o-text); font-variant-numeric: tabular-nums; }
.o-otp__go { width: 100%; min-height: 48px; margin-block-start: 6px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-otp__go:hover { transform: translateY(-1px); }
.o-otp__go:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-otp__change { padding: 8px 12px; color: var(--o-quiet); font-size: 14px; font-weight: 500; }
.o-otp__change:hover { color: var(--o-text); }
.o-otp__go:focus-visible, .o-otp__change:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-otp-blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .o-otp .is-active::after { animation: none !important; } .o-otp__box input, .o-otp__go { transition: none; } }
@container (max-width: 440px) { .o-otp { padding: 40px 16px; } .o-otp__card { padding: 28px 18px 20px; } .o-otp__boxes { gap: 7px; } .o-otp__box input { height: 54px; font-size: 22px; } }

.o-otp__card.is-bad .o-otp__box input { border-color: var(--o-bad); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-bad) 12%, transparent); color: var(--o-bad); }
.o-otp__bad { margin-block-start: 14px; color: var(--o-bad); font-size: 14px; font-weight: 500; text-align: center; text-wrap: balance; }
.o-otp__bad svg { margin-inline-end: 6px; vertical-align: -3px; }
.o-otp__again a { color: var(--o-text); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.o-otp__again a:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
```

## A sign-up in three moments — تسجيل في ثلاث لحظات (`sign-up-moments`)

- **EN:** Sijill's sign-up form before anything is typed, when the email is wrong, and when it worked.
- **AR:** نموذج التسجيل في سجل قبل ما تكتب شي، ولما يكون الإيميل غلط، ولما ينجح.
- **Works with:** salla, zid

### Moments / Screens (اللحظات والشاشات)

#### 1. Before — قبل
- **Why (EN):** Two fields and one button. The first field is ready to type in, and the line on top says what you get once it's done.
- **لماذا (AR):** حقلين وزر واحد. أول حقل جاهز تكتب فيه، والسطر اللي فوق يقول وش تاخذ لما تخلص.

**HTML (AR):**
```html
<div class="o-vf">
<form class="o-vf__card" action="#">
<h3>ابدأ مع سجل</h3>
<p class="o-vf__lead">معلومتين بس، ومتجرك جاهز يرسل أول فاتورة.</p>
<div class="o-vf__f is-focus">
<input id="o-vf-shop" type="text" placeholder=" " autocomplete="organization">
<label for="o-vf-shop">اسم المتجر</label>
</div>
<div class="o-vf__f">
<input id="o-vf-email" type="email" placeholder=" " autocomplete="email">
<label for="o-vf-email">الإيميل</label>
</div>
<button class="o-vf__save" type="submit">أنشئ الحساب</button>
</form>
</div>
```

**HTML (EN):**
```html
<div class="o-vf">
<form class="o-vf__card" action="#">
<h3>Start with Sijill</h3>
<p class="o-vf__lead">Two details and your shop is ready to send its first invoice.</p>
<div class="o-vf__f is-focus">
<input id="o-vf-shop" type="text" placeholder=" " autocomplete="organization">
<label for="o-vf-shop">Shop name</label>
</div>
<div class="o-vf__f">
<input id="o-vf-email" type="email" placeholder=" " autocomplete="email">
<label for="o-vf-email">Email</label>
</div>
<button class="o-vf__save" type="submit">Create account</button>
</form>
</div>
```

#### 2. A mistake — غلط
- **Why (EN):** What you typed stays, the right field gets a tick, and the wrong one says exactly what is missing, with an example.
- **لماذا (AR):** اللي كتبته يبقى، والحقل الصح ياخذ علامة صح، والغلط يقول بالضبط وش الناقص مع مثال.

**HTML (AR):**
```html
<div class="o-vf">
<form class="o-vf__card" action="#">
<h3>ابدأ مع سجل</h3>
<p class="o-vf__lead">معلومتين بس، ومتجرك جاهز يرسل أول فاتورة.</p>
<div class="o-vf__f is-good">
<input id="o-vf-shop" type="text" placeholder=" " value="زاوية للتقنية المنزلية" autocomplete="organization">
<label for="o-vf-shop">اسم المتجر</label>
<svg class="o-vf__ok" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
</div>
<div class="o-vf__f">
<input id="o-vf-email" type="email" placeholder=" " value="noura@example" aria-invalid="true" aria-describedby="o-vf-email-msg" autocomplete="email">
<label for="o-vf-email">الإيميل</label>
<p class="o-vf__msg" id="o-vf-email-msg"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg><span>كمّل آخر الإيميل، مثل <bdi>noura@example.com</bdi></span></p>
</div>
<button class="o-vf__save" type="submit">أنشئ الحساب</button>
</form>
</div>
```

**HTML (EN):**
```html
<div class="o-vf">
<form class="o-vf__card" action="#">
<h3>Start with Sijill</h3>
<p class="o-vf__lead">Two details and your shop is ready to send its first invoice.</p>
<div class="o-vf__f is-good">
<input id="o-vf-shop" type="text" placeholder=" " value="Zawiya Home Tech" autocomplete="organization">
<label for="o-vf-shop">Shop name</label>
<svg class="o-vf__ok" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
</div>
<div class="o-vf__f">
<input id="o-vf-email" type="email" placeholder=" " value="noura@example" aria-invalid="true" aria-describedby="o-vf-email-msg" autocomplete="email">
<label for="o-vf-email">Email</label>
<p class="o-vf__msg" id="o-vf-email-msg"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg><span>Add the end of the address, like <bdi>noura@example.com</bdi></span></p>
</div>
<button class="o-vf__save" type="submit">Create account</button>
</form>
</div>
```

#### 3. Done — تم
- **Why (EN):** The form is gone, so nobody sends it twice. It says where the link went, how long it lasts and the one thing to do next.
- **لماذا (AR):** النموذج اختفى، فمحد يرسله مرتين. ويقول وين راح الرابط، وكم يشتغل، والشي الوحيد اللي تسويه بعدها.

**HTML (AR):**
```html
<div class="o-alerts">
<div class="o-alerts__item o-alerts__item--ok" role="status">
<i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
<div class="o-alerts__body">
<p class="o-alerts__title">حسابك جاهز</p>
<p>أرسلنا رابط على noura@example.com. افتحه خلال 24 ساعة وحط كلمة المرور.</p>
<a class="o-alerts__act" href="#">افتح الإيميل<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div>
</div>
</div>
```

**HTML (EN):**
```html
<div class="o-alerts">
<div class="o-alerts__item o-alerts__item--ok" role="status">
<i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
<div class="o-alerts__body">
<p class="o-alerts__title">Your account is ready</p>
<p>We sent a link to noura@example.com. Open it within 24 hours to set your password.</p>
<a class="o-alerts__act" href="#">Open my email<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div>
</div>
</div>
```

### Shared Flow CSS
```css
.o-vf { display: grid; place-items: center; padding: 56px 32px; background: var(--o-backdrop); }
.o-vf__card { display: grid; gap: 16px; width: 100%; max-width: 440px; padding: 28px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-vf__card h3 { font-size: 21px; }
.o-vf__lead { margin-block: -10px 4px; color: var(--o-quiet); font-size: 14.5px; }
.o-vf__f { position: relative; }
.o-vf__f input { width: 100%; height: 56px; padding: 22px 16px 6px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: var(--o-surface); font-size: 16px; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.o-vf__f input:hover { border-color: color-mix(in srgb, var(--o-text) 35%, var(--o-line)); }
.o-vf__f label { position: absolute; inset-inline-start: 17px; inset-block-start: 17px; color: var(--o-quiet); font-size: 16px; line-height: 1.4; pointer-events: none; transition: inset-block-start 0.2s ease, font-size 0.2s ease, color 0.2s ease; }
.o-vf__f:has(input:focus, input:not(:placeholder-shown)) label { inset-block-start: 8px; font-size: 12px; font-weight: 500; }
.o-vf__f input:focus, .o-vf:not(:focus-within) .is-focus input { border-color: var(--o-brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-brand) 14%, transparent), 0 8px 28px -10px color-mix(in srgb, var(--o-accent) 70%, transparent); }
.o-vf__f:has(input:focus) label, .o-vf:not(:focus-within) .is-focus label { color: var(--o-text); }
.o-vf__f.is-good input { padding-inline-end: 44px; }
.o-vf__ok { position: absolute; inset-inline-end: 16px; inset-block-start: 18px; stroke: var(--o-ok); stroke-dasharray: 24; stroke-dashoffset: 24; animation: o-vf-draw 0.5s 0.3s ease-out forwards; }
.o-vf__f:has(input[aria-invalid="true"], input:user-invalid) input { border-color: var(--o-bad); box-shadow: 0 0 0 4px color-mix(in srgb, var(--o-bad) 14%, transparent); animation: o-vf-shake 0.42s ease-in-out 1; }
.o-vf__f:has(input[aria-invalid="true"], input:user-invalid) label { color: var(--o-bad); }
.o-vf__msg, .o-vf__hint { display: flex; align-items: flex-start; gap: 6px; margin-block-start: 8px; padding-inline: 4px; font-size: 13.5px; line-height: 1.45; }
.o-vf__msg { color: var(--o-bad); font-weight: 500; }
.o-vf__msg svg { margin-block-start: 1px; }
.o-vf__msg bdi { font-weight: 600; }
.o-vf__hint { justify-content: space-between; color: var(--o-quiet); }
.o-vf__count { font-variant-numeric: tabular-nums; }
.o-vf__save { min-height: 48px; margin-block-start: 6px; border: 0; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 28%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-brand) 70%, transparent); transition: transform 0.15s ease, box-shadow 0.15s ease; }
.o-vf__save:hover { transform: translateY(-1px); }
.o-vf__save:active { transform: translateY(1px); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-on-brand) 20%, transparent), 0 3px 8px -4px color-mix(in srgb, var(--o-brand) 70%, transparent); }
.o-vf__save:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 3px; }
@keyframes o-vf-shake { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }
@keyframes o-vf-draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .o-vf__f input, .o-vf__f label, .o-vf__save { transition: none; } .o-vf__f input { animation: none !important; } .o-vf__ok { animation: none; stroke-dashoffset: 0; } }
@container (max-width: 480px) { .o-vf { padding: 40px 16px; } .o-vf__card { padding: 22px 18px; } }

.o-alerts { display: grid; justify-items: center; gap: 14px; padding: 56px 32px; background: var(--o-backdrop); }
.o-alerts__item { --o-alerts-c: var(--o-ok); position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: start; width: 100%; max-width: 540px; padding-block: 16px; padding-inline: 20px 12px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: linear-gradient(90deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-alerts__item:dir(rtl) { background: linear-gradient(270deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); }
.o-alerts__item--warn { --o-alerts-c: var(--o-warn); }
.o-alerts__item--bad { --o-alerts-c: var(--o-bad); }
.o-alerts__item::before { content: ""; position: absolute; inset-block: 14px; inset-inline-start: 0; width: 3px; border-start-end-radius: 3px; border-end-end-radius: 3px; background: var(--o-alerts-c); box-shadow: 0 0 12px 1px color-mix(in srgb, var(--o-alerts-c) 70%, transparent), 0 0 28px 4px color-mix(in srgb, var(--o-alerts-c) 25%, transparent); }
.o-alerts__icon { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: color-mix(in srgb, var(--o-alerts-c) 15%, transparent); color: var(--o-alerts-c); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-alerts-c) 28%, transparent), 0 0 18px -4px color-mix(in srgb, var(--o-alerts-c) 45%, transparent); }
.o-alerts__body { display: grid; gap: 3px; padding-block-start: 1px; color: var(--o-quiet); font-size: 14px; line-height: 1.5; }
.o-alerts__title { color: var(--o-text); font-size: 15px; font-weight: 600; line-height: 1.35; }
.o-alerts__act { display: inline-flex; align-items: center; gap: 6px; justify-self: start; margin-block-start: 6px; color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-alerts__act svg { transition: transform 0.2s ease; }
.o-alerts__act:dir(rtl) svg { transform: scaleX(-1); }
.o-alerts__act:hover svg { transform: translateX(3px); }
.o-alerts__act:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-alerts__close { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-alerts__close:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-alerts__close:active { transform: scale(0.94); }
.o-alerts :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 8px; }
.o-alerts__close:focus-visible { border-radius: 50%; }
@media (prefers-reduced-motion: reduce) { .o-alerts__act svg, .o-alerts__close { transition: none; } }
@container (max-width: 480px) {
  .o-alerts { padding: 40px 16px; }
  .o-alerts__item { gap: 12px; padding-inline: 16px 6px; }
  .o-alerts__icon { width: 34px; height: 34px; }
  .o-alerts__close { width: 44px; height: 44px; margin-block: -8px; }
}
```

## Undo, or ask first — تراجع، أو اسأل أول (`undo-or-ask`)

- **EN:** In Sijill, a small change just happens and can be undone from a toast. A big one asks first, in plain words, and then says what it did.
- **AR:** في سجل، التغيير الصغير يصير على طول وينرجع فيه من التنبيه. والكبير يسأل أول بكلام واضح، وبعدها يقول وش سوّى.
- **Works with:** salla, zid

### Moments / Screens (اللحظات والشاشات)

#### 1. Small: do it, offer undo — صغير: سوّه واعرض التراجع
- **Why (EN):** Archiving an invoice costs nothing to reverse, so it happens at once and a toast offers Undo for a few seconds. A question would only slow people down.
- **لماذا (AR):** أرشفة فاتورة ترجع بسهولة، فتصير على طول ويطلع تنبيه فيه «تراجع» لكم ثانية. السؤال بس يعطّل الناس.

**HTML (AR):**
```html
<div class="o-toasts">
<div class="o-toasts__page" aria-hidden="true">
<div class="o-toasts__head"><b>الفواتير</b><span class="o-toasts__new">فاتورة جديدة</span></div>
<div class="o-toasts__row"><span>2041</span><span>نورة القحطاني</span><span>1,250 ر.س</span><i>مدفوعة</i></div>
<div class="o-toasts__row"><span>2040</span><span>عمر الدوسري</span><span>449 ر.س</span><i>مدفوعة</i></div>
<div class="o-toasts__row"><span>2038</span><span>خالد الشهري</span><span>329 ر.س</span><i>مدفوعة</i></div>
<div class="o-toasts__row"><span>2037</span><span>سارة العتيبي</span><span>699 ر.س</span><i>مدفوعة</i></div>
</div>
<ol class="o-toasts__stack" aria-label="الإشعارات" aria-live="polite">
<li class="o-toasts__toast">
<i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
<p><b>نقلنا الفاتورة 2039 للأرشيف</b><span>ريم الزهراني، 2,180 ر.س</span></p>
<button class="o-toasts__undo" type="button">تراجع</button>
<button class="o-toasts__x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</li>
</ol>
</div>
```

**HTML (EN):**
```html
<div class="o-toasts">
<div class="o-toasts__page" aria-hidden="true">
<div class="o-toasts__head"><b>Invoices</b><span class="o-toasts__new">New invoice</span></div>
<div class="o-toasts__row"><span>2041</span><span>Noura Alqahtani</span><span>1,250 SAR</span><i>Paid</i></div>
<div class="o-toasts__row"><span>2040</span><span>Omar Aldossary</span><span>449 SAR</span><i>Paid</i></div>
<div class="o-toasts__row"><span>2038</span><span>Khalid Alshehri</span><span>329 SAR</span><i>Paid</i></div>
<div class="o-toasts__row"><span>2037</span><span>Sara Alotaibi</span><span>699 SAR</span><i>Paid</i></div>
</div>
<ol class="o-toasts__stack" aria-label="Notifications" aria-live="polite">
<li class="o-toasts__toast">
<i class="o-toasts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
<p><b>Invoice 2039 archived</b><span>Reem Alzahrani, 2,180 SAR</span></p>
<button class="o-toasts__undo" type="button">Undo</button>
<button class="o-toasts__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</li>
</ol>
</div>
```

#### 2. Big: ask, and say what happens — كبير: اسأل وقل وش يصير
- **Why (EN):** Deleting can't be undone, so it asks. The question names the invoice, the amount and what stays, and each button says what it does, never just yes or no.
- **لماذا (AR):** الحذف ما ينرجع فيه، فيسأل. السؤال يسمّي الفاتورة والمبلغ ووش اللي يبقى، وكل زر يقول وش يسوي، مو بس نعم أو لا.

**HTML (AR):**
```html
<div class="o-confirm">
<div class="o-confirm__page" aria-hidden="true">
<div class="o-confirm__head"><b>الفواتير</b><span>فاتورة جديدة</span></div>
<div class="o-confirm__row"><span>2044</span><span>خالد الشهري</span><span>315 ر.س</span></div>
<div class="o-confirm__row"><span>2043</span><span>فيصل الحربي</span><span>860 ر.س</span></div>
<div class="o-confirm__row"><span>2042</span><span>سارة العتيبي</span><span>2,400 ر.س</span></div>
<div class="o-confirm__row"><span>2041</span><span>نورة القحطاني</span><span>1,250 ر.س</span></div>
<div class="o-confirm__row"><span>2040</span><span>عمر الدوسري</span><span>449 ر.س</span></div>
</div>
<div class="o-confirm__scrim">
<div class="o-confirm__box" role="alertdialog" aria-modal="true" aria-labelledby="o-confirm-title" aria-describedby="o-confirm-text">
<button class="o-confirm__x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
<i class="o-confirm__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></i>
<h3 id="o-confirm-title">تحذف الفاتورة 2043؟</h3>
<p id="o-confirm-text">بتنحذف نهائياً هي وملفها. باقي فواتير فيصل تبقى مثل ما هي.</p>
<div class="o-confirm__item">
<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>
<span><b>فاتورة 2043</b>فيصل الحربي، 9 نوفمبر</span>
<strong>860 ر.س</strong>
</div>
<div class="o-confirm__btns">
<button class="o-confirm__keep" type="button">خلّ الفاتورة</button>
<button class="o-confirm__del" type="button">احذف الفاتورة</button>
</div>
</div>
</div>
</div>
```

**HTML (EN):**
```html
<div class="o-confirm">
<div class="o-confirm__page" aria-hidden="true">
<div class="o-confirm__head"><b>Invoices</b><span>New invoice</span></div>
<div class="o-confirm__row"><span>2044</span><span>Khalid Alshehri</span><span>315 SAR</span></div>
<div class="o-confirm__row"><span>2043</span><span>Faisal Alharbi</span><span>860 SAR</span></div>
<div class="o-confirm__row"><span>2042</span><span>Sara Alotaibi</span><span>2,400 SAR</span></div>
<div class="o-confirm__row"><span>2041</span><span>Noura Alqahtani</span><span>1,250 SAR</span></div>
<div class="o-confirm__row"><span>2040</span><span>Omar Aldossary</span><span>449 SAR</span></div>
</div>
<div class="o-confirm__scrim">
<div class="o-confirm__box" role="alertdialog" aria-modal="true" aria-labelledby="o-confirm-title" aria-describedby="o-confirm-text">
<button class="o-confirm__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
<i class="o-confirm__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></i>
<h3 id="o-confirm-title">Delete invoice 2043?</h3>
<p id="o-confirm-text">It goes for good, with its PDF. Faisal's other invoices stay as they are.</p>
<div class="o-confirm__item">
<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>
<span><b>Invoice 2043</b>Faisal Alharbi, 9 Nov</span>
<strong>860 SAR</strong>
</div>
<div class="o-confirm__btns">
<button class="o-confirm__keep" type="button">Keep invoice</button>
<button class="o-confirm__del" type="button">Delete invoice</button>
</div>
</div>
</div>
</div>
```

#### 3. After: say it is done — بعدها: قل إنه تم
- **Why (EN):** It confirms exactly what went, what stayed, and gives the way back to the list.
- **لماذا (AR):** يأكد بالضبط وش راح ووش بقى، ويعطي طريق الرجوع للقائمة.

**HTML (AR):**
```html
<div class="o-alerts">
<div class="o-alerts__item o-alerts__item--ok" role="status">
<i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
<div class="o-alerts__body">
<p class="o-alerts__title">انحذفت الفاتورة 2043</p>
<p>راحت هي وملفها. وباقي فواتير فيصل الحربي الثلاث مثل ما هي.</p>
<a class="o-alerts__act" href="#">ارجع للفواتير<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div>
<button class="o-alerts__close" type="button" aria-label="إخفاء"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</div>
</div>
```

**HTML (EN):**
```html
<div class="o-alerts">
<div class="o-alerts__item o-alerts__item--ok" role="status">
<i class="o-alerts__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>
<div class="o-alerts__body">
<p class="o-alerts__title">Invoice 2043 deleted</p>
<p>It went with its PDF. Faisal Alharbi's other three invoices are as they were.</p>
<a class="o-alerts__act" href="#">Back to invoices<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</div>
<button class="o-alerts__close" type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
</div>
</div>
```

### Shared Flow CSS
```css
.o-toasts { position: relative; padding: 40px 40px 56px; background: var(--o-backdrop); }
.o-toasts__page { display: grid; padding: 20px 22px 12px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); color: var(--o-quiet); font-size: 13.5px; box-shadow: var(--o-shadow); }
.o-toasts__head { display: flex; align-items: center; justify-content: space-between; padding-block-end: 12px; }
.o-toasts__head b { color: var(--o-text); font-family: var(--o-font-head); font-size: 18px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-toasts__new { padding: 7px 14px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 13px; font-weight: 600; }
.o-toasts__row { display: grid; grid-template-columns: 52px minmax(0, 1fr) 96px 72px; align-items: center; gap: 12px; padding-block: 11px; border-block-start: 1px solid var(--o-line); }
.o-toasts__row span:nth-child(2) { color: var(--o-text); }
.o-toasts__row i { justify-self: end; padding: 2px 9px; border-radius: 999px; background: var(--o-soft); font-size: 12.5px; font-style: normal; }
.o-toasts__stack { position: absolute; inset-block-end: 32px; inset-inline-end: 24px; width: 360px; height: 224px; }
.o-toasts__toast { position: absolute; inset-inline: 0; inset-block-end: 0; display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 10px; height: 68px; padding-inline: 14px 8px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); transform-origin: 50% 100%; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.35s ease; }
.o-toasts__toast:nth-child(1) { z-index: 3; }
.o-toasts__toast:nth-child(2) { z-index: 2; transform: translateY(-16px) scale(0.94); background: color-mix(in srgb, var(--o-surface) 82%, transparent); }
.o-toasts__toast:nth-child(3) { z-index: 1; transform: translateY(-31px) scale(0.88); background: color-mix(in srgb, var(--o-surface) 72%, transparent); }
.o-toasts__toast > * { transition: opacity 0.25s ease; }
.o-toasts__toast:nth-child(n+2) > * { opacity: 0; }
.o-toasts__stack:is(:hover, :focus-within) .o-toasts__toast:nth-child(2) { transform: translateY(-78px); background: var(--o-glass); }
.o-toasts__stack:is(:hover, :focus-within) .o-toasts__toast:nth-child(3) { transform: translateY(-156px); background: var(--o-glass); }
.o-toasts__stack:is(:hover, :focus-within) .o-toasts__toast > * { opacity: 1; }
.o-toasts__icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--o-soft); color: var(--o-brand); box-shadow: inset 0 0 0 1px var(--o-edge); }
.o-toasts__toast:first-child .o-toasts__icon { background: color-mix(in srgb, var(--o-ok) 15%, transparent); color: var(--o-ok); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-ok) 28%, transparent); }
.o-toasts__toast p { display: grid; min-width: 0; line-height: 1.35; }
.o-toasts__toast p b, .o-toasts__toast p span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.o-toasts__toast p b { font-size: 14.5px; font-weight: 600; }
.o-toasts__toast p span { color: var(--o-quiet); font-size: 13px; }
.o-toasts__undo { min-height: 32px; padding: 0 12px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-btn); background: color-mix(in srgb, var(--o-surface) 70%, transparent); color: var(--o-text); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent); transition: background-color 0.2s ease, transform 0.15s ease; }
.o-toasts__undo:hover { background: var(--o-surface); }
.o-toasts__undo:active { transform: translateY(1px); }
.o-toasts__x { display: grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-toasts__x:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-toasts__x:active { transform: scale(0.94); }
.o-toasts button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-toasts__toast, .o-toasts__toast > *, .o-toasts button { transition: none; } }
@container (max-width: 560px) {
  .o-toasts { padding: 24px 12px 40px; }
  .o-toasts__page { padding: 16px 16px 8px; }
  .o-toasts__row { grid-template-columns: 40px minmax(0, 1fr) 72px; }
  .o-toasts__row i { display: none; }
  .o-toasts__stack { inset-inline: 12px; inset-block-end: 16px; width: auto; }
  .o-toasts__undo { min-height: 44px; padding: 0 14px; }
  .o-toasts__x { width: 44px; height: 44px; }
  .o-toasts__toast { padding-inline: 12px 2px; gap: 6px; }
}

.o-confirm { position: relative; padding: 32px; background: var(--o-backdrop); }
.o-confirm__page { display: grid; padding: 20px 22px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-l); background: var(--o-surface); color: var(--o-quiet); font-size: 14px; }
.o-confirm__head { display: flex; align-items: center; justify-content: space-between; padding-block-end: 14px; }
.o-confirm__head b { color: var(--o-text); font-family: var(--o-font-head); font-size: 20px; font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); }
.o-confirm__head span { padding: 8px 16px; border-radius: var(--o-radius-btn); background: var(--o-brand); color: var(--o-on-brand); font-size: 13px; font-weight: 600; }
.o-confirm__row { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; padding-block: 13px; border-block-start: 1px solid var(--o-line); }
.o-confirm__row span:nth-child(2) { color: var(--o-text); }
.o-confirm__scrim { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; -webkit-backdrop-filter: blur(3px) brightness(0.72) saturate(120%); backdrop-filter: blur(3px) brightness(0.72) saturate(120%); }
.o-confirm__box { position: relative; display: grid; justify-items: start; gap: 8px; width: 100%; max-width: 400px; padding: 24px; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: color-mix(in srgb, var(--o-surface) 90%, transparent); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 0 0 1px color-mix(in srgb, var(--o-text) 6%, transparent), 0 30px 60px -24px color-mix(in srgb, var(--o-text) 45%, transparent), var(--o-shadow); }
.o-confirm__x { position: absolute; inset-block-start: 14px; inset-inline-end: 14px; display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, transform 0.15s ease; }
.o-confirm__x:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-confirm__x:active { transform: scale(0.94); }
.o-confirm__icon { display: grid; place-items: center; width: 44px; height: 44px; margin-block-end: 6px; border-radius: 50%; background: color-mix(in srgb, var(--o-bad) 14%, transparent); color: var(--o-bad); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-bad) 28%, transparent), 0 0 0 6px color-mix(in srgb, var(--o-bad) 7%, transparent), 0 0 24px -2px color-mix(in srgb, var(--o-bad) 40%, transparent); }
.o-confirm__box h3 { font-size: 19px; }
.o-confirm__box > p { color: var(--o-quiet); font-size: 14.5px; line-height: 1.55; text-wrap: pretty; }
.o-confirm__item { display: flex; align-items: center; gap: 12px; width: 100%; margin-block: 8px 6px; padding: 12px 14px; border: 1px solid var(--o-line); border-radius: var(--o-radius-m); background: color-mix(in srgb, var(--o-page) 70%, transparent); color: var(--o-quiet); font-size: 13px; }
.o-confirm__item span { display: grid; flex: 1; }
.o-confirm__item b { color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-confirm__item strong { color: var(--o-text); font-size: 14.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.o-confirm__btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; margin-block-start: 8px; }
.o-confirm__btns button { min-height: 44px; padding: 0 14px; border: 1px solid transparent; border-radius: var(--o-radius-btn); font: inherit; font-size: 14.5px; font-weight: 600; cursor: pointer; transition: transform 0.15s ease, background-color 0.2s ease, box-shadow 0.15s ease; }
.o-confirm__keep { border-color: color-mix(in srgb, var(--o-text) 14%, transparent); background: color-mix(in srgb, var(--o-text) 5%, transparent); color: var(--o-text); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), 0 1px 2px color-mix(in srgb, var(--o-text) 8%, transparent); }
.o-confirm__keep:hover { background: var(--o-surface); }
.o-confirm__del { background: var(--o-bad); color: var(--o-page); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-page) 30%, transparent), 0 8px 18px -8px color-mix(in srgb, var(--o-bad) 80%, transparent); }
.o-confirm__del:hover { background: color-mix(in srgb, var(--o-bad) 90%, var(--o-text)); }
.o-confirm__btns button:hover { transform: translateY(-1px); }
.o-confirm__btns button:active { transform: translateY(1px); }
.o-confirm button:focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .o-confirm button { transition: none; } }
@container (max-width: 560px) {
  .o-confirm { padding: 16px 12px; }
  .o-confirm__page { padding: 16px 16px 160px; }
  .o-confirm__scrim { padding: 12px; }
  .o-confirm__box { padding: 20px; }
  .o-confirm__x { width: 44px; height: 44px; inset-block-start: 8px; inset-inline-end: 8px; }
}

.o-alerts { display: grid; justify-items: center; gap: 14px; padding: 56px 32px; background: var(--o-backdrop); }
.o-alerts__item { --o-alerts-c: var(--o-ok); position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: start; width: 100%; max-width: 540px; padding-block: 16px; padding-inline: 20px 12px; overflow: hidden; border: 1px solid var(--o-edge); border-radius: var(--o-radius-l); background: linear-gradient(90deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); -webkit-backdrop-filter: blur(var(--o-blur)) saturate(160%); backdrop-filter: blur(var(--o-blur)) saturate(160%); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--o-surface) 70%, transparent), var(--o-shadow); }
.o-alerts__item:dir(rtl) { background: linear-gradient(270deg, color-mix(in srgb, var(--o-alerts-c) 13%, transparent), transparent 42%), var(--o-glass); }
.o-alerts__item--warn { --o-alerts-c: var(--o-warn); }
.o-alerts__item--bad { --o-alerts-c: var(--o-bad); }
.o-alerts__item::before { content: ""; position: absolute; inset-block: 14px; inset-inline-start: 0; width: 3px; border-start-end-radius: 3px; border-end-end-radius: 3px; background: var(--o-alerts-c); box-shadow: 0 0 12px 1px color-mix(in srgb, var(--o-alerts-c) 70%, transparent), 0 0 28px 4px color-mix(in srgb, var(--o-alerts-c) 25%, transparent); }
.o-alerts__icon { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: color-mix(in srgb, var(--o-alerts-c) 15%, transparent); color: var(--o-alerts-c); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--o-alerts-c) 28%, transparent), 0 0 18px -4px color-mix(in srgb, var(--o-alerts-c) 45%, transparent); }
.o-alerts__body { display: grid; gap: 3px; padding-block-start: 1px; color: var(--o-quiet); font-size: 14px; line-height: 1.5; }
.o-alerts__title { color: var(--o-text); font-size: 15px; font-weight: 600; line-height: 1.35; }
.o-alerts__act { display: inline-flex; align-items: center; gap: 6px; justify-self: start; margin-block-start: 6px; color: var(--o-text); font-size: 14px; font-weight: 600; }
.o-alerts__act svg { transition: transform 0.2s ease; }
.o-alerts__act:dir(rtl) svg { transform: scaleX(-1); }
.o-alerts__act:hover svg { transform: translateX(3px); }
.o-alerts__act:dir(rtl):hover svg { transform: scaleX(-1) translateX(3px); }
.o-alerts__close { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--o-quiet); cursor: pointer; transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease; }
.o-alerts__close:hover { background: color-mix(in srgb, var(--o-text) 8%, transparent); color: var(--o-text); }
.o-alerts__close:active { transform: scale(0.94); }
.o-alerts :where(a, button):focus-visible { outline: 2px solid var(--o-brand); outline-offset: 2px; border-radius: 8px; }
.o-alerts__close:focus-visible { border-radius: 50%; }
@media (prefers-reduced-motion: reduce) { .o-alerts__act svg, .o-alerts__close { transition: none; } }
@container (max-width: 480px) {
  .o-alerts { padding: 40px 16px; }
  .o-alerts__item { gap: 12px; padding-inline: 16px 6px; }
  .o-alerts__icon { width: 34px; height: 34px; }
  .o-alerts__close { width: 44px; height: 44px; margin-block: -8px; }
}
```
