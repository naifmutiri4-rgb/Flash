import { h } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { app, storeUrl } from '../core/app.js';
import { alertBox, button } from '../core/ui.js';
import { newKey } from '../core/api.js';
import { confirmDialog, toast } from '../core/overlay.js';
import { formModal } from '../components/form.js';

const warning = (failing) => failing > 0 && alertBox('warning', t('publish.contrast', { n: failing }));

export async function publishCopy({ base, name, failing = 0, onDone }) {
  const key = newKey();
  const ok = await confirmDialog({ title: t('publish.title'), text: t('publish.text', { name }), body: failing ? h('div', null, warning(failing)) : null, confirm: t('publish.now'), action: () => app.api.post(`${base}/publish`, {}, { key }) });
  if (ok) { toast(t('publish.done')); onDone?.(); }
}
export function scheduleCopy({ base, copy, failing = 0, onDone }) {
  const s = copy.schedule;
  const done = () => { if (onDone) onDone(); else app.router.go(storeUrl('themes')); };
  const m = formModal({
    title: t('schedule.title', { name: copy.name }), values: { at: s?.at || null, returns: Boolean(s?.revertAt), revertAt: s?.revertAt || null }, submitLabel: t('schedule.save'), savedText: t('schedule.saved'), onDone: done,
    groups: [{ fields: [
      { id: 'at', type: 'datetime', label: t('schedule.at'), hint: t('schedule.zone', { zone: Intl.DateTimeFormat().resolvedOptions().timeZone }), required: true, minNow: true },
      { id: 'returns', type: 'switch', label: t('schedule.returns') },
      { id: 'revertAt', type: 'datetime', label: t('schedule.revertAt'), hint: t('schedule.revertHint'), required: true, when: (v) => v.returns }
    ] }],
    extra: [warning(failing), s && button(t('schedule.cancel'), { kind: 'danger', onClick: async () => { const ok = await confirmDialog({ title: t('schedule.cancel'), text: t('schedule.cancelText'), confirm: t('schedule.cancel'), cancel: t('action.keep'), danger: true, action: () => app.api.delete(`${base}/schedule`) }); if (ok) { m.close(undefined, true); toast(t('schedule.cancelled')); done(); } } })],
    onSubmit: (v, form) => {
      const bad = (id, key) => { form.field(id).setError(t(key)); form.field(id).focus(); return false; };
      if (new Date(v.at) <= new Date()) return bad('at', 'schedule.past');
      if (v.returns && new Date(v.revertAt) <= new Date(v.at)) return bad('revertAt', 'schedule.order');
      return app.api.post(`${base}/schedule`, { at: v.at, ...(v.returns ? { revertAt: v.revertAt } : {}) });
    }
  });
}
