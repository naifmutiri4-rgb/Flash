# Orism Design — 6 Design Systems (أنظمة التصميم)

## Glass — زجاج (`glass`)

- **EN:** Frosted panels floating on soft colour light. Our own look on Orism: calm, airy, made for products people use every day.
- **AR:** ألواح زجاج مطفي طايرة فوق ضو ملوّن ناعم. نفس شكل اورسم: هادي وخفيف، لمنتجات يستخدمها الناس كل يوم.
- **Works with:** salla, zid

### Rules (EN)
- Floating things are glass: a see-through fill, a blur behind and a one-pixel light edge on top.
- Colour lives in the light behind the glass, never in the panels themselves.
- Buttons are pills. One filled button in a view; the rest are glass.
- Corners grow with size: 12 for fields, 18 for cards, 28 for big panels.

### القواعد (AR)
- الأشياء الطايرة زجاج: تعبئة شفافة، وضباب وراها، وحافة ضو بعرض بكسل فوقها.
- اللون يكون في الضو اللي ورا الزجاج، مو في الألواح نفسها.
- الأزرار حبوب. زر واحد معبّى في كل شاشة، والباقي زجاج.
- الزوايا تكبر مع الحجم: 12 للحقول، 18 للبطاقات، 28 للألواح الكبيرة.

### Typography & Shape
- **Headlines:** `"Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif`, weight `650`, line-height `1.06`, letter-spacing `-0.03em`
- **Body:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif` (16px, line-height 1.55; Arabic headlines use 0 letter-spacing and slightly higher line-height)
- **Radii:** s=`12px`, m=`18px`, l=`28px`, btn=`999px`
- **Shadow (Light):** `0 1px 0 rgb(255 255 255 / 0.8) inset, 0 20px 50px -24px rgb(40 46 120 / 0.35)`
- **Shadow (Dark):** `0 1px 0 rgb(255 255 255 / 0.08) inset, 0 24px 60px -24px rgb(0 0 0 / 0.8)`

| Role | Light | Dark |
|---|---|---|
| `page` | `#F3F4FB` | `#08091A` |
| `surface` | `#FFFFFF` | `#12142B` |
| `text` | `#0E1024` | `#EEF0FF` |
| `quiet` | `#535772` | `#A1A6C8` |
| `line` | `#DDE0EE` | `#272B4D` |
| `brand` | `#3241E8` | `#8C96FF` |
| `on-brand` | `#FFFFFF` | `#08091A` |
| `soft` | `#E7E9FD` | `#1E2250` |
| `accent` | `#A855F7` | `#C084FC` |

### CSS Variables
```css
:root {
  --o-page: #F3F4FB;
  --o-surface: #FFFFFF;
  --o-text: #0E1024;
  --o-quiet: #535772;
  --o-line: #DDE0EE;
  --o-brand: #3241E8;
  --o-on-brand: #FFFFFF;
  --o-soft: #E7E9FD;
  --o-accent: #A855F7;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 12px;
  --o-radius-m: 18px;
  --o-radius-l: 28px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.03em;
  --o-head-lead: 1.06;
  --o-shadow: 0 1px 0 rgb(255 255 255 / 0.8) inset, 0 20px 50px -24px rgb(40 46 120 / 0.35);
  --o-glass: color-mix(in srgb, var(--o-surface) 52%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 14%, transparent);
  --o-blur: 24px;
  --o-backdrop: radial-gradient(60% 70% at 8% 0%, color-mix(in srgb, var(--o-accent) 38%, transparent), transparent 70%), radial-gradient(55% 60% at 100% 20%, color-mix(in srgb, var(--o-brand) 34%, transparent), transparent 70%), radial-gradient(50% 50% at 50% 110%, color-mix(in srgb, var(--o-accent) 22%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #08091A;
    --o-surface: #12142B;
    --o-text: #EEF0FF;
    --o-quiet: #A1A6C8;
    --o-line: #272B4D;
    --o-brand: #8C96FF;
    --o-on-brand: #08091A;
    --o-soft: #1E2250;
    --o-accent: #C084FC;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 1px 0 rgb(255 255 255 / 0.08) inset, 0 24px 60px -24px rgb(0 0 0 / 0.8);
  }
}
```

## Metal — معدن (`metal`)

- **EN:** Graphite and brushed chrome, dark first. A ring of light runs round the main button. For tech, cars, watches and launches.
- **AR:** جرافيت وكروم مصقول، والداكن أول. حلقة ضو تدور حول الزر الرئيسي. للتقنية والسيارات والساعات والإطلاقات.
- **Works with:** salla, zid

