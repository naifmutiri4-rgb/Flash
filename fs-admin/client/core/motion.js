// Motion that CSS alone cannot do. Durations and curves are read from the tokens in styles/base.css.
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--fs-admin-${name}`).trim();
const ms = (v) => (v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000) || 0;
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Takes an element away with its leaving style, or at once when motion is reduced. */
export function takeAway(el) {
  if (still() || !el.isConnected) { el.remove(); return; }
  setTimeout(() => el.remove(), ms(token('duration-leave')));
}

/** Position of every row inside its list, by key. Taken before a change of order and handed to `settle` after it. */
export function places(list, key) {
  const top = list?.getBoundingClientRect().top ?? 0;
  return new Map([...(list?.children || [])].map((x) => [x.dataset[key], x.getBoundingClientRect().top - top]));
}
/** Rows that moved travel from where they were to where they are. */
export function settle(list, key, before) {
  if (!list || still()) return;
  for (const [id, now] of places(list, key)) {
    const from = before.get(id);
    if (from === undefined || Math.abs(from - now) < 1) continue;
    [...list.children].find((x) => x.dataset[key] === id).animate([{ transform: `translateY(${from - now}px)` }, { transform: 'none' }], { duration: ms(token('duration-state')), easing: token('ease-out') });
  }
}
