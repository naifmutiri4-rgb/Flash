import { t } from '../core/i18n.js';
import { button } from '../core/ui.js';
import { toast, announce } from '../core/overlay.js';

export const copyBtn = (value, label) => button(`${t('action.copy')} — ${label}`, { icon: 'copy', iconOnly: true, kind: 'quiet', onClick: async () => {
  try { await navigator.clipboard.writeText(value); toast(t('state.copied')); } catch { toast(t('state.copyFailed'), 'danger'); announce(t('state.copyFailed')); }
} });
