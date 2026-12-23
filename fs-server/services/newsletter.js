import { domainToASCII } from 'node:url';
import { NEWSLETTER_CONSENT_VERSION } from '../../fs-core/fs-sdk.js';
import { originFor, storeHost } from '../config.js';
import { invalid, notFound } from '../lib/errors.js';
import { check, paging, UUID, v } from '../lib/validate.js';
import { ipKey } from './ratelimit.js';

/** Every wording people have agreed to. Changing the text means a new version; old ones stay here, because pages already open still send them. */
export const CONSENT_VERSIONS = [NEWSLETTER_CONSENT_VERSION];
const PURPOSE = 'newsletter-unsubscribe', LINK_YEARS = 10;
const ADDRESS = /^[^\s\p{C}@<>()[\]\\,;:"]{1,64}@((?:[a-z0-9-]{1,63}\.)+[a-z0-9-]{2,63})$/u;

/** One spelling per address, or null. The domain is stored in its ASCII form. */
export function normalizeEmail(value) {
  const s = value.normalize('NFKC').trim().toLowerCase(), at = s.lastIndexOf('@');
  const email = `${s.slice(0, Math.max(at, 0))}@${domainToASCII(s.slice(at + 1))}`;
  return at > 0 && email.length <= 254 && ADDRESS.test(email) ? email : null;
}
const like = (s) => `%${String(s).slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;

export function createNewsletterService({ db, vault, audit, limit, config }) {
  const primaryHost = async (c) => {
    const { rows: [r] } = await c.query("SELECT s.slug, (SELECT domain FROM store_domains WHERE status = 'verified' ORDER BY verified_at, domain LIMIT 1) AS domain FROM stores s");
    return r.domain ?? storeHost(config, r.slug);
  };
  /** Names the row, not the address: the link shows nobody's email. */
  const tokenFor = (storeId, r) => vault.sign(PURPOSE, { s: storeId, i: r.id, exp: +new Date(r.subscribed_at) + LINK_YEARS * 365 * 86400e3 });
  const readToken = (storeId, token) => { const p = vault.verify(PURPOSE, token); return p?.s === storeId && UUID.test(p.i) ? p.i : null; };
  const out = (storeId, origin) => (r) => ({ id: r.id, email: r.email, status: r.unsubscribed_at ? 'unsubscribed' : 'subscribed', locale: r.locale, consentVersion: r.consent_version, subscribedAt: r.subscribed_at, unsubscribedAt: r.unsubscribed_at,
    unsubscribeUrl: `${origin}/newsletter/unsubscribe?token=${encodeURIComponent(tokenFor(storeId, r))}` });

  return {
    /** The answer never depends on what is stored. An address already on the list keeps its first consent; one that left starts again with this one. */
    async subscribe(storeId, body, { ip, locale }) {
      await limit([['newsletter', `${storeId}|${ipKey(ip)}`, 20, 3600]]);
      const b = check({ email: v.str({ min: 1, max: 320 }), consentVersion: v.oneOf(CONSENT_VERSIONS) }, body);
      const email = normalizeEmail(b.email);
      if (!email) throw invalid({ email: 'Enter a valid email address.' });
      await db.withStore(storeId, (c) => c.query(`INSERT INTO newsletter_subscribers AS n (store_id, email, locale, consent_version) VALUES ($1, $2, $3, $4)
        ON CONFLICT (store_id, email) DO UPDATE SET locale = excluded.locale, consent_version = excluded.consent_version, subscribed_at = now(), unsubscribed_at = NULL
        WHERE n.unsubscribed_at IS NOT NULL`, [storeId, email, locale, b.consentVersion]));
      return { ok: true };
    },
    validToken: (storeId, token) => Boolean(readToken(storeId, token)),
    /** @returns false only for a link this store did not sign. Repeating it, or a row deleted since, is not an error. */
    async unsubscribe(storeId, token) {
      const id = readToken(storeId, token);
      if (!id) return false;
      await db.withStore(storeId, async (c) => {
        const { rowCount } = await c.query('UPDATE newsletter_subscribers SET unsubscribed_at = now() WHERE id = $1 AND unsubscribed_at IS NULL', [id]);
        if (rowCount) await audit(c, { name: 'subscriber' }, 'newsletter.unsubscribe', 'newsletter', id, null, { status: 'unsubscribed' });
      });
      return true;
    },
    admin: {
      list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
        const { page, pageSize, offset } = paging(query, { size: 20 });
        const args = [query.q ? like(query.q) : null, ['subscribed', 'unsubscribed'].includes(query.status) ? query.status === 'subscribed' : null];
        const where = '($1::text IS NULL OR email ILIKE $1) AND ($2::boolean IS NULL OR (unsubscribed_at IS NULL) = $2)';
        const total = (await c.query(`SELECT count(*) AS n FROM newsletter_subscribers WHERE ${where}`, args)).rows[0].n;
        const { rows } = await c.query(`SELECT * FROM newsletter_subscribers WHERE ${where} ORDER BY subscribed_at DESC, id LIMIT ${pageSize} OFFSET ${offset}`, args);
        return { items: rows.map(out(storeId, originFor(config, await primaryHost(c)))), page, pageSize, total };
      }),
      /** Erases the address. The audit entry has the row id only, because that log cannot be erased. */
      remove: (storeId, id, actor) => db.withStore(storeId, async (c) => {
        const { rows: [r] } = await c.query('DELETE FROM newsletter_subscribers WHERE id = $1 RETURNING unsubscribed_at', [id]);
        if (!r) throw notFound('Subscriber not found.');
        await audit(c, actor, 'newsletter.delete', 'newsletter', id, { status: r.unsubscribed_at ? 'unsubscribed' : 'subscribed' }, null);
      }, { userId: actor?.id }),
    },
  };
}
