// Public forms that work without JavaScript: newsletter, unsubscribe link and contact. Each path answers GET with a small page and POST with a redirect.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from '../config.js';
import { ApiError, forbidden } from '../lib/errors.js';
import { HONEYPOT } from '../services/messages.js';
import { NEWSLETTER_CONSENT_VERSION } from '../../fs-core/fs-sdk.js';
import { checkOrigin, pageCsp } from './security.js';
import { readBody } from './util.js';

const PATH = /^(?:\/([a-z]{2}))?\/(newsletter|newsletter\/unsubscribe|contact)$/;
const BODY_LIMIT = 64 * 1024;   // 4000 Arabic letters take 24 KB in a form post
const EMAIL_AR = 'اكتب بريدًا صحيحًا، مثل name@example.com', EMAIL_EN = 'Enter a valid email, like name@example.com';
const TEXT = {
  ar: { back: 'العودة إلى المتجر', expired: 'انتهت صلاحية الصفحة. أرسل النموذج مرة أخرى.', limited: 'محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.', check: 'راجع الخانات ثم أرسل مرة أخرى.', email: 'بريدك الإلكتروني',
    newsletter: { title: 'النشرة البريدية', submit: 'اشترك', done: 'وصلنا طلبك، وبريدك الآن في قائمة النشرة.', errors: { email: EMAIL_AR },
      consent: 'باشتراكك توافق على أن يرسل المتجر عروضه وأخباره إلى بريدك. ويمكنك إلغاء الاشتراك في أي وقت.' },
    'newsletter/unsubscribe': { title: 'إلغاء الاشتراك', text: 'لن يرسل لك المتجر رسائل النشرة بعد الآن.', submit: 'ألغِ اشتراكي', done: 'أُلغي اشتراكك في النشرة.', badLink: 'هذا الرابط غير صالح. انسخه كاملًا من الرسالة وحاول مرة أخرى.' },
    contact: { title: 'تواصل معنا', name: 'اسمك', phone: 'رقم جوالك', either: 'يكفي البريد أو الجوال.', message: 'رسالتك', submit: 'أرسل الرسالة', done: 'وصلت رسالتك إلى المتجر.', trap: 'اترك هذه الخانة فارغة',
      errors: { name: 'اكتب اسمك.', email: 'اكتب بريدًا صحيحًا أو رقم جوال.', phone: 'اكتب رقمًا صحيحًا، مثل 0500000000', message: 'اكتب رسالتك، بحد أقصى 4000 حرف.' } } },
  en: { back: 'Back to the store', expired: 'This page expired. Please send the form again.', limited: 'Too many attempts. Wait a little and try again.', check: 'Check the fields and send again.', email: 'Your email',
    newsletter: { title: 'Newsletter', submit: 'Subscribe', done: 'We got your request. Your email is on the newsletter list.', errors: { email: EMAIL_EN },
      consent: 'By subscribing you agree that this store may email you its offers and news. You can unsubscribe at any time.' },
    'newsletter/unsubscribe': { title: 'Unsubscribe', text: 'The store will stop sending you its newsletter.', submit: 'Unsubscribe me', done: 'You are unsubscribed from the newsletter.', badLink: 'This link is not valid. Copy the whole link from the message and try again.' },
    contact: { title: 'Contact us', name: 'Your name', phone: 'Your mobile number', either: 'Your email or your mobile is enough.', message: 'Your message', submit: 'Send message', done: 'Your message reached the store.', trap: 'Leave this field empty',
      errors: { name: 'Enter your name.', email: 'Enter a valid email or a mobile number.', phone: 'Enter a valid number, like 0500000000', message: 'Write your message, up to 4000 characters.' } } },
};
/** What each form sends to its service. Missing fields stay undefined, so the service reports them. */
const FIELDS = { newsletter: ['email', 'consentVersion'], contact: ['name', 'email', 'phone', 'topic', 'message', HONEYPOT] };
const SHOWN = { name: 120, email: 254, phone: 32, topic: 120, message: 4000 };   // typed values that go back into the form, escaped