### Rules (EN)
- The main button wears the chrome ring: a thin metal edge whose light moves round it.
- Greys do the work. Colour shows only in pictures of the product.
- Tight, heavy headlines; numbers in tabular figures.
- Panels are lit from above: a hairline of light on their top edge.

### القواعد (AR)
- الزر الرئيسي لابس حلقة الكروم: حافة معدن رفيعة يدور ضوها حوله.
- الرماديات تسوي الشغل. اللون يطلع بس في صور المنتج.
- عناوين ثقيلة ومتقاربة، والأرقام بعرض ثابت.
- الألواح منوّرة من فوق: خط ضو رفيع على حافتها العلوية.

### Typography & Shape
- **Headlines:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif`, weight `600`, line-height `1.05`, letter-spacing `-0.035em`
- **Body:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif` (16px, line-height 1.55; Arabic headlines use 0 letter-spacing and slightly higher line-height)
- **Radii:** s=`8px`, m=`12px`, l=`18px`, btn=`999px`
- **Shadow (Light):** `0 1px 0 rgb(255 255 255 / 0.9) inset, 0 1px 2px rgb(0 0 0 / 0.08), 0 16px 36px -18px rgb(0 0 0 / 0.3)`
- **Shadow (Dark):** `0 1px 0 rgb(255 255 255 / 0.07) inset, 0 0 0 1px rgb(255 255 255 / 0.04), 0 22px 50px -22px rgb(0 0 0 / 0.9)`

| Role | Light | Dark |
|---|---|---|
| `page` | `#F2F3F5` | `#0A0B0D` |
| `surface` | `#FFFFFF` | `#141619` |
| `text` | `#0D0E10` | `#EEF0F3` |
| `quiet` | `#55595F` | `#9AA0A9` |
| `line` | `#D9DCE1` | `#262A30` |
| `brand` | `#17191C` | `#E8EBEF` |
| `on-brand` | `#FFFFFF` | `#0A0B0D` |
| `soft` | `#E6E8EB` | `#23272D` |
| `accent` | `#8A93A3` | `#7D8696` |

### CSS Variables
```css
:root {
  --o-page: #F2F3F5;
  --o-surface: #FFFFFF;
  --o-text: #0D0E10;
  --o-quiet: #55595F;
  --o-line: #D9DCE1;
  --o-brand: #17191C;
  --o-on-brand: #FFFFFF;
  --o-soft: #E6E8EB;
  --o-accent: #8A93A3;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 8px;
  --o-radius-m: 12px;
  --o-radius-l: 18px;
  --o-radius-btn: 999px;
  --o-font-head: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 600;
  --o-head-track: -0.035em;
  --o-head-lead: 1.05;
  --o-shadow: 0 1px 0 rgb(255 255 255 / 0.9) inset, 0 1px 2px rgb(0 0 0 / 0.08), 0 16px 36px -18px rgb(0 0 0 / 0.3);
  --o-glass: color-mix(in srgb, var(--o-surface) 78%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 18%, transparent);
  --o-blur: 14px;
  --o-backdrop: radial-gradient(80% 60% at 50% -10%, color-mix(in srgb, var(--o-text) 12%, transparent), transparent 65%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #0A0B0D;
    --o-surface: #141619;
    --o-text: #EEF0F3;
    --o-quiet: #9AA0A9;
    --o-line: #262A30;
    --o-brand: #E8EBEF;
    --o-on-brand: #0A0B0D;
    --o-soft: #23272D;
    --o-accent: #7D8696;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 1px 0 rgb(255 255 255 / 0.07) inset, 0 0 0 1px rgb(255 255 255 / 0.04), 0 22px 50px -22px rgb(0 0 0 / 0.9);
  }
}
```

## Editorial — تحرير (`ink`)

- **EN:** Paper white, serif headlines and one red. For pages people read: blogs, reports, magazines, law firms.
- **AR:** أبيض ورقي، عناوين Serif، ولون أحمر واحد. للصفحات اللي تنقرأ: مدونات، تقارير، مجلات، ومكاتب محاماة.
- **Works with:** salla, zid

### Rules (EN)
- Headlines in a serif, body in a plain sans. Never two serifs.
- Rules, not boxes: thin lines divide things, cards are rare.
- Red marks the one thing to do, and links underline.
- Small corners; nothing floats.

