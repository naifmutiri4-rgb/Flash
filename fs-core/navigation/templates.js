/** Ready templates of the header and the footer, picked under the theme settings group "templates". "theme" keeps the drawing every store starts with. */
const TEMPLATES = {
  header_template: ['line', 'centered', 'pill', 'brand', 'capsule'],
  footer_template: ['name', 'brand', 'raised', 'centered', 'ticket', 'bar'],
};

/** Class names for a chosen template, or an empty string. They only move and colour the same markup. */
export function templateClass(ctx, field, block) {
  const value = ctx?.theme?.settings?.[field];
  return TEMPLATES[field]?.includes(value) ? `${block}--look ${block}--tpl-${value}` : '';
}
