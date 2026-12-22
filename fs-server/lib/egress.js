// Requests to addresses that merchants type in. The server must never be talked into calling its own network (SSRF):
// https only, the name is resolved once, every address it has must be public, and the connection goes to exactly the address that was checked.
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { DeliveryError } from './retry.js';

const V4 = [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3], ['168.63.129.16', 32]];   // the last one is Azure's metadata host
// IPv6 is the other way round: only global unicast is public, which leaves out ::1, mapped and NAT64 IPv4, link-local and private ranges. These are the exceptions inside it.
const V6 = [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]];
const blocked = new net.BlockList(), global6 = new net.BlockList(), loopback = new net.BlockList();
for (const [a, n] of V4) blocked.addSubnet(a, n, 'ipv4');
for (const [a, n] of V6) blocked.addSubnet(a, n, 'ipv6');
global6.addSubnet('2000::', 3, 'ipv6');
loopback.addSubnet('127.0.0.0', 8, 'ipv4'); loopback.addAddress('::1', 'ipv6');

const isLoopback = (ip) => !ip.includes('%') && net.isIP(ip) !== 0 && loopback.check(ip, net.isIPv6(ip) ? 'ipv6' : 'ipv4');
export function isPublic(ip) {
  if (ip.includes('%')) return false;   // a zone id only makes sense for local addresses
  if (net.isIPv4(ip)) return !blocked.check(ip, 'ipv4');
  return net.isIPv6(ip) && global6.check(ip, 'ipv6') && !blocked.check(ip, 'ipv6');
}

/** What can be known without DNS. new URL() has already turned decimal, octal, hex and short IPv4 forms into dotted ones. */
export function checkUrl(raw, { allowLoopback = false } = {}) {
  const bad = (reason) => { throw new DeliveryError(reason, { permanent: true }); };
  let u; try { u = new URL(raw); } catch { bad('invalid_url'); }
  if (u.username || u.password) bad('invalid_url');
  const host = u.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase(), ip = net.isIP(host);
  const local = allowLoopback && (ip ? isLoopback(host) : host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.test'));
  if (u.protocol !== 'https:' && !(local && u.protocol === 'http:')) bad('https_required');
  if (!local) {
    if (!['', '443', '8443'].includes(u.port)) bad('port_not_allowed');
    if (ip ? !isPublic(host) : !host.includes('.') || /\.(localhost|local|internal|intranet|lan|home|corp|test|arpa)$/.test(host)) bad('blocked_address');
  }
  return { url: u, host, ip };
}

export function createWebhookClient(config, { dns, timeoutMs = 10000, maxBytes = 16384, tls = {} } = {}) {
  const allowLoopback = config.webhookAllowLoopback === true && !config.production;
  const allowed = (ip) => isPublic(ip) || (allowLoopback && isLoopback(ip));
  const within = (signal, p) => Promise.race([p, new Promise((_, no) => { signal.addEventListener('abort', () => no(new DeliveryError('timeout')), { once: true }); })]);

  /** One lookup, one answer: the address returned here is the one that gets connected to, so a name that changes in between (DNS rebinding) gains nothing. */
  async function resolve(raw, signal) {
    const { url, host, ip } = checkUrl(raw, { allowLoopback });
    let list = [{ address: host, family: ip }];
    if (!ip) {
      try { list = await within(signal, dns.lookup(host, { all: true, verbatim: true })); } catch (e) { throw e instanceof DeliveryError ? e : new DeliveryError('dns_failed'); }
      if (!list.length) throw new DeliveryError('dns_failed');
    }
    if (!list.every((a) => allowed(a.address))) throw new DeliveryError('blocked_address', { permanent: true });
    if (url.protocol === 'http:' && !isLoopback(list[0].address)) throw new DeliveryError('https_required', { permanent: true });
    return { url, address: list[0].address, family: net.isIP(list[0].address) };
  }

  return {
    /** For the form: refuses what can never work. A name that does not resolve yet is accepted; every delivery checks again. */
    async check(raw) {
      try { await resolve(raw, AbortSignal.timeout(3000)); } catch (e) { if (e.permanent) throw e; }
    },
    /** Resolves with the status and Retry-After header. The answer's body is read up to a limit and thrown away. */
    async post(raw, { headers, body }) {
      const signal = AbortSignal.timeout(timeoutMs);   // for everything together: DNS, TLS, request and answer
      const { url, address, family } = await resolve(raw, signal);
      return new Promise((ok, fail) => {
        const secure = url.protocol === 'https:';
        const req = (secure ? https : http).request(url, { ...(secure ? tls : {}), method: 'POST', agent: false, signal, maxHeaderSize: 16384,
          headers: { ...headers, 'content-length': Buffer.byteLength(body), connection: 'close' },
          lookup: (_name, o, cb) => (o.all ? cb(null, [{ address, family }]) : cb(null, address, family)) }, (res) => {
          const done = () => { res.destroy(); ok({ status: res.statusCode, retryAfter: res.headers['retry-after'] ?? null }); };
          let size = 0;
          res.on('data', (d) => { size += d.length; if (size > maxBytes) done(); });
          for (const e of ['end', 'error', 'close']) res.on(e, done);
        });
        req.on('error', (e) => fail(new DeliveryError(signal.aborted ? 'timeout' : /CERT|TLS|SSL|SIGNATURE|ISSUER|EPROTO/.test(e.code || '') ? 'tls_error' : 'connection_failed')));
        req.on('close', () => fail(new DeliveryError('connection_failed')));   // e.g. a protocol upgrade; does nothing after an answer
        req.end(body);
      });
    },
  };
}