### القواعد (AR)
- العناوين بخط Serif، والمحتوى بخط عادي. ولا مرة خطين Serif.
- خطوط مو صناديق: خطوط رفيعة تفصل، والبطاقات قليلة.
- الأحمر يحدد الشي الوحيد اللي تسويه، والروابط تحتها خط.
- زوايا صغيرة، وما فيه شي طاير.

### Typography & Shape
- **Headlines:** `ui-serif, "New York", Georgia, "Alyamama", serif`, weight `500`, line-height `1.12`, letter-spacing `-0.015em`
- **Body:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif` (16px, line-height 1.55; Arabic headlines use 0 letter-spacing and slightly higher line-height)
- **Radii:** s=`4px`, m=`6px`, l=`8px`, btn=`4px`
- **Shadow (Light):** `0 1px 0 rgb(22 20 15 / 0.08)`
- **Shadow (Dark):** `0 1px 0 rgb(0 0 0 / 0.5)`

| Role | Light | Dark |
|---|---|---|
| `page` | `#FBFAF6` | `#13120F` |
| `surface` | `#FFFFFF` | `#1B1A16` |
| `text` | `#16140F` | `#F1EEE6` |
| `quiet` | `#5D584D` | `#ABA595` |
| `line` | `#E4E0D6` | `#302E28` |
| `brand` | `#B3261E` | `#F2867D` |
| `on-brand` | `#FFFFFF` | `#13120F` |
| `soft` | `#F7E7E4` | `#3A2422` |
| `accent` | `#C9A227` | `#D9B64A` |

### CSS Variables
```css
:root {
  --o-page: #FBFAF6;
  --o-surface: #FFFFFF;
  --o-text: #16140F;
  --o-quiet: #5D584D;
  --o-line: #E4E0D6;
  --o-brand: #B3261E;
  --o-on-brand: #FFFFFF;
  --o-soft: #F7E7E4;
  --o-accent: #C9A227;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 4px;
  --o-radius-m: 6px;
  --o-radius-l: 8px;
  --o-radius-btn: 4px;
  --o-font-head: ui-serif, "New York", Georgia, "Alyamama", serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 500;
  --o-head-track: -0.015em;
  --o-head-lead: 1.12;
  --o-shadow: 0 1px 0 rgb(22 20 15 / 0.08);
  --o-glass: var(--o-surface);
  --o-edge: var(--o-line);
  --o-blur: 0px;
  --o-backdrop: var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #13120F;
    --o-surface: #1B1A16;
    --o-text: #F1EEE6;
    --o-quiet: #ABA595;
    --o-line: #302E28;
    --o-brand: #F2867D;
    --o-on-brand: #13120F;
    --o-soft: #3A2422;
    --o-accent: #D9B64A;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 1px 0 rgb(0 0 0 / 0.5);
  }
}
```

## Souq — سوق (`souq`)

- **EN:** Warm sand, terracotta and olive, with big friendly corners. Made for stores: food, home, gifts, handmade things.
- **AR:** رملي دافي وطيني وزيتوني، بزوايا كبيرة وودودة. معمول للمتاجر: أكل، بيت، هدايا، وأشياء مصنوعة باليد.
- **Works with:** salla, zid

### Rules (EN)
- Products sit on warm paper, never on cold white.
- Prices are big and heavy; the old price is crossed out beside it.
- Terracotta for buying, olive for good news and stock.
- Big soft corners on cards and pictures; buttons a little squarer.

### القواعد (AR)
- المنتجات على ورق دافي، مو على أبيض بارد.
- الأسعار كبيرة وثقيلة، والسعر القديم مشطوب جنبها.
- الطيني للشراء، والزيتوني للأخبار الحلوة والتوفّر.
- زوايا كبيرة وناعمة للبطاقات والصور، والأزرار مربّعة أكثر شوي.

### Typography & Shape
- **Headlines:** `"Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif`, weight `700`, line-height `1.1`, letter-spacing `-0.02em`
- **Body:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif` (16px, line-height 1.55; Arabic headlines use 0 letter-spacing and slightly higher line-height)
- **Radii:** s=`12px`, m=`18px`, l=`26px`, btn=`14px`
- **Shadow (Light):** `0 2px 0 rgb(42 29 20 / 0.06), 0 18px 40px -22px rgb(120 60 30 / 0.35)`
- **Shadow (Dark):** `0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.75)`

| Role | Light | Dark |
|---|---|---|
| `page` | `#F7F1E8` | `#17110C` |
| `surface` | `#FFFCF7` | `#211913` |
| `text` | `#2A1D14` | `#F5ECE0` |
| `quiet` | `#6B5A4B` | `#B9A894` |
| `line` | `#E7DCCB` | `#3A2E24` |
| `brand` | `#A63D24` | `#F08C6E` |
| `on-brand` | `#FFFFFF` | `#17110C` |
| `soft` | `#F8E6DC` | `#3F2419` |
| `accent` | `#6B7F3A` | `#A3B86A` |