/** The store's own look around one small card. Loaded on first use, like the preview fixtures: the API must start without the UI packages. */
async function loadView() {
  const at = (p) => import(new URL(`../../${p}`, import.meta.url));
  const [core, { html }, ui, assets, { DICTIONARIES, createContext }, { document }, { storeView }, { fontFiles }, { storeScheme }] = await Promise.all(['fs-core/index.js', 'fs-core/shared/html.js', 'fs-core/shared/ui.js', 'fs-storefront/assets.js',
    'fs-storefront/client/context.js', 'fs-storefront/lib/document.js', 'fs-storefront/lib/store-view.js', 'fs-storefront/lib/fonts.js', 'fs-storefront/lib/scheme.js'].map(at));
  const hidden = (name, value) => html`<input type="hidden" name="${name}" value="${value}">`;
  const forms = {
    newsletter: ({ all, text, values, errors }) => html`${hidden('consentVersion', NEWSLETTER_CONSENT_VERSION)}
${ui.field({ name: 'email', prefix: 'fs-form', label: all.email, type: 'email', value: values.email, required: true, error: errors.email, hint: text.consent, attributes: { autocomplete: 'email', dir: 'ltr', maxlength: 254 } })}`,
    'newsletter/unsubscribe': ({ text, token }) => html`${hidden('token', token)}<p>${text.text}</p>`,
    contact: ({ all, text, values, errors }) => html`${values.topic && hidden('topic', values.topic)}
<div class="fs-app__sr" aria-hidden="true"><label for="fs-form-trap">${text.trap}</label><input id="fs-form-trap" type="text" name="${HONEYPOT}" tabindex="-1" autocomplete="off"></div>
${ui.field({ name: 'name', prefix: 'fs-form', label: text.name, value: values.name, required: true, error: errors.name, attributes: { autocomplete: 'name', maxlength: 120 } })}
${ui.field({ name: 'email', prefix: 'fs-form', label: all.email, type: 'email', value: values.email, error: errors.email, hint: text.either, attributes: { autocomplete: 'email', dir: 'ltr', maxlength: 254 } })}
${ui.field({ name: 'phone', prefix: 'fs-form', label: text.phone, type: 'tel', value: values.phone, error: errors.phone, attributes: { autocomplete: 'tel', dir: 'ltr', maxlength: 32 } })}
${ui.field({ name: 'message', prefix: 'fs-form', label: text.message, type: 'textarea', value: values.message, required: true, error: errors.message, attributes: { rows: 5, maxlength: 4000 } })}`,
  };
  return async function view({ services, store, locale, kind, session, status = 200, done = false, alert, errors = {}, values = {}, token }) {
    const uiLocale = TEXT[locale] ? locale : 'en', all = TEXT[uiLocale], text = all[kind], record = storeView(store, locale);
    const [build, theme, dictionaries] = await Promise.all([assets.getBuild(), services.themes.getActive(store.id), Promise.all(DICTIONARIES(uiLocale).map(async (f) => JSON.parse(await readFile(path.join(ROOT, f), 'utf8'))))]);
    const ctx = createContext({ locale, currency: record.baseCurrency, store: record, dictionaries, components: core, csrf: session?.csrf ?? '', customer: session?.customer ?? null, theme: theme && { id: theme.themeId, version: theme.version, settings: theme.settings ?? {} } });
    const look = storeScheme(theme?.settings), leave = kind === 'newsletter/unsubscribe';
    const form = !(leave && !token) && html`<form class="fs-register" method="post" action="${ctx.url(`/${kind}`)}">${!leave && hidden('csrf', ctx.csrf)}${forms[kind]({ all, text, values, errors, token })}
${ui.button({ label: text.submit, type: 'submit', block: true })}</form>`;
    const main = core.container({ size: 'narrow', children: core.layout({ title: text.title, main: html`<div class="fs-app__card">${alert && ui.formAlert(alert)}${done ? core.notification({ message: text.done, type: 'success' }, ctx) : form}
<p><a class="fs-app__btn fs-app__btn--ghost fs-app__btn--block" href="${ctx.url('/')}">${all.back}</a></p></div>` }, ctx) }, ctx);
    const body = document({
      ctx, build, origin: 'http://localhost', app: core.app({ page: 'form', main, header: core.header({}, ctx), mobileNav: core.mobileNav({}, ctx) }, ctx),
      head: { title: `${text.title} | ${record.name}`, noindex: true, favicon: record.favicon, themeColor: look?.background, colorScheme: look?.scheme }, fonts: fontFiles(theme?.settings, locale),
      cssUrls: [build.bundle.url, ...(theme ? [assets.themeCssUrl(theme), assets.storeCssUrl(theme)] : [])],
      data: { config: { apiBase: '/api/v1', csrf: ctx.csrf, locale, currency: ctx.currency, preview: false, storeId: String(store.id), assetBase: build.scriptBase }, theme: theme && { ...ctx.theme, contract: theme.contract ?? '^1.0.0' },
        store: record, customer: null, cart: null, wishlistIds: [], route: { name: 'form', params: {}, status }, uiLocale },
    });
    return { status, body };
  };
}

