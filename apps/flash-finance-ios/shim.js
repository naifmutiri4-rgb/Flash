/* Local runtime so the finance page runs as a standalone app (no Claude). */
(function(){
  /* standalone app: no Claude account to protect, so skip the PIN gate right away */
  try { sessionStorage.setItem("ff-in","1"); } catch(e){}
  try { const st = document.createElement("style"); st.textContent = "#gate{display:none!important}"; (document.head || document.documentElement).appendChild(st); } catch(e){}
  const native = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.store;
  let docs = null, loading = null, timer = null;
  const subs = new Set();
  const clone = v => JSON.parse(JSON.stringify(v));
  const load = () => loading || (loading = (async () => {
    let raw = null;
    try { raw = native ? await Promise.race([native.postMessage({op:"get"}), new Promise(r => setTimeout(() => r(null), 3000))]) : localStorage.getItem("ff-local-db"); } catch(e){}
    try { docs = raw ? JSON.parse(raw) : {}; } catch(e){ docs = {}; }
  })());
  const flush = () => { clearTimeout(timer); timer = setTimeout(() => {
    const s = JSON.stringify(docs);
    try { native ? native.postMessage({op:"set", data:s}) : localStorage.setItem("ff-local-db", s); } catch(e){}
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
  window.claude = { use: async name => { if(name === "db"){ await load(); if(!docs["meta/lock"]){ openGate(); document.addEventListener("DOMContentLoaded", openGate); setTimeout(openGate, 400); } return db; } return null; } };
})();
