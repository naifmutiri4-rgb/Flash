import { dialLabel } from '../auth/login.js';
import { localPath } from '../shared/html.js';
import { normalizeDigits, toE164 } from '../shared/countries.js';
import { replaceView, setFieldError, validate, values, whileBusy } from './dom.js';

export function authBehaviour(env) {
  const { fs, root, ctx, components, t, toast } = env;
  let timer = null;

  function swap(card, step, props) {
    const next = replaceView(card, components.auth({
      step, embedded: card.dataset.fsEmbedded === 'true', headingLevel: card.querySelector('h2.fs-auth__title') ? 2 : 1, ...props,
    }, ctx));
    (next.querySelector('input:not([type="hidden"])') ?? next.querySelector('.fs-auth__title'))?.focus();
    startCountdown();
    return next;
  }
  function startCountdown() {
    clearInterval(timer);
    const form = root.querySelector('.fs-otp[data-fs-resend-in]');
    if (!form) return;
    const label = form.querySelector('[data-fs-countdown]');
    const button = form.querySelector('[data-fs-action="auth.resend"]');
    if (!label || !button) return;
    const until = Date.now() + Number(form.dataset.fsResendIn || 0) * 1000;
    const tick = () => {
      const left = Math.ceil((until - Date.now()) / 1000);
      if (!form.isConnected) { clearInterval(timer); return; }
      label.hidden = left <= 0;
      button.hidden = left > 0;
      if (left > 0) label.textContent = t('core.auth.resend_in', { seconds: left });
      else clearInterval(timer);
    };
    timer = setInterval(tick, 1000);
    tick();
  }
  async function send(card, phone, redirect) {
    const length = Number(card.querySelector('.fs-otp')?.dataset.fsLength) || 6;
    const challenge = await fs.auth.requestOtp(phone);
    return swap(card, 'otp', {
      phone, redirect, challengeId: challenge.challengeId, expiresIn: challenge.expiresIn, resendIn: challenge.resendIn ?? 60,
      length: challenge.length ?? length, devCode: challenge.devCode,
    });
  }

  env.form('auth.request', (form) => {
    if (!validate(form, t)) return undefined;
    const { phone, country } = values(form);
    return whileBusy(form, () => send(form.closest('.fs-auth'), toE164(phone, country), form.dataset.fsRedirect));
  });
  env.action('auth.resend', (button) => whileBusy(button, async () => {
    const form = button.closest('form');
    await send(form.closest('.fs-auth'), form.dataset.fsPhone, form.dataset.fsRedirect);
    toast({ message: t('core.auth.resent'), type: 'success' });
  }));
  env.action('auth.change-phone', (button) => {
    const form = button.closest('form');
    swap(form.closest('.fs-auth'), 'login', { phone: form.dataset.fsPhone, redirect: form.dataset.fsRedirect });
  });
  env.form('auth.verify', (form) => {
    const input = form.elements.namedItem('code');
    const code = normalizeDigits(input.value);
    if (code.length !== Number(form.dataset.fsLength)) {
      setFieldError(form, 'code', t('core.validation.code'));
      input.focus();
      return undefined;
    }
    return whileBusy(form, async () => {
      const redirect = localPath(form.dataset.fsRedirect, ctx.url('/account'));
      let customer;
      try { customer = await fs.auth.verifyOtp(form.elements.namedItem('challengeId').value, code); } catch (error) {
        input.value = '';
        markNext(form);
        env.formFail(form, error, 'code');
        input.focus();
        return;
      }
      const card = form.closest('.fs-auth');
      // Checkout asks for the name itself, so it goes straight on.
      if (!customer?.name && card.dataset.fsEmbedded !== 'true') swap(card, 'register', { redirect, email: customer?.email });
      else env.navigate(redirect);
    });
  });
  const markNext = (form) => {
    const boxes = [...form.querySelectorAll('.fs-otp__box')];
    const at = Math.min(form.elements.namedItem('code').value.length, boxes.length - 1);
    boxes.forEach((box, i) => box.toggleAttribute('data-fs-next', i === at));
  };
  const onInput = (event) => {
    const input = event.target;
    const form = input.closest?.('.fs-otp');
    if (!form || input.name !== 'code') return;
    const length = Number(form.dataset.fsLength);
    const digits = normalizeDigits(input.value).slice(0, length);
    if (digits !== input.value) input.value = digits;
    markNext(form);
    if (digits.length === length && form.getAttribute('aria-busy') !== 'true') form.requestSubmit();
  };
  root.addEventListener('input', onInput);
  // The short country label follows the select, also when the browser restores a choice by itself.
  const syncDial = () => { for (const select of root.querySelectorAll('.fs-login__select')) select.nextElementSibling.textContent = dialLabel(select.value); };
  const onChange = ({ target }) => { if (target.matches('.fs-login__select')) syncDial(); };
  root.addEventListener('change', onChange);
  window.addEventListener('pageshow', syncDial);
  syncDial();
  env.form('account.update', (form) => {
    if (!validate(form, t)) return undefined;
    return whileBusy(form, async () => {
      const { name, email } = values(form);
      await fs.auth.updateAccount(email ? { name, email } : { name });
      if (form.dataset.fsRedirect) env.navigate(localPath(form.dataset.fsRedirect, ctx.url('/account')));
      else toast({ message: t('core.account.saved'), type: 'success' });
    });
  });
  env.action('auth.logout', (button) => whileBusy(button, async () => {
    await fs.auth.logout();
    env.navigate(ctx.url('/'));
  }));
  startCountdown();
  return () => { clearInterval(timer); root.removeEventListener('input', onInput); root.removeEventListener('change', onChange); window.removeEventListener('pageshow', syncDial); };
}
