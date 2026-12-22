import { html, raw } from '../../fs-core/shared/html.js';
import { href } from './kit.js';

/**
 * Merchant rich text is a small Markdown subset, not HTML: `**bold**`, `*italic*`, `[text](url)`,
 * `## heading`, `### heading`, `- list`, `1. list`, `> quote`. Everything is escaped first by `html`,
 * so there is no HTML to sanitise.
 */
function inlineText(source, ctx) {
  const out = [];
  const pattern = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)\]\(([^()\s]+)\)/g;
  let last = 0;
  for (const m of source.matchAll(pattern)) {
    out.push(source.slice(last, m.index));
    if (m[1]) out.push(html`<strong>${m[1]}</strong>`);
    else if (m[2]) out.push(html`<em>${m[2]}</em>`);
    else {
      const url = href(m[4], ctx);
      out.push(html`<a href="${url}"${/^https?:/i.test(url) ? raw(' rel="noopener noreferrer"') : ''}>${m[3]}</a>`);
    }
    last = m.index + m[0].length;
  }
  out.push(source.slice(last));
  return out;
}

export function richText(source, ctx, { level = 3 } = {}) {
  const text = String(source ?? '').trim();
  if (!text) return html``;
  return html`${text.split(/\n{2,}/).map((block) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const out = [];
    let run = null;
    const flush = () => {
      if (!run) return;
      const items = run.items;
      if (run.kind === 'ul') out.push(html`<ul>${items.map((i) => html`<li>${inlineText(i, ctx)}</li>`)}</ul>`);
      else if (run.kind === 'ol') out.push(html`<ol>${items.map((i) => html`<li>${inlineText(i, ctx)}</li>`)}</ol>`);
      else if (run.kind === 'quote') out.push(html`<blockquote><p>${items.map((i, n) => html`${n ? raw('<br>') : ''}${inlineText(i, ctx)}`)}</p></blockquote>`);
      else out.push(html`<p>${items.map((i, n) => html`${n ? raw('<br>') : ''}${inlineText(i, ctx)}`)}</p>`);
      run = null;
    };
    const push = (kind, item) => { if (run?.kind !== kind) { flush(); run = { kind, items: [] }; } run.items.push(item); };
    for (const line of lines) {
      const h = /^(#{2,3})\s+(.+)$/.exec(line);
      if (h) {
        flush();
        const tag = `h${Math.min(6, level + h[1].length - 2)}`;
        out.push(html([`<${tag}>`, `</${tag}>`], inlineText(h[2], ctx)));
      } else if (/^[-•]\s+/.test(line)) push('ul', line.replace(/^[-•]\s+/, ''));
      else if (/^\d+[.)]\s+/.test(line)) push('ol', line.replace(/^\d+[.)]\s+/, ''));
      else if (/^>\s*/.test(line)) push('quote', line.replace(/^>\s*/, ''));
      else push('p', line);
    }
    flush();
    return out;
  })}`;
}