### CSS Variables
```css
:root {
  --o-page: #F7F1E8;
  --o-surface: #FFFCF7;
  --o-text: #2A1D14;
  --o-quiet: #6B5A4B;
  --o-line: #E7DCCB;
  --o-brand: #A63D24;
  --o-on-brand: #FFFFFF;
  --o-soft: #F8E6DC;
  --o-accent: #6B7F3A;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 12px;
  --o-radius-m: 18px;
  --o-radius-l: 26px;
  --o-radius-btn: 14px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 700;
  --o-head-track: -0.02em;
  --o-head-lead: 1.1;
  --o-shadow: 0 2px 0 rgb(42 29 20 / 0.06), 0 18px 40px -22px rgb(120 60 30 / 0.35);
  --o-glass: color-mix(in srgb, var(--o-surface) 80%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 10%, transparent);
  --o-blur: 12px;
  --o-backdrop: radial-gradient(70% 60% at 100% 0%, color-mix(in srgb, var(--o-brand) 16%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #17110C;
    --o-surface: #211913;
    --o-text: #F5ECE0;
    --o-quiet: #B9A894;
    --o-line: #3A2E24;
    --o-brand: #F08C6E;
    --o-on-brand: #17110C;
    --o-soft: #3F2419;
    --o-accent: #A3B86A;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.75);
  }
}
```

## Pulse — نبض (`pulse`)

- **EN:** Crisp white, electric violet and a lime spark. The look of modern software: dashboards, SaaS, fintech.
- **AR:** أبيض حاد، بنفسجي كهربائي ولمعة ليموني. شكل البرامج الحديثة: لوحات تحكم، SaaS، وتقنية مالية.
- **Works with:** salla, zid

### Rules (EN)
- Numbers are the heroes: big, tight, tabular.
- Violet for the one action; lime only for growth and good news.
- One-pixel borders and small corners keep dense screens tidy.
- Charts use brand and accent, nothing else.

### القواعد (AR)
- الأرقام هي الأبطال: كبيرة ومتقاربة وبعرض ثابت.
- البنفسجي للإجراء الوحيد، والليموني بس للنمو والأخبار الحلوة.
- حدود بكسل وحد وزوايا صغيرة تخلّي الشاشات المليانة مرتبة.
- الرسوم البيانية بلون الهوية واللون الثاني، ولا شي غيرهم.

### Typography & Shape
- **Headlines:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif`, weight `650`, line-height `1.04`, letter-spacing `-0.04em`
- **Body:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif` (16px, line-height 1.55; Arabic headlines use 0 letter-spacing and slightly higher line-height)
- **Radii:** s=`8px`, m=`12px`, l=`16px`, btn=`10px`
- **Shadow (Light):** `0 1px 2px rgb(11 11 18 / 0.06), 0 12px 30px -16px rgb(60 30 160 / 0.25)`
- **Shadow (Dark):** `0 0 0 1px rgb(255 255 255 / 0.05), 0 18px 40px -20px rgb(0 0 0 / 0.8)`

| Role | Light | Dark |
|---|---|---|
| `page` | `#FAFAFB` | `#09090D` |
| `surface` | `#FFFFFF` | `#121218` |
| `text` | `#0B0B12` | `#F2F2F7` |
| `quiet` | `#585A68` | `#9C9DAD` |
| `line` | `#E6E6EC` | `#24242E` |
| `brand` | `#5B2EE8` | `#A98BFF` |
| `on-brand` | `#FFFFFF` | `#09090D` |
| `soft` | `#EEE8FD` | `#231B44` |
| `accent` | `#84CC16` | `#BEF264` |

