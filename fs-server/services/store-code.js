import vm from 'node:vm';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import { checkCss } from '../../fs-guards/check-css.js';
import { concealsPurchase } from '../../fs-guards/purchase.js';
import { sha256hex } from '../lib/crypto.js';
import { conflict, invalid, notFound } from '../lib/errors.js';
import { check, v } from '../lib/validate.js';

export const MAX_BYTES = 131072, KEEP = 30;
const EMPTY = { revision: 0, css: '', js: '', css_on: true, js_on: true, css_hash: '', js_hash: '', saved_at: null };
/** The theme rules that also hold for the owner's CSS. The others (class lists, scoping) only make sense for a theme that travels between stores. */
const BLOCKING = new Set(['CSS_PARSE', 'IMPORTANT', 'AT_RULE', 'ESCAPE_FORBIDDEN', 'NESTING_FORBIDDEN', 'SOURCE_MAP', 'PRICE_TAMPER', 'PURCHASE_HIDDEN', 'CORE_CLASS']);
/** A selector whose last part names no class can reach a price or a buy button without saying so: `button`, `[class]`, `.a > *`, `:not(.x)`. */
const broad = (selector) => {
  let text = selector, last;
  do { last = text; text = text.replace(/\([^()]*\)|\[[^\][]*\]/g, ''); } while (text !== last);
  return !/\.[\w-]/.test(text.trim().split(/[\s>+~]+/).at(-1));
};
/** How far a value can move something, from the lengths written in it. */
const reach = (nodes) => {
  const r = { px: 0, pct: 0, view: 0, neg: false, factor: 1 };
  valueParser.walk(nodes, (n) => {
    const u = n.type === 'word' && valueParser.unit(n.value);
    if (!u) return;
    const size = Math.abs(Number(u.number)), unit = u.unit.toLowerCase();
    if (u.number.startsWith('-')) r.neg = true;
    if (unit === '%') r.pct += size; else if (/^(?:[sld]?v|cq)/.test(unit)) r.view += size; else r.px += size * (unit === 'px' ? 1 : 16);
  });
  return r;
};
const localUrl = (u) => /^#/.test(u) || /^\/(?:uploads|assets)\/(?!.*\.\.)[^\s\\]+$/.test(u) || /^data:image\/(?:png|webp|jpeg|gif);base64,[a-z0-9+/=]+$/i.test(u);

/** @returns {{code:string,line:number,message:string}[]} why this CSS cannot be saved */
export function cssProblems(css) {
  const out = [];
  const add = (code, message, line = 1) => { if (!out.some((p) => p.code === code && p.line === line)) out.push({ code, line, message }); };
  checkCss([{ file: 'custom.css', text: css }], { themeId: 'custom', assets: new Set(), warn() {}, fail: (code, message, file, line) => { if (BLOCKING.has(code)) add(code, message, line); } });
  let root;
  try { root = postcss.parse(css, { map: false }); } catch { return out; }
  root.walkDecls((d) => {
    const line = d.source?.start?.line;
    valueParser(d.value).walk((n) => {
      if (n.type !== 'function' || !/^(?:url|src|(?:-webkit-)?image-set|image)$/i.test(n.value)) return undefined;
      const set = /set$/i.test(n.value), named = n.nodes.filter((x) => x.type === 'string' || (!set && x.type === 'word'));
      if (set ? named.some((x) => !localUrl(x.value)) : named.length !== 1 || !localUrl(named[0].value)) add('URL_FORBIDDEN', 'Only pictures uploaded to this store.', line);
      return set ? undefined : false;
    });
    // `button { display: none }` would hide a price or a buy button without naming it.
    if (d.parent.type === 'rule' && !/^(?:from|to|[\d.]+%)/.test(d.parent.selector) && d.parent.selectors.some(broad)) { const why = concealsPurchase(d.prop.toLowerCase(), d.value.toLowerCase(), reach); if (why) add('PURCHASE_HIDDEN', `${d.prop}: ${why}`, line); }
  });
  return out;
}
/** Runs inside a function of its own: no global names, and `await` works. */
export const wrapJs = (js) => `(async()=>{"use strict";\n${js}\n})().catch((e)=>console.error("[store code]",e));\n`;
/** Compiled, never run, on the server. */
export function jsProblems(js) {
  try { new vm.Script(wrapJs(js), { filename: 'custom.js' }); return []; } catch (e) { return [{ code: 'JS_PARSE', line: Math.max(1, Number(/custom\.js:(\d+)/.exec(e.stack)?.[1] ?? 2) - 1), message: e.message }]; }
}

