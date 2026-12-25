import { h, replace } from '../core/dom.js';
import { t, tOr, timeEl, ltr, fmtNumber, getLang } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, panel, facts, button, emptyState, badge, asyncView, alertBox, tabs } from '../core/ui.js';
import { can } from '../core/permissions.js';
import { copyBtn, confirmDialog, confirmLeave, openModal, toast, toastError } from '../core/overlay.js';
import { createForm, formModal } from '../components/form.js';
import { createFieldset } from '../components/fields.js';
import { fieldEnv } from '../components/env.js';
import { listing, asList } from '../components/table.js';

const STATUSES = ['pending', 'running', 'retrying', 'succeeded', 'dead'];
const CHANNELS = ['webhook', 'customer_sms', 'merchant_sms'];
const eventName = (type) => tOr(`event.${type}`, type);
const listOf = (names) => new Intl.ListFormat(getLang(), { type: 'unit' }).format(names);
/** The server stores a short reason, never what the receiver answered. */
export function errorName(reason) {
  const status = /^http_(\d{3})$/.exec(reason || '')?.[1];
  return status ? t('delivery.error.http', { status }) : tOr(`delivery.error.${reason}`, reason || '—');
}
const deliveriesUrl = (q) => storeUrl(`automation?${new URLSearchParams({ tab: 'deliveries', ...q })}`);

export function automationScreen(params, query) {
  const write = can(app.store, 'automation.write');
  let form = null; // the notifications form, for the unsaved-changes guard
  app.router.setGuard({ dirty: () => Boolean(form?.dirty()), confirm: confirmLeave });
  const items = [
    { id: 'webhooks', label: t('automation.webhooks'), render: () => webhooks(write) },
    { id: 'deliveries', label: t('automation.deliveries'), render: () => deliveries(query, write) },
    { id: 'notifications', label: t('automation.notifications'), render: () => notifications(write, (f) => { form = f; }) }
  ];
  return page({ title: t('nav.automation'), lead: t('automation.lead') }, tabs({ label: t('nav.automation'), items, active: query.tab, onChange: async (id) => {
    if (form?.dirty() && !(await confirmLeave())) return false;
    form = null; query = { tab: id }; app.router.setQuery({ tab: id === 'webhooks' ? '' : id }); return true;
  } }));
}

/* ---- webhooks ---- */
function showSecret(w) {
  if (!w?.secret) return;
  openModal({ title: t('webhook.secret'), body: [alertBox('warning', t('webhook.secretOnce')), h('p', { class: 'fs-admin-main__code' }, ltr(w.secret), copyBtn(w.secret, t('webhook.secret'))), h('p', { class: 'fs-admin-main__muted' }, t('webhook.secretUse'))] });
}