### CSS Variables
```css
:root {
  --o-page: #FAFAFB;
  --o-surface: #FFFFFF;
  --o-text: #0B0B12;
  --o-quiet: #585A68;
  --o-line: #E6E6EC;
  --o-brand: #5B2EE8;
  --o-on-brand: #FFFFFF;
  --o-soft: #EEE8FD;
  --o-accent: #84CC16;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 8px;
  --o-radius-m: 12px;
  --o-radius-l: 16px;
  --o-radius-btn: 10px;
  --o-font-head: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.04em;
  --o-head-lead: 1.04;
  --o-shadow: 0 1px 2px rgb(11 11 18 / 0.06), 0 12px 30px -16px rgb(60 30 160 / 0.25);
  --o-glass: color-mix(in srgb, var(--o-surface) 72%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 10%, transparent);
  --o-blur: 16px;
  --o-backdrop: radial-gradient(50% 60% at 50% -15%, color-mix(in srgb, var(--o-brand) 22%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #09090D;
    --o-surface: #121218;
    --o-text: #F2F2F7;
    --o-quiet: #9C9DAD;
    --o-line: #24242E;
    --o-brand: #A98BFF;
    --o-on-brand: #09090D;
    --o-soft: #231B44;
    --o-accent: #BEF264;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.05), 0 18px 40px -20px rgb(0 0 0 / 0.8);
  }
}
```

## Cloud — غيمة (`cloud`)

- **EN:** Pastel, round and soft-spoken. For learning, health, kids and services that should feel kind.
- **AR:** ألوان باستيل، زوايا مدوّرة وكلام ناعم. للتعليم والصحة والأطفال والخدمات اللي لازم تحس إنها لطيفة.
- **Works with:** salla, zid

### Rules (EN)
- Everything is round: big corners, pill buttons, round icons.
- Soft shadows tinted with the brand, never grey.
- Mint is for success and progress; lavender is for doing.
- Short, warm sentences; never more than two lines under a heading.

### القواعد (AR)
- كل شي مدوّر: زوايا كبيرة، أزرار حبوب، وأيقونات دائرية.
- ظلال ناعمة بلون الهوية، مو رمادية.
- النعناعي للنجاح والتقدّم، والبنفسجي للفعل.
- جمل قصيرة ودافية، وما تزيد عن سطرين تحت العنوان.

### Typography & Shape
- **Headlines:** `"Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif`, weight `700`, line-height `1.12`, letter-spacing `-0.02em`
- **Body:** `"Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif` (16px, line-height 1.55; Arabic headlines use 0 letter-spacing and slightly higher line-height)
- **Radii:** s=`14px`, m=`22px`, l=`32px`, btn=`999px`
- **Shadow (Light):** `0 2px 4px rgb(60 50 160 / 0.05), 0 24px 48px -28px rgb(60 50 160 / 0.35)`
- **Shadow (Dark):** `0 0 0 1px rgb(255 255 255 / 0.04), 0 24px 48px -24px rgb(0 0 0 / 0.8)`

| Role | Light | Dark |
|---|---|---|
| `page` | `#F6F5FD` | `#100E1F` |
| `surface` | `#FFFFFF` | `#1A1730` |
| `text` | `#1B1838` | `#F1EFFF` |
| `quiet` | `#5C5880` | `#AAA5D0` |
| `line` | `#E4E1F5` | `#2E2A4D` |
| `brand` | `#5B4BD6` | `#ABA0FF` |
| `on-brand` | `#FFFFFF` | `#100E1F` |
| `soft` | `#ECE9FC` | `#2B2655` |
| `accent` | `#34D399` | `#6EE7B7` |

### CSS Variables
```css
:root {
  --o-page: #F6F5FD;
  --o-surface: #FFFFFF;
  --o-text: #1B1838;
  --o-quiet: #5C5880;
  --o-line: #E4E1F5;
  --o-brand: #5B4BD6;
  --o-on-brand: #FFFFFF;
  --o-soft: #ECE9FC;
  --o-accent: #34D399;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 14px;
  --o-radius-m: 22px;
  --o-radius-l: 32px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 700;
  --o-head-track: -0.02em;
  --o-head-lead: 1.12;
  --o-shadow: 0 2px 4px rgb(60 50 160 / 0.05), 0 24px 48px -28px rgb(60 50 160 / 0.35);
  --o-glass: color-mix(in srgb, var(--o-surface) 70%, transparent);
  --o-edge: color-mix(in srgb, var(--o-brand) 16%, transparent);
  --o-blur: 20px;
  --o-backdrop: radial-gradient(60% 60% at 0% 0%, color-mix(in srgb, var(--o-accent) 22%, transparent), transparent 70%), radial-gradient(60% 60% at 100% 100%, color-mix(in srgb, var(--o-brand) 18%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #100E1F;
    --o-surface: #1A1730;
    --o-text: #F1EFFF;
    --o-quiet: #AAA5D0;
    --o-line: #2E2A4D;
    --o-brand: #ABA0FF;
    --o-on-brand: #100E1F;
    --o-soft: #2B2655;
    --o-accent: #6EE7B7;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 24px 48px -24px rgb(0 0 0 / 0.8);
  }
}
```
