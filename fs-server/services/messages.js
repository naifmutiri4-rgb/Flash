import { invalid, notFound } from '../lib/errors.js';
import { normalizePhone } from '../lib/phone.js';
import { check, paging, v } from '../lib/validate.js';
import { normalizeEmail } from './newsletter.js';
import { ipKey } from './ratelimit.js';

/** Hidden from people; programs that fill in every field fill it in too. The name matches nothing that browsers complete by themselves. */
export const HONEYPOT = 'subject_ref';
const line = (s) => s.replace(/\p{C}+/gu, ' ').replace(/\s+/g, ' ').trim();
const text = (s) => s.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').trim();
const like = (s) => `%${String(s).slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;
const out = (r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone, topic: r.topic, message: r.body, locale: r.locale, read: Boolean(r.read_at), readAt: r.read_at, createdAt: r.created_at });
const shape = { name: v.str({ min: 1, max: 120 }), email: v.opt(v.str({ max: 320 }), ''), phone: v.opt(v.str({ max: 32 }), ''), topic: v.opt(v.str({ max: 120 }), ''), message: v.str({ min: 1, max: 4000 }) };

export function createMessagesService({ db, audit, limit }) {
  return {
    /** The same answer for a stored message, a repeated one and a robot's. */
    async send(store, body, { ip, locale }) {
      await limit([['message', `${store.id}|${ipKey(ip)}`, 10, 3600]]);
      const clean = body && typeof body === 'object' ? { ...body, ...(typeof body.message === 'string' ? { message: text(body.message) } : {}), ...(typeof body.name === 'string' ? { name: line(body.name) } : {}) } : body;
      if (clean?.[HONEYPOT]) return { ok: true };
      const b = check(shape, clean), errors = {};
      const email = b.email ? normalizeEmail(b.email) : null, phone = b.phone ? normalizePhone(b.phone, store.country) : null;
      if (b.email && !email) errors.email = 'Enter a valid email address.';
      if (b.phone && !phone) errors.phone = 'Enter a valid phone number.';
      if (!b.email && !b.phone) errors.email = 'Enter an email or a phone number.';
      if (Object.keys(errors).length) throw invalid(errors);
      // A form sent twice in a row (double click, page reload) is one message.
      await db.withStore(store.id, (c) => c.query(`INSERT INTO store_messages (store_id, name, email, phone, topic, body, locale) SELECT $1::uuid, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text
        WHERE NOT EXISTS (SELECT 1 FROM store_messages WHERE created_at > now() - interval '10 minutes' AND name = $2 AND body = $6 AND topic = $5 AND email IS NOT DISTINCT FROM $3 AND phone IS NOT DISTINCT FROM $4)`,
      [store.id, b.name, email, phone, line(b.topic), b.message, locale]));
      return { ok: true };
    },
    admin: {
      list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
        const { page, pageSize, offset } = paging(query, { size: 20 });
        const args = [query.q ? like(query.q) : null, ['read', 'unread'].includes(query.status) ? query.status === 'read' : null];
        const where = '($1::text IS NULL OR name ILIKE $1 OR email ILIKE $1 OR phone LIKE $1 OR topic ILIKE $1 OR body ILIKE $1) AND ($2::boolean IS NULL OR (read_at IS NOT NULL) = $2)';
        const { rows: [n] } = await c.query(`SELECT (SELECT count(*) FROM store_messages WHERE ${where}) AS total, (SELECT count(*) FROM store_messages WHERE read_at IS NULL) AS unread`, args);
        const { rows } = await c.query(`SELECT * FROM store_messages WHERE ${where} ORDER BY created_at DESC, id LIMIT ${pageSize} OFFSET ${offset}`, args);
        return { items: rows.map(out), page, pageSize, total: n.total, unread: n.unread };
      }),
      update: (storeId, id, body) => db.withStore(storeId, async (c) => {
        const { read } = check({ read: v.bool() }, body);
        const { rows: [r] } = await c.query('UPDATE store_messages SET read_at = CASE WHEN $2 THEN coalesce(read_at, now()) END WHERE id = $1 RETURNING *', [id, read]);
        if (!r) throw notFound('Message not found.');
        return out(r);
      }),
      /** The audit entry has the row id only, because that log cannot be erased. */
      remove: (storeId, id, actor) => db.withStore(storeId, async (c) => {
        const { rows: [r] } = await c.query('DELETE FROM store_messages WHERE id = $1 RETURNING read_at', [id]);
        if (!r) throw notFound('Message not found.');
        await audit(c, actor, 'message.delete', 'store_message', id, { read: Boolean(r.read_at) }, null);
      }, { userId: actor?.id }),
    },
  };
}
