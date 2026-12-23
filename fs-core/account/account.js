import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { button, formAlert } from '../shared/ui.js';
import { slot } from '../shared/slot.js';
import { icon } from '../shared/icons.js';
import { sidebar } from '../navigation/sidebar.js';
import { profileFields } from '../auth/register.js';

export function accountLinks(section, ctx) {
  return [
    ['profile', '/account', 'user'], ['orders', '/orders', 'box'], ['subscriptions', '/subscriptions', 'refresh'],
    ['addresses', '/account/addresses', 'pin'], ['wishlist', '/wishlist', 'heart'], ['wallet', '/wallet', 'wallet'],
  ].map(([id, path, iconName]) => ({ label: ctx.t(`core.account.nav.${id}`), url: ctx.url(path), icon: iconName, chevron: true, active: id === section }));
}

/** The first letters of the first and last name; empty for names that do not start with letters. */
export function initials(name, locale) {
  const words = String(name ?? '').trim().split(/\s+/).filter((word) => /^\p{L}/u.test(word));
  return [...new Set([words[0], words.at(-1)])].filter(Boolean).map((word) => [...word.normalize('NFC')][0].toLocaleUpperCase(locale)).join(' ');
}

/** Account area shell: who is signed in, the sections as rows, content and sign-out. On a phone the full list belongs to the first section; the others keep one line to swipe. */
export function account(props = {}, ctx) {
  const { customer = ctx.customer, section = 'profile', links, children } = props;
  const { t } = ctx;
  return view({
    block: 'fs-account', mods: [section === 'profile' && 'home'], state: resolveState(props, !customer), props, ctx,
    attributes: { 'aria-label': t('core.account.title') },
    empty: { iconName: 'user', title: t('core.account.signed_out'), text: t('core.account.signed_out_text'), action: { url: ctx.url('/login'), label: t('core.header.login') } },
    ready: () => html`<div class="fs-account__side">
      <div class="fs-account__card">
        ${section === 'profile' && html`<span class="fs-account__cover" aria-hidden="true"></span>`}
        <span class="fs-account__avatar" aria-hidden="true">${initials(customer.name, ctx.locale) || icon('user', { size: 24 })}</span>
        <div class="fs-account__id"><p class="fs-account__name">${customer.name || t('core.account.guest_name')}</p><p class="fs-account__phone"><bdi dir="ltr">${customer.phone}</bdi></p></div>
      </div>
      ${sidebar({ links: links ?? accountLinks(section, ctx) }, ctx)}
      ${button({ label: t('core.account.logout'), variant: 'ghost', action: 'auth.logout', iconName: 'logout', block: true })}
    </div>
    <div class="fs-account__main">
      ${children ?? html`<form class="fs-account__form fs-app__card" data-fs-form="account.update" method="post" novalidate>
        <h2 class="fs-app__card-title">${t('core.account.nav.profile')}</h2>
        ${formAlert()}${profileFields({ name: customer.name ?? '', email: customer.email ?? '', prefix: 'fs-account' }, ctx)}
        ${button({ label: t('core.action.save'), type: 'submit' })}
      </form>`}
      ${slot('account.after', ctx)}
    </div>`,
  });
}
