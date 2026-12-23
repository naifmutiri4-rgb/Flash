# Orism Design — 12 Color Palettes (الألوان)

## Ink — حبر (`mono`)

- **EN:** Black ink on white paper. Where everything starts, and where a lot of good sites stay.
- **AR:** حبر أسود على ورق أبيض. من هنا يبدأ كل شي، وكثير من المواقع الحلوة تبقى هنا.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#FAFAFA` | `#0A0A0A` |
| `--o-surface` | `#FFFFFF` | `#141414` |
| `--o-text` | `#0A0A0A` | `#F5F5F5` |
| `--o-quiet` | `#5C5C5C` | `#A3A3A3` |
| `--o-line` | `#E3E3E3` | `#2B2B2B` |
| `--o-brand` | `#0A0A0A` | `#F5F5F5` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#EFEFEF` | `#212121` |
| `--o-accent` | `#7A7A7A` | `#8F8F8F` |

```css
:root {
  --o-page: #FAFAFA;
  --o-surface: #FFFFFF;
  --o-text: #0A0A0A;
  --o-quiet: #5C5C5C;
  --o-line: #E3E3E3;
  --o-brand: #0A0A0A;
  --o-on-brand: #FFFFFF;
  --o-soft: #EFEFEF;
  --o-accent: #7A7A7A;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #0A0A0A;
    --o-surface: #141414;
    --o-text: #F5F5F5;
    --o-quiet: #A3A3A3;
    --o-line: #2B2B2B;
    --o-brand: #F5F5F5;
    --o-on-brand: #0A0A0A;
    --o-soft: #212121;
    --o-accent: #8F8F8F;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Lapis — لازورد (`lapis`)

- **EN:** Deep blue into violet. Calm and sure of itself: tools, banks, anything people trust with money.
- **AR:** أزرق غامق يميل للبنفسجي. هادي وواثق: أدوات، بنوك، وأي شي يأتمنه الناس على فلوسهم.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F3F3FA` | `#0B0C19` |
| `--o-surface` | `#FFFFFF` | `#141627` |
| `--o-text` | `#0E1025` | `#ECEDF6` |
| `--o-quiet` | `#50536E` | `#9699B2` |
| `--o-line` | `#D7D8E7` | `#272A43` |
| `--o-brand` | `#2B3FE0` | `#8D9BFF` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#E8EAFC` | `#252945` |
| `--o-accent` | `#7C4DFF` | `#B39BFF` |

```css
:root {
  --o-page: #F3F3FA;
  --o-surface: #FFFFFF;
  --o-text: #0E1025;
  --o-quiet: #50536E;
  --o-line: #D7D8E7;
  --o-brand: #2B3FE0;
  --o-on-brand: #FFFFFF;
  --o-soft: #E8EAFC;
  --o-accent: #7C4DFF;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #0B0C19;
    --o-surface: #141627;
    --o-text: #ECEDF6;
    --o-quiet: #9699B2;
    --o-line: #272A43;
    --o-brand: #8D9BFF;
    --o-on-brand: #0A0A0A;
    --o-soft: #252945;
    --o-accent: #B39BFF;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Dusk — غروب (`dusk`)

- **EN:** Burnt orange melting into pink, like the sky over the Edge of the World at six.
- **AR:** برتقالي محروق يذوب في الوردي، مثل سماء حافة العالم الساعة ست.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F8F4F3` | `#140C0C` |
| `--o-surface` | `#FFFFFF` | `#201616` |
| `--o-text` | `#1D1010` | `#F2EDEE` |
| `--o-quiet` | `#625355` | `#A5999D` |
| `--o-line` | `#E2D9D9` | `#3A2A2A` |
| `--o-brand` | `#C2410C` | `#FF8A4C` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#FAF0EC` | `#3F261E` |
| `--o-accent` | `#DB2777` | `#F472B6` |

```css
:root {
  --o-page: #F8F4F3;
  --o-surface: #FFFFFF;
  --o-text: #1D1010;
  --o-quiet: #625355;
  --o-line: #E2D9D9;
  --o-brand: #C2410C;
  --o-on-brand: #FFFFFF;
  --o-soft: #FAF0EC;
  --o-accent: #DB2777;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #140C0C;
    --o-surface: #201616;
    --o-text: #F2EDEE;
    --o-quiet: #A5999D;
    --o-line: #3A2A2A;
    --o-brand: #FF8A4C;
    --o-on-brand: #0A0A0A;
    --o-soft: #3F261E;
    --o-accent: #F472B6;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Oasis — واحة (`oasis`)

- **EN:** Palm green and fresh lime. Health, food, anything that should feel alive.
- **AR:** أخضر نخل وليمون طازج. صحة، أكل، وأي شي لازم يحس الواحد إنه حي.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F2F5F6` | `#091012` |
| `--o-surface` | `#FFFFFF` | `#121A1E` |
| `--o-text` | `#0B1619` | `#EBEFF2` |
| `--o-quiet` | `#4D5A61` | `#939FA7` |
| `--o-line` | `#D5DCDF` | `#243036` |
| `--o-brand` | `#0F766E` | `#2DD4BF` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#E5F0EF` | `#163435` |
| `--o-accent` | `#65A30D` | `#A3E635` |

