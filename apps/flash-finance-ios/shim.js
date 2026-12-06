/* Local runtime so the finance page runs as a standalone app (no Claude). */
(function(){
  /* standalone app: no Claude account to protect, so skip the PIN gate right away */
  try { sessionStorage.setItem("ff-in","1"); } catch(e){}
  try { const st = document.createElement("style"); st.textContent = "#gate{display:none!important}"; (document.head || document.documentElement).appendChild(st); } catch(e){}
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.store;
  const FF = window.__FF || {};
  const plat = !!(FF.api && FF.token);
  const pf = async (path, opt) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), (opt && opt.timeout) || 8000);
    try { const r = await fetch(FF.api + path, Object.assign({}, opt, { signal: c.signal, headers: Object.assign({ authorization: "Bearer " + FF.token }, opt && opt.headers) })); return r; } finally { clearTimeout(t); } };
  let docs = null, loading = null, timer = null;
  const subs = new Set();
  const clone = v => JSON.parse(JSON.stringify(v));
  const load = () => loading || (loading = (async () => {
    let raw = null;
    if(plat){ try { const r = await pf("/api/db"); if(r.status === 401){ try { native && native.postMessage({op:"set", data:"{}"}); window.webkit.messageHandlers.api.postMessage({svc:"auth-expired"}); } catch(e){} } else if(r.ok){ raw = await r.text(); } } catch(e){} }
    if(raw === null || raw === "{}"){ try { const loc = native ? await Promise.race([native.postMessage({op:"get"}), new Promise(r => setTimeout(() => r(null), 3000))]) : localStorage.getItem("ff-local-db"); if(loc && (raw === null || raw === "{}")) raw = loc; } catch(e){} }
    try { docs = raw ? JSON.parse(raw) : {}; } catch(e){ docs = {}; }
  })());
  const flush = () => { clearTimeout(timer); timer = setTimeout(() => {
    const s = JSON.stringify(docs);
    try { native ? native.postMessage({op:"set", data:s}) : localStorage.setItem("ff-local-db", s); } catch(e){}
    if(plat){ pf("/api/db", { method:"PUT", headers:{ "content-type":"application/json" }, body:s }).catch(() => {}); }
  }, 300); };
  const parent = p => p.split("/").slice(0,-1).join("/");
  const idOf = p => p.split("/").pop();
  const rid = () => Math.random().toString(36).slice(2,12) + Date.now().toString(36).slice(-4);
  const changed = () => { flush(); subs.forEach(f => { try { f(); } catch(e){} }); };
  function snapDoc(path){
    const has = Object.prototype.hasOwnProperty.call(docs, path);
    return { id:idOf(path), exists:has, ref:docRef(path), data:() => has ? clone(docs[path]) : undefined };
  }
  function snapColl(path){
    const ds = Object.keys(docs).filter(k => parent(k) === path).sort().map(k => snapDoc(k));
    return { docs:ds, size:ds.length, empty:!ds.length, forEach:f => ds.forEach(f) };
  }
  function docRef(path){
    return {
      id:idOf(path), path,
      get: async () => { await load(); return snapDoc(path); },
      set: async (d, o) => { await load(); docs[path] = (o && o.merge && docs[path]) ? Object.assign({}, docs[path], clone(d)) : clone(d); changed(); },
      update: async d => { await load(); if(!docs[path]) throw new Error("not-found"); Object.assign(docs[path], clone(d)); changed(); },
      delete: async () => { await load(); delete docs[path]; changed(); },
      onSnapshot: (cb, err) => listen(() => snapDoc(path), cb),
    };
  }
  function collRef(path){
    return {
      path,
      doc: id => docRef(path + "/" + (id || rid())),
      add: async d => { await load(); const r = docRef(path + "/" + rid()); await r.set(d); return r; },
      get: async () => { await load(); return snapColl(path); },
      onSnapshot: (cb, err) => listen(() => snapColl(path), cb),
    };
  }
  function listen(make, cb){
    let last = null, off = false;
    const run = () => { if(off || !docs) return; const s = make(); const sig = JSON.stringify(s.docs ? s.docs.map(d => [d.id, docs[path_of(d)]]) : [s.exists, s.exists ? s.data() : null]); if(sig !== last){ last = sig; cb(s); } };
    const path_of = d => d.ref.path;
    subs.add(run); load().then(run);
    return () => { off = true; subs.delete(run); };
  }
  const db = { doc: p => docRef(p), collection: p => collRef(p) };
  const openGate = () => { const g = document.getElementById("gate"); if(g){ g.hidden = true; g.style.display = "none"; } try { sessionStorage.setItem("ff-in","1"); } catch(e){} };
  /* ---- direct connections (Salla, TikTok, suppliers) through the native bridge ---- */
  const apiH = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.api;
  const SALLA = "Salla MCP", TIKTOK = "TikTok for Business", SUP = "Flash Suppliers";
  const err = (code, message) => { const e = new Error(message || code); e.code = code; return e; };
  async function api(req){
    let raw;
    try { raw = await apiH.postMessage(req); } catch(e){ throw err("server_unavailable", String(e && e.message || e)); }
    const r = JSON.parse(raw);
    if(!r.ok) throw err(r.code || "tool_error", r.message);
    if(r.status === 0) throw err("server_unavailable", r.text);
    if(r.status === 401 || r.status === 403) throw err("needs_reauth", "المفتاح مرفوض");
    return r;
  }
  const body = r => { try { return JSON.parse(r.text); } catch(e){ throw err("tool_error", "رد غير مفهوم من الخدمة (" + r.status + ")"); } };
  const strq = a => { const q = {}; for(const k in a){ const v = a[k]; if(v === undefined || v === null) continue; q[k] = (typeof v === "object") ? JSON.stringify(v) : String(v); } return q; };
  const sup = async (tool, a) => {
    const m = body(await api({svc:"sup", json: JSON.stringify({jsonrpc:"2.0", id:1, method:"tools/call", params:{name:tool, arguments:a || {}}})}));
    if(m.error) throw err("tool_error", m.error.message);
    const res = m.result || {};
    if(res.isError) throw err("tool_error", (res.content && res.content[0] && res.content[0].text) || "المزود رفض الطلب");
    if(res.structuredContent) return res.structuredContent;
    try { return JSON.parse(res.content[0].text); } catch(e){ throw err("tool_error", "رد غير مفهوم من الموصل"); }
  };
  const pj = async path => { let r; try { r = await pf(path); } catch(e){ throw err("server_unavailable", "ما وصلت للسيرفر"); } if(r.status === 401) throw err("needs_reauth", "سجّل دخول من جديد"); if(!r.ok) throw err("tool_error", "السيرفر رد " + r.status); return r.json(); };
  const sallaPlat = {
    orders_list: a => pj("/api/orders?from=" + encodeURIComponent((a.from_date || "").slice(0,10)) + "&to=" + encodeURIComponent((a.to_date || "").slice(0,10))),
    orders_get: async a => ({ order: await pj("/api/orders/" + encodeURIComponent(a.order_id)) }),
  };
  const tools = {
    [SALLA]: (plat && !FF.directSalla) ? sallaPlat : {
      orders_list: async a => body(await api({svc:"salla", path:"/orders", query:{from_date:a.from_date, to_date:a.to_date, page:a.page || 1, per_page:60}})),
      orders_get: async a => ({order: body(await api({svc:"salla", path:"/orders/" + a.order_id}))}),
      orders_invoices_list: async a => body(await api({svc:"salla", path:"/orders/invoices", query:{order_id:a.order_id}})),
      orders_invoices_get: async a => body(await api({svc:"salla", path:"/orders/invoices/" + a.invoice_id})),
    },
    [TIKTOK]: {
      report_integrated_get: async a => body(await api({svc:"tiktok", path:"/report/integrated/get/", query:strq(a)})),
    },
  };
  async function callOne(server, tool, args){
    if(server === SUP) return sup(tool, args);
    const f = tools[server] && tools[server][tool];
    if(!f) throw err("tool_error", "هذي الميزة تحتاج Claude");
    return f(args || {});
  }
  const mcp = apiH ? {
    callTool: async (server, tool, args) => ({payload: await callOne(server, tool, args), cache:{storedAt: Date.now()}}),
    watchTool: (server, tool, input, handler, opts) => {
      let stop = false; const every = (opts && opts.refetchInterval) || 60000;
      const run = async () => { if(stop) return; try { const payload = await callOne(server, tool, input); handler({type:"result", result:{payload, cache:{storedAt: Date.now()}}}); } catch(e){ handler({type:"error", error:{code:e.code || "tool_error", message:e.message}}); } };
      run(); const t = setInterval(run, every); return () => { stop = true; clearInterval(t); };
    },
  } : null;
  window.claude = { use: async name => {
    if(name === "db"){ await load(); if(!docs["meta/lock"]){ openGate(); document.addEventListener("DOMContentLoaded", openGate); setTimeout(openGate, 400); } return db; }
    if(name === "mcp") return mcp;
    return null;
  } };
})();
