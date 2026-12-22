import { h, replace } from '../core/dom.js';
import { t, tOr, loc, timeEl, ltr, fmtDate } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, tabs, asyncView, button, linkButton, badge, emptyState, alertBox } from '../core/ui.js';
import { confirmDialog, toast, toastError } from '../core/overlay.js';
import { can } from '../core/permissions.js';
import { formModal } from '../components/form.js';
import { asList } from '../components/table.js';
import { dropZone } from '../components/uploader.js';
import { guardResult, parseFindings } from '../components/guard.js';
import { publishCopy, scheduleCopy } from './publish.js';

const themeName = (v) => loc(v.name) || v.themeId;

export function studioScreen(params, query) {
  const items = [
    { id: 'copies', label: t('studio.copies'), render: copies }, { id: 'market', label: t('studio.market'), render: market },
    { id: 'history', label: t('studio.history'), render: publications }, { id: 'packages', label: t('studio.packages'), render: packages }
  ];
  return page({ title: t('nav.themes'), lead: t('studio.lead') }, tabs({ label: t('nav.themes'), items, active: query.tab, onChange: (tab) => app.router.setQuery({ tab: tab === 'copies' ? '' : tab }) }));
}

const copyPath = (id) => sp(`themes/copies/${seg(id)}`);
export async function openPreview(id) {
  // The window opens inside the click so popup blockers allow it; the signed address follows.
  const w = window.open('about:blank', '_blank');
  try { const r = await app.api.post(`${copyPath(id)}/preview`); if (w) { w.opener = null; w.location.href = r.url; } } catch (e) { w?.close(); toastError(e); }
}
function nameModal({ title, name, submitLabel, send, onDone, savedText }) {
  formModal({ title, size: 'sm', submitLabel, savedText, values: { name }, fields: [{ id: 'name', type: 'text', label: t('studio.copyName'), required: true, maxLength: 80 }], onSubmit: (v) => send(v.name.trim()), onDone });
}

