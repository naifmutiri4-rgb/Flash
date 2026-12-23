// A page opened from the library wears the scheme and the system picked there.
import { start } from '../kit.js';
const root = document.documentElement;
const wear = (d) => { for (const k of ['fsScheme', 'oSystem', 'oPalette']) if (d?.[k]) root.dataset[k] = d[k]; else delete root.dataset[k]; };
if (parent !== self) {
  addEventListener('message', (e) => { if (e.source === parent) wear(e.data); });
  parent.postMessage('ready', '*');
}
start();