/** loadSession(req, res, store, { ensure, ip }) is the storefront's own. @returns null when the path is not one of these pages. */
export function createFormPages({ services, config, loadSession }) {
  let view;
  return async function formPage(req, res, url, store, { ip, ensure }) {
    const m = PATH.exec(url.pathname);
    if (!m || (m[1] && !store.locales.includes(m[1]))) return null;
    const locale = m[1] ?? store.defaultLocale, kind = m[2], leave = kind === 'newsletter/unsubscribe', all = TEXT[locale] ?? TEXT.en, text = all[kind];
    // same-origin and not no-referrer: with the latter, browsers post the form with "Origin: null".
    const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'same-origin', 'content-security-policy': pageCsp(config) };
    const page = async (options) => { view ??= await loadView(); return { headers, ...await view({ services, store, locale, kind, ...options }) }; };
    const done = () => ({ status: 303, headers: { location: `${url.pathname}?done=1`, 'cache-control': 'no-store' } });

    if (['GET', 'HEAD'].includes(req.method)) {
      const session = await loadSession(req, res, store, { ensure, ip });
      if (url.searchParams.get('done') === '1') return page({ session, done: true });
      if (!leave) return page({ session });
      // Opening the link changes nothing: mail scanners open links too. The button does it.
      const token = url.searchParams.get('token');
      return services.newsletter.validToken(store.id, token) ? page({ session, token }) : page({ session, status: 400, alert: text.badLink });
    }
    if (req.method !== 'POST') return { status: 405, headers: { allow: 'GET, HEAD, POST', 'content-type': 'text/plain; charset=utf-8' }, body: 'Method not allowed' };
    checkOrigin(req, config);
    let preview = url.searchParams.has('fs_preview');
    try { preview ||= new URL(req.headers.referer).searchParams.has('fs_preview'); } catch { /* no referer */ }
    if (preview) throw forbidden('PREVIEW_READONLY', 'Changes are disabled in preview.');
    if (!/^application\/x-www-form-urlencoded\b/i.test(req.headers['content-type'] || '')) throw new ApiError(415, 'FORM_REQUIRED', 'Send a form.');
    const form = new URLSearchParams((await readBody(req, BODY_LIMIT)).toString('utf8'));
    // The signed token is the permission here, so leaving also works for someone who blocks cookies.
    if (leave) return await services.newsletter.unsubscribe(store.id, form.get('token')) ? done() : page({ session: null, status: 400, alert: text.badLink });

    const session = await loadSession(req, res, store, { ensure: true, ip });
    const values = Object.fromEntries(Object.entries(SHOWN).map(([k, max]) => [k, (form.get(k) ?? '').slice(0, max)]));
    if (!services.auth.checkCsrf(session, form.get('csrf'))) return page({ session, status: 403, alert: all.expired, values });
    const body = Object.fromEntries(FIELDS[kind].map((k) => [k, form.get(k) ?? undefined]));
    try {
      if (kind === 'contact') await services.messages.send(store, body, { ip, locale }); else await services.newsletter.subscribe(store.id, body, { ip, locale });
      return done();
    } catch (e) {
      if (e.code === 'RATE_LIMITED') { const r = await page({ session, status: 429, alert: all.limited, values }); return { ...r, headers: { ...headers, 'retry-after': String(e.retryAfter) } }; }
      if (e.code !== 'VALIDATION') throw e;
      const errors = Object.fromEntries(Object.keys(e.fields).filter((k) => text.errors[k]).map((k) => [k, text.errors[k]]));
      return page({ session, status: 400, values, errors, ...(Object.keys(errors).length ? {} : { alert: e.fields.consentVersion ? all.expired : all.check }) });
    }
  };
}
