import { heading, href, html } from '../shared/kit.js';
import { cookie } from './parts.js';

/**
 * cookieNote({ id, title, text, action?:{label,url} }). It says what the store does and asks for nothing: there is no "accept all", because nothing optional is set.
 * Hidden until the client script finds that this visitor has not closed it; without JavaScript it never appears, since it could not be closed for good.
 */
export function cookieNote(props = {}, ctx) {
  const { id = 'cookies', title, text, action } = props;
  return html`<aside class="fs-section__cookies" aria-labelledby="${id}-t" data-fs-cookie-note${ctx.preview ? '' : html` hidden`}><div class="fs-section__cookies-top"><span class="fs-section__cookies-icon" aria-hidden="true">${cookie()}</span>${heading(2, 'fs-section__cookies-title', title, { id: `${id}-t` })}</div>
<p>${text}</p><div class="fs-section__cookies-actions"><button class="fs-section__send fs-section__send--brand" type="button" data-fs-cookie-close>${ctx.t('custom.cookies.ok')}</button>${action ? html`<a class="fs-section__send fs-section__send--quiet" href="${href(action.url, ctx)}">${action.label}</a>` : ''}</div></aside>`;
}
