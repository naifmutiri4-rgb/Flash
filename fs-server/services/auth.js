import crypto from 'node:crypto';
import { check, v } from '../lib/validate.js';
import { ApiError, badRequest, conflict, forbidden, invalid, notFound, unauthorized } from '../lib/errors.js';
import { hashPassword, randomToken, safeEqual, sha256, verifyPassword } from '../lib/crypto.js';
import { normalizePhone } from '../lib/phone.js';
import { mergeGuestCart } from './cart.js';
import { readStore } from './store.js';
import { ipKey } from './ratelimit.js';

const OTP_TTL = 300, OTP_ATTEMPTS = 5, SESSION_DAYS = 30, ADMIN_HOURS = 12;
const INVITE_S = 7 * 86400;
/** How long a typed password covers the sensitive actions of one session. Signing in does not count: the session may since have been left open or stolen. */
const CONFIRM_MIN = 10;
export const DEVICE_AGE = 180 * 86400;
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createAuthService({ db, audit, config, vault, sms, limit, log }) {
  const csrfFor = (sessionId) => vault.hmac('csrf', sessionId).toString('base64url');
  const customerOut = (r) => ({ id: r.customer_id ?? r.id, name: r.name, phone: r.phone, email: r.email });
  const otpHash = (id, code) => vault.hmac('otp', `${id}:${code}`);

  /**
   * A browser that signed in before carries a signed token for that one account. It gets its own allowance, so strangers who burn
   * the shared one for a known email or phone cannot lock its owner out. The token proves nothing else: password or code is still needed.
   */
  const deviceSubject = (scope, account) => vault.hmac('device', `${scope}|${account}`).toString('base64url');
  const newDevice = (scope, account) => vault.sign('device', { k: deviceSubject(scope, account), n: randomToken(9), exp: Date.now() + DEVICE_AGE * 1000 });
  const knownDevice = (token, scope, account) => { const d = token ? vault.verify('device', token) : null; return d && d.k === deviceSubject(scope, account) ? d.n : null; };

  async function newSession(c, storeId, { customerId = null, currency = null, locale = null } = {}) {
    const token = randomToken();
    const { rows: [s] } = await c.query(`INSERT INTO sessions (store_id, token_hash, customer_id, currency, locale, expires_at) VALUES ($1,$2,$3,$4,$5, now() + interval '${SESSION_DAYS} days') RETURNING *`,
      [storeId, sha256(token), customerId, currency, locale]);
    return { token, row: s };
  }
  const sessionOut = (s, customer) => ({ id: s.id, customerId: s.customer_id, customer, currency: s.currency, locale: s.locale, csrf: csrfFor(s.id) });

  /** Counted per account, not per network: whoever holds a stolen session cannot guess on from another address. */
  async function checkPassword(admin, password) {
    await limit([['confirm', admin.user.id, 10, 900]]);
    const [u] = await db.call('SELECT * FROM fs_login_lookup($1)', [admin.user.email]);
    if (!await verifyPassword(password, u?.password_hash)) throw badRequest('WRONG_PASSWORD', 'That is not your current password.');
  }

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

    async requestOtp(storeId, session, body, { ip, locale, device }) {
      const { phone: raw } = check({ phone: v.str({ min: 5, max: 32 }) }, body);
      const store = await db.withStore(storeId, (c) => readStore(c, storeId));
      const phone = normalizePhone(raw, store.country);
      if (!phone) throw invalid({ phone: 'Enter a valid mobile number.' });
      if (!sms.enabled) throw new ApiError(503, 'SMS_NOT_CONFIGURED', 'Sign-in is unavailable: no SMS provider is configured.');
      const known = knownDevice(device, storeId, phone), net = ipKey(ip);
      if (known) await limit([['otp-device', known, 3, 600], ['otp-device-day', known, 10, 86400]]);
      else {
        // Per number and network first, so one network cannot use up the number's daily total for everyone else.
        await limit([['otp-ip', `${storeId}|${net}`, 20, 3600], ['otp-phone', `${storeId}|${phone}|${net}`, 3, 600], ['otp-phone-day', `${storeId}|${phone}|${net}`, 10, 86400], ['otp-phone-all', phone, 20, 86400]]);
        // A busy store is slowed down, never closed: past this point each network gets a few codes an hour.
        const over = await limit.over('otp-store', storeId, 500, 3600);
        if (over === 1) log.warn('unusual number of sign-in codes', { store: storeId });
        if (over) await limit([['otp-busy', `${storeId}|${net}`, 3, 3600]]);
      }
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
      await limit([['otp-verify-ip', `${storeId}|${ipKey(ip)}`, 60, 3600]]);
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
        return { token: next.token, session: sessionOut(next.row, customerOut(k)), isNew: k.created, device: newDevice(storeId, row.phone) };
      });
    },
    logout: (storeId, session) => db.withStore(storeId, (c) => c.query('DELETE FROM sessions WHERE id = $1', [session.id])),
    async updateAccount(storeId, session, body) {
      const b = check({ name: v.opt(v.str({ max: 120 })), email: v.opt(v.str({ max: 200, lower: true, re: EMAIL })) }, body);
      return db.withStore(storeId, async (c) => customerOut((await c.query('UPDATE customers SET name = coalesce($2, name), email = coalesce($3, email) WHERE id = $1 RETURNING *', [session.customerId, b.name ?? null, b.email ?? null])).rows[0]));
    },

    // ------------------------------------------------------------ merchants
    async adminLogin(body, { ip, device }) {
      const b = check({ email: v.str({ min: 3, max: 200, lower: true }), password: v.str({ min: 1, max: 200, trim: false }) }, body);
      const known = knownDevice(device, 'admin', b.email), net = ipKey(ip);
      // The last one is the total for one account from every unknown browser: the same daily number of guesses as 10 per 15 minutes.
      await limit(known ? [['login-device', known, 10, 900]] : [['login-ip', net, 50, 900], ['login-email-ip', `${b.email}|${net}`, 10, 900], ['login-email', b.email, 40, 3600]]);
      const [u] = await db.call('SELECT * FROM fs_login_lookup($1)', [b.email]);
      if (!await verifyPassword(b.password, u?.password_hash)) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Wrong email or password.');
      const token = randomToken();
      await db.withUser(u.id, (c) => c.query(`INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES ($1,$2, now() + interval '${ADMIN_HOURS} hours')`, [sha256(token), u.id]));
      return { token, maxAge: ADMIN_HOURS * 3600, device: newDevice('admin', b.email) };
    },
    async loadAdmin(token) {
      if (!token || token.length > 100) return null;
      const [u] = await db.call('SELECT * FROM fs_admin_session($1)', [sha256(token)]);
      if (!u) return null;
      const stores = await db.call('SELECT * FROM fs_user_stores($1)', [u.id]);
      return { sessionId: u.session_id, csrf: csrfFor(u.session_id), user: { id: u.id, email: u.email, name: u.name, platformRole: u.platform_role }, stores: stores.map(({ id, slug, name, role, status }) => ({ id, slug, name, role, status })) };
    },
    adminLogout: (admin) => db.withUser(admin.user.id, (c) => c.query('DELETE FROM admin_sessions WHERE id = $1', [admin.sessionId])),
    async confirmPassword(admin, body) {
      const b = check({ password: v.str({ min: 1, max: 200, trim: false }) }, body);
      await checkPassword(admin, b.password);
      await db.withUser(admin.user.id, (c) => c.query('UPDATE admin_sessions SET confirmed_at = now() WHERE id = $1', [admin.sessionId]));
      return { ok: true, minutes: CONFIRM_MIN };
    },
    recentlyConfirmed: (admin) => db.withUser(admin.user.id, async (c) => (await c.query(`SELECT 1 FROM admin_sessions WHERE id = $1 AND confirmed_at > now() - interval '${CONFIRM_MIN} minutes'`, [admin.sessionId])).rowCount === 1),
    /** The session that changes the password stays; every other one of this person ends. */
    async changePassword(admin, body) {
      const b = check({ current: v.str({ min: 1, max: 200, trim: false }), password: v.str({ min: 10, max: 200, trim: false }) }, body);
      await checkPassword(admin, b.current);
      if (b.current === b.password) throw invalid({ password: 'choose a different password' });
      const hash = await hashPassword(b.password);
      if (!await db.withUser(admin.user.id, async (c) => (await c.query('SELECT fs_change_password($1,$2) AS ok', [admin.sessionId, hash])).rows[0].ok)) throw unauthorized();
      log.info('password changed', { user: admin.user.id });
      return { ok: true };
    },
    /** What the person holding the link has to do next. `signedIn` is the user id of their admin session, if any. */
    async viewInvite(body, { ip, signedIn }) {
      const b = check({ token: v.str({ min: 20, max: 100 }) }, body);
      await limit([['invite-view', ipKey(ip), 60, 3600]]);
      const [i] = await db.call('SELECT * FROM fs_invite_state($1)', [sha256(b.token)]);
      if (!i) throw badRequest('INVITE_INVALID', 'This invitation is invalid or has expired.');
      return { email: i.email, role: i.role, storeName: i.store_name, action: !i.has_password ? 'set_password' : !signedIn ? 'sign_in' : signedIn === i.user_id ? 'accept' : 'switch_account' };
    },
    /** The database decides, with the account locked: it sets a first password, or adds the store to the account that is signed in. */
    async acceptInvite(body, { ip, signedIn }) {
      const b = check({ token: v.str({ min: 20, max: 100 }), password: v.opt(v.nullable(v.str({ min: 10, max: 200, trim: false })), null) }, body);
      await limit([['invite-ip', ipKey(ip), 20, 3600]]);
      const hash = b.password ? await hashPassword(b.password) : null;
      const r = await db.withUser(signedIn, async (c) => {
        const { rows: [x] } = await c.query('SELECT * FROM fs_invite_accept($1,$2)', [sha256(b.token), hash]);
        if (x.outcome === 'ok' && x.store) {
          await c.query("SELECT set_config('fs.store_id', $1, true)", [x.store]);
          await audit(c, { id: x.account, email: x.account_email, ip }, 'invite.accept', 'member', x.account, null, { role: x.granted });
        }
        return x;
      });
      if (r.outcome === 'password_required') throw badRequest('INVITE_PASSWORD_REQUIRED', 'Choose a password of at least 10 characters.');
      if (r.outcome === 'sign_in') throw conflict('INVITE_SIGN_IN', 'Sign in to the invited account first, then open the link again.');
      if (r.outcome === 'wrong_account') throw conflict('INVITE_WRONG_ACCOUNT', 'You are signed in to a different account than the invited one.');
      if (r.outcome !== 'ok') throw badRequest('INVITE_INVALID', 'This invitation is invalid or has expired.');
      if (!r.store) log.info('platform owner link used', { user: r.account });
      return { ok: true, storeId: r.store };
    },

    members: {
      list: (storeId) => db.withStore(storeId, async (c) => (await c.query('SELECT m.id, m.role, m.created_at, u.id AS user_id, u.email, u.name FROM store_members m JOIN users u ON u.id = m.user_id ORDER BY m.created_at')).rows
        .map((r) => ({ id: r.id, role: r.role, userId: r.user_id, email: r.email, name: r.name, createdAt: r.created_at }))),
      /**
       * Runs in the caller's transaction (store creation uses it too). Answers with a one-time link for the inviter to hand over;
       * the membership starts when the invited person accepts. Inviting the same address again replaces the link.
       */
      async invite(c, storeId, body, actor) {
        const b = check({ email: v.str({ min: 3, max: 200, lower: true, re: EMAIL }), name: v.opt(v.str({ max: 120 }), ''), role: v.oneOf(['merchant', 'designer', 'support']) }, body);
        if (actor.platformRole === 'platform_owner' && b.email === actor.email && b.role === 'merchant') return this.join(c, storeId, actor);
        const token = randomToken();
        const { rows: [i] } = await c.query('SELECT * FROM fs_invite_issue($1,$2,$3,$4)', [b.email, b.name, b.role, sha256(token)]);
        if (i.outcome === 'forbidden') throw forbidden('FORBIDDEN', 'Only a merchant of this store can invite people.');
        if (i.outcome === 'member') throw conflict('ALREADY_MEMBER', 'This person is already a member.');
        // One answer for every other reason: which other stores an address belongs to is nobody's business here.
        if (i.outcome !== 'ok') throw conflict('INVITE_UNAVAILABLE', 'This address cannot be invited to this store.');
        await audit(c, actor, 'invite.issue', 'invite', i.invite_id, null, { email: b.email, role: b.role });
        return { id: i.invite_id, status: 'pending', email: b.email, name: b.name, role: b.role, createdAt: i.issued_at, expiresAt: i.valid_until, invite: { token, expiresIn: INVITE_S } };
      },
      /** A platform owner takes a store that has no merchant. The same rule is a policy in the database. */
      async join(c, storeId, actor) {
        if ((await c.query('SELECT fs_has_merchant($1) AS yes', [storeId])).rows[0].yes) throw forbidden('FORBIDDEN', 'This store has a merchant. Ask them for an invitation.');
        const { rows: [m] } = await c.query("INSERT INTO store_members (store_id, user_id, role) VALUES ($1,$2,'merchant') ON CONFLICT DO NOTHING RETURNING *", [storeId, actor.id]);
        if (!m) throw conflict('ALREADY_MEMBER', 'This person is already a member.');
        await audit(c, actor, 'member.add', 'member', m.id, null, { role: m.role, userId: actor.id });
        return { id: m.id, status: 'active', email: actor.email, name: actor.name, role: m.role, userId: actor.id, createdAt: m.created_at };
      },
      invites: (storeId, actor) => db.withStore(storeId, async (c) => (await c.query('SELECT * FROM fs_invites()')).rows
        .map((r) => ({ id: r.id, email: r.email, name: r.name, role: r.role, createdAt: r.created_at, expiresAt: r.expires_at })), { userId: actor.id }),
      cancelInvite: (storeId, id, actor) => db.withStore(storeId, async (c) => {
        const { rows: [r] } = await c.query('SELECT * FROM fs_invite_cancel($1, NULL)', [id]);
        if (!r) throw notFound('Invitation not found.');
        await audit(c, actor, 'invite.cancel', 'invite', id, { email: r.email, role: r.role }, null);
      }, { userId: actor.id }),
      update: (storeId, id, body, actor) => db.withStore(storeId, async (c) => {
        const b = check({ role: v.oneOf(['merchant', 'designer', 'support']) }, body);
        const cur = await lockMember(c, storeId, id, b.role !== 'merchant');
        await c.query('UPDATE store_members SET role = $2 WHERE id = $1', [id, b.role]);
        await audit(c, actor, 'member.role', 'member', id, { role: cur.role }, { role: b.role });
        return { id, role: b.role, userId: cur.user_id };
      }, { userId: actor.id }),
      remove: (storeId, id, actor) => db.withStore(storeId, async (c) => {
        const cur = await lockMember(c, storeId, id, true);
        await c.query('SELECT * FROM fs_invite_cancel(NULL, $1)', [cur.user_id]);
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
