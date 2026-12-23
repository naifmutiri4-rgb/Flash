import { html, raw } from '../../fs-core/shared/html.js';
import { inline, resolveState } from '../shared/kit.js';

/** 24px grid, 1.75 stroke, drawn for this project. */
const PATHS = {
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  shield: '<path d="M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H5.5A1.5 1.5 0 0 1 4 17.5zM20 14h-3v5h1.5a1.5 1.5 0 0 0 1.5-1.5zM18 19c0 1.5-1.5 2-4 2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10.5h16M8 3v4M16 3v4"/>',
  cart: '<path d="M3 4h2.2l2.3 11h10l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
  card: '<path d="M3 6h18v12H3zM3 10h18M7 14.5h4"/>',
  refresh: '<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12A8 8 0 0 1 18.3 7.1"/><path d="M18.5 3v4.3h-4.3M5.5 21v-4.3h4.3"/>',
  lock: '<path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/>',
  download: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4 20h16"/>',
  gift: '<path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5C9 7.5 7.5 6.3 7.5 5S9 3 10 3.5s2 2 2 4M12 7.5c3 0 4.5-1.2 4.5-2.5S15 3 14 3.5s-2 2-2 4"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  chat: '<path d="M4 5h16v11H11l-5 4v-4H4zM8 9.5h8M8 12.5h5"/>',
  tag: '<path d="M4 4h8l8.5 8.5-8 8L4 12z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
  pin: '<path d="M12 21c4-4.5 6.5-7.8 6.5-11a6.5 6.5 0 0 0-13 0c0 3.2 2.5 6.5 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.700 2 7.5 6"/>',
  screen: '<path d="M3 5h18v12H3zM8 20.5h8"/>',
  phone: '<path d="M7 3h10v18H7zM11 18h2"/>',
  laptop: '<path d="M5 5h14v10H5zM2.5 18.5h19"/>',
  leaf: '<path d="M5 19C4 10 9 4.5 20 4c.5 11-5 16-13 13.5M5 19c2-4.5 5-7.5 9-9.5"/>',
  star: '<path fill="currentColor" d="m12 3.5 2.600 5.400 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.700l5.9-.8z"/>',
  'star-half': '<path d="m12 3.5 2.600 5.400 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.700l5.9-.8z"/><path fill="currentColor" stroke="none" d="M12 3.5v13.400l-5.2 2.8 1-5.9L3.5 9.700l5.9-.8z"/>',
  'star-empty': '<path d="m12 3.5 2.600 5.400 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.700l5.9-.8z"/>',
  heart: '<path d="M12 20C6 15.8 3.5 12.600 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 3.600-2.5 6.8-8.5 11z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  minus: '<path d="M6 12h12"/>', plus: '<path d="M6 12h12M12 6v12"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
  copy: '<path d="M9 9h11v11H9z"/><path d="M5 15H4V4h11v1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  sliders: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  next: '<path d="m9.5 5 7 7-7 7"/>', prev: '<path d="m14.5 5-7 7 7 7"/>', down: '<path d="m5 9 7 7 7-7"/>',
  enter: '<path d="M19 6v5a3 3 0 0 1-3 3H5M9 10l-4 4 4 4"/>',
  play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M9 5v14M15 5v14"/>',
  alert: '<path d="M12 4 3 19.5h18zM12 10v4.5M12 17v.2"/>',
};
/** Icons that point along the reading direction and mirror in RTL. */
const DIRECTIONAL = new Set(['arrow', 'next', 'prev', 'truck', 'cart']);
export const iconNames = Object.freeze(Object.keys(PATHS));

/** icon({ name, size: 'sm'|'md'|'lg', label? }). Decorative unless `label` is given. */
export function icon(props = {}) {
  const { name = 'check', size = 'md', label } = props;
  const known = Object.hasOwn(PATHS, name) ? name : 'box';
  const px = { sm: 18, md: 24, lg: 32 }[size] ?? 24;
  return inline({
    block: 'fs-icon', mods: [size, DIRECTIONAL.has(known) && 'directional'], state: resolveState(props),
    attributes: label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' },
    ready: () => html`<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">${raw(PATHS[known])}</svg>`,
  });
}
