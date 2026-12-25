import { h, replace, setVar } from '../core/dom.js';
import { t, tOr, loc, timeEl, ltr, fmtDate } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, tabs, asyncView, button, linkButton, moreMenu, badge, emptyState, alertBox } from '../core/ui.js';
import { confirmDialog, confirmLeave, toast, toastError } from '../core/overlay.js';
import { can } from '../core/permissions.js';
import { formModal } from '../components/form.js';
import { asList } from '../components/table.js';
import { dropZone } from '../components/uploader.js';
import { guardResult, parseFindings } from '../components/guard.js';
import { codePanel } from './code.js';
import { publishCopy, scheduleCopy } from './publish.js';

const themeName = (v) => loc(v.name) || v.themeId;

export function studioScreen(params, query) {
  const items = [
    { id: 'copies', label: t('studio.copies'), render: copies }, { id: 'market', label: t('studio.market'), render: market },
    { id: 'history', label: t('studio.history'), render: publications }, { id: 'packages', label: t('studio.packages'), render: packages }
  ];
  const code = codePanel();
  if (code) app.router.setGuard({ dirty: code.dirty, confirm: confirmLeave });
  return page({ title: t('nav.themes'), lead: t('studio.lead') }, tabs({ label: t('nav.themes'), items, active: query.tab, onChange: (tab) => app.router.setQuery({ tab: tab === 'copies' ? '' : tab }) }), code);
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

/** The picture that comes with a theme. A picture that cannot load leaves the plain ground behind it. */
const picture = (src, at) => h('div', { class: 'fs-admin-theme-customizer__thumb' }, src && h('img', { src, alt: '', width: 640, height: 400, loading: at < 3 ? null : 'lazy', on: { error: (e) => e.target.remove() } }));
/** The picture shows the theme as it ships, so the colours chosen in this copy stand under it. */
const PALETTE = ['color_background', 'color_surface', 'color_text', 'color_primary', 'color_secondary'];
function palette(settings) {
  const colours = PALETTE.map((k) => settings?.[k]).filter((v) => /^#[0-9a-f]{3,8}$/i.test(v || ''));
  return colours.length > 1 && h('span', { class: 'fs-admin-theme-customizer__palette', role: 'img', 'aria-label': t('studio.palette') }, colours.map((v) => setVar(h('span'), 'background-color', v)));
}
const useTheme = (v) => nameModal({ title: t('studio.newCopy'), name: themeName(v), submitLabel: t('studio.createCopy'), savedText: t('studio.created'), send: (name) => app.api.post(sp('themes/copies'), { name, themeId: v.themeId, version: v.version }), onDone: (c) => app.router.go(storeUrl(c?.id ? `themes/${seg(c.id)}` : 'themes')) });
const themeCard = (v, used, at) => h('li', { class: 'fs-admin-theme-customizer__theme' }, picture(v.preview, at),
  h('div', { class: 'fs-admin-theme-customizer__theme-text' }, h('h3', { class: 'fs-admin-theme-customizer__copy-name' }, themeName(v)), h('p', { class: 'fs-admin-main__muted' }, loc(v.description)), h('p', { class: 'fs-admin-main__muted' }, v.author, ' ', ltr(v.version), used && ` · ${t('studio.used')}`)),
  can(app.store, 'themes.write') && h('div', { class: 'fs-admin-theme-customizer__theme-foot' }, button(t('studio.useTheme'), { onClick: () => { useTheme(v); } })));

function copies() {
  const allowed = can(app.store, 'themes.publish');
  const write = can(app.store, 'themes.write');
  const view = asyncView({ kind: 'cards', load: async (signal) => {
    // The market gives the pictures and the suggestions; the copies are usable without it.
    const [list, plans, themes] = await Promise.all([app.api.get(sp('themes/copies'), null, { signal }), app.api.get(sp('themes/schedules'), null, { signal }), app.api.get(sp('themes/market'), null, { signal }).then((r) => asList(r).items).catch(() => [])]);
    // Only the latest attempt of a copy matters: a later success or a new plan replaces an old failure.
    const last = new Map(asList(plans).items.slice().sort((a, b) => new Date(a.at) - new Date(b.at)).map((x) => [x.copyId, x]));
    const rows = asList(list).items.map((c) => ({ ...c, picture: (themes.find((x) => x.themeId === c.themeId && x.version === c.version) || themes.find((x) => x.themeId === c.themeId))?.preview, failed: last.get(c.id)?.status === 'failed' ? last.get(c.id) : null }));
    rows.sort((a, b) => Number(b.published === true) - Number(a.published === true)); // the one customers see comes first
    rows.more = themes.filter((x) => !rows.some((c) => c.themeId === x.themeId)).slice(0, 3);
    return rows;
  },
    empty: (d) => (d.length ? null : emptyState(t('studio.noCopies'), t('studio.noCopiesText'), button(t('studio.market'), { kind: 'primary', onClick: () => { app.router.go(storeUrl('themes?tab=market')); } }), 'themes')),
    render: (list) => [h('ul', { class: 'fs-admin-theme-customizer__copies' }, list.map((c, at) => {
      const base = copyPath(c.id);
      const live = c.published === true;
      const ahead = live && c.publishedRevision !== c.revision;
      const when = c.schedule?.at;
      const back = c.schedule?.revertAt;
      return h('li', { class: ['fs-admin-theme-customizer__copy', live && 'fs-admin-theme-customizer__copy--live'] }, picture(c.picture, at),
        h('div', { class: 'fs-admin-theme-customizer__copy-body' }, h('div', { class: 'fs-admin-theme-customizer__copy-text' }, h('h2', { class: 'fs-admin-theme-customizer__copy-name' }, c.name, ' ', live ? badge('published', t('studio.live')) : when ? badge('scheduled') : badge('draft')),
          h('p', { class: 'fs-admin-main__muted' }, ltr(`${c.themeId} ${c.version}`), ' · ', t('studio.updated', { date: fmtDate(c.updatedAt) })), palette(c.settings),
          ahead && h('p', { class: 'fs-admin-main__muted' }, t('studio.ahead')),
          c.failed && !when && alertBox('danger', t('schedule.failed', { name: c.name, at: fmtDate(c.failed.at) })),
          when && h('p', { class: 'fs-admin-main__muted' }, back ? t('schedule.fromTo', { at: fmtDate(when), revertAt: fmtDate(back) }) : t('schedule.from', { at: fmtDate(when) }))),
        write && h('div', { class: 'fs-admin-theme-customizer__copy-actions' },
          linkButton(t('studio.customize'), storeUrl(`themes/${seg(c.id)}`), { icon: 'edit', kind: live ? 'primary' : 'plain' }),
          button(t('studio.preview'), { icon: 'eye', onClick: () => openPreview(c.id) }),
          // A live copy with nothing new has nothing to publish.
          allowed && (!live || ahead) && button(t('publish.now'), { icon: 'check', onClick: () => publishCopy({ base, name: c.name, onDone: () => view.reload() }) }),
          moreMenu(c.name, [
            allowed && [when ? t('schedule.edit') : t('publish.schedule'), 'clock', () => scheduleCopy({ base, copy: c, onDone: () => view.reload() })],
            [t('action.duplicate'), 'copy', () => nameModal({ title: t('studio.duplicate'), name: t('studio.copyOf', { name: c.name }).slice(0, 80), submitLabel: t('action.duplicate'), savedText: t('studio.duplicated'), send: (name) => app.api.post(sp('themes/copies'), { name, themeId: c.themeId, version: c.version, fromCopyId: c.id }), onDone: () => view.reload() })],
            [t('action.rename'), 'edit', () => nameModal({ title: t('studio.rename'), name: c.name, submitLabel: t('action.rename'), send: (name) => app.api.put(base, { name, revision: c.revision }), onDone: () => view.reload() })],
            !live && [t('action.delete'), 'trash', async () => { if (await confirmDialog({ mark: 'trash', title: t('studio.deleteTitle', { name: c.name }), text: t('studio.deleteText'), confirm: t('action.delete'), danger: true, action: () => app.api.delete(base) })) { toast(t('studio.deleted')); view.reload(); } }, true]
          ]))));
    })), write && list.more?.length > 0 && h('section', { class: 'fs-admin-theme-customizer__more' }, h('div', { class: 'fs-admin-toolbar' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('studio.more')), h('a', { class: 'fs-admin-stats__all', href: storeUrl('themes?tab=market') }, t('studio.allThemes'))), h('ul', { class: 'fs-admin-theme-customizer__market' }, list.more.map((v, at) => themeCard(v, false, list.length + at))))] });
  return view;
}

function market() {
  return asyncView({ kind: 'cards', load: async (signal) => {
    const [themes, mine] = await Promise.all([app.api.get(sp('themes/market'), null, { signal }), app.api.get(sp('themes/copies'), null, { signal }).catch(() => [])]);
    const used = new Set(asList(mine).items.map((c) => c.themeId));
    return asList(themes).items.map((v) => ({ ...v, used: used.has(v.themeId) }));
  },
    empty: (d) => (d.length ? null : emptyState(t('studio.noThemes'))),
    render: (list) => h('ul', { class: 'fs-admin-theme-customizer__market' }, list.map((v, at) => themeCard(v, v.used, at))) });
}

function publications() {
  const allowed = can(app.store, 'themes.publish');
  const view = asyncView({ load: async (signal) => asList(await app.api.get(sp('themes/publications'), null, { signal })).items,
    empty: (d) => (d.length ? null : emptyState(t('rollback.none'), t('rollback.noneText'), null, 'audit')),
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
      p.status === 'validated' && can(app.store, 'themes.write') && button(t('review.toPreview'), { onClick: () => app.api.post(`theme-reviews/${seg(p.id)}/transition`, { to: 'preview', note: '' }).then(() => { toast(t('review.moved')); list.reload(); }).catch(toastError) })))) });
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
  return h('div', { class: 'fs-admin-theme-review' }, can(app.store, 'themes.write') && [h('p', { class: 'fs-admin-main__muted' }, t('package.lead')), h('div', { class: 'fs-admin-uploader' }, drop.el)], result, list);
}
