import { html, href, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { pieceLook } from '../looks/looks.js';

const pause = html`<svg class="fs-promo-banner__sign" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" focusable="false" aria-hidden="true"><path class="fs-promo-banner__sign-pause" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/><path class="fs-promo-banner__sign-play" d="M8 5l11 7-11 7z"/></svg>`;

/** promoBanner({ text, more?:[text] (up to three, shown in turn), code?, action?:{label,url}, tone:'primary'|'ink'|'secondary'|'surface' }) */
export function promoBanner(props = {}, ctx) {
  const { text, code, action, tone = 'primary' } = props;
  const more = (props.more ?? []).filter(Boolean).slice(0, 3);
  return view({
    block: 'fs-promo-banner', tag: 'div', mods: [tone, ...pieceLook(ctx, 'promo_template'), more.length > 0 && 'turns', more.length > 0 && `turns-${more.length + 1}`], state: resolveState(props, !text), props, ctx, skeleton: { count: 1 }, attributes: { role: 'note' },
    ready: () => html`${more.length ? html`<ul class="fs-promo-banner__list">${[text, ...more].map((t) => html`<li class="fs-promo-banner__text">${t}</li>`)}</ul>` : html`<p class="fs-promo-banner__text">${text}</p>`}${code ? html`<button type="button" class="fs-promo-banner__code" data-fs-action="copy" data-fs-value="${code}" aria-label="${ctx.t('custom.promo.copy', { code })}"><bdi>${code}</bdi>${icon({ name: 'copy', size: 'sm' }, ctx)}</button>` : ''}${action?.label && action?.url ? html`<a class="fs-promo-banner__link" href="${href(action.url, ctx)}">${action.label}</a>` : ''}${more.length ? html`<label class="fs-promo-banner__pause"><input type="checkbox" aria-label="${ctx.t('custom.marquee.pause')}">${pause}</label>` : ''}`,
  });
}
