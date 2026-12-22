import { h } from '../core/dom.js';
import { t, ltr } from '../core/i18n.js';
import { app } from '../core/app.js';
import { openModal } from '../core/overlay.js';
import { copyBtn } from './copy.js';

/** The token travels in the fragment, so it never reaches a server log or a Referer header. */
export const inviteUrl = (token, start) => `${location.origin}/invite${start ? `?start=${start}` : ''}#${encodeURIComponent(token)}`;
/** Shown once: the server stores only the token's hash. */
export function showInvite(invite, start) {
  if (!invite?.token) return;
  const url = inviteUrl(invite.token, start);
  openModal({ title: t('members.invite'), body: [h('p', null, t('members.inviteText')), h('p', { class: 'fs-admin-main__code' }, ltr(url), copyBtn(url, t('members.invite')))] });
}