function webhooks(write) {
  let types = [];
  const path = (w) => sp(`webhooks/${seg(w.id)}`);
  const reload = () => view.reload({ quiet: true });
  const edit = (w) => formModal({
    title: t(w ? 'webhook.edit' : 'webhook.add'), submitLabel: w ? undefined : t('webhook.add'), savedText: t(w ? 'webhook.saved' : 'webhook.added'),
    values: { url: w?.url || '', description: w?.description || '', all: w ? w.events.includes('*') : false, events: w?.events.filter((e) => e !== '*') || [] },
    fields: [{ id: 'url', type: 'url', label: t('webhook.url'), hint: t('webhook.urlHint'), required: true, maxLength: 500 }, { id: 'description', type: 'text', label: t('webhook.description'), hint: t('field.optional'), maxLength: 200 },
      { id: 'all', type: 'switch', label: t('webhook.allEvents') }, { id: 'events', type: 'checks', label: t('webhook.events'), when: (v) => !v.all, options: types.map((e) => ({ value: e, label: eventName(e) })) }],
    onSubmit: async (v, f) => {
      if (!v.all && !v.events.length) { f.field('events').setError(t('webhook.noEvents')); f.field('events').focus(); return false; }
      const body = { url: v.url.trim(), description: v.description.trim(), events: v.all ? ['*'] : v.events };
      return w ? app.api.patch(path(w), body) : app.api.post(sp('webhooks'), body);
    },
    onDone: (r) => { reload(); showSecret(r); }
  });
  const set = async (w, status) => {
    if (status === 'disabled') { if (!(await confirmDialog({ title: t('webhook.disableTitle'), text: t('webhook.disableText', { n: fmtNumber(w.waiting) }), confirm: t('webhook.disable'), danger: true, action: () => app.api.patch(path(w), { status }) }))) return; } else {
      try { await app.api.patch(path(w), { status }); } catch (e) { toastError(e); return; }
    }
    toast(t(`webhook.done.${status}`)); reload();
  };
  const rotate = async (w) => {
    let fresh; const opt = createFieldset([{ id: 'expireOldNow', type: 'switch', label: t('webhook.expireOld'), hint: t('webhook.expireOldHint') }], { expireOldNow: false }, fieldEnv());
    if (await confirmDialog({ title: t('webhook.rotateTitle'), text: t('webhook.rotateText'), body: opt.el, confirm: t('webhook.rotate'), action: async () => { fresh = await app.api.post(`${path(w)}/rotate-secret`, { expireOldNow: opt.get().expireOldNow }); } })) { reload(); showSecret(fresh); }
  };
  const remove = async (w) => { if (await confirmDialog({ mark: 'trash', title: t('webhook.deleteTitle'), text: t('webhook.deleteText'), confirm: t('action.delete'), danger: true, action: () => app.api.delete(path(w)) })) { toast(t('delete.done')); reload(); } };
  const add = (kind) => write && button(t('webhook.add'), { kind, icon: 'plus', onClick: () => { edit(); } });
  const card = (w) => panel(null,
    h('div', { class: 'fs-admin-main__row' }, h('h2', { class: 'fs-admin-main__panel-title' }, w.description ? w.description : ltr(new URL(w.url).host)), badge(w.status)),
    h('p', { class: 'fs-admin-main__code' }, ltr(w.url)),
    w.status === 'paused' && alertBox('danger', h('p', null, t('webhook.pausedText', { n: fmtNumber(w.consecutiveFailures) }), ' ', timeEl(w.failingSince || w.pausedAt)), write && button(t('webhook.resume'), { icon: 'refresh', onClick: () => set(w, 'active') })),
    w.previousSecretUntil && h('p', { class: 'fs-admin-main__muted' }, t('webhook.oldSecret'), ' ', timeEl(w.previousSecretUntil)),
    facts([[t('webhook.events'), w.events.includes('*') ? t('webhook.allEvents') : listOf(w.events.map(eventName))],
      [t('webhook.waiting'), w.waiting > 0 ? h('a', { href: deliveriesUrl({ status: 'open', endpointId: w.id }) }, fmtNumber(w.waiting)) : fmtNumber(0)],
      [t('webhook.dead'), w.dead > 0 ? h('a', { href: deliveriesUrl({ status: 'dead', endpointId: w.id }) }, fmtNumber(w.dead)) : fmtNumber(0)]]),
    write && h('div', { class: 'fs-admin-main__actions' }, button(t('action.edit'), { icon: 'edit', onClick: () => { edit(w); } }), button(t('webhook.rotate'), { icon: 'refresh', onClick: () => rotate(w) }),
      w.status === 'disabled' ? button(t('webhook.enable'), { icon: 'check', onClick: () => set(w, 'active') }) : button(t('webhook.disable'), { icon: 'eyeoff', onClick: () => set(w, 'disabled') }), button(t('action.delete'), { kind: 'danger', icon: 'trash', onClick: () => remove(w) })));
  const view = asyncView({ kind: 'cards', load: async (signal) => { const d = await app.api.get(sp('webhooks'), null, { signal }); types = d.eventTypes || []; return asList(d).items; },
    empty: (d) => (d.length ? null : [emptyState(t('webhook.empty'), t('webhook.emptyText'), add('primary'), 'automation'),
      types.length > 0 && h('section', { class: 'fs-admin-settings__events' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('webhook.canSend')), h('ul', null, types.map((e) => h('li', null, eventName(e)))))]),
    render: (rows) => [write && h('div', { class: 'fs-admin-toolbar' }, h('p', { class: 'fs-admin-main__muted' }, t('webhook.lead')), add('primary')), rows.map(card)] });
  return view;
}

