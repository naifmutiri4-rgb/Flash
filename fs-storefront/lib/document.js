// The HTML document around .fs-app. No inline script or style: page state travels in a JSON data block.
import { attrs, html, jsonScript, raw } from '../../fs-core/shared/html.js';
import { abs } from './seo.js';

const OG_LOCALE = { ar: 'ar_SA', en: 'en_US', fr: 'fr_FR', tr: 'tr_TR', ur: 'ur_PK' };
const ld = (data) => raw(jsonScript('x', data).toString().replace('type="application/json" id="x"', 'type="application/ld+json"'));

/** Scripts and dictionaries are found early but wait behind the styles and the main picture: the page is complete without them. */
export function document({ ctx, head, app, data, build, cssUrls, scripts = [], fonts = [], origin, dictionaries = [] }) {
  const { title, description, canonical, alternates = [], noindex, image, type = 'website', jsonLd = [], themeColor, colorScheme, favicon, amount } = head;
  const meta = (a) => html`<meta${attrs(a)}>\n`;
  const img = image && abs(origin, image.url ?? image);
  const icon = favicon?.url ?? favicon ?? '/assets/fs-storefront/icons/store.svg';
  return `<!doctype html>\n${html`<html lang="${ctx.locale}" dir="${ctx.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
${description && meta({ name: 'description', content: description })}${noindex
    ? meta({ name: 'robots', content: 'noindex, nofollow' })
    : html`${canonical && html`<link${attrs({ rel: 'canonical', href: canonical })}>\n`}${alternates.map((a) => html`<link${attrs({ rel: 'alternate', hreflang: a.locale, href: a.href })}>\n`)}`}${
    meta({ property: 'og:site_name', content: ctx.store.name })}${meta({ property: 'og:title', content: head.ogTitle ?? title })}${description && meta({ property: 'og:description', content: description })}${
    meta({ property: 'og:type', content: type })}${canonical && meta({ property: 'og:url', content: canonical })}${meta({ property: 'og:locale', content: OG_LOCALE[ctx.locale] ?? ctx.locale })}${
    img && html`${meta({ property: 'og:image', content: img })}${image.width && html`${meta({ property: 'og:image:width', content: image.width })}${meta({ property: 'og:image:height', content: image.height })}`}`}${
    amount && html`${meta({ property: 'product:price:amount', content: amount.value })}${meta({ property: 'product:price:currency', content: amount.currency })}`}${
    meta({ name: 'twitter:card', content: img ? 'summary_large_image' : 'summary' })}${meta({ name: 'twitter:title', content: head.ogTitle ?? title })}${description && meta({ name: 'twitter:description', content: description })}${img && meta({ name: 'twitter:image', content: img })}${
    colorScheme && meta({ name: 'color-scheme', content: colorScheme })}${themeColor && meta({ name: 'theme-color', content: themeColor })}<meta name="format-detection" content="telephone=no">
<link${attrs({ rel: 'icon', href: icon })}>
${fonts.map((href) => html`<link${attrs({ rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href })}>\n`)}${cssUrls.map((href) => html`<link${attrs({ rel: 'stylesheet', href })}>\n`)}${build.preload.map((href) => html`<link${attrs({ rel: 'modulepreload', href, fetchpriority: 'low' })}>\n`)}${dictionaries.map((href) => html`<link${attrs({ rel: 'preload', as: 'fetch', crossorigin: 'anonymous', fetchpriority: 'low', href })}>\n`)}${
    noindex ? '' : jsonLd.filter(Boolean).map((d) => html`${ld(d)}\n`)}</head>
<body>
${app}
${jsonScript('fs-data', data)}
<script${attrs({ type: 'module', src: build.main })}></script>
${scripts.map((src) => html`<script${attrs({ src, defer: true })}></script>\n`)}</body>
</html>`}\n`;
}
