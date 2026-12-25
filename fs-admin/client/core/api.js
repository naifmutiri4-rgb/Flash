export class ApiError extends Error {
  constructor(status, code, message, fields, body) { super(message || code); this.status = status; this.code = code; this.fields = normalizeFields(fields); this.body = body; }
}
/** Accepts {id: message}, nested {tax:{rateBps: message}}, [{field,message}] or ['id']; returns flat {path: message}. */
export function normalizeFields(fields) {
  if (!fields) return {};
  if (Array.isArray(fields)) return Object.fromEntries(fields.map((f) => (typeof f === 'string' ? [f, ''] : [f.field ?? f.path ?? f.id, f.message ?? f.code ?? ''])));
  const out = {};
  const walk = (o, at) => {
    for (const [k, m] of Object.entries(o)) {
      const path = at ? `${at}.${k}` : k;
      if (m && typeof m === 'object' && !Array.isArray(m) && typeof m.message !== 'string') walk(m, path);
      else out[path] = typeof m === 'string' ? m : Array.isArray(m) ? m.join(' ') : m?.message ?? '';
    }
  };
  walk(fields, '');
  return out;
}
export const newKey = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));

export function createApi({ fetchImpl = (...a) => fetch(...a), base = '/api/admin/v1', onUnauthorized = () => {}, onPasswordRequired = async () => false } = {}) {
  let csrf = '';
  async function send(method, path, { query, body, raw, headers = {}, key, signal } = {}, retried = false, confirmed = false) {
    const qs = new URLSearchParams(Object.entries(query || {}).filter(([, v]) => v !== '' && v != null));
    const init = { method, credentials: 'same-origin', signal, headers: { accept: 'application/json', ...headers } };
    if (method !== 'GET') init.headers['x-fs-csrf'] = csrf;
    if (key) init.headers['idempotency-key'] = key;
    if (raw !== undefined) init.body = raw;
    else if (body !== undefined) { init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(body); }
    let res;
    try { res = await fetchImpl(`${base}/${path}${String(qs) ? `?${qs}` : ''}`, init); } catch (e) {
      if (e.name === 'AbortError') throw e;
      throw new ApiError(0, 'NETWORK', '');
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body: handled by status below */ }
    if (res.ok) return data;
    const err = data?.error || {};
    // The token rotates at login; refresh it once instead of failing the merchant's save.
    if (res.status === 403 && /CSRF/.test(err.code || '') && !retried) {
      const s = await send('GET', 'session').catch(() => null);
      if (s?.csrf) { csrf = s.csrf; return send(method, path, { query, body, raw, headers, key, signal }, true, confirmed); }
    }
    // A few actions ask for the password again. Once it is typed, the same request goes out a second time; cancelling leaves the error.
    if (err.code === 'PASSWORD_REQUIRED' && !confirmed && await onPasswordRequired()) return send(method, path, { query, body, raw, headers, key, signal }, retried, true);
    if (res.status === 401 && !path.startsWith('auth/') && path !== 'session') onUnauthorized();
    throw new ApiError(res.status, err.code || `HTTP_${res.status}`, err.message, err.fields, data);
  }
  return {
    setCsrf(v) { csrf = v || ''; },
    get: (path, query, opt) => send('GET', path, { query, ...opt }),
    post: (path, body = {}, opt) => send('POST', path, { body, ...opt }),
    patch: (path, body, opt) => send('PATCH', path, { body, ...opt }),
    put: (path, body, opt) => send('PUT', path, { body, ...opt }),
    delete: (path, opt) => send('DELETE', path, opt),
    upload: (path, file, type) => send('POST', path, { raw: file, headers: { 'content-type': type || file.type || 'application/octet-stream', 'x-file-name': encodeURIComponent(file.name || 'file') } })
  };
}