/* ---- deliveries ---- */
function deliveries(query, write) {
  const attempts = (d) => t('delivery.attemptsOf', { n: fmtNumber(d.attempts), max: fmtNumber(d.maxAttempts) });
  const target = (d) => (d.channel === 'webhook' ? ltr(d.endpoint ? new URL(d.endpoint.url).host : '—') : t(`delivery.channel.${d.channel}`));
  // The filters need the webhooks' names, so those load first.
  const el = asyncView({ load: (signal) => app.api.get(sp('webhooks'), null, { signal }), render: (d) => {
    const hooks = asList(d).items;
    let now = { ...query };
    const again = async (row, done) => { try { await app.api.post(sp(`deliveries/${seg(row.id)}/redrive`), {}); toast(t('delivery.queued')); done?.(); list.reload({ quiet: true }); } catch (e) { toastError(e); list.reload({ quiet: true }); } };
    const all = async () => {
      const body = { channel: 'webhook', ...(now.endpointId ? { endpointId: now.endpointId } : {}), ...(now.type ? { type: now.type } : {}) }; let r;
      const hook = hooks.find((x) => x.id === now.endpointId);
      const scope = [hook ? new URL(hook.url).host : t('delivery.everyHook'), now.type ? eventName(now.type) : t('delivery.everyEvent')].join(' — ');
      if (await confirmDialog({ title: t('delivery.allTitle'), text: t('delivery.allText'), body: h('p', null, h('strong', null, h('bdi', null, scope))), confirm: t('delivery.all'), action: async () => { r = await app.api.post(sp('deliveries/redrive'), body); } })) { toast(t('delivery.allDone', { n: fmtNumber(r.redriven) })); list.reload({ quiet: true }); }
    };
    const open = async (row) => {
      const m = openModal({ title: eventName(row.event.type), size: 'md', body: asyncView({ kind: 'form', load: (signal) => app.api.get(sp(`deliveries/${seg(row.id)}`), null, { signal }), render: (x) => [
        facts([[t('field.status'), badge(x.status)], [t('delivery.to'), x.endpoint ? ltr(x.endpoint.url) : target(x)], [t('delivery.happened'), timeEl(x.event.createdAt)], [t('delivery.attempts'), attempts(x)],
          x.nextAttemptAt && [t('delivery.next'), timeEl(x.nextAttemptAt)], x.lastError && [t('delivery.lastError'), errorName(x.lastError)], x.redrives > 0 && [t('delivery.redrives'), fmtNumber(x.redrives)], [t('delivery.eventId'), h('span', { class: 'fs-admin-main__code' }, ltr(x.event.id), copyBtn(x.event.id, t('delivery.eventId')))]]),
        h('h3', null, t('delivery.data')), h('pre', { class: 'fs-admin-main__pre', dir: 'ltr', tabindex: '0', 'aria-label': t('delivery.data') }, JSON.stringify(x.data, null, 2)),
        x.canRedrive && write ? button(t('delivery.again'), { kind: 'primary', icon: 'refresh', onClick: () => again(x, () => m.close()) }) : x.status === 'dead' && x.channel === 'webhook' && alertBox('info', t(x.endpoint?.status === 'deleted' ? 'delivery.hookDeleted' : 'delivery.hookOff'))] }) });
    };
    const list = listing({ query, caption: t('automation.deliveries'),
      filters: [{ id: 'status', label: t('field.status'), options: [{ value: 'open', label: t('delivery.open') }, ...STATUSES.map((v) => ({ value: v, label: t(`status.${v}`) }))] }, { id: 'type', label: t('delivery.event'), options: (d.eventTypes || []).map((v) => ({ value: v, label: eventName(v) })) },
        { id: 'channel', label: t('delivery.channel'), options: CHANNELS.map((v) => ({ value: v, label: t(`delivery.channel.${v}`) })) }, { id: 'endpointId', label: t('delivery.hook'), options: hooks.map((w) => ({ value: w.id, label: w.description || new URL(w.url).host })) }],
      fetchPage: (s, signal) => { now = s; return app.api.get(sp('deliveries'), { type: s.type, channel: s.channel, endpointId: s.endpointId, page: s.page, status: s.status === 'open' ? 'pending,running,retrying' : s.status }, { signal }); },
      empty: () => emptyState(t('delivery.empty'), t('delivery.emptyText'), null, 'automation'),
      columns: [{ id: 'event', label: t('delivery.event'), primary: true, render: (r) => [eventName(r.event.type), h('p', { class: 'fs-admin-main__muted' }, timeEl(r.event.createdAt))] }, { id: 'to', label: t('delivery.to'), render: target }, { id: 'status', label: t('field.status'), render: (r) => badge(r.status) },
        { id: 'attempts', label: t('delivery.attempts'), render: attempts }, { id: 'error', label: t('delivery.lastError'), render: (r) => (r.lastError && r.status !== 'succeeded' ? errorName(r.lastError) : '—') },
        { id: 'act', actions: true, render: (r) => [button(`${t('delivery.details')} — ${eventName(r.event.type)}`, { icon: 'eye', iconOnly: true, kind: 'quiet', onClick: () => { open(r); } }), r.canRedrive && write && button(`${t('delivery.again')} — ${eventName(r.event.type)}`, { icon: 'refresh', iconOnly: true, kind: 'quiet', onClick: () => again(r) })] }] });
    return [write && h('div', { class: 'fs-admin-toolbar' }, h('p', { class: 'fs-admin-main__muted' }, t('delivery.lead')), button(t('delivery.all'), { icon: 'refresh', onClick: all })), list];
  } });
  return el;
}

