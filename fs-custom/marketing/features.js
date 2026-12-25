import { html, heading, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { pieceLook } from '../looks/looks.js';

/** A share of a hundred ("38%") is drawn as a ring; the number is the merchant's own. */
const share = (value) => {
  const n = String(value ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.').match(/^\s*(?:[%٪]\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*[%٪])\s*$/);
  const share = n ? Number(n[1] ?? n[2]) : null;
  return share !== null && share <= 100 ? share : null;
};
const ring = (n) => (n === null ? '' : html`<svg class="fs-features__ring" viewBox="0 0 92 92" width="92" height="92" fill="none" stroke-width="12.9" aria-hidden="true"><circle cx="46" cy="46" r="39.5"/><circle cx="46" cy="46" r="39.5" pathLength="100" stroke-dasharray="${n} 100" transform="rotate(-90 46 46)"/></svg>`);

const LOOK = { bar: 'trust_template', steps: 'steps_template' };

/**
 * features({ items:[{icon?,title,text?,value?}], variant:'grid'|'bar'|'stats'|'steps', columns:2-4, level?, label? })
 * One block for four patterns: benefits, trust bar, numbers and ordered steps.
 */
export function features(props = {}, ctx) {
  const { items = [], variant = 'grid', columns = 3, level = 3, label } = props;
  const tag = variant === 'steps' ? 'ol' : 'ul';
  const one = {
    grid: (f) => html`<span class="fs-features__icon">${icon({ name: f.icon ?? 'check', size: 'lg' }, ctx)}</span>${heading(level, 'fs-features__title', f.title)}${f.text ? html`<p class="fs-features__text">${f.text}</p>` : ''}`,
    bar: (f) => html`<span class="fs-features__icon">${icon({ name: f.icon ?? 'check' }, ctx)}</span><span class="fs-features__title">${f.title}</span>${f.text ? html`<span class="fs-features__text">${f.text}</span>` : ''}`,
    stats: (f) => html`<span class="fs-features__value"><bdi>${f.value}</bdi></span><span class="fs-features__text">${f.title}</span>${ring(share(f.value))}`,
    steps: (f, i) => html`<span class="fs-features__number" aria-hidden="true">${i + 1}</span><div class="fs-features__card">${heading(level, 'fs-features__title', f.title)}${f.text ? html`<p class="fs-features__text">${f.text}</p>` : ''}</div>`,
  }[variant];
  return view({
    block: 'fs-features', tag: 'div', mods: [variant, ...(LOOK[variant] ? pieceLook(ctx, LOOK[variant]) : []), variant === 'bar' || (variant === 'grid' && Number(columns) === 4) ? 'tiles' : variant === 'grid' && 'reasons', `cols-${variant === 'steps' || variant === 'stats' ? Math.min(4, Math.max(2, items.length)) : columns}`], state: resolveState(props, items.length === 0), props, ctx, skeleton: { count: 3 },
    ready: () => html([`<${tag} class="fs-features__list"`, '>', `</${tag}>`], label ? html` aria-label="${label}"` : '', items.map((f, i) => html`<li class="fs-features__item">${one(f, i)}</li>`)),
  });
}
