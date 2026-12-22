// Small HTTP client for set-up: *.localhost always goes to 127.0.0.1, without depending on the resolver or a proxy.
import http from 'node:http';
import { PORT, origin } from './env.js';

export class Client {
  constructor(host) { this.host = host; this.cookies = new Map(); this.csrf = ''; }

  request(method, path, body, headers = {}) {
    const raw = Buffer.isBuffer(body);
    const payload = body === undefined ? null : raw ? body : Buffer.from(JSON.stringify(body));
    return new Promise((resolve, reject) => {
      const req = http.request({
        host: '127.0.0.1', port: PORT, method, path,
        headers: {
          host: `${this.host}.localhost:${PORT}`, origin: origin(this.host), accept: 'application/json', 'user-agent': 'Mozilla/5.0 (quality set-up)',
          cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '), ...(this.csrf && { 'x-fs-csrf': this.csrf }),
          ...(payload && { 'content-type': raw ? 'application/octet-stream' : 'application/json', 'content-length': payload.length }), ...headers,
        },
      }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          for (const line of res.headers['set-cookie'] ?? []) { const [pair] = line.split(';'); const i = pair.indexOf('='); this.cookies.set(pair.slice(0, i), pair.slice(i + 1)); }
          const text = Buffer.concat(chunks).toString();
          let data = text;
          try { data = text ? JSON.parse(text) : null; } catch { /* a page or an image */ }
          if (res.statusCode >= 400) reject(new Error(`${method} ${this.host}${path} -> ${res.statusCode} ${text.slice(0, 600)}`));
          else resolve(data);
        });
      });
      req.on('error', reject);
      req.end(payload ?? undefined);
    });
  }
  get(path) { return this.request('GET', path); }
  post(path, body = {}, headers) { return this.request('POST', path, body, headers); }
  storageState() {
    return { cookies: [...this.cookies].map(([name, value]) => ({ name, value, domain: `${this.host}.localhost`, path: '/', expires: -1, httpOnly: true, secure: false, sameSite: 'Lax' })), origins: [] };
  }
}
/** Raw bytes of a public file (uploads). */
export const download = (host, path) => new Promise((resolve, reject) => {
  http.get({ host: '127.0.0.1', port: PORT, path, headers: { host: `${host}.localhost:${PORT}` } }, (res) => {
    const chunks = []; res.on('data', (c) => chunks.push(c)); res.on('end', () => resolve(Buffer.concat(chunks)));
  }).on('error', reject);
});
