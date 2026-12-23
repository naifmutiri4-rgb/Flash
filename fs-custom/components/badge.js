import { inline, resolveState } from '../shared/kit.js';

/** badge({ label, tone: 'secondary'|'primary'|'neutral' or a state: 'success'|'warning'|'danger'|'draft', live?: still waiting for someone }) */
export function badge(props = {}) {
  const { label, tone = 'secondary', live = false } = props;
  return inline({ block: 'fs-badge', mods: [tone, live && 'live'], state: resolveState(props, !label), ready: () => label });
}
