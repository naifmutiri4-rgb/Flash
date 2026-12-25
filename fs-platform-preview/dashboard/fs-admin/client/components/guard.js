import { h } from '../core/dom.js';
import { t, ltr } from '../core/i18n.js';
import { badge } from '../core/ui.js';

const rows = (list, tone) => list.map((e) => h('li', { class: `fs-admin-guard-log__entry fs-admin-guard-log__entry--${tone}` },
  typeof e === 'string' ? e : [e.code && h('code', { class: 'fs-admin-guard-log__code', dir: 'ltr' }, e.code), e.file && ltr(`${e.file}${e.line ? `:${e.line}` : ''}`), h('span', { dir: 'auto' }, e.message)]));

/** Result of the theme guard: status, fingerprint, and each finding with its file and line. */
export function guardResult(report, hash) {
  if (!report || (report.ok === undefined && !report.errors && !report.warnings)) return hash ? h('p', { class: 'fs-admin-guard-log__hash' }, 'SHA-256 ', ltr(hash)) : null;
  const errors = report.errors || [];
  const warnings = report.warnings || [];
  const ok = report.ok ?? errors.length === 0;
  return h('div', { class: 'fs-admin-guard-log' }, h('p', { class: 'fs-admin-guard-log__summary' }, badge(ok ? 'passed' : 'failed'), ' ', t('guard.counts', { errors: errors.length, warnings: warnings.length })),
    errors.length + warnings.length > 0 && h('ul', { class: 'fs-admin-guard-log__entries' }, rows(errors, 'error'), rows(warnings, 'warning')),
    (hash || report.hash) && h('p', { class: 'fs-admin-guard-log__hash' }, 'SHA-256 ', ltr(hash || report.hash)));
}

/** The upload endpoint reports findings as {"styles.css:12#1": "CODE: message"}. */
export const parseFindings = (fields) => Object.entries(fields || {}).map(([at, text]) => {
  const where = /^(.*?)(?::(\d+))?(?:#\d+)?$/.exec(at);
  const what = /^([A-Z][A-Z0-9_]+): (.*)$/s.exec(text);
  return { file: where[1] === 'package' ? null : where[1], line: where[2], code: what?.[1], message: what?.[2] ?? text };
});
