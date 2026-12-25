import { h, replace } from '../core/dom.js';
import { t, loc, fmtNumber } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, linkButton, asyncView, errorText } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { languageSwitch } from '../components/languages.js';
import { NEW_TYPES, DELIVERY, FORMATS, codeFields, parseCodes, toForm, toBody } from './product-model.js';
import { imageList, optionEditor, slotEditor, codeEditor, codeSample, badLines } from './product-parts.js';

/** The language someone writes in stays chosen while they save and move between products. */
let writing = null;
const FIELD_TYPES = ['text', 'textarea', 'email', 'tel', 'number', 'date'];
const opts = (list, key) => list.map((v) => ({ value: v, label: t(`${key}.${v}`) }));

/** One editor for all five product types; only the sections that apply to the type are built. */
function editor({ product, type, onType, touched = false }) {
  const isNew = !product?.id;
  const v = toForm({ ...product, type });
  let form;
  const touch = () => form?.state();
  const images = imageList(v.images, touch, () => loc(form?.get().title) || '');
  const booking = type === 'booking';
  const card = type === 'card';
  const options = booking ? null : optionEditor({ options: v.options, variants: v.variants, subscription: type === 'subscription' }, touch, (has) => setSimple(!has));
  const codes = product?.digital?.kind === 'code' && !isNew ? codeEditor(product) : null;
  const setSimple = (on) => { for (const id of ['sku', 'stock']) form?.field(id)?.visible(on && !(card && id === 'stock')); }; // a card has as many as it has codes
  const money = (id, extra) => ({ id, type: 'money', currency: app.currency, label: t(`product.${id}`), width: 'half', ...extra });
  const note = (key) => h('p', { class: 'fs-admin-main__muted' }, t(key));
  const kinds = card ? ['code'] : DELIVERY[type];
  const byCode = (x) => card || x.digital?.kind === 'code';
  const shape = (d) => codeFields(d).map((f) => f.id).join();
  const sample = h('div', { role: 'status' });
  const saveShape = codes && note('product.codesSaveFormat');
  const codeNode = codes ? h('div', null, saveShape, codes.el) : kinds && sample;
  /** New codes are read the way the product is saved, so they wait while its format is being changed. */
  const showCodes = (all) => {
    if (!codeNode) return;
    codeNode.hidden = !byCode(all);
    if (codes) { const same = shape(all.digital) === shape(v.digital); codes.el.hidden = !same; saveShape.hidden = same; } else replace(sample, codeSample(all.codes, codeFields(all.digital)));
  };

  const choices = options && { title: t('product.options'), hint: t('product.optionsHint'), fields: [], node: options.el };
  const groups = [
    { title: t('product.basics'), fields: [
      ...(isNew ? [{ id: 'type', type: 'select', label: t('product.type'), options: opts(NEW_TYPES, 'stores.type') }] : []),
      { id: 'title', type: 'text', localized: true, label: t('product.title'), required: true, maxLength: 200 },
      { id: 'description', type: 'richtext', localized: true, label: t('field.description') }] },
    { title: t('product.images'), hint: t('product.imagesHint'), fields: [], node: images.el },
    { title: booking ? t('product.price') : t('product.pricing'), fields: [money('price', { required: true }), money('compareAt', { hint: t('product.compareHint') }),
      ...(booking ? [] : [{ id: 'stock', type: 'number', integer: true, min: 0, max: 1e7, label: t('product.stock'), hint: t('product.stockHint'), width: 'half' }, { id: 'sku', type: 'code', label: t('product.sku'), maxLength: 64, width: 'half' }])] },
    !card && choices,
    type === 'subscription' && { title: t('product.plan'), fields: [{ id: 'plan.intervalCount', type: 'number', integer: true, min: 1, max: 60, required: true, label: t('product.planCount'), width: 'half' }, { id: 'plan.interval', type: 'select', label: t('product.planInterval'), options: opts(['week', 'month', 'year'], 'product.planInterval'), width: 'half' },
      { id: 'plan.platform', type: 'text', label: t('product.planPlatform'), maxLength: 60 }, { id: 'plan.features', type: 'items', max: 20, label: t('product.planFeatures'), fields: [{ id: 'text', type: 'text', label: t('product.planFeature'), maxLength: 200 }] }] },
    kinds && { title: t(card ? 'product.card.title' : 'product.delivery'), fields: [...(card ? [] : [{ id: 'digital.kind', type: 'select', label: t('product.deliveryKind'), options: opts(kinds, 'product.delivery') }]),
      { id: 'digital.url', type: 'url', label: t('product.deliveryUrl'), maxLength: 500, when: (x) => x.digital?.kind === 'link', required: true },
      { id: 'digital.renewal', type: 'select', label: t('product.renewal'), hint: t('product.renewalHint'), options: opts(['extend', 'new'], 'product.renewal'), when: (x) => type === 'subscription' && byCode(x) },
      { id: 'digital.format', type: 'select', label: t('product.format'), hint: t('product.formatHint'), options: opts(FORMATS, 'product.format'), when: byCode },
      { id: 'digital.fields', type: 'items', max: 10, label: t('product.codeFields'), hint: t('product.codeFieldsHint'), when: (x) => byCode(x) && x.digital?.format === 'custom', fields: [{ id: 'label', type: 'text', label: t('product.codeField'), required: true, maxLength: 80 }, { id: 'secret', type: 'switch', default: false, label: t('product.codeSecret') }] },
      { id: 'stockPolicy', type: 'select', label: t('product.stockPolicy'), options: opts(['deny', 'manual'], 'product.stockPolicy'), when: byCode },
      { id: 'deliveryEstimate', type: 'text', localized: true, label: t('product.deliveryEstimate'), hint: t('product.deliveryEstimateHint'), maxLength: 200, when: (x) => byCode(x) && x.stockPolicy === 'manual' },
      ...(isNew ? [{ id: 'codes', type: 'textarea', rows: 6, label: t('product.codes'), hint: t('product.codesNewHint'), when: byCode }] : [])], node: codeNode },
    card && choices,
    booking && { title: t('product.booking'), fields: [], node: isNew ? note('product.slotsSaveFirst') : slotEditor(product.id) },
    { title: t('product.fields'), hint: t('product.fieldsHint'), fields: [{ id: 'fields', type: 'items', max: 10, label: t('product.fieldsList'), fields: [{ id: 'label', type: 'text', label: t('product.fieldLabel'), required: true, maxLength: 100 }, { id: 'type', type: 'select', default: 'text', label: t('product.fieldType'), options: opts(FIELD_TYPES, 'product.fieldType') }, { id: 'required', type: 'switch', default: false, label: t('product.fieldRequired') }] }] },
    { side: true, title: t('product.organise'), fields: [{ id: 'status', type: 'select', label: t('field.status'), options: opts(['active', 'draft', 'archived'], 'status') }, ...(isNew ? [] : [{ id: 'typeName', type: 'text', readOnly: true, label: t('product.type'), hint: t('product.typeLocked') }]), { id: 'badge', type: 'text', localized: true, label: t('product.badge'), hint: t('product.badgeHint'), maxLength: 30 },
      { id: 'categoryIds', type: 'categories', max: 20, label: t('nav.categories') }, { id: 'featured', type: 'switch', label: t('product.featured') }] },
    { side: true, title: t('field.seo'), fields: [{ id: 'slug', type: 'code', label: t('field.slug'), hint: t('field.slugHint'), maxLength: 100 }, { id: 'seo.title', type: 'text', localized: true, label: t('field.seoTitle'), maxLength: 70 }, { id: 'seo.description', type: 'textarea', localized: true, label: t('field.seoDescription'), maxLength: 160 }] }
  ].filter(Boolean);

  const languages = app.locales.length > 1 ? languageSwitch({ locales: app.locales, start: writing || app.defaultLocale, onChange: (l) => { writing = l; } }) : null;
  const collect = () => ({ ...form.get(), images: images.get(), ...(options ? options.get() : { options: [], variants: [] }) });
  form = createForm({ groups, values: { ...v, codes: product?.codes || '', typeName: t(`stores.type.${type === 'digital' && v.digital.kind === 'code' ? 'card' : type}`) },
    footExtra: languages?.el, env: { languages, onChange: (id, value, o, f) => { if (id === 'type') onType(value, { ...collect(), type: value }); else if (f && kinds) showCodes(f.get()); } },
    onSubmit: async () => {
      const all = collect();
      const body = toBody({ ...all, type }, { isNew });
      if (!isNew) return app.api.patch(sp(`products/${seg(product.id)}`), body);
      const read = byCode(all) ? parseCodes(all.codes, body.digital.fields) : { codes: [], bad: [] };
      if (read.bad.length) throw Object.assign(new Error('codes'), { status: 400, code: 'VALIDATION', fields: { codes: badLines(read.bad, body.digital.fields) } });
      const made = await app.api.post(sp('products'), body, { key: true });
      // The product exists from here on: a problem with the codes is told on its own page, where they can be added again.
      if (read.codes.length) try { made.inventory = await app.api.patch(sp(`products/${seg(made.id)}/inventory`), { codes: read.codes }); } catch (e) { made.codesFailed = e; }
      return made;
    },
    onSaved: (r) => { toast([t(isNew ? 'product.created' : 'product.saved'), r.inventory && t('product.codesAdded', { n: fmtNumber(r.inventory.addedCodes) })].filter(Boolean).join('. ')); if (r.inventory?.skippedCodes) toast(t('product.codesSkipped', { n: fmtNumber(r.inventory.skippedCodes) }), 'danger'); if (r.codesFailed) toast(`${t('product.codesNotAdded')} ${errorText(r.codesFailed)}`, 'danger'); if (isNew) app.router.go(storeUrl(`products/${seg(r.id)}`), { replace: true }); else app.router.refresh(); } });
  const raw = () => JSON.stringify(images.get()) + (options?.raw() || '');
  let saved = raw();
  form.extraDirty = () => touched || raw() !== saved || Boolean(codes?.dirty());
  form.extraSaved = () => { saved = raw(); touched = false; };
  form.extraCheck = () => !options || options.check();
  setSimple(!options?.hasOptions());
  showCodes(form.get());
  return form.el;
}