function copies() {
  const allowed = can(app.store.role, 'themes.publish');
  const write = can(app.store.role, 'themes.write');
  const view = asyncView({ kind: 'cards', load: async (signal) => {
    const [list, plans] = await Promise.all([app.api.get(sp('themes/copies'), null, { signal }), app.api.get(sp('themes/schedules'), null, { signal })]);
    // Only the latest attempt of a copy matters: a later success or a new plan replaces an old failure.
    const last = new Map(asList(plans).items.slice().sort((a, b) => new Date(a.at) - new Date(b.at)).map((x) => [x.copyId, x]));
    return asList(list).items.map((c) => ({ ...c, failed: last.get(c.id)?.status === 'failed' ? last.get(c.id) : null }));
  },
    empty: (d) => (d.length ? null : emptyState(t('studio.noCopies'), t('studio.noCopiesText'), button(t('studio.market'), { kind: 'primary', onClick: () => { app.router.go(storeUrl('themes?tab=market')); } }))),
    render: (list) => h('ul', { class: 'fs-admin-theme-customizer__copies' }, list.map((c) => {
      const base = copyPath(c.id);
      const live = c.published === true;
      const ahead = live && c.publishedRevision !== c.revision;
      const when = c.schedule?.at;
      const back = c.schedule?.revertAt;
      return h('li', { class: ['fs-admin-theme-customizer__copy', live && 'fs-admin-theme-customizer__copy--live'] },
        h('div', { class: 'fs-admin-theme-customizer__copy-text' }, h('h2', { class: 'fs-admin-theme-customizer__copy-name' }, c.name, ' ', live ? badge('published', t('studio.live')) : when ? badge('scheduled') : badge('draft')),
          h('p', { class: 'fs-admin-main__muted' }, ltr(`${c.themeId} ${c.version}`), ' · ', t('studio.updated', { date: fmtDate(c.updatedAt) })),
          ahead && h('p', { class: 'fs-admin-main__muted' }, t('studio.ahead')),
          c.failed && !when && alertBox('danger', t('schedule.failed', { name: c.name, at: fmtDate(c.failed.at) })),
          when && h('p', { class: 'fs-admin-main__muted' }, back ? t('schedule.fromTo', { at: fmtDate(when), revertAt: fmtDate(back) }) : t('schedule.from', { at: fmtDate(when) }))),
        write && h('div', { class: 'fs-admin-theme-customizer__copy-actions' },
          linkButton(t('studio.customize'), storeUrl(`themes/${seg(c.id)}`), { icon: 'edit', kind: live ? 'plain' : 'primary' }),
          button(t('studio.preview'), { icon: 'eye', onClick: () => openPreview(c.id) }),
          allowed && button(t('publish.now'), { icon: 'check', onClick: () => publishCopy({ base, name: c.name, onDone: () => view.reload() }) }),
          allowed && button(when ? t('schedule.edit') : t('publish.schedule'), { icon: 'clock', onClick: () => { scheduleCopy({ base, copy: c, onDone: () => view.reload() }); } }),
          button(t('action.duplicate'), { icon: 'copy', onClick: () => { nameModal({ title: t('studio.duplicate'), name: t('studio.copyOf', { name: c.name }).slice(0, 80), submitLabel: t('action.duplicate'), savedText: t('studio.duplicated'), send: (name) => app.api.post(sp('themes/copies'), { name, themeId: c.themeId, version: c.version, fromCopyId: c.id }), onDone: () => view.reload() }); } }),
          button(t('action.rename'), { icon: 'edit', onClick: () => { nameModal({ title: t('studio.rename'), name: c.name, submitLabel: t('action.rename'), send: (name) => app.api.put(base, { name, revision: c.revision }), onDone: () => view.reload() }); } }),
          !live && button(t('action.delete'), { icon: 'trash', kind: 'quiet', onClick: async () => { if (await confirmDialog({ title: t('studio.deleteTitle', { name: c.name }), text: t('studio.deleteText'), confirm: t('action.delete'), danger: true, action: () => app.api.delete(base) })) { toast(t('studio.deleted')); view.reload(); } } })));
    })) });
  return view;
}

function market() {
  return asyncView({ kind: 'cards', load: async (signal) => asList(await app.api.get(sp('themes/market'), null, { signal })).items,
    empty: (d) => (d.length ? null : emptyState(t('studio.noThemes'))),
    render: (list) => h('ul', { class: 'fs-admin-theme-customizer__market' }, list.map((v) => {
      const img = v.preview;
      return h('li', { class: 'fs-admin-theme-customizer__theme' }, h('div', { class: 'fs-admin-theme-customizer__thumb' }, img && h('img', { src: img, alt: '', loading: 'lazy', on: { error: (e) => e.target.remove() } })),
        h('div', { class: 'fs-admin-theme-customizer__theme-text' }, h('h2', { class: 'fs-admin-theme-customizer__copy-name' }, themeName(v)), h('p', { class: 'fs-admin-main__muted' }, loc(v.description)), h('p', { class: 'fs-admin-main__muted' }, v.author, ' ', ltr(v.version)),
          can(app.store.role, 'themes.write') && button(t('studio.useTheme'), { kind: 'primary', onClick: () => { nameModal({ title: t('studio.newCopy'), name: themeName(v), submitLabel: t('studio.createCopy'), savedText: t('studio.created'), send: (name) => app.api.post(sp('themes/copies'), { name, themeId: v.themeId, version: v.version }), onDone: (c) => app.router.go(storeUrl(c?.id ? `themes/${seg(c.id)}` : 'themes')) }); } })));
    })) });
}

