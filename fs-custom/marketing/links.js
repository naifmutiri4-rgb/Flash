import { cx, heading, href, html } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { productImage } from '../products/product-image.js';
import { arrow, bubble, initial, mail, ways } from './parts.js';

const NETWORKS = { instagram: 'Instagram', x: 'X', twitter: 'X', snapchat: 'Snapchat', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', whatsapp: 'WhatsApp', telegram: 'Telegram', linkedin: 'LinkedIn' };

/** links({ picture?, title, handle?, text?, items:[{icon,label,url}], contacts?, level? }) — one card of links; the first one is the main action. */
export function links(props = {}, ctx) {
  const { picture, title = '', handle, text, items = [], contacts = true, level = 2 } = props;
  const mark = { email: mail(), phone: icon({ name: 'phone', size: 'sm' }, ctx), whatsapp: bubble(18) };
  const reach = contacts ? [
    ...ways(ctx).map((w) => ({ url: w.url, label: ctx.t(`custom.contact.${w.kind}`), body: mark[w.kind], external: w.external })),
    ...(ctx.store?.social ?? []).filter((s) => s.type !== 'whatsapp' || !ctx.store?.contact?.whatsapp).map((s) => ({ url: href(s.url, ctx), label: NETWORKS[s.type] ?? s.type, name: true, external: true })),
  ] : [];
  return html`<div class="fs-section__panel fs-section__bio"><span class="${cx('fs-section__bio-logo', picture?.url && 'fs-section__bio-logo--picture')}" aria-hidden="true">${picture?.url ? productImage({ image: { ...picture, alt: '' }, sizes: '72px', eager: level === 1 }, ctx) : initial(title)}</span>
${heading(level, 'fs-section__bio-title', title)}${handle ? html`<p class="fs-section__bio-handle"><bdi dir="ltr">${handle}</bdi></p>` : ''}${text ? html`<p class="fs-section__bio-text">${text}</p>` : ''}
${items.length ? html`<ul class="fs-section__bio-links">${items.map((l, i) => html`<li><a class="${cx('fs-section__bio-link', !i && 'fs-section__bio-link--main')}" href="${href(l.url, ctx)}"${/^https?:/i.test(l.url) ? html` target="_blank" rel="noopener noreferrer"` : ''}><i aria-hidden="true">${icon({ name: l.icon, size: 'sm' }, ctx)}</i><span>${l.label}</span>${arrow(16)}</a></li>`)}</ul>` : ''}
${reach.length ? html`<ul class="fs-section__bio-social">${reach.map((r) => html`<li><a class="${cx('fs-section__bio-way', r.name && 'fs-section__bio-way--name')}" href="${r.url}"${r.name ? '' : html` aria-label="${r.label}"`}${r.external ? html` target="_blank" rel="noopener noreferrer"` : ''}>${r.name ? r.label : r.body}</a></li>`)}</ul>` : ''}</div>`;
}
