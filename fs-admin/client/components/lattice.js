// The pattern of the dashboard: eight-pointed stars joined by lines, one of them in brass. Drawn for the sign-in page and for the figures of the day.
import { h } from '../core/dom.js';

/** Two squares, one turned by 45 degrees. */
const star = (x, y, r) => [0, 45].map((turn) => `M${[0, 90, 180, 270].map((a) => { const q = ((a + turn) * Math.PI) / 180; return `${(x + r * Math.cos(q)).toFixed(1)} ${(y + r * Math.sin(q)).toFixed(1)}`; }).join('L')}Z`).join('');
const STEP = 96; const SIZE = 34;

/** `columns` by `rows` stars, cut to the shape of its box; `at` is the column of the brass star. Hidden from assistive technology, because it says nothing. */
export function lattice(columns, rows, { at = Math.floor(columns / 2), align = 'xMidYMid' } = {}) {
  const spots = Array.from({ length: columns * rows }, (_, i) => [(i % columns) * STEP + 24, Math.floor(i / columns) * STEP + 24]);
  const [x, y] = spots[Math.round((rows - 1) / 2.5) * columns + at];
  return h('svg', { class: 'fs-admin-app__lattice', viewBox: `0 0 ${(columns - 1) * STEP + 48} ${(rows - 1) * STEP + 48}`, preserveAspectRatio: `${align} slice`, 'aria-hidden': 'true' },
    h('path', { class: 'fs-admin-app__lattice-lines', d: spots.map(([a, b]) => `${star(a, b, SIZE)}M${a + SIZE} ${b}H${a + STEP - SIZE}M${a} ${b + SIZE}V${b + STEP - SIZE}`).join('') }),
    h('path', { class: 'fs-admin-app__lattice-star', d: star(x, y, SIZE) }));
}
