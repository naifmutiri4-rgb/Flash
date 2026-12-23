// Section list operations. Pure: every function returns a new array and never mutates its input.
import { sectionSchemas, pageTemplates, SLOTS } from '../../../fs-custom/schema/sections.js';
import { defaults } from '../../../fs-custom/schema/engine.js';

export { SLOTS };
export const MAX_SECTIONS = 60;
const copy = (v) => JSON.parse(JSON.stringify(v));

export const inSlot = (sections, slot) => sections.filter((s) => s.slot === slot);
export const definition = (type) => (Object.hasOwn(sectionSchemas, type) ? sectionSchemas[type] : null);
/** What may be added here: allowed by the theme and by the section's own slots. */
export const available = (schema, slot) => Object.values(sectionSchemas).filter((d) => d.slots.includes(slot) && (!schema?.sections?.allowed || schema.sections.allowed.includes(d.type)));

export function newId(sections, type) {
  const used = new Set(sections.map((s) => s.id));
  let n = 1;
  while (used.has(`${type}-${n}`)) n += 1;
  return `${type}-${n}`;
}
export function add(sections, type, slot) {
  const def = definition(type);
  if (!def || !def.slots.includes(slot) || sections.length >= MAX_SECTIONS) return { sections, id: null };
  const id = newId(sections, type);
  return { id, sections: [...sections, { id, type, slot, hidden: false, settings: defaults(def) }] };
}
/** Ready pages with only the section types this theme allows; a page left with none is not offered. */
export const readyPages = (schema) => pageTemplates.map((page) => { const types = new Set(available(schema, page.slot).map((d) => d.type)); return { ...page, sections: page.sections.filter((s) => types.has(s.type)) }; }).filter((page) => page.sections.length);
/** Puts a ready page in its slot, after the sections there or in place of them. The same list comes back when it would pass the limit. */
export function usePage(sections, page, replace = false) {
  let out = replace ? sections.filter((s) => s.slot !== page.slot) : sections;
  if (out.length + page.sections.length > MAX_SECTIONS) return sections;
  for (const { type, settings } of page.sections) { const next = add(out, type, page.slot); out = patch(next.sections, next.id, { settings: { ...defaults(definition(type)), ...copy(settings || {}) } }); }
  return out;
}
/** Moves a section to `index` among the sections of its own slot. Other slots keep their order. */
export function moveTo(sections, id, index) {
  const item = sections.find((s) => s.id === id);
  if (!item) return sections;
  const mates = inSlot(sections, item.slot);
  const from = mates.indexOf(item);
  const to = Math.max(0, Math.min(mates.length - 1, index));
  if (from === to) return sections;
  mates.splice(from, 1);
  mates.splice(to, 0, item);
  let i = 0;
  return sections.map((s) => (s.slot === item.slot ? mates[i++] : s));
}
export const moveBy = (sections, id, step) => {
  const item = sections.find((s) => s.id === id);
  return item ? moveTo(sections, id, inSlot(sections, item.slot).indexOf(item) + step) : sections;
};
export const patch = (sections, id, change) => sections.map((s) => (s.id === id ? { ...s, ...change } : s));
export const toggleHidden = (sections, id) => sections.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s));
export const remove = (sections, id) => sections.filter((s) => s.id !== id);
export function duplicate(sections, id) {
  const at = sections.findIndex((s) => s.id === id);
  if (at < 0 || sections.length >= MAX_SECTIONS) return { sections, id: null };
  const twin = { ...copy(sections[at]), id: newId(sections, sections[at].type) };
  return { id: twin.id, sections: [...sections.slice(0, at + 1), twin, ...sections.slice(at + 1)] };
}
/** Index a dragged row would land on, from the pointer and the midpoints of the other rows. */
export const dropIndex = (y, midpoints) => midpoints.filter((m) => y > m).length;
