import { AxeBuilder } from '@axe-core/playwright';
import { stretched } from './checks.js';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * axe looks at one scroll position, so a link that happens to be under the sticky header or the tab bar at that moment is reported as too small.
 * WCAG 2.5.8 asks about the target, which the reader can scroll free. Only for that message, and only when, after scrolling, a full 24 x 24 px
 * square around the centre belongs to the target, the finding is cleared (and counted).
 * axe also measures only the box of a link, not a ::after laid over its card; there a 24 x 24 px square that gives taps to the link is searched
 * the same way (`stretched` in checks.js). Everything else stays.
 */
const answers = (page, selector, obscured) => page.evaluate(([s, source, obscured]) => {
  const el = document.querySelector(s); if (!el) return false;
  const label = el.closest('label') ?? el.labels?.[0]; const at = [scrollX, scrollY];
  el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const r = el.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2;
  const ok = obscured ? [-11.5, 0, 11.5].every((dx) => [-11.5, 0, 11.5].every((dy) => { const t = document.elementFromPoint(x + dx, y + dy); return t && (el.contains(t) || label?.contains(t)); })) : (0, eval)(`(${source})`)(el, 24);
  scrollTo(...at);
  return ok;
}, [selector, String(stretched), obscured]).catch(() => false);

/** WCAG 2.2 A and AA, with no rule turned off. target-size is off by default in axe, so it is asked for by name. */
export async function audit(page) {
  const result = await new AxeBuilder({ page }).options({ runOnly: { type: 'tag', values: TAGS }, rules: { 'target-size': { enabled: true } } }).analyze();
  const problems = []; let cleared = 0;
  for (const v of result.violations) for (const n of v.nodes) {
    const message = (n.any[0] ?? n.all[0] ?? n.none[0])?.message ?? v.help;
    if (v.id === 'target-size' && n.target.length === 1 && await answers(page, n.target[0], /obscured/.test(message))) { cleared += 1; continue; }
    problems.push(`[${v.impact}] ${v.id} ${n.target.join(' > ')} :: ${message}`);
  }
  return { problems, cleared, unsure: result.incomplete.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(' > ')}`)), passes: result.passes.length };
}
