// A still page: it wears what the theme screen has just saved, and its links and forms lead nowhere.
const look = await globalThis.parent?.demoLook?.().catch(() => '');
if (look) document.head.append(Object.assign(document.createElement('style'), { textContent: look }));
for (const kind of ['click', 'submit']) document.addEventListener(kind, (e) => { if (kind === 'submit' || e.target.closest('a[href]:not([href^="#"]), button')) e.preventDefault(); }, true);
