import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { icon } from '../shared/icons.js';
import { brand } from '../navigation/header.js';
import { login } from './login.js';
import { otp } from './otp.js';
import { register } from './register.js';

const STEPS = { login, otp, register };

/** Card that hosts one sign-in step. The client swaps steps in place. */
export function auth(props = {}, ctx) {
  const { step = 'login', title, subtitle, children, headingLevel = 1, embedded } = props;
  const current = STEPS[step] ? step : 'login';
  const { t } = ctx;
  const { state, ...stepProps } = props;
  const heading = title ?? t(`core.auth.${current}.title`);
  return view({
    block: 'fs-auth', mods: [embedded && 'embedded'], state: resolveState(props), props, ctx,
    attributes: { 'data-fs-step': current, 'data-fs-embedded': embedded ? 'true' : null, 'aria-labelledby': state && state !== 'ready' ? null : 'fs-auth-title' },
    ready: () => html`<div class="fs-auth__head">
      ${current === 'otp' ? html`<span class="fs-auth__icon">${icon('phone', { size: 26 })}</span>` : !embedded && brand(ctx, 'fs-auth__brand')}
      ${headingLevel === 1 ? html`<h1 class="fs-auth__title" id="fs-auth-title" tabindex="-1">${heading}</h1>` : html`<h2 class="fs-auth__title" id="fs-auth-title" tabindex="-1">${heading}</h2>`}
      ${(subtitle || current !== 'otp') && html`<p class="fs-auth__text">${subtitle ?? t(`core.auth.${current}.text`)}</p>`}
    </div>
    ${children ?? STEPS[current](stepProps, ctx)}`,
  });
}
