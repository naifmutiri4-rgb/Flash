import sanitizeHtml from 'sanitize-html';
const OPTIONS = {
  allowedTags: ['p', 'br', 'hr', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'code'],
  allowedAttributes: { a: ['href', 'title', 'rel', 'target'], img: ['src', 'alt', 'width', 'height', 'loading'], th: ['scope', 'colspan'], td: ['colspan'] },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'], allowedSchemesByTag: { img: [] }, allowProtocolRelative: false,
  transformTags: { a: (tagName, a) => ({ tagName, attribs: { ...a, ...(/^https?:/i.test(a.href || '') ? { rel: 'noopener nofollow', target: '_blank' } : {}) } }) },
  exclusiveFilter: (f) => f.tag === 'img' && !/^\/(uploads|assets)\//.test(f.attribs.src || ''),
};
export const cleanHtml = (s) => sanitizeHtml(String(s ?? ''), OPTIONS);
export const cleanLocalisedHtml = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, cleanHtml(v)]));
