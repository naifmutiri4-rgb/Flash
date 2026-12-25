// Colour scheme of this browser: 'system', 'light' or 'dark'. Imports nothing, so the platform's public page can load it too:
//   <select data-fs-scheme-select aria-label="…"><option value="system|light|dark">…</select>
//   <script type="module" src="/assets/fs-admin/client/scheme.js"></script>
// The cookie lets the server put data-fs-scheme on <html> before the first paint.
export const SCHEMES = ['system', 'light', 'dark'];
const root = () => document.documentElement;
export const getScheme = () => root().dataset.fsScheme || 'system';

export function setScheme(scheme) {
  const own = scheme === 'light' || scheme === 'dark';
  if (own) root().dataset.fsScheme = scheme; else delete root().dataset.fsScheme;
  // Two theme-color tags, light then dark; the media attribute picks one, as the server does.
  document.querySelectorAll('meta[name="theme-color"][media]').forEach((m, i) => { const mine = SCHEMES[i + 1]; m.media = own ? (mine === scheme ? 'all' : 'not all') : `(prefers-color-scheme: ${mine})`; });
  globalThis.demoCookie = `fs_admin_scheme=${own ? scheme : ''}; Path=/; Max-Age=${own ? 31536000 : 0}; SameSite=Lax${demoLocation.protocol === 'https:' ? '; Secure' : ''}`;
}

/** Ties a <select> to the scheme. `onChange` redraws anything beside it. */
export function bindScheme(select, onChange) {
  select.value = getScheme();
  select.addEventListener('change', () => { setScheme(select.value); onChange?.(select.value); });
}
if (typeof document === 'object') for (const s of document.querySelectorAll('select[data-fs-scheme-select]')) bindScheme(s);
