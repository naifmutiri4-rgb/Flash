export const FS_CONTRACT_VERSION = '1.0.0';

const parse = (v) => /^(\d+)\.(\d+)\.(\d+)$/.exec(String(v).trim())?.slice(1).map(Number) ?? null;
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** Supports exact, ^ and ~ ranges, which is everything a theme manifest may use. */
export function satisfies(version, range) {
  const match = /^([\^~]?)(\d+\.\d+\.\d+)$/.exec(String(range ?? '').trim());
  const have = parse(version);
  if (!match || !have) return false;
  const want = parse(match[2]);
  if (compare(have, want) < 0) return false;
  if (!match[1]) return compare(have, want) === 0;
  if (match[1] === '~') return have[0] === want[0] && have[1] === want[1];
  if (want[0] > 0) return have[0] === want[0];
  return have[0] === 0 && have[1] === want[1] && (want[1] > 0 || have[2] === want[2]);
}

/** Read the server's page data from <script type="application/json" id="fs-data">. */
export function readPageData(doc = document, id = 'fs-data') {
  const node = doc.getElementById(id);
  if (!node) return {};
  try { return JSON.parse(node.textContent) ?? {}; } catch { return {}; }
}

/**
 * Check the active theme against the core contract and announce it. An incompatible theme is detached
 * from the root, which leaves the neutral core look: the store keeps selling.
 */
export function loadTheme({ fs, data, root, doc = globalThis.document } = {}) {
  const page = data ?? readPageData(doc);
  const theme = page.theme ?? null;
  const element = root ?? doc?.getElementById('fs-app') ?? null;
  if (!theme?.id) {
    fs.event.emit('fs:theme:applied', { theme: null, compatible: true });
    return { theme: null, compatible: true };
  }
  const compatible = theme.contract === undefined || satisfies(FS_CONTRACT_VERSION, theme.contract);
  if (!compatible) {
    element?.removeAttribute('data-fs-theme');
    fs.event.emit('fs:error', { source: 'theme', error: new Error(`Theme ${theme.id} needs contract ${theme.contract}; core provides ${FS_CONTRACT_VERSION}`) });
  } else if (element && element.getAttribute('data-fs-theme') !== theme.id) {
    element.setAttribute('data-fs-theme', theme.id);
  }
  fs.config.theme = { id: theme.id, version: theme.version, settings: theme.settings ?? {} };
  fs.event.emit('fs:theme:applied', { theme: fs.config.theme, compatible });
  return { theme: fs.config.theme, compatible };
}
