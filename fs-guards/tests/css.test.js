import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTheme } from '../check-theme.js';
import { theme, ROOT } from './helpers.js';

const run = (css, over = {}) => checkTheme(theme({ 'styles.css': css, ...over }));
const codes = (r) => r.errors.map((e) => e.code);
const R = ROOT;
const H = `${R} .fs-hero`;

const accept = {
  'root variables': `${R} { --fs-custom-color-primary: #1f4bd8; --nova-gap: 2rem }`,
  'rtl root': `${R}[dir="rtl"] .fs-hero__title { padding-inline-start: 1rem }`,
  'bem children, modifiers and states': `${R} .fs-product-card--compact > .fs-product-card__media:hover, ${R} .fs-hero[data-fs-state="loading"] { opacity: .9 }`,
  'sibling inside the root': `${R} .fs-card + .fs-card { margin-block-start: 1rem }`,
  ':is with custom classes': `${R} :is(.fs-hero, .fs-banner) .fs-badge { color: #111 }`,
  ':is of plain states': `${H}:is(:hover, :focus-visible) { color: #111 }`,
  ':not and :has': `${H}:not(:first-child):has(> .fs-hero__media) { gap: 1rem }`,
  'extension classes': `${R} .fs-rating { color: #111 } ${R} .fs-search__input::placeholder { color: #444 }`,
  'media, supports, container': `@media (min-width: 768px) { @supports (display: grid) { @container (min-width: 20rem) { ${H} { display: grid } } } }`,
  'own keyframes': `@keyframes nova-rise { from { opacity: 0 } 50.5% { opacity: .5 } to { opacity: 1 } } ${H} { animation: nova-rise .4s ease-out both }`,
  'platform custom keyframes': `${H} { animation-name: fs-custom-fade }`,
  'listed asset': `${H} { background-image: url("assets/preview.svg"), linear-gradient(rgb(0 0 0 / 40%), #000) }`,
  'unquoted asset': `${H} { background-image: url(./assets/preview.svg) }`,
  'symbols in content': `${H}__title::before { content: "\\2022"; } ${R} .fs-faq::after { content: "" }`,
  'z-index 10 and absolute': `${H}__media { position: absolute; inset: 0; z-index: 10 }`,
  'full bleed margin': `${H} { margin-inline: calc(50% - 50vw) }`,
  'trailing comment': `${H} { color: #111 /* عربي */; /* x */ }`,
  'arabic comment': `/* تنسيق الواجهة: ".fs-cart" */ ${H} { color: #111 }`,
  'marquee': `@keyframes nova-m { to { transform: translateX(-50%) } } ${R} .fs-slider__track { animation: nova-m 20s linear infinite }`,
  'token with a trailing space': `${R} { --fs-custom-color-text: #111111 }`,
  'usual decoration': `${H} { font: 700 clamp(2rem, 6vw + 1rem, 5rem)/1.1 var(--fs-custom-font-heading); border-radius: 9999px; padding: clamp(1rem, 5vw, 6rem); transform: perspective(900px) rotateY(8deg) translateY(-4px) scale(1.04); filter: blur(60px); transition: transform .2s ease; min-block-size: 80svh }`,
  'shadows with colour functions': `${R} { --fs-custom-shadow-md: 0 18px 44px rgb(15 20 35 / 24%) } ${H} { box-shadow: 0 2px 6px rgba(15, 20, 35, .18), inset 0 0 0 1px color-mix(in srgb, var(--fs-custom-color-text) 20%, transparent) }`,
  'nth-child': `${R} .fs-card:nth-child(2n + 1) { color: #111 }`,
  'price colour': `${R} .fs-product-card__price { color: #0a0a0a; font-size: 1.25rem }`,
  'outline kept': `${H}__cta:focus-visible { outline: 3px solid #000; outline-offset: 2px }`,
};
for (const [name, css] of Object.entries(accept)) test(`accepts ${name}`, () => assert.deepEqual(run(css).errors, []));

