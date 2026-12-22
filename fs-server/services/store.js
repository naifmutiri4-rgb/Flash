import { check, partial, v } from '../lib/validate.js';
import { conflict, invalid, notFound } from '../lib/errors.js';
import { parseRate } from '../lib/money.js';
import { cleanLocalisedHtml, cleanHtml } from '../lib/sanitize.js';
import { randomToken } from '../lib/crypto.js';

export const RESERVED_SLUGS = new Set(['admin', 'www', 'api', 'app', 'assets', 'static', 'cdn', 'mail', 'internal', 'status', 'support', 'help', 'blog', 'docs', 'login', 'preview', 'store', 'platform']);
export const STORE_SLUG = /^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$/;
const LOCALE = /^[a-z]{2}$/, CURRENCY = /^[A-Z]{3}$/;

const settingsShape = {
  name: v.str({ min: 1, max: 120 }), slug: v.str({ min: 3, max: 40, re: STORE_SLUG, lower: true }),
  logo: v.nullable(v.url({ localOnly: true })), favicon: v.nullable(v.url({ localOnly: true })),
  description: v.loc({ max: 500 }), locales: v.arr(v.oneOf(['ar', 'en']), { max: 5 }), defaultLocale: v.str({ re: LOCALE, min: 2, max: 2 }),
  country: v.str({ min: 2, max: 2, re: /^[A-Z]{2}$/ }),
  currencies: v.arr(v.obj({ code: v.str({ min: 3, max: 3, re: CURRENCY }), rate: (x) => { try { return parseRate(x) > 0n ? { value: String(x) } : { error: 'must be positive' }; } catch { return { error: 'invalid rate' }; } } }), { max: 20 }),
  baseCurrency: v.str({ min: 3, max: 3, re: CURRENCY }),
  tax: v.obj({ rateBps: v.int({ min: 0, max: 10000 }), included: v.bool(), number: v.opt(v.str({ max: 40 }), '') }),
  policies: v.record({ maxLen: 20000 }), contact: v.record(), social: v.record(), seo: v.record(),
  loyalty: v.obj({ enabled: v.bool(), pointsPerUnit: v.int({ min: 0, max: 1000 }) }),
  sandbox: v.bool(),
};

function shape(row, currencies) {
  return {
    id: row.id, slug: row.slug, name: row.name, status: row.status, logo: row.logo, logoSize: row.logo_width && row.logo_height ? { width: row.logo_width, height: row.logo_height } : null, favicon: row.favicon, description: row.description,
    locales: row.locales, defaultLocale: row.default_locale, country: row.country, baseCurrency: row.base_currency,
    currencies: [{ code: row.base_currency, rate: 1 }, ...currencies.filter((c) => c.code !== row.base_currency).map((c) => ({ code: c.code, rate: Number(c.rate) }))],
    tax: { rateBps: row.tax_rate_bps, included: row.tax_included, number: row.tax_number },
    policies: row.policies, contact: row.contact, social: row.social, seo: row.seo, loyalty: row.loyalty, sandbox: row.sandbox,
  };
}
export async function readStore(db, storeId) {
  const { rows: [row] } = await db.query(`SELECT s.id, s.slug, s.name, s.status, t.*, u.width AS logo_width, u.height AS logo_height FROM stores s JOIN store_settings t ON t.store_id = s.id
    LEFT JOIN uploads u ON u.store_id = s.id AND t.logo = '/uploads/' || s.id || '/' || u.file WHERE s.id = $1`, [storeId]);
  if (!row) throw notFound('Store not found.');
  const { rows } = await db.query('SELECT code, rate FROM store_currencies ORDER BY code');
  return shape(row, rows);
}
/** Resolve display options once per call: a currency or locale the store does not offer falls back to its defaults. */
export function displayOpts(store, opts = {}) {
  const locale = store.locales.includes(opts?.locale) ? opts.locale : store.defaultLocale;
  const cur = store.currencies.find((c) => c.code === opts?.currency) || store.currencies[0];
  return { locale, fallback: store.defaultLocale, currency: cur.code, rate: cur.rate, base: store.baseCurrency };
}

