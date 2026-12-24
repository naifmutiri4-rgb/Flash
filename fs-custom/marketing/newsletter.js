import { html } from '../shared/kit.js';
import { NEWSLETTER_CONSENT_VERSION } from '../../fs-core/fs-sdk.js';
import { pieceLook } from '../looks/looks.js';
import { mail, words } from './parts.js';

/** Where the answer of a form appears; the form itself works without JavaScript. */
export const answer = html`<p class="fs-section__answer" data-fs-piece-status role="status" tabindex="-1"></p>`;

/** newsletter({ id, title, text?, code?, button?, level? }). The consent sentence is part of the record, so it is fixed text and not a setting. */
export function newsletter(props = {}, ctx) {
  const { id = 'news', title, text, code, button, level = 2 } = props;
  return html`<div class="fs-section__panel fs-section__news${pieceLook(ctx, 'news_template').map((mod) => ` fs-section__news--${mod}`).join('')}">
<div class="fs-section__news-words"><span class="fs-section__well" aria-hidden="true">${mail(22)}</span>${words({ title, text, level })}${code ? html`<p class="fs-section__news-code"><code dir="ltr">${code}</code></p>` : ''}</div>
<form class="fs-section__form" method="post" action="${ctx.url('/newsletter')}" data-fs-piece="newsletter"><input type="hidden" name="csrf" value="${ctx.csrf ?? ''}"><input type="hidden" name="consentVersion" value="${NEWSLETTER_CONSENT_VERSION}">
<label class="fs-section__label" for="${id}-email">${ctx.t('custom.form.email')}</label>
<div class="fs-section__join"><input class="fs-section__join-input" id="${id}-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="254" dir="ltr" required aria-describedby="${id}-consent"><button class="fs-section__send fs-section__send--brand" type="submit">${button || ctx.t('custom.news.submit')}</button></div>
<p class="fs-section__fine" id="${id}-consent">${ctx.t('custom.news.consent')}</p>${answer}</form></div>`;
}