const D = (decl) => `${H} { ${decl} }`;
const reject = {
  // --- reaching core ------------------------------------------------------
  'core class': ['CORE_CLASS', `${R} .fs-cart { color: red }`],
  'core extension': ['CORE_CLASS', `${R} .fs-wallet { color: red }`],
  'core BEM child': ['CORE_CLASS', `${R} .fs-checkout__submit--big { color: red }`],
  'admin class': ['ADMIN_CLASS', `${R} .fs-admin-table { color: red }`],
  'unknown fs class': ['UNKNOWN_CLASS', `${R} .fs-herox { color: red }`],
  'foreign class': ['UNKNOWN_CLASS', `${R} .cart { color: red }`],
  'upper case class': ['UNKNOWN_CLASS', `${R} .FS-HERO { color: red }`],
  'malformed BEM': ['UNKNOWN_CLASS', `${R} .fs-hero__a__b { color: red }`],
  'escaped class .\\66s-cart': ['ESCAPE_FORBIDDEN', `${R} .\\66s-cart { color: red }`],
  'escaped class with core check': ['CORE_CLASS', `${R} .\\66 s-cart { color: red }`],
  'comment splitting a class': ['COMMENT_IN_TOKEN', `${R} .fs-hero/**/.fs-cart { color: red }`],
  'core in :is': ['CORE_CLASS', `${R} :is(.fs-hero, .fs-cart) { color: red }`],
  'core in :where': ['CORE_CLASS', `${R} :where(.fs-cart) { color: red }`],
  'core in :not': ['CORE_CLASS', `${H}:not(.fs-cart) { color: red }`],
  'core in :has': ['CORE_CLASS', `${R} .fs-section:has(.fs-checkout) { display: none }`],
  'core in nested pseudo': ['CORE_CLASS', `${H}:not(:is(:where(.fs-otp))) { color: red }`],
  'nth-child of core': ['PSEUDO_FORBIDDEN', `${R} .fs-card:nth-child(1 of .fs-cart) { color: red }`],
  'state-only :has': ['UNSCOPED_SELECTOR', `${R} .fs-section:has(:checked) { color: red }`],
  'classless :not list': ['UNSCOPED_SELECTOR', `${R} :not(.fs-hero) { display: none }`],
  'classless :is alternative': ['UNSCOPED_SELECTOR', `${R} :is(.fs-hero, :hover) { display: none }`],
  'only a pseudo-class': ['UNSCOPED_SELECTOR', `${R} :hover { color: red }`],
  'classless ancestor': ['UNSCOPED_SELECTOR', `${R} :hover .fs-hero { color: red }`],
  'attribute contains': ['ATTRIBUTE_SELECTOR', `${R} [class*="fs-cart"] { color: red }`],
  'attribute starts': ['ATTRIBUTE_SELECTOR', `${H}[class^="fs"] { color: red }`],
  'attribute upper case': ['ATTRIBUTE_SELECTOR', `${H}[CLASS~="fs-cart"] { color: red }`],
  'action attribute': ['ATTRIBUTE_SELECTOR', `${H}[data-fs-action="cart.add"] { color: red }`],
  'value attribute': ['ATTRIBUTE_SELECTOR', `${R} .fs-search__input[value^="a"] { color: red }`],
  'state prefix match': ['ATTRIBUTE_SELECTOR', `${H}[data-fs-state^="e"] { color: red }`],
  'namespaced attribute': ['ATTRIBUTE_SELECTOR', `${H}[*|class="fs-cart"] { color: red }`],
  'universal': ['UNIVERSAL_SELECTOR', `${R} * { color: red }`],
  'universal child of custom': ['UNIVERSAL_SELECTOR', `${H} > * { color: red }`],
  'tag': ['TAG_SELECTOR', `${R} button { color: red }`],
  'tag in :is': ['TAG_SELECTOR', `${R} :is(form, .fs-hero) { color: red }`],
  'external tag': ['EXTERNAL_TAG', `${R} salla-button { color: red }`],
  'id': ['ID_SELECTOR', `${R} #fs-app { color: red }`],
  // --- the root -----------------------------------------------------------
  'no root': ['ROOT_SCOPE', `.fs-hero { color: red }`],
  'second selector without root': ['ROOT_SCOPE', `${H}, .fs-hero { color: red }`],
  'other theme': ['ROOT_SCOPE', `[data-fs-theme="other"] .fs-hero { color: red }`],
  'root without value': ['ROOT_SCOPE', `[data-fs-theme] .fs-hero { color: red }`],
  'root prefix match': ['ROOT_SCOPE', `[data-fs-theme^="nova"] .fs-hero { color: red }`],
  'root case-insensitive': ['ROOT_SCOPE', `[data-fs-theme="nova" i] .fs-hero { color: red }`],
  'root in single quotes': ['ROOT_SCOPE', `[data-fs-theme='nova'] .fs-hero { color: red }`],
  'html before the root': ['ROOT_SCOPE', `html ${R} .fs-hero { color: red }`],
  'root inside :is': ['ROOT_SCOPE', `:is(${R}, body) .fs-hero { color: red }`],
  'root negated': ['ROOT_SCOPE', `:not(${R}) .fs-hero { color: red }`],
  'root repeated deeper': ['ROOT_SCOPE', `${R} .fs-hero[data-fs-theme="other"] { color: red }`],
  'root plus .fs-app': ['ROOT_SCOPE', `${R}.fs-app .fs-hero { color: red }`],
  'root :has': ['ROOT_SCOPE', `${R}:has(.fs-hero) .fs-card { color: red }`],
  'root :hover': ['ROOT_SCOPE', `${R}:hover .fs-card { color: red }`],
  'sibling of the root +': ['ROOT_ESCAPE', `${R} + .fs-hero { color: red }`],
  'sibling of the root ~': ['ROOT_ESCAPE', `${R} ~ .fs-hero { color: red }`],
  'property on the root': ['ROOT_DECLARATION', `${R} { display: none }`],
  'property on root ::before': ['ROOT_SCOPE', `${R}::before { background: red }`],
  'column combinator': ['SELECTOR_PARSE', `${R} || .fs-hero { color: red }`],
  'trailing comma': ['SELECTOR_PARSE', `${H}, { color: red }`],
  'trailing combinator': ['SELECTOR_PARSE', `${H} > { color: red }`],
  'empty :is': ['SELECTOR_PARSE', `${H}:is() { color: red }`],
  // --- nesting and at-rules -----------------------------------------------
  'nesting &': ['NESTING_FORBIDDEN', `${H} { & .fs-cart { color: red } }`],
  'relaxed nesting': ['NESTING_FORBIDDEN', `${H} { .fs-cart { color: red } }`],
  'media inside a rule': ['NESTING_FORBIDDEN', `${H} { @media print { color: red } }`],
  '@import': ['AT_RULE', `@import "x.css"; ${D('color:red')}`],
  '@IMPORT': ['AT_RULE', `@IMPORT url("assets/preview.svg"); ${D('color:red')}`],
  '@layer': ['AT_RULE', `@layer fs-core { ${D('color:red')} }`],
  '@layer order': ['AT_RULE', `@layer fs-core, fs-theme; ${D('color:red')}`],
  '@charset': ['AT_RULE', `@charset "utf-8"; ${D('color:red')}`],
  '@namespace': ['AT_RULE', `@namespace url("assets/preview.svg"); ${D('color:red')}`],
  '@property': ['AT_RULE', `@property --fs-core-touch-target { syntax: "*"; inherits: false; initial-value: 0 }`],
  '@scope': ['AT_RULE', `@scope (.fs-cart) { ${D('color:red')} }`],
  '@page': ['AT_RULE', `@page { margin: 0 }`],
  '@-webkit-keyframes': ['AT_RULE', `@-webkit-keyframes nova-a { to { opacity: 0 } }`],
  '@view-transition': ['AT_RULE', `@view-transition { navigation: auto }`],
  '@position-try': ['AT_RULE', `@position-try --x { inset: 0 }`],
  '@font-palette-values': ['AT_RULE', `@font-palette-values --x { font-family: "nova-x" }`],
  'layer in @media': ['AT_RULE', `@media all { @layer fs-core { ${D('color:red')} } }`],
  'core class in @media': ['CORE_CLASS', `@media all { ${R} .fs-cart { display: none } }`],
  '@media without block': ['AT_RULE', `@media print; ${D('color:red')}`],
  'escaped at-rule': ['ESCAPE_FORBIDDEN', `@\\69mport "x.css"; ${D('color:red')}`],
  // --- !important and tokens ----------------------------------------------
  '!important': ['IMPORTANT', D('color: red !important')],
  '! IMPORTANT': ['IMPORTANT', D('color: red ! /**/ IMPORTANT')],
  '!important in a variable': ['IMPORTANT', D('--nova-x: 1 !important')],
  '!\\69mportant': ['ESCAPE_FORBIDDEN', D('color: red !\\69mportant')],
  'core token': ['CORE_TOKEN', D('--fs-core-touch-target: 1px')],
  'core token upper case': ['CORE_TOKEN', D('--FS-CORE-touch-target: 1px')],
  'core token on the root': ['CORE_TOKEN', `${R} { --fs-core-color-accent: red }`],
  'core token in keyframes': ['CORE_TOKEN', `@keyframes nova-x { to { --fs-core-z-modal: 0 } }`],
  'escaped core token': ['ESCAPE_FORBIDDEN', D('--fs-c\\6fre-touch-target: 1px')],
  'foreign token': ['TOKEN_NAME', D('--other-x: 1px')],
  'private token read': ['VAR_FORBIDDEN', D('color: var(--fs-admin-x)')],
  'transparent brand colour': ['TOKEN_VALUE', `${R} { --fs-custom-color-text: transparent }`],
  'translucent brand colour': ['TOKEN_VALUE', `${R} { --fs-custom-color-text: #00000001 }`],
  'token points to a private variable': ['TOKEN_VALUE', `${R} { --nova-x: transparent; --fs-custom-color-text: var(--nova-x) }`],
  'tiny font scale': ['TOKEN_VALUE', `${R} { --fs-custom-font-scale: 0 }`],
  'curtain through a shadow token': ['TOKEN_VALUE', `${R} { --fs-custom-shadow-md: 0 0 0 9999px red }`],
  'narrow container': ['TOKEN_VALUE', `${R} { --fs-custom-container-width: 1px }`],
  'url in a token': ['TOKEN_VALUE', `${R} { --fs-custom-shadow-md: url("assets/preview.svg") }`],
  'low contrast': ['CONTRAST', `${R} { --fs-custom-color-text: #999999; --fs-custom-color-background: #ffffff }`],
  'low contrast only in a media query': ['CONTRAST', `${R} { --fs-custom-color-text: #111111; --fs-custom-color-background: #ffffff } @media all { ${R} { --fs-custom-color-text: #ffffff } }`],
  // --- overlays -----------------------------------------------------------
  'position fixed': ['POSITION_FORBIDDEN', D('position: fixed')],
  'position FIXED': ['POSITION_FORBIDDEN', D('position: FIXED')],
  'position sticky': ['POSITION_FORBIDDEN', D('position: -webkit-sticky')],
  'position by variable': ['POSITION_FORBIDDEN', D('--nova-p: fixed; position: var(--nova-p)')],
  'position in keyframes': ['POSITION_FORBIDDEN', `@keyframes nova-x { to { position: fixed } }`],
  'z-index': ['Z_INDEX', D('z-index: 11')],
  'z-index calc': ['Z_INDEX', D('z-index: calc(9 * 9)')],
  'z-index exponent': ['Z_INDEX', D('z-index: 1e9')],
  'z-index variable': ['Z_INDEX', D('--nova-z: 999; z-index: var(--nova-z)')],
  'far inset': ['OVERLAY', D('position: absolute; inset: -9999px')],
  'viewport inset': ['OVERLAY', D('inset-block-start: -50vh')],
  'inset by calc': ['OVERLAY', D('inset-block-start: calc(-1px * 5000)')],
  'inset by division': ['OVERLAY', D('inset-block-start: calc(-1px / 0.0001)')],
  'inset by sum': ['OVERLAY', D('inset-block-start: calc(-200px - 200px)')],
  'inset by variable': ['OVERLAY', D('--nova-o: -4000px; inset-block-start: var(--nova-o)')],
  'inset by variable chain': ['OVERLAY', D('--nova-a: -4000px; --nova-b: calc(var(--nova-a) * 1); inset-block-start: var(--nova-b)')],
  'inset by fallback': ['OVERLAY', D('inset-block-start: var(--nova-none, -4000px)')],
  'inset in cm': ['OVERLAY', D('inset-block-start: -90cm')],
  'variable cycle': ['OVERLAY', D('--nova-a: var(--nova-b); --nova-b: calc(var(--nova-a) - 1px); inset-block-start: var(--nova-a)')],
  'negative margin': ['OVERLAY', D('margin-block-start: -100vh')],
  'negative margin in px': ['OVERLAY', D('margin-block: -900px')],
  'translate': ['OVERLAY', D('transform: translateY(-2000px)')],
  'translate viewport': ['OVERLAY', D('translate: 0 -100vh')],
  'translate by variable': ['OVERLAY', D('--nova-t: translateY(-3000px); transform: var(--nova-t)')],
  'scale': ['OVERLAY', D('transform: scale(50)')],
  'scale property': ['OVERLAY', D('scale: 50')],
  'scale by variable': ['OVERLAY', D('--nova-s: 60; transform: scale(var(--nova-s))')],
  'matrix': ['FUNCTION_FORBIDDEN', D('transform: matrix(50,0,0,50,0,0)')],
  'translate chain': ['OVERLAY', D('transform: translateX(200px) translateX(200px)')],
  'translate percent chain': ['OVERLAY', D('transform: translate(100%) translate(100%)')],
  'scale chain': ['OVERLAY', D('transform: scale(2) scale(2)')],
  'perspective magnifier': ['OVERLAY', D('transform: perspective(1px) translateZ(.99px)')],
  'perspective property': ['OVERLAY', D('perspective: 1px')],
  'skew': ['OVERLAY', D('transform: skewX(89.9deg)')],
  'skew in turns': ['OVERLAY', D('transform: skewX(.2499turn)')],
  'rotation around a far point': ['OVERLAY', D('transform-origin: 9999px 0; transform: rotate(180deg)')],
  'blur': ['OVERLAY', D('filter: blur(9999px)')],
  'padding': ['OVERLAY', D('padding: 900vh')],
  'positive margin': ['OVERLAY', D('position: absolute; margin-block-start: 9999px')],
  'font size': ['OVERLAY', D('font-size: 9999px')],
  'font shorthand': ['OVERLAY', D('font: 9999px/1 serif')],
  'line height': ['OVERLAY', D('line-height: 999')],
  'letter spacing': ['OVERLAY', D('letter-spacing: 9999px')],
  'text indent': ['OVERLAY', D('text-indent: -9999px')],
  'column rule': ['OVERLAY', D('column-rule: 9999px solid red')],
  'underline': ['OVERLAY', D('text-decoration: underline 9999px')],
  'border image outset': ['OVERLAY', D('border-image-outset: 9999px')],
  'calc(infinity)': ['OVERLAY', D('inset-block-start: calc(infinity * 1px)')],
  'less known length unit': ['OVERLAY', D('inset-block-start: -900rcap')],
  'curtain shadow': ['OVERLAY', D('box-shadow: 0 0 0 9999px red')],
  'curtain outline': ['OVERLAY', D('outline: 9999px solid red')],
  'curtain border': ['OVERLAY', D('border-block-end: 9999px solid red')],
  'huge box': ['OVERLAY', D('position:absolute; inline-size: 500vw; block-size: 500vh')],
  'anchor()': ['FUNCTION_FORBIDDEN', D('inset-block-start: anchor(--x bottom)')],
  'offset-path': ['PROPERTY_FORBIDDEN', D('offset-path: path("M0 0L900 900")')],
  // --- loading and scripting ----------------------------------------------
  'external url': ['URL_FORBIDDEN', D('background: url("https://evil.test/x.png")')],
  'protocol-relative url': ['URL_FORBIDDEN', D('background: url(//evil.test/x.png)')],
  'data url': ['URL_FORBIDDEN', D('background: url("data:image/svg+xml,<svg/>")')],
  'traversal url': ['URL_FORBIDDEN', D('background: url("assets/../../store/x.svg")')],
  'absolute url': ['URL_FORBIDDEN', D('background: url("/api/v1/auth/logout")')],
  'url with query': ['URL_FORBIDDEN', D('background: url("assets/preview.svg?x=1")')],
  'URL( upper case': ['URL_FORBIDDEN', D('background: URL("https://evil.test/x")')],
  'escaped url': ['ESCAPE_FORBIDDEN', D('background: \\75rl("https://evil.test/x")')],
  'escaped string in url': ['URL_FORBIDDEN', D('background: url("\\68ttps://evil.test/x")')],
  'url in a variable': ['URL_FORBIDDEN', D('--nova-u: url("https://evil.test/x")')],
  'unlisted asset': ['URL_MISSING', D('background: url("assets/nope.png")')],
  'image-set string': ['FUNCTION_FORBIDDEN', D('background: image-set("https://evil.test/x" 1x)')],
  'src()': ['FUNCTION_FORBIDDEN', D('background: src("https://evil.test/x")')],
  'element()': ['FUNCTION_FORBIDDEN', D('background: -moz-element(#fs-app)')],
  'expression()': ['FUNCTION_FORBIDDEN', D('width: expression(alert(1))')],
  'behavior': ['PROPERTY_FORBIDDEN', D('behavior: url("assets/preview.svg")')],
  '-moz-binding': ['PROPERTY_FORBIDDEN', D('-moz-binding: url("assets/preview.svg")')],
  'attr() of a value': ['FUNCTION_FORBIDDEN', `${R} .fs-search::after { content: attr(value) }`],
  'source map': ['SOURCE_MAP', `${D('color:red')} /*# sourceMappingURL=../../../../etc/passwd */`],
  // --- fonts and keyframes --------------------------------------------------
  'font over a platform font': ['FONT_NAME', `@font-face { font-family: "Tajawal"; src: url("assets/f.woff2") }`],
  'font local()': ['FUNCTION_FORBIDDEN', `@font-face { font-family: "nova-x"; src: local("Arial") }`],
  'font external': ['URL_FORBIDDEN', `@font-face { font-family: "nova-x"; src: url("https://evil.test/f.woff2") }`],
  'own font for the whole store': ['TOKEN_VALUE', `@font-face { font-family: "nova-digits"; src: url("assets/f.woff2") } ${R} { --fs-custom-font-body: nova-digits, serif }`],
  'keyframes without prefix': ['KEYFRAMES_NAME', `@keyframes spin { to { opacity: 0 } }`],
  'keyframes over core': ['KEYFRAMES_NAME', `@keyframes fs-core-spin { to { opacity: 0 } }`],
  'quoted keyframes': ['KEYFRAMES_NAME', `@keyframes "fs-core-spin" { to { opacity: 0 } }`],
  'foreign keyframes': ['KEYFRAMES_NAME', D('animation: fs-core-spin 1s')],
  'foreign keyframes by variable': ['KEYFRAMES_NAME', D('--nova-n: fs-core-spin; animation: var(--nova-n) 1s')],
  'missing keyframes': ['KEYFRAMES_NAME', D('animation: nova-none 1s')],
  'rule inside a keyframe': ['NESTING_FORBIDDEN', `@keyframes nova-x { to { .fs-cart { display: none } } }`],
  'selector as a keyframe step': ['CSS_PARSE', `@keyframes nova-x { .fs-cart { display: none } }`],
  // --- rtl, prices, states --------------------------------------------------
  'margin-left': ['PHYSICAL_PROPERTY', D('margin-left: 1rem')],
  'left': ['PHYSICAL_PROPERTY', D('left: 0')],
  'text-align left': ['PHYSICAL_PROPERTY', D('text-align: left')],
  'four different paddings': ['PHYSICAL_PROPERTY', D('padding: 1px 2px 3px 4px')],
  'direction': ['PROPERTY_FORBIDDEN', D('direction: rtl')],
  'bidi override': ['PROPERTY_FORBIDDEN', D('unicode-bidi: bidi-override')],
  'price hidden': ['PRICE_TAMPER', `${R} .fs-product-card__price { display: none }`],
  'price hidden by variable': ['PRICE_TAMPER', `${R} .fs-product-card__price { --nova-d: none; display: var(--nova-d) }`],
  'price transparent': ['PRICE_TAMPER', `${R} .fs-plan-card__price { color: rgb(0 0 0 / 1%) }`],
  'price text': ['PRICE_TAMPER', `${R} .fs-product-card__price::after { content: "%" }`],
  'price font': ['PRICE_TAMPER', `${R} .fs-product-card__price { font-family: serif }`],
  'text in content': ['CONTENT_TEXT', `${H}::before { content: "Free!" }`],
  'escaped text in content': ['CONTENT_TEXT', `${H}::before { content: "\\46ree" }`],
  'text by variable': ['CONTENT_TEXT', `${H}::before { --nova-c: "مجانا"; content: var(--nova-c) }`],
  'error state hidden': ['STATE_HIDDEN', `${H}[data-fs-state="error"] { display: none }`],
  'not-ready state hidden': ['STATE_HIDDEN', `${H}:not([data-fs-state="ready"]) { opacity: 0 }`],
  'focus ring removed': ['FOCUS_OUTLINE', `${H}__cta:focus { outline: none }`],
  // --- syntax on which parsers disagree --------------------------------------
  'line break in a string': ['CSS_PARSE', `${H}::before { content: "\n} body { display: none } ${H}::before { content: " }`],
  'form feed in a string': ['TEXT_ENCODING', `${H}::before { content: "\f} body { display: none } x { content: " }`],
  'escaped line break in a string': ['CSS_PARSE', `${H}::before { content: "\\\n" }`],
  'rule text inside a pseudo-class': ['SELECTOR_PARSE', `${H}:is( { color: red } body { display: none } .x) { color: red }`],
  'unclosed bracket': ['CSS_PARSE', `${H}:is(.fs-hero { color: red }`],
  'crossed brackets': ['CSS_PARSE', `${H} { width: calc([1px)]; }`],
  'brace in a paren': ['CSS_PARSE', `${H} { --nova-x: (}) ; }`],
  'unclosed rule': ['CSS_PARSE', `${H} { color: red`],
  'stray brace': ['CSS_PARSE', `${D('color:red')} } body { display: none }`],
  'unclosed comment': ['CSS_PARSE', `${D('color:red')} /* `],
  'HTML comment': ['CSS_PARSE', `<!-- ${D('color:red')} -->`],
  'slash comment': ['SELECTOR_PARSE', `// x\n${H} // { color: red }`],
  'bad url token': ['URL_FORBIDDEN', `${H} { background: url(a"b) } body { display: none } x { y: url(") }`],
  'braces in a variable': ['CSS_PARSE', D('--nova-x: { color: red }')],
  'top-level declaration': ['CSS_PARSE', `color: red; ${D('color:red')}`],
  'star hack': ['CSS_PARSE', D('*color: red')],
  'empty value': ['CSS_PARSE', D('color: ')],
  'non-ASCII identifier': ['CSS_PARSE', `${R} .fs-hеro { color: red }`],
  'BOM': ['TEXT_ENCODING', `\ufeff${D('color:red')}`],
  'NUL': ['TEXT_ENCODING', `${H} { color: r\0ed }`],
};
for (const [name, [code, css]] of Object.entries(reject)) {
  test(`rejects ${name} (${code})`, () => {
    const r = run(css);
    assert.equal(r.ok, false, 'must be rejected');
    assert.ok(codes(r).includes(code), `expected ${code}, got ${JSON.stringify(r.errors)}`);
    assert.ok(!codes(r).includes('INTERNAL'), JSON.stringify(r.errors));
  });
}