```css
:root {
  --o-page: #F2F5F6;
  --o-surface: #FFFFFF;
  --o-text: #0B1619;
  --o-quiet: #4D5A61;
  --o-line: #D5DCDF;
  --o-brand: #0F766E;
  --o-on-brand: #FFFFFF;
  --o-soft: #E5F0EF;
  --o-accent: #65A30D;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #091012;
    --o-surface: #121A1E;
    --o-text: #EBEFF2;
    --o-quiet: #939FA7;
    --o-line: #243036;
    --o-brand: #2DD4BF;
    --o-on-brand: #0A0A0A;
    --o-soft: #163435;
    --o-accent: #A3E635;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Taif Rose — ورد الطائف (`rose`)

- **EN:** Rose and soft peach. Beauty, gifts and fashion, warm without being loud.
- **AR:** وردي وخوخي ناعم. جمال وهدايا وأزياء، دافي بدون ما يصرخ.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F8F2F5` | `#140A11` |
| `--o-surface` | `#FFFFFF` | `#20121D` |
| `--o-text` | `#1D0C18` | `#F2EBF1` |
| `--o-quiet` | `#624F5F` | `#A595A5` |
| `--o-line` | `#E1D6DE` | `#392534` |
| `--o-brand` | `#BE185D` | `#FB7BAE` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#F8E6ED` | `#3F2131` |
| `--o-accent` | `#F97362` | `#FDA48C` |

```css
:root {
  --o-page: #F8F2F5;
  --o-surface: #FFFFFF;
  --o-text: #1D0C18;
  --o-quiet: #624F5F;
  --o-line: #E1D6DE;
  --o-brand: #BE185D;
  --o-on-brand: #FFFFFF;
  --o-soft: #F8E6ED;
  --o-accent: #F97362;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #140A11;
    --o-surface: #20121D;
    --o-text: #F2EBF1;
    --o-quiet: #A595A5;
    --o-line: #392534;
    --o-brand: #FB7BAE;
    --o-on-brand: #0A0A0A;
    --o-soft: #3F2131;
    --o-accent: #FDA48C;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Plum — برقوق (`plum`)

- **EN:** Rich violet into magenta. Bold launches, creators, nights out.
- **AR:** بنفسجي غني يروح للفوشي. إطلاقات جريئة، صنّاع محتوى، وطلعات الليل.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F5F3FA` | `#0F0B18` |
| `--o-surface` | `#FFFFFF` | `#191427` |
| `--o-text` | `#150E24` | `#EFECF6` |
| `--o-quiet` | `#58506E` | `#9D97B1` |
| `--o-line` | `#DCD7E7` | `#2F2743` |
| `--o-brand` | `#6D28D9` | `#A78BFA` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#EFE7FB` | `#2D2545` |
| `--o-accent` | `#C026D3` | `#E879F9` |

```css
:root {
  --o-page: #F5F3FA;
  --o-surface: #FFFFFF;
  --o-text: #150E24;
  --o-quiet: #58506E;
  --o-line: #DCD7E7;
  --o-brand: #6D28D9;
  --o-on-brand: #FFFFFF;
  --o-soft: #EFE7FB;
  --o-accent: #C026D3;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #0F0B18;
    --o-surface: #191427;
    --o-text: #EFECF6;
    --o-quiet: #9D97B1;
    --o-line: #2F2743;
    --o-brand: #A78BFA;
    --o-on-brand: #0A0A0A;
    --o-soft: #2D2545;
    --o-accent: #E879F9;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Saffron — زعفران (`saffron`)

- **EN:** Saffron gold and amber. Coffee shops, perfume, anything with a warm smell to it.
- **AR:** ذهبي زعفراني وكهرماني. مقاهي، عطور، وأي شي له ريحة دافية.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F7F5F2` | `#120E0C` |
| `--o-surface` | `#FFFFFF` | `#1D1816` |
| `--o-text` | `#1A140F` | `#F1EEED` |
| `--o-quiet` | `#5E5754` | `#A29D9C` |
| `--o-line` | `#DFDBD8` | `#362E29` |
| `--o-brand` | `#8E5606` | `#FACC15` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#F3ECE4` | `#3C3116` |
| `--o-accent` | `#EA580C` | `#FB923C` |

