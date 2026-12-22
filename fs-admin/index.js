// Admin host page handler: one static HTML shell for every GET page. All data comes from /api/admin/v1.
const TEXT = {
  ar: { title: 'لوحة إدارة المتجر', noscript: 'لوحة الإدارة تحتاج إلى تفعيل JavaScript في المتصفح.', loading: 'جارٍ تحميل لوحة الإدارة', skip: 'تخطَّ إلى المحتوى' },
  en: { title: 'Store admin', noscript: 'The admin needs JavaScript enabled in your browser.', loading: 'Loading the admin', skip: 'Skip to content' }
};
const STYLES = ['base', 'layout', 'data', 'forms', 'studio'];

/** Language: explicit cookie, then Accept-Language, then Arabic. */
export function pickLang(headers = {}) {
  const cookie = /(?:^|;\s*)fs_admin_lang=(ar|en)(?:;|$)/.exec(headers.cookie || '');
  if (cookie) return cookie[1];
  const first = String(headers['accept-language'] || '').toLowerCase().split(',').map((s) => s.trim().slice(0, 2)).find((l) => l === 'ar' || l === 'en');
  return first || 'ar';
}

/**
 * Only the store preview may be framed, and only from a subdomain of the platform root.
 * The Host header is untrusted, so the port is accepted only as digits.
 */
export function adminCsp(headers = {}, env = process.env) {
  const root = /^[a-z0-9.-]+$/i.test(env.FS_ROOT_DOMAIN || '') ? env.FS_ROOT_DOMAIN : 'localhost';
  const port = /:(\d{1,5})$/.exec(headers.host || '');
  const secure = env.FS_ENV === 'production';
  const stores = `${secure ? 'https' : 'http'}://*.${root}${port ? `:${port[1]}` : ''}`;
  return ["default-src 'none'", "script-src 'self'", "style-src 'self'", `img-src 'self' data: blob: ${stores}`, "font-src 'self'",
    "connect-src 'self'", `frame-src ${stores}`, "form-action 'self'", "base-uri 'none'", "frame-ancestors 'none'"].join('; ');
}

export async function handleAdminPage(req) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    return { status: 405, headers: { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' }, body: 'Method Not Allowed' };
  }
  const lang = pickLang(req.headers);
  const x = TEXT[lang];
  const body = `<!doctype html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="same-origin">
<title>${x.title}</title>
<link rel="icon" href="/assets/fs-admin/styles/icon.svg" type="image/svg+xml">
${STYLES.map((s) => `<link rel="stylesheet" href="/assets/fs-admin/styles/${s}.css">`).join('\n')}
<link rel="modulepreload" href="/assets/fs-admin/client/main.js">
<script type="module" src="/assets/fs-admin/client/main.js"></script>
</head>
<body>
<a class="fs-admin-app__skip" href="#fs-admin-main">${x.skip}</a>
<div class="fs-admin-app" id="fs-admin-app" data-fs-state="loading"><p class="fs-admin-app__boot" role="status">${x.loading}</p></div>
<noscript><p class="fs-admin-app__boot">${x.noscript}</p></noscript>
</body>
</html>
`;
  return {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', vary: 'Cookie, Accept-Language', 'content-security-policy': adminCsp(req.headers),
      'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin'
    },
    body
  };
}
