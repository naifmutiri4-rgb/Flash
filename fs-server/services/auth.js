import crypto from 'node:crypto';
import { check, v } from '../lib/validate.js';
import { ApiError, badRequest, conflict, invalid, notFound, unauthorized } from '../lib/errors.js';
import { hashPassword, randomToken, safeEqual, sha256, verifyPassword } from '../lib/crypto.js';
import { normalizePhone } from '../lib/phone.js';
import { mergeGuestCart } from './cart.js';
import { readStore } from './store.js';

const OTP_TTL = 300, OTP_ATTEMPTS = 5, SESSION_DAYS = 30, ADMIN_HOURS = 12;
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createAuthService({ db, audit, config, vault, sms, limit, log }) {
  const csrfFor = (sessionId) => vault.hmac('csrf', sessionId).toString('base64url');
  const customerOut = (r) => ({ id: r.customer_id ?? r.id, name: r.name, phone: r.phone, email: r.email });
  const otpHash = (id, code) => vault.hmac('otp', `${id}:${code}`);

  async function newSession(c, storeId, { customerId = null, currency = null, locale = null } = {}) {
    const token = randomToken();
    const { rows: [s] } = await c.query(`INSERT INTO sessions (store_id, token_hash, customer_id, currency, locale, expires_at) VALUES ($1,$2,$3,$4,$5, now() + interval '${SESSION_DAYS} days') RETURNING *`,
      [storeId, sha256(token), customerId, currency, locale]);
    return { token, row: s };
  }
  const sessionOut = (s, customer) => ({ id: s.id, customerId: s.customer_id, customer, currency: s.currency, locale: s.locale, csrf: csrfFor(s.id) });

  return {
    csrfFor,
    checkCsrf: (session, token) => Boolean(session && typeof token === 'string' && safeEqual(token, csrfFor(session.sessionId || session.id))),

    // ------------------------------------------------------------ customers
    async loadSession(storeId, token) {
      if (!token || token.length > 100) return null;
      return db.withStore(storeId, async (c) => {
        const { rows: [s] } = await c.query('SELECT s.*, k.name, k.phone, k.email FROM sessions s LEFT JOIN customers k ON k.store_id = s.store_id AND k.id = s.customer_id WHERE s.token_hash = $1 AND s.expires_at > now()', [sha256(token)]);
        if (!s) return null;
        if (Date.now() - new Date(s.last_seen_at) > 3600e3) await c.query(`UPDATE sessions SET last_seen_at = now(), expires_at = now() + interval '${SESSION_DAYS} days' WHERE id = $1`, [s.id]);
        return sessionOut(s, s.customer_id ? customerOut(s) : null);
      });
    },
    createGuest: (storeId) => db.withStore(storeId, async (c) => { const { token, row } = await newSession(c, storeId); return { token, session: sessionOut(row, null) }; }),

    async requestOtp(storeId, session, body, { ip, locale }) {
      const { phone: raw } = check({ phone: v.str({ min: 5, max: 32 }) }, body);
      const store = await db.withStore(storeId, (c) => readStore(c, storeId));
      const phone = normalizePhone(raw, store.country);
      if (!phone) throw invalid({ phone: 'Enter a valid mobile number.' });
      if (!sms.enabled) throw new ApiError(503, 'SMS_NOT_CONFIGURED', 'Sign-in is unavailable: no SMS provider is configured.');
      await limit([['otp-ip', `${storeId}|${ip}`, 20, 3600], ['otp-phone', `${storeId}|${phone}`, 3, 600], ['otp-phone-day', `${storeId}|${phone}`, 10, 86400], ['otp-phone-all', phone, 20, 86400], ['otp-store', storeId, 500, 3600]]);
      const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
      const id = crypto.randomUUID();
      await db.withStore(storeId, (c) => c.query(`INSERT INTO otp_challenges (store_id, id, session_id, phone, code_hash, expires_at) VALUES ($1,$2,$3,$4,$5, now() + interval '${OTP_TTL} seconds')`, [storeId, id, session.id, phone, otpHash(id, code)]));
      try { await sms.send({ to: phone, text: locale === 'en' ? `${store.name}: your code is ${code}. Do not share it.` : `${store.name}: رمز الدخول ${code}. لا تشاركه مع أحد.` }); }
      catch (e) { log.error('sms delivery failed', { provider: sms.name, reason: e.message }); throw new ApiError(502, 'SMS_FAILED', 'The code could not be sent. Please try again.'); }
      // The same body whether or not the number already has an account.
      return { challengeId: id, expiresIn: OTP_TTL, ...(config.production ? {} : { devCode: code }) };
    },

    async verifyOtp(storeId, session, body, { ip }) {
      const b = check({ challengeId: v.uuid(), code: v.str({ min: 4, max: 12 }) }, body);
      const code = b.code.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/\D/g, '');
      await limit([['otp-verify-ip', `${storeId}|${ip}`, 60, 3600]]);
      // The attempt is counted and committed before the code is compared, so parallel guesses cannot exceed the cap.
      const row = await db.withStore(storeId, async (c) => (await c.query(`UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = $1 AND session_id = $2 AND consumed_at IS NULL AND attempts < ${OTP_ATTEMPTS} AND expires_at > now() RETURNING *`, [b.challengeId, session.id])).rows[0]);
      const good = safeEqual(otpHash(b.challengeId, code), row ? row.code_hash : Buffer.alloc(32));
      if (!row || !good) throw badRequest('OTP_INVALID', 'The code is wrong or has expired.');
      return db.withStore(storeId, async (c) => {
        if (!(await c.query('UPDATE otp_challenges SET consumed_at = now() WHERE id = $1 AND consumed_at IS NULL', [row.id])).rowCount) throw badRequest('OTP_INVALID', 'The code is wrong or has expired.');
        const { rows: [k] } = await c.query('INSERT INTO customers (store_id, phone, last_login_at) VALUES ($1,$2,now()) ON CONFLICT (store_id, phone) DO UPDATE SET last_login_at = now() RETURNING *, (xmax = 0) AS created', [storeId, row.phone]);
        const next = await newSession(c, storeId, { customerId: k.id, currency: session.currency, locale: session.locale });  // rotation: the guest token dies here
        if (!session.customerId) await mergeGuestCart(c, storeId, session.id, k.id);
        await c.query('DELETE FROM sessions WHERE id = $1', [session.id]);
        return { token: next.token, session: sessionOut(next.row, customerOut(k)), isNew: k.created };
      });
    },
    logout: (storeId, session) => db.withStore(storeId, (c) => c.query('DELETE FROM sessions WHERE id = $1', [session.id])),
    async updateAccount(storeId, session, body) {
      const b = check({ name: v.opt(v.str({ max: 120 })), email: v.opt(v.str({ max: 200, lower: true, re: EMAIL })) }, body);
      return db.withStore(storeId, async (c) => customerOut((await c.query('UPDATE customers SET name = coalesce($2, name), email = coalesce($3, email) WHERE id = $1 RETURNING *', [session.customerId, b.name ?? null, b.email ?? null])).rows[0]));
    },

    // ------------------------------------------------------------ merchants
    async adminLogin(body, { ip }) {
      const b = check({ email: v.str({ min: 3, max: 200, lower: true }), password: v.str({ min: 1, max: 200, trim: false }) }, body);
      await limit([['login-ip', ip, 50, 900], ['login-email', b.email, 10, 900]]);
      const [u] = await db.call('SELECT * FROM fs_login_lookup($1)', [b.email]);
      if (!await verifyPassword(b.password, u?.password_hash)) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Wrong email or password.');
      const token = randomToken();
      await db.withUser(u.id, (c) => c.query(`INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES ($1,$2, now() + interval '${ADMIN_HOURS} hours')`, [sha256(token), u.id]));
      return { token, maxAge: ADMIN_HOURS * 3600 };
    },
    async loadAdmin(token) {
      if (!token || token.length > 100) return null;
      const [u] = await db.call('SELECT * FROM fs_admin_session($1)', [sha256(token)]);
      if (!u) return null;
      const stores = await db.call('SELECT * FROM fs_user_stores($1)', [u.id]);
      return { sessionId: u.session_id, csrf: csrfFor(u.session_id), user: { id: u.id, email: u.email, name: u.name, platformRole: u.platform_role }, stores: stores.map(({ id, slug, name, role, status }) => ({ id, slug, name, role, status })) };
    },
    adminLogout: (admin) => db.withUser(admin.user.id, (c) => c.query('DELETE FROM admin_sessions WHERE id = $1', [admin.sessionId])),
    async acceptInvite(body, { ip }) {
      const b = check({ token: v.str({ min: 20, max: 100 }), password: v.str({ min: 10, max: 200, trim: false }) }, body);
      await limit([['invite-ip', ip, 20, 3600]]);
      const [r] = await db.call('SELECT fs_invite_accept($1,$2) AS ok', [sha256(b.token), await hashPassword(b.password)]);
      if (!r.ok) throw badRequest('INVITE_INVALID', 'This invitation is invalid or has expired.');
      return { ok: true };
    },

    members: {
      list: (storeId) => db.withStore(storeId, async (c) => (await c.query('SELECT m.id, m.role, m.created_at, u.id AS user_id, u.email, u.name FROM store_members m JOIN users u ON u.id = m.user_id ORDER BY m.created_at')).rows
        .map((r) => ({ id: r.id, role: r.role, userId: r.user_id, email: r.email, name: r.name, createdAt: r.created_at }))),
      /** Runs in the caller's transaction (store creation uses it too). New people get a one-time invitation token, never a password. */
      async add(c, storeId, body, actor) {
        const b = check({ email: v.str({ min: 3, max: 200, lower: true, re: EMAIL }), name: v.opt(v.str({ max: 120 }), ''), role: v.oneOf(['merchant', 'designer', 'support']) }, body);
        const { rows: [u] } = await c.query('SELECT * FROM fs_ensure_user($1,$2)', [b.email, b.name]);
        const { rows: [m] } = await c.query('INSERT INTO store_members (store_id, user_id, role) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING *', [storeId, u.user_id, b.role]);
        if (!m) throw conflict('ALREADY_MEMBER', 'This person is already a member.');
        let invite = null;
        if (!u.has_password) { const token = randomToken(); await c.query('SELECT fs_invite_create($1,$2)', [u.user_id, sha256(token)]); invite = { token, expiresIn: 7 * 86400 }; }
        await audit(c, actor, 'member.add', 'member', m.id, null, { role: b.role, userId: u.user_id });
        return { id: m.id, role: m.role, userId: u.user_id, email: b.email, name: b.name, createdAt: m.created_at, ...(invite ? { invite } : {}) };
      },
      update: (storeId, id, body, actor) => db.withStore(storeId, async (c) => {
        const b = check({ role: v.oneOf(['merchant', 'designer', 'support']) }, body);
        const cur = await lockMember(c, storeId, id, b.role !== 'merchant');
        await c.query('UPDATE store_members SET role = $2 WHERE id = $1', [id, b.role]);
        await audit(c, actor, 'member.role', 'member', id, { role: cur.role }, { role: b.role });
        return { id, role: b.role, userId: cur.user_id };
      }, { userId: actor.id }),
      remove: (storeId, id, actor) => db.withStore(storeId, async (c) => {
        const cur = await lockMember(c, storeId, id, true);
        await c.query('DELETE FROM store_members WHERE id = $1', [id]);
        await audit(c, actor, 'member.remove', 'member', id, { role: cur.role, userId: cur.user_id }, null);
      }, { userId: actor.id }),
    },
    requireCustomer(session) { if (!session?.customerId) throw unauthorized(); return session.customerId; },
  };

  /** Lock every membership so two concurrent demotions cannot leave a store without a merchant. */
  async function lockMember(c, storeId, id, losing) {
    const { rows } = await c.query('SELECT * FROM store_members ORDER BY id FOR UPDATE');
    const cur = rows.find((r) => r.id === id);
    if (!cur) throw notFound('Member not found.');
    if (losing && cur.role === 'merchant' && rows.filter((r) => r.role === 'merchant').length === 1) throw conflict('LAST_MERCHANT', 'A store needs at least one merchant.');
    return cur;
  }
}