/* ---- SMS notifications ---- */
function notifications(write, own) {
  return asyncView({ kind: 'form', load: (signal) => app.api.get(sp('notifications'), null, { signal }), render: (d) => {
    const choices = (who) => (d.available?.[who] || []).map((e) => ({ value: e, label: eventName(e) }));
    const box = h('div');
    const draw = (s) => {
      const form = createForm({ guard: false, footer: write, values: { customerEvents: s.customerEvents || [], merchantEvents: s.merchantEvents || [], merchantPhone: s.merchantPhone || '', lowStockThreshold: s.lowStockThreshold },
        groups: [{ title: t('notify.customer'), hint: t('notify.customerHint'), fields: [{ id: 'customerEvents', type: 'checks', label: t('notify.customerEvents'), options: choices('customer') }] },
          { title: t('notify.merchant'), fields: [{ id: 'merchantEvents', type: 'checks', label: t('notify.merchantEvents'), options: choices('merchant') }, { id: 'merchantPhone', type: 'tel', label: t('notify.phone'), hint: t('notify.phoneHint'), maxLength: 32, width: 'half' }] },
          { title: t('notify.stock'), fields: [{ id: 'lowStockThreshold', type: 'number', integer: true, min: 0, max: 100000, required: true, label: t('notify.threshold'), hint: t('notify.thresholdHint'), width: 'half' }] }],
        onSubmit: (v, f) => {
          if (v.merchantEvents.length && !v.merchantPhone.trim()) { f.field('merchantPhone').setError(t('notify.phoneNeeded')); f.field('merchantPhone').focus(); return false; }
          return app.api.patch(sp('notifications'), { customerEvents: v.customerEvents, merchantEvents: v.merchantEvents, merchantPhone: v.merchantPhone.trim(), lowStockThreshold: v.lowStockThreshold });
        }, onSaved: (r) => { toast(t('state.saved')); draw(r); } });
      own(form); replace(box, form.el);
    };
    draw(d);
    return [d.smsAvailable === false ? alertBox('warning', t('notify.unavailable')) : alertBox('info', t('notify.cost')), box];
  } });
}
