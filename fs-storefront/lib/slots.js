// Pre-renders merchant sections into slots. A section that fails to load or render is skipped, never the page.
import { SafeHtml } from '../../fs-core/shared/html.js';

let registry;
export async function loadSections() {
  registry ??= Promise.all([import('../../fs-custom/sections.js'), import('../../fs-custom/schema/sections.js'), import('../../fs-custom/schema/engine.js')])
    .then(([a, b, c]) => ({ sections: a.sections, renderSection: a.renderSection, sectionQuery: b.sectionQuery, defaults: c.defaults }));
  return registry;
}

/** Query from fs-custom -> data from services. Hand-picked ids keep the merchant's order. */
export async function loadSectionData(query, { services, storeId, opts }) {
  if (!query) return [];
  const { kind, ids = [], limit = 6 } = query;
  if (kind === 'categories') {
    const all = await services.catalog.listCategories(storeId, opts);
    return ids.length ? ids.map((id) => all.find((c) => String(c.id) === String(id))).filter(Boolean) : all.slice(0, limit);
  }
  if (kind === 'reviews') return (await services.catalog.listReviews(storeId, { limit }, opts)).items;
  const { type, category, featured, sort } = query;
  const res = await services.catalog.listProducts(storeId, ids.length ? { ids, pageSize: ids.length } : { type, category, featured, sort, pageSize: limit }, opts);
  if (!ids.length) return res.items.slice(0, limit);
  return ids.map((id) => res.items.find((p) => String(p.id) === String(id))).filter(Boolean);
}

/** sectionList: section instances of the active theme. names: slots this page can show. */
export async function renderSlots(names, sectionList, env, deps = null) {
  const { ctx, onError } = env;
  const { sections, renderSection, sectionQuery, defaults } = deps ?? await loadSections();
  const known = (s) => Object.hasOwn(sections, s.type) && sections[s.type].slots.includes(s.slot);
  const wanted = (sectionList ?? []).filter((s) => names.includes(s.slot) && !s.hidden && !s.disabled && known(s));
  const seen = {};
  const rendered = await Promise.all(wanted.map(async (s) => {
    const index = seen[s.slot] = (seen[s.slot] ?? -1) + 1; // the first section of a slot leads the page (h1, LCP image)
    const where = { section: s.id, type: s.type, slot: s.slot };
    try {
      const query = sectionQuery(s.type, { ...defaults(sections[s.type].schema), ...s.settings });
      // null tells the component that loading failed, so it can say so instead of looking empty.
      const data = await loadSectionData(query, env).catch((error) => { onError?.(error, { ...where, step: 'data' }); return null; });
      const out = await renderSection(s, data, ctx, { index });
      if (!(out instanceof SafeHtml)) throw new TypeError(`Section ${s.type} did not return SafeHtml`);
      return out;
    } catch (error) {
      onError?.(error, where);
      return null;
    }
  }));
  const slots = {};
  wanted.forEach((s, i) => { if (rendered[i]?.toString()) (slots[s.slot] ??= []).push(rendered[i]); });
  return slots;
}
