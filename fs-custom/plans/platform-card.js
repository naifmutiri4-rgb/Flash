import { html, heading, href, resolveState, view } from '../shared/kit.js';
import { platformLogo } from './platform-logo.js';

/** platformCard({ name, logo?, iconName?, note?, url?, level? }) */
export function platformCard(props = {}, ctx) {
  const { name, logo, iconName, note, url, level = 3 } = props;
  return view({
    block: 'fs-platform-card', tag: 'article', mods: [url && 'linked'], state: resolveState(props, !name), props, ctx, skeleton: { count: 2 },
    ready: () => html`${platformLogo({ name, logo, iconName: iconName ?? 'screen' }, ctx)}<div class="fs-platform-card__body">${heading(level, 'fs-platform-card__name', url ? html`<a class="fs-platform-card__link" data-fs-cover href="${href(url, ctx)}">${name}</a>` : name)}
${note ? html`<p class="fs-platform-card__note">${note}</p>` : ''}</div>`,
  });
}