export function productCreateScreen(params, query) {
  const box = h('div', { class: 'fs-admin-products' });
  const build = (type, values = {}, touched = false) => { box.replaceChildren(editor({ product: values, type, touched, onType: (next, all) => { build(next, { ...all, plan: undefined }, true); box.querySelector('select')?.focus(); } })); };
  build(NEW_TYPES.includes(query.type) ? query.type : 'physical');
  return page({ title: t('product.add'), back: { href: storeUrl('products'), label: t('nav.products') } }, box);
}
export function productEditScreen({ pid }) {
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(sp(`products/${seg(pid)}`), null, { signal }), render: (p) => {
    const title = document.querySelector('.fs-admin-main__title'); if (title) title.textContent = loc(p.title) || t('product.edit');
    replace(view.closest('.fs-admin-main__page')?.querySelector('.fs-admin-main__actions') || h('div'), p.status === 'active' && linkButton(t('product.view'), `${demoLocation.protocol}//${app.store.slug}.${demoLocation.host.replace(/^admin\./, '')}/p/${encodeURIComponent(p.slug)}`, { icon: 'external', target: '_blank', rel: 'noopener', class: 'fs-admin-app__button fs-admin-app__button--plain fs-admin-products__view' }));
    return h('div', { class: 'fs-admin-products' }, editor({ product: p, type: p.type }));
  } });
  // Keeps the place of the link until the product is known, so the form below does not move.
  const place = linkButton(t('product.view'), storeUrl('products'), { icon: 'external' }); place.classList.add('fs-admin-products__view', 'fs-admin-products__pending');
  return page({ title: t('product.edit'), back: { href: storeUrl('products'), label: t('nav.products') }, actions: place }, view);
}
