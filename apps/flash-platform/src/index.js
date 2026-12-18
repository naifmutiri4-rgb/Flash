// Flash platform API: accounts, per-store data, Salla webhook receiver.
// Cloudflare Worker + D1. Tables are created on first request.

const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization,content-type",
  "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", ...CORS } });
const fail = (status, message) => json({ ok: false, message }, status);

let ready = null;
function init(db) {
  return ready || (ready = db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, salt TEXT, hash TEXT, created INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id TEXT, created INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS stores(user_id TEXT PRIMARY KEY, hook_key TEXT UNIQUE, hook_secret TEXT DEFAULT '', data TEXT DEFAULT '{}', updated INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS orders(user_id TEXT, order_id TEXT, created TEXT, body TEXT, updated INTEGER, PRIMARY KEY(user_id, order_id))"),
    db.prepare("CREATE TABLE IF NOT EXISTS hook_log(user_id TEXT, at INTEGER, event TEXT, ok INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS resets(email TEXT PRIMARY KEY, code_hash TEXT, exp INTEGER, tries INTEGER)"),
  ]).catch(e => { ready = null; throw e; }));
}

async function pbkdf2(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return hex(bits);
}
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

async function newSession(db, userId) {
  const token = rand(32);
  await db.prepare("INSERT INTO sessions VALUES(?,?,?)").bind(await sha(token), userId, Date.now()).run();
  return token;
}
async function auth(req, db) {
  const m = /^Bearer (.+)$/.exec(req.headers.get("authorization") || "");
  if (!m) return null;
  const r = await db.prepare("SELECT user_id FROM sessions WHERE token_hash=?").bind(await sha(m[1])).first();
  return r ? r.user_id : null;
}
async function body(req) { try { return await req.json(); } catch { return {}; } }
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length < 200;