```css
:root {
  --o-page: #F7F5F2;
  --o-surface: #FFFFFF;
  --o-text: #1A140F;
  --o-quiet: #5E5754;
  --o-line: #DFDBD8;
  --o-brand: #8E5606;
  --o-on-brand: #FFFFFF;
  --o-soft: #F3ECE4;
  --o-accent: #EA580C;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #120E0C;
    --o-surface: #1D1816;
    --o-text: #F1EEED;
    --o-quiet: #A29D9C;
    --o-line: #362E29;
    --o-brand: #FACC15;
    --o-on-brand: #0A0A0A;
    --o-soft: #3C3116;
    --o-accent: #FB923C;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Glacier — جليد (`glacier`)

- **EN:** Ice blue and clear cyan. Clean tech, health, water, cold drinks.
- **AR:** أزرق ثلجي وسماوي صافي. تقنية نظيفة، صحة، موية، ومشروبات باردة.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F1F5F8` | `#090F15` |
| `--o-surface` | `#FFFFFF` | `#111922` |
| `--o-text` | `#0A141F` | `#EAEEF4` |
| `--o-quiet` | `#4B5867` | `#929DAC` |
| `--o-line` | `#D4DBE3` | `#232F3C` |
| `--o-brand` | `#0369A1` | `#38BDF8` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#E3EFF5` | `#163040` |
| `--o-accent` | `#0891B2` | `#67E8F9` |

```css
:root {
  --o-page: #F1F5F8;
  --o-surface: #FFFFFF;
  --o-text: #0A141F;
  --o-quiet: #4B5867;
  --o-line: #D4DBE3;
  --o-brand: #0369A1;
  --o-on-brand: #FFFFFF;
  --o-soft: #E3EFF5;
  --o-accent: #0891B2;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #090F15;
    --o-surface: #111922;
    --o-text: #EAEEF4;
    --o-quiet: #929DAC;
    --o-line: #232F3C;
    --o-brand: #38BDF8;
    --o-on-brand: #0A0A0A;
    --o-soft: #163040;
    --o-accent: #67E8F9;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Ember — جمر (`ember`)

- **EN:** Red heat into orange. Sales, food delivery, sport: things that should feel fast.
- **AR:** أحمر حار يروح للبرتقالي. تخفيضات، توصيل أكل، رياضة: أشياء لازم تحس إنها سريعة.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F9F3F4` | `#160B0E` |
| `--o-surface` | `#FFFFFF` | `#221418` |
| `--o-text` | `#200E12` | `#F3ECEF` |
| `--o-quiet` | `#655058` | `#A897A0` |
| `--o-line` | `#E3D7DA` | `#3D272D` |
| `--o-brand` | `#C22121` | `#F87171` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#F8E7E7` | `#402124` |
| `--o-accent` | `#EA580C` | `#FB923C` |

```css
:root {
  --o-page: #F9F3F4;
  --o-surface: #FFFFFF;
  --o-text: #200E12;
  --o-quiet: #655058;
  --o-line: #E3D7DA;
  --o-brand: #C22121;
  --o-on-brand: #FFFFFF;
  --o-soft: #F8E7E7;
  --o-accent: #EA580C;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #160B0E;
    --o-surface: #221418;
    --o-text: #F3ECEF;
    --o-quiet: #A897A0;
    --o-line: #3D272D;
    --o-brand: #F87171;
    --o-on-brand: #0A0A0A;
    --o-soft: #402124;
    --o-accent: #FB923C;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Lavender — خزامى (`lavender`)

- **EN:** Soft purple and sky blue. Learning, wellness, apps that should feel gentle.
- **AR:** بنفسجي ناعم وأزرق سماوي. تعليم، عناية بالنفس، وخدمات لازم تحس إنها لطيفة.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F6F3FB` | `#100C1A` |
| `--o-surface` | `#FFFFFF` | `#1A1528` |
| `--o-text` | `#161026` | `#EFEDF7` |
| `--o-quiet` | `#5A5370` | `#9E99B3` |
| `--o-line` | `#DDD8E8` | `#312945` |
| `--o-brand` | `#7C3AED` | `#C4B5FD` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#F1E9FD` | `#322B46` |
| `--o-accent` | `#3B82F6` | `#93C5FD` |

