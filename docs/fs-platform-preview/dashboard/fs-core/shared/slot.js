import { html, SafeHtml } from './html.js';

/**
 * Render merchant content at a named slot. One broken item never breaks the page.
 * On the client an empty placeholder is emitted, so re-rendering can put the server-rendered slot DOM back.
 */
export function slot(name, ctx) {
  const parts = [];
  for (const item of [].concat(ctx?.slots?.[name] ?? [])) {
    try {
      const value = typeof item === 'function' ? item(ctx) : item;
      if (value instanceof SafeHtml && value.toString()) parts.push(value);
    } catch (error) {
      ctx?.onError?.(error, { slot: name });
    }
  }
  if (!parts.length && !ctx?.client) return html``;
  return html`<div class="fs-layout__slot" data-fs-slot="${name}">${parts}</div>`;
}
