import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { loadConfig } from '../config.js';
import { checkUrl, createWebhookClient, isPublic } from '../lib/egress.js';

let server, port, hits = 0, handler = (_q, res) => res.end('ok');
before(async () => { server = http.createServer((q, res) => { hits++; handler(q, res); }); await new Promise((ok) => { server.listen(0, '127.0.0.1', ok); }); port = server.address().port; });
after(() => { server.closeAllConnections(); server.close(); });
const dnsOf = (...answers) => { const d = { calls: 0, lookup: async () => { const a = answers[Math.min(d.calls++, answers.length - 1)]; if (a instanceof Error) throw a; return a.map((address) => ({ address, family: address.includes(':') ? 6 : 4 })); } }; return d; };
const strict = (dns, o) => createWebhookClient({ production: true }, { dns, ...o }), dev = (dns, o) => createWebhookClient({ webhookAllowLoopback: true }, { dns, ...o });
const post = (client, url) => client.post(url, { headers: { 'content-type': 'application/json' }, body: '{}' });
const reason = (r) => (e) => { assert.equal(e.reason, r); return true; };

test('addresses: only the public internet', () => {
  for (const ip of ['0.0.0.0', '10.1.2.3', '100.64.0.1', '100.100.100.200', '127.0.0.1', '127.9.9.9', '168.63.129.16', '169.254.169.254', '172.16.0.1', '172.31.255.255', '192.0.0.192', '192.168.1.1', '198.18.0.1', '224.0.0.1', '255.255.255.255',
    '::', '::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '::7f00:1', '64:ff9b::a9fe:a9fe', 'fe80::1', 'fe80::1%eth0', 'fc00::1', 'fd00:ec2::254', 'ff02::1', '2001:db8::1', '2001::1', '2002:7f00:1::1', 'nonsense']) assert.equal(isPublic(ip), false, ip);
  for (const ip of ['1.1.1.1', '8.8.8.8', '172.32.0.1', '100.128.0.1', '2606:4700:4700::1111', '2a00:1450:4001::1']) assert.equal(isPublic(ip), true, ip);
});
test('URLs: every way of writing a private address, other schemes, ports and internal names', () => {
  for (const u of ['https://127.0.0.1/', 'https://2130706433/', 'https://0x7f000001/', 'https://0177.0.0.1/', 'https://127.1/', 'https://0/', 'https://[::1]/', 'https://[::ffff:127.0.0.1]/', 'https://[::ffff:a9fe:a9fe]/', 'https://[fd00:ec2::254]/', 'https://2852039166/latest/meta-data',
    'https://１２７.0.0.1/', 'https://localhost/', 'https://localhost./', 'https://a.localhost/', 'https://db/', 'https://metadata.google.internal/', 'https://printer.local/']) assert.throws(() => checkUrl(u), reason('blocked_address'), u);
  for (const u of ['http://example.com/', 'ftp://example.com/', 'file:///etc/passwd', 'gopher://example.com/']) assert.throws(() => checkUrl(u), reason('https_required'), u);
  for (const u of ['https://user:pw@example.com/', 'nope', '']) assert.throws(() => checkUrl(u), reason('invalid_url'), u);
  for (const u of ['https://example.com:22/', 'https://example.com:5432/']) assert.throws(() => checkUrl(u), reason('port_not_allowed'), u);
  assert.equal(checkUrl('https://example.com:8443/x?y=1').host, 'example.com');
});
test('names: one private address among several is enough to refuse', async () => {
  for (const a of [['127.0.0.1'], ['93.184.216.34', '10.0.0.5'], ['::1'], ['::ffff:169.254.169.254']]) await assert.rejects(post(strict(dnsOf(a)), 'https://hooks.example.com/'), (e) => reason('blocked_address')(e) && e.permanent);
  await assert.rejects(post(strict(dnsOf(new Error('ENOTFOUND'))), 'https://hooks.example.com/'), (e) => reason('dns_failed')(e) && !e.permanent);
  await strict(dnsOf(new Error('ENOTFOUND'))).check('https://not-yet.example.com/'); await assert.rejects(strict(dnsOf(['10.0.0.1'])).check('https://hooks.example.com/'), reason('blocked_address'));
});
test('DNS rebinding: one lookup per delivery, and the checked address is the one used', async () => {
  const flip = dnsOf(['93.184.216.34'], ['127.0.0.1']), c = strict(flip); await c.check('https://hooks.example.com/'); await assert.rejects(post(c, 'https://hooks.example.com/'), reason('blocked_address'), 'public when saved, private later');
  // `pinned.test` exists in no DNS: the request can only arrive if the connection uses the address from our single lookup.
  const dns = dnsOf(['127.0.0.1'], ['10.0.0.1']); let host; handler = (q, res) => { host = q.headers.host; res.end(); }; assert.equal((await post(dev(dns), `http://pinned.test:${port}/`)).status, 200); assert.equal(dns.calls, 1); assert.equal(host, `pinned.test:${port}`);
});
test('redirects are not followed; time and size are limited', async () => {
  hits = 0; handler = (_q, res) => { res.writeHead(302, { location: `http://127.0.0.1:${port}/again` }); res.end(); }; assert.equal((await post(dev(), `http://127.0.0.1:${port}/`)).status, 302); assert.equal(hits, 1);
  handler = () => {}; await assert.rejects(post(dev(null, { timeoutMs: 150 }), `http://127.0.0.1:${port}/`), reason('timeout'));
  await assert.rejects(post(dev({ lookup: () => new Promise(() => {}) }, { timeoutMs: 150 }), 'http://slow.test/'), reason('timeout'), 'DNS counts too');
  let written = 0; handler = (_q, res) => { res.writeHead(200); const more = () => { while (!res.destroyed && written < 50e6) { written += 65536; if (!res.write(Buffer.alloc(65536))) { res.once('drain', more); return; } } }; more(); };
  assert.equal((await post(dev(null, { maxBytes: 1000 }), `http://127.0.0.1:${port}/`)).status, 200); assert.ok(written < 50e6, `sent ${written}`);
  handler = (q) => q.socket.destroy(); await assert.rejects(post(dev(), `http://127.0.0.1:${port}/`), reason('connection_failed'));
});
test('loopback needs the flag, plain http stays local, and production refuses the flag', async () => {
  hits = 0; await assert.rejects(post(createWebhookClient({}, {}), `http://127.0.0.1:${port}/`)); await assert.rejects(post(createWebhookClient({ webhookAllowLoopback: true, production: true }, {}), `http://127.0.0.1:${port}/`)); assert.equal(hits, 0);
  await assert.rejects(post(dev(dnsOf(['93.184.216.34'])), 'http://public.test/'), reason('https_required')); await assert.rejects(post(dev(dnsOf(['10.0.0.1'])), 'https://lan.example.com/'), reason('blocked_address'));
  const env = { FS_ENV: 'production', FS_SECRET: 'x'.repeat(48), FS_ROOT_DOMAIN: 'shop.example', DATABASE_APP_URL: 'postgres://a:b@h/d' }; assert.equal(loadConfig(env).webhookAllowLoopback, false); assert.throws(() => loadConfig({ ...env, FS_WEBHOOK_ALLOW_LOOPBACK: '1' }), /FS_WEBHOOK_ALLOW_LOOPBACK/);
});
test('TLS: the certificate must match the name although the address is pinned', async (x) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-tls-')), f = (n) => path.join(dir, n);
  try { execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-keyout', f('k'), '-out', f('c'), '-subj', '/CN=good.test', '-addext', 'subjectAltName=DNS:good.test'], { stdio: 'ignore' }); } catch { x.skip('openssl is not installed'); return; }
  const cert = fs.readFileSync(f('c')), s = https.createServer({ key: fs.readFileSync(f('k')), cert }, (_q, res) => res.end()); await new Promise((ok) => { s.listen(0, '127.0.0.1', ok); });
  try {
    const u = (h) => `https://${h}:${s.address().port}/`, dns = dnsOf(['127.0.0.1']); assert.equal((await post(dev(dns, { tls: { ca: cert } }), u('good.test'))).status, 200);
    await assert.rejects(post(dev(dns, { tls: { ca: cert } }), u('other.test')), reason('tls_error')); await assert.rejects(post(dev(dns), u('good.test')), reason('tls_error'), 'self-signed');
  } finally { s.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
