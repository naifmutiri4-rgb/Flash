import { html, attrs } from '../shared/html.js';
import { error } from '../shared/error.js';
import { loading } from '../shared/loading.js';
import { notification } from '../shared/notification.js';
import { empty } from '../shared/ui.js';
import { icon } from '../shared/icons.js';

/** Page root. Everything, overlays and toasts included, lives inside `.fs-app`. */
export function app(props = {}, ctx) {
  const { page, header, mobileNav, main, children, footer, after, state = 'ready' } = props;
  let content = main ?? children;
  if (state === 'loading') content = loading({ variant: 'cards' }, ctx);
  else if (state === 'error') content = error({ message: props.errorMessage }, ctx);
  else if (state === 'empty') content = empty({}, ctx);
  return html`<div${attrs({
    class: 'fs-app', id: 'fs-app', 'data-fs-theme': ctx.theme?.id, lang: ctx.locale, dir: ctx.dir,
    'data-fs-page': page, 'data-fs-state': state, 'data-fs-preview': ctx.preview ? 'true' : null,
  })}>
<a class="fs-app__skip" href="#fs-main">${ctx.t('core.app.skip')}</a>
${ctx.preview && html`<p class="fs-app__preview" role="note">${icon('info', { size: 20 })}<span>${ctx.t('core.app.preview')}</span></p>`}
${header}
<main class="fs-app__main" id="fs-main" tabindex="-1">${content}</main>
${footer}
${mobileNav}
${after}
${notification({}, ctx)}
</div>`;
}