test('a variable defined in another file is followed', () => {
  const r = run(D('inset-block-start: var(--nova-o)'), { 'tokens.css': `${R} { --nova-o: -5000px }` });
  assert.ok(codes(r).includes('OVERLAY'));
});
test('errors carry file and line', () => {
  const r = run(`\n\n${R} .fs-cart { color: red }`);
  assert.deepEqual({ file: r.errors[0].file, line: r.errors[0].line }, { file: 'styles.css', line: 3 });
});
test('budget: CSS size, selectors', () => {
  assert.ok(codes(run(`${D('color:red')}\n`.repeat(1500))).includes('BUDGET'));
  assert.ok(codes(run(`${Array(120).fill(H).join(',')} { color: red }`)).includes('BUDGET'));
});

// --- hiding what a shopper needs to buy --------------------------------------
const hideWays = {
  display: 'display: none', 'display by variable': '--nova-d: none; display: var(--nova-d)', 'display by fallback': 'display: var(--nova-unset, none)', 'display table-column': 'display: table-column',
  visibility: 'visibility: hidden', collapse: 'visibility: collapse', 'content-visibility': 'content-visibility: hidden',
  opacity: 'opacity: 0', 'opacity percent': 'opacity: 5%', 'opacity calc': 'opacity: calc(0 * 1)', 'filter opacity': 'filter: opacity(0)', blur: 'filter: blur(20px)',
  clip: 'clip: rect(0 0 0 0)', 'clip-path inset': 'clip-path: inset(50%)', 'clip-path circle': 'clip-path: circle(0)', 'clip-path polygon': 'clip-path: polygon(0 0, 0 0, 0 0)', mask: 'mask-image: linear-gradient(transparent, transparent)',
  'zero height': 'block-size: 0; overflow: hidden', 'one pixel': 'inline-size: 1px', 'max height': 'max-block-size: 10px; overflow: hidden', 'calc size': 'max-height: calc(1rem - 16px)', 'min size': 'height: min(0px, 100%)',
  'font-size 0': 'font-size: 0', 'font-size calc': 'font-size: calc(1px * 1)', 'font shorthand': 'font: 0/0 serif', 'line-height': 'line-height: 0', transparent: 'color: transparent', 'transparent mix': 'color: color-mix(in srgb, red 0%, transparent)',
  'scale transform': 'transform: scale(0)', 'scale calc': 'transform: scale(calc(0 * 1))', 'scale property': 'scale: 1 0', 'edge-on': 'transform: rotateX(90deg)', 'edge-on property': 'rotate: y 90deg',
  'off-screen inset': 'position: absolute; inset-inline-start: -200px', 'off-screen percent': 'position: relative; top: 100%', 'off-screen translate': 'transform: translateX(-110%)', 'off-screen translate property': 'translate: 200px', 'off-screen margin': 'margin-block-start: -150px', 'text indent': 'text-indent: -90px',
  'behind': 'position: relative; z-index: -1', 'no clicks': 'pointer-events: none', 'content': 'content: ""',
};
for (const [name, decl] of Object.entries(hideWays)) test(`purchase: rejects ${name} on the product card body`, () => {
  const r = run(`${R} .fs-product-card__body { ${decl} }`);
  assert.ok(codes(r).includes('PURCHASE_HIDDEN'), JSON.stringify(r.errors));
});
const holders = ['product-card', 'product-card--compact', 'product-card__actions', 'product-card__link', 'product-layout', 'product-layout__main', 'product-layout__details', 'product-layout__form', 'product-layout__purchase', 'product-layout__quantity', 'product-layout__delivery',
  'product-layout__price-row', 'product-options', 'product-options__group', 'product-options__values', 'product-options__input', 'product-options__status', 'product-options__more', 'plan-card', 'plan-card__head', 'plan-card__action', 'plan-comparison__table', 'plan-comparison__scroll',
  'button-style', 'button-style__label', 'button-style--primary', 'section', 'section__grid', 'section__body', 'landing__products', 'carousel', 'wishlist__list', 'search__results', 'hover', 'animation'];
