import { href, html } from '../shared/kit.js';
import { arrow, bubble, cross, initial, ways } from './parts.js';

/** contactBubble({ name, reply?, message, links?:[{label,url}] }) — a native <details>, so it opens without JavaScript. No false "online" dot and no unread badge. */
export function contactBubble(props = {}, ctx) {
  const { name = '', reply, message, links = [] } = props;
  const quick = [...links.map((l) => ({ label: l.label, url: href(l.url, ctx) })), ...ways(ctx).filter((w) => w.kind !== 'email').map((w) => ({ label: ctx.t(`custom.contact.${w.kind}`), url: w.url, external: w.external }))];
  return html`<details class="fs-section__chat"><summary class="fs-section__chat-open" aria-label="${ctx.t('custom.chat.open')}">${bubble()}${cross()}</summary>
<div class="fs-section__chat-panel"><div class="fs-section__chat-head"><span class="fs-section__chat-face" aria-hidden="true">${initial(name)}</span><p><b>${name}</b>${reply ? html`<span>${reply}</span>` : ''}</p></div>
${message ? html`<p class="fs-section__chat-text">${message}</p>` : ''}
${quick.length ? html`<div class="fs-section__chat-links">${quick.map((l) => html`<a href="${l.url}"${l.external ? html` target="_blank" rel="noopener noreferrer"` : ''}>${l.label}</a>`)}</div>` : ''}
<a class="fs-section__chat-write" href="${href('/contact', ctx)}"><span>${ctx.t('custom.chat.write')}</span><i aria-hidden="true">${arrow()}</i></a></div></details>`;
}