async function hmacOk(secret, raw, sig) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = hex(await crypto.subtle.sign("HMAC", key, enc.encode(raw)));
  return same(mac, (sig || "").toLowerCase());
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const db = env.DB;
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      await init(db);

      if (p === "/" || p === "/api/health") return json({ ok: true, name: "flash-platform" });

      // ---- Salla webhook: /webhook/salla/<hook_key> ----
      let m = /^\/webhook\/salla\/([a-f0-9]{16,64})$/.exec(p);
      if (m && req.method === "POST") {
        const store = await db.prepare("SELECT user_id, hook_secret FROM stores WHERE hook_key=?").bind(m[1]).first();
        if (!store) return fail(404, "unknown hook");
        const raw = await req.text();
        if (store.hook_secret) {
          const sig = req.headers.get("x-salla-signature");
          const bearer = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
          const ok = (sig && await hmacOk(store.hook_secret, raw, sig)) || (bearer && same(bearer, store.hook_secret));
          if (!ok) { await db.prepare("INSERT INTO hook_log VALUES(?,?,?,0)").bind(store.user_id, Date.now(), "bad-signature").run(); return fail(401, "bad signature"); }
        }
        let evt; try { evt = JSON.parse(raw); } catch { return fail(400, "bad json"); }
        const event = String(evt.event || "");
        const d = evt.data;
        if (event.startsWith("order.") && d && d.id != null) {
          const created = (d.date && (d.date.date || d.date)) || new Date().toISOString();
          // keep the richest copy: merge new fields over what we already have
          const old = await db.prepare("SELECT body FROM orders WHERE user_id=? AND order_id=?").bind(store.user_id, String(d.id)).first();
          let merged = d;
          if (old) { try { merged = Object.assign({}, JSON.parse(old.body), d); } catch {} }
          await db.prepare("INSERT INTO orders VALUES(?,?,?,?,?) ON CONFLICT(user_id,order_id) DO UPDATE SET body=excluded.body, created=excluded.created, updated=excluded.updated")
            .bind(store.user_id, String(d.id), String(created), JSON.stringify(merged), Date.now()).run();
        }
        await db.prepare("INSERT INTO hook_log VALUES(?,?,?,1)").bind(store.user_id, Date.now(), event || "unknown").run();
        return json({ ok: true });
      }

      // ---- accounts ----
      if (p === "/api/signup" && req.method === "POST") {
        const b = await body(req);
        const email = String(b.email || "").trim().toLowerCase();
        const name = String(b.name || "").trim().slice(0, 80);
        const password = String(b.password || "");
        if (!name) return fail(400, "اكتب اسمك");
        if (!validEmail(email)) return fail(400, "الإيميل غير صحيح");
        if (password.length < 8) return fail(400, "كلمة السر لازم ٨ أحرف أو أكثر");
        if (await db.prepare("SELECT 1 FROM users WHERE email=?").bind(email).first()) return fail(409, "هذا الإيميل مسجّل، سجّل دخول");
        const id = rand(12), salt = rand(16);
        await db.batch([
          db.prepare("INSERT INTO users VALUES(?,?,?,?,?,?)").bind(id, email, name, salt, await pbkdf2(password, salt), Date.now()),
          db.prepare("INSERT INTO stores(user_id,hook_key,updated) VALUES(?,?,?)").bind(id, rand(16), Date.now()),
        ]);
        return json({ ok: true, token: await newSession(db, id), name });
      }
      if (p === "/api/login" && req.method === "POST") {
        const b = await body(req);
        const email = String(b.email || "").trim().toLowerCase();
        const u = await db.prepare("SELECT id,name,salt,hash FROM users WHERE email=?").bind(email).first();
        const h = await pbkdf2(String(b.password || ""), u ? u.salt : "0".repeat(32));
        if (!u || !same(h, u.hash)) return fail(401, "الإيميل أو كلمة السر غلط");
        return json({ ok: true, token: await newSession(db, u.id), name: u.name });
      }

      // ---- forgotten password: a 6-digit code by email (needs RESEND_API_KEY) ----
      if (p === "/api/forgot" && req.method === "POST") {
        if (!env.RESEND_API_KEY) return fail(503, "استرجاع كلمة السر مو مفعّل للحين");
        const b = await body(req);
        const email = String(b.email || "").trim().toLowerCase();
        if (!validEmail(email)) return fail(400, "الإيميل غير صحيح");
        const u = await db.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
        if (u) {
          const old = await db.prepare("SELECT exp FROM resets WHERE email=?").bind(email).first();
          // one code per minute at most
          if (old && old.exp - 14 * 60000 > Date.now()) return json({ ok: true });
          const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
          await db.prepare("INSERT INTO resets VALUES(?,?,?,0) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash, exp=excluded.exp, tries=0")
            .bind(email, await sha(email + ":" + code), Date.now() + 15 * 60000).run();
          const r = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
            body: JSON.stringify({
              from: env.MAIL_FROM || "Flash <onboarding@resend.dev>",
              to: [email],
              subject: "رمز استرجاع كلمة السر: " + code,
              html: `<div dir="rtl" style="font-family:sans-serif"><p>رمز استرجاع كلمة السر في فلاش المالية:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>صالح ١٥ دقيقة. إذا ما طلبته تجاهل الرسالة.</p></div>`,
            }),
          });
          if (!r.ok) return fail(502, "ما قدرت أرسل الإيميل، جرّب بعد شوي");
        }
        // same answer whether the account exists or not
        return json({ ok: true });
      }
      if (p === "/api/reset" && req.method === "POST") {
        const b = await body(req);
        const email = String(b.email || "").trim().toLowerCase();
        const code = String(b.code || "").trim();
        const password = String(b.password || "");
        if (password.length < 8) return fail(400, "كلمة السر لازم ٨ أحرف أو أكثر");
        const r = await db.prepare("SELECT code_hash,exp,tries FROM resets WHERE email=?").bind(email).first();
        if (!r || r.exp < Date.now() || r.tries >= 5) return fail(400, "الرمز انتهى، اطلب رمز جديد");
        if (!same(await sha(email + ":" + code), r.code_hash)) {
          await db.prepare("UPDATE resets SET tries=tries+1 WHERE email=?").bind(email).run();
          return fail(400, "الرمز غلط");
        }
        const u = await db.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
        if (!u) return fail(400, "الرمز غلط");
        const salt = rand(16);
        await db.batch([
          db.prepare("UPDATE users SET salt=?, hash=? WHERE id=?").bind(salt, await pbkdf2(password, salt), u.id),
          db.prepare("DELETE FROM sessions WHERE user_id=?").bind(u.id),
          db.prepare("DELETE FROM resets WHERE email=?").bind(email),
        ]);
        const n = await db.prepare("SELECT name FROM users WHERE id=?").bind(u.id).first();
        return json({ ok: true, token: await newSession(db, u.id), name: n.name });
      }

      // ---- everything below needs a session ----
      const uid = await auth(req, db);
      if (!uid) return fail(401, "سجّل دخول من جديد");

      if (p === "/api/logout" && req.method === "POST") {
        await db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha((req.headers.get("authorization") || "").slice(7))).run();
        return json({ ok: true });
      }
      if (p === "/api/me" && req.method === "GET") {
        const u = await db.prepare("SELECT name,email FROM users WHERE id=?").bind(uid).first();
        const s = await db.prepare("SELECT hook_key, hook_secret FROM stores WHERE user_id=?").bind(uid).first();
        const last = await db.prepare("SELECT at,event,ok FROM hook_log WHERE user_id=? ORDER BY at DESC LIMIT 1").bind(uid).first();
        const cnt = await db.prepare("SELECT COUNT(*) c FROM orders WHERE user_id=?").bind(uid).first();
        return json({ ok: true, name: u.name, email: u.email, webhook: `${url.origin}/webhook/salla/${s.hook_key}`, hasSecret: !!s.hook_secret, lastHook: last || null, orders: cnt.c });
      }
      if (p === "/api/webhook-secret" && req.method === "PUT") {
        const b = await body(req);
        await db.prepare("UPDATE stores SET hook_secret=? WHERE user_id=?").bind(String(b.secret || "").trim().slice(0, 200), uid).run();
        return json({ ok: true });
      }
      if (p === "/api/db") {
        if (req.method === "GET") {
          const s = await db.prepare("SELECT data FROM stores WHERE user_id=?").bind(uid).first();
          return new Response(s.data || "{}", { headers: { "content-type": "application/json", ...CORS } });
        }
        if (req.method === "PUT") {
          const raw = await req.text();
          if (raw.length > 4_000_000) return fail(413, "too large");
          try { JSON.parse(raw); } catch { return fail(400, "bad json"); }
          await db.prepare("UPDATE stores SET data=?, updated=? WHERE user_id=?").bind(raw, Date.now(), uid).run();
          return json({ ok: true });
        }
      }
      // orders captured by the webhook, shaped like Salla's admin API list
      if (p === "/api/orders" && req.method === "GET") {
        const from = url.searchParams.get("from") || "0000", to = (url.searchParams.get("to") || "9999") + "~";
        const rows = await db.prepare("SELECT body FROM orders WHERE user_id=? AND created>=? AND created<=? ORDER BY created DESC LIMIT 2000").bind(uid, from, to).all();
        return json({ status: 200, success: true, data: rows.results.map(r => JSON.parse(r.body)), pagination: { count: rows.results.length, current_page: 1, per_page: 2000, total: rows.results.length, totalPages: 1 } });
      }
      m = /^\/api\/orders\/(\w+)$/.exec(p);
      if (m && req.method === "GET") {
        const r = await db.prepare("SELECT body FROM orders WHERE user_id=? AND order_id=?").bind(uid, m[1]).first();
        if (!r) return fail(404, "not found");
        return json({ status: 200, success: true, data: JSON.parse(r.body) });
      }
      return fail(404, "not found");
    } catch (e) {
      return fail(500, "server error");
    }
  },
};
