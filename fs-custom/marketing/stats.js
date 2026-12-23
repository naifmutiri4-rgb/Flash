import { html, resolveState, view } from '../shared/kit.js';

/** First number in a text such as "11 يوم", "٣٫٥" or "1,200"; null when there is none. */
export function numberIn(text) {
  const plain = String(text ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.').replace(/(\d)[,٬](?=\d{3})/g, '$1');
  const found = plain.match(/\d+(?:\.\d+)?/);
  return found ? Number(found[0]) : null;
}
const share = (value) => (/^\s*(?:[%٪]\s*[\d٠-٩.٫]+|[\d٠-٩.٫]+\s*[%٪])\s*$/.test(String(value ?? '')) && numberIn(value) <= 100 ? numberIn(value) : null);
const ring = (n) => html`<svg class="fs-features__ring" viewBox="0 0 92 92" width="92" height="92" fill="none" stroke-width="12.9" aria-hidden="true"><circle cx="46" cy="46" r="39.5"/><circle cx="46" cy="46" r="39.5" pathLength="100" stroke-dasharray="${n} 100" transform="rotate(-90 46 46)"/></svg>`;

/** Two bars drawn to the scale of the merchant's own two numbers. */
function bars({ before, now, beforeLabel, nowLabel }) {
  const [a, b] = [numberIn(before), numberIn(now)], max = Math.max(a ?? 0, b ?? 0);
  if (a === null || b === null || !max) return '';
  const row = (label, value, n, mod) => html`<span class="fs-features__bar"><span class="fs-features__bar-name">${label}</span><progress class="fs-features__bar-line fs-features__bar-line--${mod}" max="${max}" value="${n}" aria-hidden="true"></progress><b><bdi>${value}</bdi></b></span>`;
  return html`<span class="fs-features__bars">${row(beforeLabel, before, a, 'before')}${row(nowLabel, now, b, 'now')}</span>`;
}
/** A line through the merchant's own values, oldest first. */
function trend(points) {
  const n = String(points ?? '').split(/[،,;\s]+/).map(numberIn).filter((x) => x !== null).slice(0, 60);
  if (n.length < 3) return '';
  const low = Math.min(...n), span = Math.max(...n) - low || 1;
  const line = n.map((v, i) => `${i ? 'L' : 'M'}${Math.round((i * 2000) / (n.length - 1)) / 10} ${Math.round((40 - ((v - low) / span) * 35) * 10) / 10}`).join(' ');
  return html`<svg class="fs-features__trend" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true"><path class="fs-features__trend-area" d="${line} V44 H0Z"/><path class="fs-features__trend-line" d="${line}" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}

/** stats({ items:[{value,title,before?,now?,beforeLabel?,nowLabel?,points?}] }) — the numbers look of `fs-features`, with small drawings of the store's own figures. */
export function stats(props = {}, ctx) {
  const { items = [] } = props;
  return view({
    block: 'fs-features', tag: 'div', mods: ['stats', `cols-${Math.min(4, Math.max(2, items.length))}`], state: resolveState(props, items.length === 0), props, ctx, skeleton: { count: 3 },
    ready: () => html`<ul class="fs-features__list">${items.map((f) => { const n = share(f.value); return html`<li class="fs-features__item"><span class="fs-features__value"><bdi>${f.value}</bdi></span><span class="fs-features__text">${f.title}</span>${n === null ? '' : ring(n)}${bars(f)}${trend(f.points)}</li>`; })}</ul>`,
  });
}