function publications() {
  const allowed = can(app.store.role, 'themes.publish');
  const view = asyncView({ load: async (signal) => asList(await app.api.get(sp('themes/publications'), null, { signal })).items,
    empty: (d) => (d.length ? null : emptyState(t('rollback.none'), t('rollback.noneText'))),
    render: (list) => h('div', { class: 'fs-admin-rollback' }, h('p', { class: 'fs-admin-main__muted' }, t('rollback.lead')), h('ol', { class: 'fs-admin-rollback__list' }, list.map((p) => {
      const live = p.active;
      const label = p.name || p.themeId;
      return h('li', { class: ['fs-admin-rollback__item', live && 'fs-admin-rollback__item--live'] }, h('div', { class: 'fs-admin-rollback__text' },
        h('strong', null, label), ' ', live && badge('published', t('rollback.live')), p.scheduled && badge('scheduled', t('rollback.scheduled')),
        h('p', { class: 'fs-admin-main__muted' }, timeEl(p.publishedAt), ' · ', ltr(`${p.themeId} ${p.version}`), p.publishedBy && ` · ${p.publishedBy}`),
        p.hash && h('p', { class: 'fs-admin-rollback__hash', title: p.hash }, 'SHA-256 ', ltr(p.hash.slice(0, 12)))),
      !live && allowed && button(t('rollback.action'), { icon: 'undo', onClick: async () => { if (await confirmDialog({ title: t('rollback.title'), text: t('rollback.text', { name: label, date: fmtDate(p.publishedAt) }), confirm: t('rollback.action'), action: () => app.api.post(sp(`themes/publications/${seg(p.id)}/rollback`)) })) { toast(t('rollback.done')); view.reload(); } } }));
    }))) });
  return view;
}

function packages() {
  const result = h('div');
  const list = asyncView({ load: async (signal) => asList(await app.api.get(sp('themes/packages'), null, { signal })).items,
    empty: (d) => (d.length ? null : emptyState(t('package.none'))),
    render: (rows) => h('ul', { class: 'fs-admin-theme-review__list' }, rows.map((p) => h('li', { class: 'fs-admin-theme-review__item' },
      h('div', { class: 'fs-admin-theme-review__head' }, h('h2', { class: 'fs-admin-theme-review__name' }, themeName(p), ' ', ltr(p.version)), badge(p.status, tOr(`review.${p.status}`, p.status)), h('span', { class: 'fs-admin-main__muted' }, timeEl(p.createdAt))),
      guardResult({ warnings: p.warnings }, p.hash),
      p.status !== 'published' && h('p', { class: 'fs-admin-main__muted' }, tOr(`review.next.${p.status}`, '')),
      p.status === 'validated' && can(app.store.role, 'themes.write') && button(t('review.toPreview'), { onClick: () => app.api.post(`theme-reviews/${seg(p.id)}/transition`, { to: 'preview', note: '' }).then(() => { toast(t('review.moved')); list.reload(); }).catch(toastError) })))) });
  const drop = dropZone({ accept: '.zip,application/zip', label: t('package.choose'), hint: t('package.hint'), check: (f) => (!/\.zip$/i.test(f.name) ? t('package.notZip') : f.size > 5 * 1024 * 1024 ? t('package.tooBig') : null), send: async (file) => {
    replace(result);
    try {
      const r = await app.api.upload(sp('themes/packages'), file, 'application/zip');
      replace(result, alertBox('success', t('package.passed', { name: themeName(r) })), guardResult({ ok: true, warnings: r.warnings }, r.hash));
    } catch (e) {
      if (e.code !== 'THEME_REJECTED') throw e;
      replace(result, alertBox('danger', t('package.failed')), guardResult({ errors: parseFindings(e.fields) }));
    }
    list.reload();
  } });
  return h('div', { class: 'fs-admin-theme-review' }, can(app.store.role, 'themes.write') && [h('p', { class: 'fs-admin-main__muted' }, t('package.lead')), h('div', { class: 'fs-admin-uploader' }, drop.el)], result, list);
}
