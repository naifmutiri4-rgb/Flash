import { html, href, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';

/** promoBanner({ text, code?, action?:{label,url}, tone:'primary'|'ink'|'secondary'|'surface' }) */
export function promoBanner(props = {}, ctx) {
  const { text, code, action, tone = 'primary' } = props;
  return view({
    block: 'fs-promo-banner', tag: 'div', mods: [tone], state: resolveState(props, !text), props, ctx, skeleton: { count: 1 }, attributes: { role: 'note' },
    ready: () => html`<p class="fs-promo-banner__text">${text}</p>${code ? html`<button type="button" class="fs-promo-banner__code" data-fs-action="copy" data-fs-value="${code}" aria-label="${ctx.t('custom.promo.copy', { code })}"><bdi>${code}</bdi>${icon({ name: 'copy', size: 'sm' }, ctx)}</button>` : ''}${action?.label && action?.url ? html`<a class="fs-promo-banner__link" href="${href(action.url, ctx)}">${action.label}</a>` : ''}`,
  });
}
