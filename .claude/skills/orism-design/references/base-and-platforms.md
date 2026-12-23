# Orism Design — Base CSS, Defaults & Platform Integration (Salla / Zid)

## Shared Base CSS

Include this shared reset/base CSS once alongside your chosen palette or design system `:root` variables:

```css
.o-root { container-type: inline-size; background: var(--o-page); color: var(--o-text); font: 400 16px/1.55 var(--o-font-body); text-align: start; }
.o-root, .o-root *, .o-root *::before, .o-root *::after { box-sizing: border-box; }
.o-root :where(h1, h2, h3, h4) { margin: 0; font-family: var(--o-font-head); font-weight: var(--o-head-weight); letter-spacing: var(--o-head-track); line-height: var(--o-head-lead); }
.o-root:dir(rtl) :where(h1, h2, h3, h4) { letter-spacing: 0; line-height: calc(var(--o-head-lead) + 0.16); }
.o-root :where(p, ul, ol, dl, dd, figure, blockquote) { margin: 0; padding: 0; }
.o-root :where(ul, ol) { list-style: none; }
.o-root :where(a) { color: inherit; text-decoration: none; }
.o-root :where(button, input, select, textarea) { font: inherit; color: inherit; }
.o-root :where(svg) { flex: none; }
```

## Default CSS Tokens (Ink / Black & White)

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

## Platform Integration Rules

### Salla / سلة (`salla`)

**Note (EN):** Plain HTML and CSS with no scripts, its own class names and a layout that mirrors for Arabic, so it can be added to a Salla theme as a section. A developer or your coding agent adds it to the theme's files; the store dashboard itself only takes CSS.

**ملاحظة (AR):** HTML وCSS فقط بدون سكربتات، بأسماء Classes خاصة فيه وتخطيط ينعكس مع العربي، فينضاف لثيم سلة كقسم. يضيفه مطوّر أو الـ coding agent حقك في ملفات الثيم، لأن لوحة تحكم المتجر نفسها تقبل CSS فقط.

**Prompt Instructions (EN):**
This goes into a Salla store theme (the Twilight engine, Twig templates).
1. Put the markup in src/views/components/home/<name>.twig.
2. Put the CSS in src/assets/styles/ and import it in app.scss.
3. Register the section in twilight.json under components, with path "home.<name>" and a field for each text a merchant should be able to edit. Copy the shape of an entry that is already there.
4. Read the store's own colour and font: set --o-brand to var(--color-primary), --o-on-brand to var(--color-primary-reverse), and --o-font-head and --o-font-body to var(--font-main), each with the value below as its fallback.
5. The theme loads Tailwind's reset, so keep every style under the .o- classes and don't lean on browser defaults. The page direction comes from the theme: don't set dir yourself.
Show me the files you changed before you save them.

**تعليمات البرومبت (AR):**
هذا ينضاف لثيم متجر سلة (محرك Twilight، وقوالب Twig).
1. حط الـ HTML في src/views/components/home/<name>.twig.
2. حط الـ CSS في src/assets/styles/ واستورده في app.scss.
3. سجّل القسم في twilight.json تحت components، بـ path "home.<name>" وحقل لكل نص المفروض التاجر يقدر يعدّله. انسخ شكل عنصر موجود هناك.
4. اقرأ لون المتجر وخطه: خلِّ --o-brand يساوي var(--color-primary)، و--o-on-brand يساوي var(--color-primary-reverse)، و--o-font-head و--o-font-body يساوون var(--font-main)، وكل واحد معه القيمة اللي تحت كبديل.
5. الثيم يحمّل Reset من Tailwind، فخلِّ كل الستايل تحت الـ classes اللي تبدأ بـ .o- ولا تعتمد على افتراضيات المتصفح. اتجاه الصفحة يجي من الثيم، فلا تحط dir من عندك.
ورّني الملفات اللي غيّرتها قبل ما تحفظها.

### Zid / زد (`zid`)

**Note (EN):** Plain HTML and CSS with no scripts, its own class names and a layout that mirrors for Arabic, so it can be added to a Zid theme as a section. A developer or your coding agent adds it to the theme's files; the store dashboard itself only takes CSS.

**ملاحظة (AR):** HTML وCSS فقط بدون سكربتات، بأسماء Classes خاصة فيه وتخطيط ينعكس مع العربي، فينضاف لثيم زد كقسم. يضيفه مطوّر أو الـ coding agent حقك في ملفات الثيم، لأن لوحة تحكم المتجر نفسها تقبل CSS فقط.

**Prompt Instructions (EN):**
This goes into a Zid store theme (the Vitrin engine, Jinja templates).
1. Add sections/<name>.jinja with the markup, and sections/<name>.schema.json beside it so the merchant can add the section from the theme editor. Copy the shape of a schema file that is already there.
2. Put the CSS in assets/ and link it in layout.jinja with the asset_url filter.
3. Zid themes name their own colour variables. Find this theme's brand colour variable (for example --primary in the Growth theme) and set --o-brand from it, or from store.settings.branding.colors.primary, with the value below as its fallback. Do the same for --o-on-brand with the colour that sits on it.
4. Keep every style under the .o- classes and don't lean on browser defaults. The page direction comes from the theme: don't set dir yourself.
Show me the files you changed before you save them.

**تعليمات البرومبت (AR):**
هذا ينضاف لثيم متجر زد (محرك Vitrin، وقوالب Jinja).
1. أضف sections/<name>.jinja وفيه الـ HTML، وجنبه sections/<name>.schema.json عشان التاجر يقدر يضيف القسم من محرر الثيم. انسخ شكل ملف schema موجود هناك.
2. حط الـ CSS في assets/ واربطه في layout.jinja بفلتر asset_url.
3. ثيمات زد كل واحد يسمّي متغيرات ألوانه. دوّر على متغير لون الهوية في هذا الثيم (مثلاً --primary في ثيم Growth) وخلِّ --o-brand ياخذ منه، أو من store.settings.branding.colors.primary، ومعه القيمة اللي تحت كبديل. وسوِّ نفس الشي لـ --o-on-brand باللون اللي ينكتب فوقه.
4. خلِّ كل الستايل تحت الـ classes اللي تبدأ بـ .o- ولا تعتمد على افتراضيات المتصفح. اتجاه الصفحة يجي من الثيم، فلا تحط dir من عندك.
ورّني الملفات اللي غيّرتها قبل ما تحفظها.