```css
:root {
  --o-page: #F6F3FB;
  --o-surface: #FFFFFF;
  --o-text: #161026;
  --o-quiet: #5A5370;
  --o-line: #DDD8E8;
  --o-brand: #7C3AED;
  --o-on-brand: #FFFFFF;
  --o-soft: #F1E9FD;
  --o-accent: #3B82F6;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #100C1A;
    --o-surface: #1A1528;
    --o-text: #EFEDF7;
    --o-quiet: #9E99B3;
    --o-line: #312945;
    --o-brand: #C4B5FD;
    --o-on-brand: #0A0A0A;
    --o-soft: #322B46;
    --o-accent: #93C5FD;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Sand and Sea — رمل وبحر (`sea`)

- **EN:** Red Sea teal against warm sand. Travel, real estate, hospitality.
- **AR:** تركوازي البحر الأحمر على رمل دافي. سفر، عقار، وضيافة.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F2F5F7` | `#090F14` |
| `--o-surface` | `#FFFFFF` | `#121A21` |
| `--o-text` | `#0B161D` | `#EBEFF3` |
| `--o-quiet` | `#4C5A65` | `#939EAA` |
| `--o-line` | `#D5DCE2` | `#24303A` |
| `--o-brand` | `#0E7490` | `#22D3EE` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#E4F0F3` | `#14343E` |
| `--o-accent` | `#C2853A` | `#E8B571` |

```css
:root {
  --o-page: #F2F5F7;
  --o-surface: #FFFFFF;
  --o-text: #0B161D;
  --o-quiet: #4C5A65;
  --o-line: #D5DCE2;
  --o-brand: #0E7490;
  --o-on-brand: #FFFFFF;
  --o-soft: #E4F0F3;
  --o-accent: #C2853A;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #090F14;
    --o-surface: #121A21;
    --o-text: #EBEFF3;
    --o-quiet: #939EAA;
    --o-line: #24303A;
    --o-brand: #22D3EE;
    --o-on-brand: #0A0A0A;
    --o-soft: #14343E;
    --o-accent: #E8B571;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```

## Midnight — منتصف الليل (`midnight`)

- **EN:** Indigo and electric cyan, best in the dark. Software, gaming, anything after hours.
- **AR:** نيلي وسماوي كهربائي، أحلى شي بالداكن. برامج، ألعاب، وأي شي بعد الدوام.

| Token | Light | Dark |
|---|---|---|
| `--o-page` | `#F4F4FA` | `#0D0D19` |
| `--o-surface` | `#FFFFFF` | `#171627` |
| `--o-text` | `#121125` | `#EDEDF6` |
| `--o-quiet` | `#54546F` | `#9A9AB3` |
| `--o-line` | `#DAD9E8` | `#2C2B44` |
| `--o-brand` | `#4F46E5` | `#818CF8` |
| `--o-on-brand` | `#FFFFFF` | `#0A0A0A` |
| `--o-soft` | `#ECEBFC` | `#262744` |
| `--o-accent` | `#0891B2` | `#22D3EE` |

```css
:root {
  --o-page: #F4F4FA;
  --o-surface: #FFFFFF;
  --o-text: #121125;
  --o-quiet: #54546F;
  --o-line: #DAD9E8;
  --o-brand: #4F46E5;
  --o-on-brand: #FFFFFF;
  --o-soft: #ECEBFC;
  --o-accent: #0891B2;
  --o-ok: #1A7F4E;
  --o-warn: #96590A;
  --o-bad: #C2362B;
  --o-ink: #0E0E12;
  --o-on-ink: #F5F5F7;
  --o-glow: #FFFFFF;
  --o-radius-s: 10px;
  --o-radius-m: 14px;
  --o-radius-l: 22px;
  --o-radius-btn: 999px;
  --o-font-head: "Instrument Sans", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-font-body: "Geist", "Alyamama", system-ui, -apple-system, "Segoe UI", sans-serif;
  --o-head-weight: 650;
  --o-head-track: -0.025em;
  --o-head-lead: 1.1;
  --o-shadow: 0 1px 2px rgb(10 10 10 / 0.06), 0 14px 34px -18px rgb(10 10 10 / 0.22);
  --o-glass: color-mix(in srgb, var(--o-surface) 64%, transparent);
  --o-edge: color-mix(in srgb, var(--o-text) 12%, transparent);
  --o-blur: 18px;
  --o-backdrop: radial-gradient(70% 60% at 12% 0%, color-mix(in srgb, var(--o-accent) 20%, transparent), transparent 70%), radial-gradient(60% 55% at 92% 12%, color-mix(in srgb, var(--o-brand) 14%, transparent), transparent 70%), var(--o-page);
}
@media (prefers-color-scheme: dark) {
  :root {
    --o-page: #0D0D19;
    --o-surface: #171627;
    --o-text: #EDEDF6;
    --o-quiet: #9A9AB3;
    --o-line: #2C2B44;
    --o-brand: #818CF8;
    --o-on-brand: #0A0A0A;
    --o-soft: #262744;
    --o-accent: #22D3EE;
    --o-ok: #5AD69A;
    --o-warn: #F0B458;
    --o-bad: #FF8A7A;
    --o-ink: #1A1A20;
    --o-on-ink: #F5F5F7;
    --o-glow: #FFFFFF;
    --o-shadow: 0 0 0 1px rgb(255 255 255 / 0.04), 0 18px 40px -20px rgb(0 0 0 / 0.7);
  }
}
```