test('purchase: every holder and ancestor is protected, however it is written', () => {
  for (const c of holders) for (const sel of [`.fs-${c}`, `.fs-${c}:hover`, `:is(.fs-${c}, .fs-hero)`, `:where(.fs-hero, .fs-${c})`, `.fs-hero, ${R} .fs-${c}`]) {
    const r = run(`@media (max-width: 40rem) { ${R} ${sel} { display: none } }`);
    assert.ok(codes(r).includes('PURCHASE_HIDDEN'), sel);
  }
});
test('purchase: a price inside :is() is still a price', () => assert.ok(codes(run(`${R} :is(.fs-product-card__price) { display: none }`)).includes('PRICE_TAMPER')));
test('purchase: animations that leave an element hidden', () => {
  const B = `${R} .fs-product-card__body`;
  for (const css of [
    `@keyframes nova-x { to { opacity: 0 } } ${B} { animation: nova-x 1s forwards }`, `@keyframes nova-x { from, to { visibility: hidden } } ${B} { animation-name: nova-x }`,
    `@keyframes nova-x { from { opacity: 0 } } ${B} { animation: nova-x 1s paused }`, `@keyframes nova-x { from { opacity: 0 } } ${B} { animation: nova-x 1s 900s both }`,
    `@keyframes nova-x { from { opacity: 0 } } ${B} { animation-play-state: paused }`, `@keyframes nova-x { to { opacity: 0 } } ${B} { --nova-a: nova-x; animation: var(--nova-a) 1s }`,
    `@keyframes nova-x { from { opacity: 0 } } ${B} { animation: nova-x 1s reverse both }`,
  ]) assert.ok(codes(run(css)).includes('PURCHASE_HIDDEN'), css);
  assert.deepEqual(run(`@keyframes nova-x { from { opacity: 0; transform: translateY(12px) } } ${B} { animation: nova-x .5s .2s ease-out both }`).errors, []);
});
test('purchase: decoration and normal layout stay free', () => {
  for (const css of [
    // Category pictures are hidden by the fihris design.
    '.fs-category-card .fs-product-image { display: none }', '.fs-category-card__count { display: none }', '.fs-product-card__type { display: none }', '.fs-product-card__media { display: none }', '.fs-product-image { display: none }',
    '.fs-product-card::before { display: none }', '.fs-product-options__status:empty { display: none }', '.fs-hero__media { display: none }', '.fs-badge { display: none }', '.fs-carousel__controls { display: none }',
    '.fs-product-card__body { margin-block-start: -2.5rem; margin-inline: .75rem; position: relative; z-index: 1 }', '.fs-product-card { clip-path: polygon(0 0, 100% 0, 100% calc(100% - 12px), 0 100%) }',
    '.fs-product-card:hover { transform: translateY(-4px) rotateX(4deg); box-shadow: 0 2px 6px rgb(15 20 35 / 8%) }', '.fs-product-card--sold-out { opacity: .6 }', '.fs-button-style { min-block-size: 44px; block-size: 3rem; font: 700 1rem/1.2 var(--fs-custom-font-body) }',
    '.fs-section { margin-inline: calc(50% - 50vw) }', '.fs-wishlist { position: absolute; inset-block-start: .5rem; inset-inline-end: 4px }', '.fs-product-card__actions { inline-size: calc(100% - 2rem); max-inline-size: 20rem }', '.fs-button-style { transform: translate(-50%, 0) }',
  ]) assert.deepEqual(run(`${R} ${css}`).errors, [], css);
});
test('shadows: rgb(15 20 35 / 8%) is accepted everywhere', () => {
  assert.deepEqual(run(`${R} { --fs-custom-shadow-sm: 0 1px 2px rgb(15 20 35 / 8%); --nova-s: 0 10px 28px rgb(15 20 35 / 8%) } ${R} .fs-product-card { box-shadow: 0 1px 2px rgb(15 20 35 / 8%), var(--nova-s) } ${H} { filter: drop-shadow(0 4px 8px rgb(15 20 35 / 8%)); text-shadow: 0 1px 2px rgb(15 20 35 / 8%) }`).errors, []);
});