export function createStoreService({ db, audit, config, dns, log }) {
  const service = {
    get: (storeId) => db.withStore(storeId, (c) => readStore(c, storeId)),
    /** The custom domain that pages name as their address, whatever host they were opened on. Bare host, or null. */
    primaryDomain: (storeId) => db.withStore(storeId, async (c) => (await c.query("SELECT domain FROM store_domains WHERE status = 'verified' ORDER BY verified_at, domain LIMIT 1")).rows[0]?.domain ?? null),

    async resolveHost(host) {
      const root = `.${config.rootDomain}`;
      if (host.endsWith(root)) {
        const slug = host.slice(0, -root.length);
        if (!/^[a-z0-9-]{1,40}$/.test(slug)) return null;
        return (await db.call('SELECT * FROM fs_store_by_slug($1)', [slug]))[0] || null;
      }
      return (await db.call('SELECT * FROM fs_store_by_domain($1)', [host]))[0] || null;
    },

    async update(storeId, body, actor) {
      const patch = check(partial(settingsShape), body);
      return db.withStore(storeId, async (c) => {
        await c.query('SELECT 1 FROM store_settings WHERE store_id = $1 FOR UPDATE', [storeId]);
        const before = await readStore(c, storeId);
        const next = { ...before, ...patch };
        if (!next.locales.length || !next.locales.includes(next.defaultLocale)) throw invalid({ defaultLocale: 'must be one of the enabled locales' });
        if (patch.slug && patch.slug !== before.slug && RESERVED_SLUGS.has(patch.slug)) throw invalid({ slug: 'reserved' });
        if (patch.baseCurrency && patch.baseCurrency !== before.baseCurrency) {
          // Stored prices are integers in the base currency; silently reinterpreting them would corrupt every price.
          const used = await c.query('SELECT (SELECT count(*) FROM products) + (SELECT count(*) FROM orders) + (SELECT count(*) FROM shipping_methods) AS n');
          if (Number(used.rows[0].n)) throw conflict('BASE_CURRENCY_LOCKED', 'The base currency cannot change once products, shipping methods or orders exist.');
        }
        if (patch.policies) patch.policies = Object.fromEntries(Object.entries(patch.policies).map(([k, x]) => [k, typeof x === 'string' ? cleanHtml(x) : cleanLocalisedHtml(x)]));
        Object.assign(next, patch);
        if (next.name !== before.name || next.slug !== before.slug) await c.query('UPDATE stores SET name = $2, slug = $3 WHERE id = $1', [storeId, next.name, next.slug]);
        await c.query(`UPDATE store_settings SET logo=$2, favicon=$3, description=$4, locales=$5, default_locale=$6, country=$7, base_currency=$8, tax_rate_bps=$9, tax_included=$10,
          tax_number=$11, policies=$12, contact=$13, social=$14, seo=$15, loyalty=$16, sandbox=$17, updated_at=now() WHERE store_id=$1`,
        [storeId, next.logo, next.favicon, next.description, [...new Set(next.locales)], next.defaultLocale, next.country, next.baseCurrency, next.tax.rateBps, next.tax.included,
          next.tax.number ?? '', next.policies, next.contact, JSON.stringify(next.social), next.seo, next.loyalty, next.sandbox]);
        if (patch.currencies) {
          if (new Set(patch.currencies.map((x) => x.code)).size !== patch.currencies.length) throw invalid({ currencies: 'duplicate currency' });
          await c.query('DELETE FROM store_currencies WHERE store_id = $1', [storeId]);
          for (const cur of patch.currencies) if (cur.code !== next.baseCurrency) await c.query('INSERT INTO store_currencies VALUES ($1,$2,$3)', [storeId, cur.code, cur.rate]);
        }
        const after = await readStore(c, storeId);
        const keys = Object.keys(patch);
        const only = (o) => Object.fromEntries(keys.map((k) => [k, o[k]]));
        await audit(c, actor, 'settings.update', 'store', storeId, only(before), only(after));
        return after;
      }, { userId: actor?.id });
    },

    /** Platform only (route permission). The first merchant is invited, never silently given a password. */
    async create(body, actor, members) {
      const b = check({ name: settingsShape.name, slug: settingsShape.slug, baseCurrency: v.opt(settingsShape.baseCurrency, 'SAR'), defaultLocale: v.opt(v.oneOf(['ar', 'en']), 'ar'),
        country: v.opt(settingsShape.country, 'SA'), merchantEmail: v.opt(v.nullable(v.str({ max: 200, lower: true, re: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }))), merchantName: v.opt(v.str({ max: 120 }), '') }, body);
      if (RESERVED_SLUGS.has(b.slug)) throw invalid({ slug: 'reserved' });
      const id = crypto.randomUUID();
      return db.withStore(id, async (c) => {
        await c.query('INSERT INTO stores (id, slug, name) VALUES ($1,$2,$3)', [id, b.slug, b.name]);
        await c.query('INSERT INTO store_settings (store_id, base_currency, default_locale, locales, country) VALUES ($1,$2,$3,$4,$5)', [id, b.baseCurrency, b.defaultLocale, b.defaultLocale === 'ar' ? ['ar', 'en'] : ['en', 'ar'], b.country]);
        await c.query('INSERT INTO store_counters (store_id) VALUES ($1)', [id]);
        await audit(c, actor, 'store.create', 'store', id, null, { name: b.name, slug: b.slug });
        // A private platform has no outside merchant to wait for: its owner runs the store unless someone else is named.
        let member = null;
        if (b.merchantEmail && b.merchantEmail !== actor.email) member = await members.invite(c, id, { email: b.merchantEmail, name: b.merchantName, role: 'merchant' }, actor);
        else if (actor.email && (b.merchantEmail || config.platformMode === 'private')) await members.join(c, id, actor);
        return { ...(await readStore(c, id)), ...(member?.invite ? { invite: member.invite } : {}) };
      }, { userId: actor.id });
    },

    async setStatus(storeId, status, actor) {
      if (!['active', 'suspended'].includes(status)) throw invalid({ status: 'must be active or suspended' });
      const [r] = await db.call('SELECT fs_platform_set_store_status($1,$2,$3) AS ok', [actor.id, storeId, status]);
      if (!r.ok) throw notFound();
      await db.withStore(storeId, (c) => audit(c, actor, 'store.status', 'store', storeId, null, { status }), { userId: actor.id });
      return { id: storeId, status };
    },

    domains: {
      list: (storeId) => db.withStore(storeId, async (c) => (await c.query('SELECT * FROM store_domains ORDER BY created_at')).rows.map(domainOut)),
      async add(storeId, body, actor) {
        const { domain } = check({ domain: v.str({ min: 4, max: 253, lower: true }) }, body);
        const d = normalizeDomain(domain);
        if (!d) throw invalid({ domain: 'enter a domain such as shop.example.com' });
        if (d === config.rootDomain || d.endsWith(`.${config.rootDomain}`)) throw invalid({ domain: 'this domain belongs to the platform' });
        return db.withStore(storeId, async (c) => {
          const { rows: [r] } = await c.query('INSERT INTO store_domains (store_id, domain, token) VALUES ($1,$2,$3) RETURNING *', [storeId, d, randomToken(18)]);
          await audit(c, actor, 'domain.add', 'domain', r.id, null, { domain: d });
          return domainOut(r);
        }, { userId: actor.id });
      },
      async verify(storeId, id, actor) {
        const row = await db.withStore(storeId, async (c) => (await c.query('SELECT * FROM store_domains WHERE id = $1', [id])).rows[0]);
        if (!row) throw notFound();
        if (row.status === 'verified') return domainOut(row);
        let records = [];
        try { records = await dns.resolveTxt(`_fs-verify.${row.domain}`); } catch (e) { log.info('domain verification lookup failed', { reason: e.code }); }
        if (!records.some((r) => r.join('') === `fs-verify=${row.token}`)) throw conflict('DOMAIN_NOT_VERIFIED', 'The TXT record was not found yet. DNS changes can take time.');
        return db.withStore(storeId, async (c) => {
          const { rows: [r] } = await c.query("UPDATE store_domains SET status = 'verified', verified_at = now() WHERE id = $1 RETURNING *", [id]);
          await audit(c, actor, 'domain.verify', 'domain', id, null, { domain: r.domain });
          return domainOut(r);
        }, { userId: actor.id });
      },
      remove: (storeId, id, actor) => db.withStore(storeId, async (c) => {
        const { rows: [r] } = await c.query('DELETE FROM store_domains WHERE id = $1 RETURNING domain', [id]);
        if (!r) throw notFound();
        await audit(c, actor, 'domain.remove', 'domain', id, { domain: r.domain }, null);
      }, { userId: actor.id }),
    },

    /** Used by Caddy on-demand TLS: certificates only for hosts that really serve an active store. */
    async tlsAllowed(domain) {
      const d = String(domain || '').toLowerCase();
      if (d === config.rootDomain || d === `admin.${config.rootDomain}`) return true;
      const s = await service.resolveHost(d);
      return s?.status === 'active';
    },
  };
  return service;
}

export function normalizeDomain(input) {
  let d;
  try { d = new URL(`http://${input.replace(/^https?:\/\//, '').split('/')[0]}`).hostname; } catch { return null; }
  d = d.replace(/\.$/, '');
  if (d.length > 253 || /^[\d.]+$/.test(d) || !/^(?!-)([a-z0-9-]{1,63}\.)+[a-z][a-z0-9-]{1,62}$/.test(d) || /(^|\.)-|-(\.|$)/.test(d)) return null;
  return d;
}
const domainOut = (r) => ({ id: r.id, domain: r.domain, status: r.status, verified: r.status === 'verified', verifiedAt: r.verified_at, createdAt: r.created_at,
  record: { type: 'TXT', name: `_fs-verify.${r.domain}`, value: `fs-verify=${r.token}` } });
