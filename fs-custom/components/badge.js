import { inline, resolveState } from '../shared/kit.js';

/** badge({ label, tone: 'secondary'|'primary'|'neutral'|'success'|'danger' }) */
export function badge(props = {}) {
  const { label, tone = 'secondary' } = props;
  return inline({ block: 'fs-badge', mods: [tone], state: resolveState(props, !label), ready: () => label });
}