const text = (x) => { if (typeof x !== 'string' || x.includes('\u0000')) return { error: 'must be text' }; const value = x.replace(/\r\n?/g, '\n'); return Buffer.byteLength(value) > MAX_BYTES ? { error: `at most ${MAX_BYTES / 1024} KB` } : { value }; };
const shape = { css: text, js: text, cssOn: v.bool(), jsOn: v.bool(), revision: v.int({ min: 0, max: 1e9 }) };
const LATEST = 'SELECT * FROM store_code_versions ORDER BY revision DESC LIMIT 1';

export function createStoreCodeService({ db, audit }) {
  const latest = async (c) => (await c.query(LATEST)).rows[0] ?? EMPTY;
  const out = async (c, r) => ({ css: r.css, js: r.js, cssOn: r.css_on, jsOn: r.js_on, revision: r.revision, savedAt: r.saved_at, maxBytes: MAX_BYTES,
    versions: (await c.query(`SELECT n.revision, n.saved_at, u.name AS saved_by, octet_length(n.css) AS css, octet_length(n.js) AS js FROM store_code_versions n LEFT JOIN users u ON u.id = n.saved_by ORDER BY n.revision DESC LIMIT ${KEEP}`)).rows
      .map((x) => ({ revision: x.revision, savedAt: x.saved_at, savedBy: x.saved_by, cssBytes: x.css, jsBytes: x.js })) });
  return {
    /** What a store page has to load. Null hashes mean: nothing. */
    active: (storeId) => db.withStore(storeId, async (c) => {
      const { rows: [r] } = await c.query("SELECT css_on AND css <> '' AS css, js_on AND js <> '' AS js, css_hash, js_hash FROM store_code_versions ORDER BY revision DESC LIMIT 1");
      return { css: r?.css ? r.css_hash : null, js: r?.js ? r.js_hash : null };
    }),
    /** One file of this store by its content hash. Switched off means gone, also for an address someone kept. */
    file: (storeId, kind, hash) => db.withStore(storeId, async (c) => {
      const r = await latest(c), k = kind === 'js' ? 'js' : 'css';
      return r[`${k}_on`] && r[k] && r[`${k}_hash`] === hash ? (k === 'js' ? wrapJs(r.js) : r.css) : null;
    }),
    admin: {
      get: (storeId) => db.withStore(storeId, async (c) => out(c, await latest(c))),
      version: (storeId, revision) => db.withStore(storeId, async (c) => {
        const { rows: [r] } = /^\d{1,9}$/.test(revision) ? await c.query('SELECT * FROM store_code_versions WHERE revision = $1', [Number(revision)]) : { rows: [] };
        if (!r) throw notFound('Version not found.');
        return { revision: r.revision, css: r.css, js: r.js, savedAt: r.saved_at };
      }),
      async save(storeId, body, actor) {
        const b = check(shape, body), problems = { css: cssProblems(b.css), js: jsProblems(b.js) }, e = {};
        for (const k of ['css', 'js']) if (problems[k].length) e[k] = problems[k].slice(0, 10).map((p) => `${p.code}:${p.line}: ${p.message}`).join('\n');
        if (Object.keys(e).length) throw invalid(e);
        return db.withStore(storeId, async (c) => {
          await c.query('SELECT 1 FROM store_settings WHERE store_id = $1 FOR UPDATE', [storeId]);
          const cur = await latest(c);
          if (cur.revision !== b.revision) throw conflict('STALE_REVISION', 'The code was changed elsewhere. Reload it before saving.', { revision: cur.revision });
          const { rows: [r] } = await c.query('INSERT INTO store_code_versions (store_id, revision, css, js, css_on, js_on, css_hash, js_hash, saved_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',
            [storeId, cur.revision + 1, b.css, b.js, b.cssOn, b.jsOn, sha256hex(b.css).slice(0, 16), sha256hex(b.js).slice(0, 16), actor.id]);
          await c.query('DELETE FROM store_code_versions WHERE revision <= $1', [r.revision - KEEP]);
          const brief = (x) => ({ revision: x.revision, css: x.css_hash, js: x.js_hash, cssOn: x.css_on, jsOn: x.js_on });
          await audit(c, actor, 'code.save', 'store_code', String(r.revision), brief(cur), brief(r));
          return out(c, r);
        });
      },
    },
  };
}
