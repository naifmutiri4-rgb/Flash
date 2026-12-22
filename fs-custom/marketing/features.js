import { html, heading, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';

/**
 * features({ items:[{icon?,title,text?,value?}], variant:'grid'|'bar'|'stats'|'steps', columns:2-4, level?, label? })
 * One block for four patterns: benefits, trust bar, numbers and ordered steps.
 */
export function features(props = {}, ctx) {
  const { items = [], variant = 'grid', columns = 3, level = 3, label } = props;
  const tag = variant === 'steps' ? 'ol' : 'ul';
  const one = {
    grid: (f) => html`<span class="fs-features__icon">${icon({ name: f.icon ?? 'check', size: 'lg' }, ctx)}</span>${heading(level, 'fs-features__title', f.title)}${f.text ? html`<p class="fs-features__text">${f.text}</p>` : ''}`,
    bar: (f) => html`<span class="fs-features__icon">${icon({ name: f.icon ?? 'check' }, ctx)}</span><span class="fs-features__title">${f.title}</span>`,
    stats: (f) => html`<span class="fs-features__value"><bdi>${f.value}</bdi></span><span class="fs-features__text">${f.title}</span>`,
    steps: (f, i) => html`<span class="fs-features__number" aria-hidden="true">${i + 1}</span>${heading(level, 'fs-features__title', f.title)}${f.text ? html`<p class="fs-features__text">${f.text}</p>` : ''}`,
  }[variant];
  return view({
    block: 'fs-features', tag: 'div', mods: [variant, `cols-${variant === 'steps' || variant === 'stats' ? Math.min(4, Math.max(2, items.length)) : columns}`], state: resolveState(props, items.length === 0), props, ctx, skeleton: { count: 3 },
    ready: () => html([`<${tag} class="fs-features__list"`, '>', `</${tag}>`], label ? html` aria-label="${label}"` : '', items.map((f, i) => html`<li class="fs-features__item">${one(f, i)}</li>`)),
  });
}
