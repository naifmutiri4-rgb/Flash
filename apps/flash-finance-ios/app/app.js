/* فلاش المالية: new app screen layer. Data: platform API (orders from the Salla webhook + a JSON store),
   optional native bridges for TikTok and the suppliers connector. */
(function(){
"use strict";
const FF=window.__FF||{};
const $=s=>document.querySelector(s);
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=(v,d=0)=>{let n=isFinite(v)?+v:0;if(Math.abs(n)<.5*Math.pow(10,-d))n=0;return n.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d})};
const minus=(v,d=2)=>(Math.abs(v)<.005?"":"−")+fmt(v,d);
const num=v=>{const n=parseFloat(String(v==null?"":v).replace(/,/g,""));return isFinite(n)?n:0};
const AR_M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const AR_D=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];

/* ---------- dates (Riyadh) ---------- */
const riyadhNow=()=>{const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return{d:`${g("year")}-${g("month")}-${g("day")}`,h:+g("hour")%24}};
const today=()=>riyadhNow().d;
const addDays=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const mStart=d=>d.slice(0,8)+"01";
const mEnd=d=>{const x=new Date(d.slice(0,8)+"01T12:00:00Z");x.setUTCMonth(x.getUTCMonth()+1);x.setUTCDate(0);return x.toISOString().slice(0,10)};
const daysIn=d=>+mEnd(d).slice(8);
const dayList=(a,b)=>{const o=[];for(let d=a;d<=b&&o.length<400;d=addDays(d,1))o.push(d);return o};
const dLabel=d=>`${+d.slice(8)} ${AR_M[+d.slice(5,7)-1]}`;
const mLabel=d=>`${AR_M[+d.slice(5,7)-1]} ${d.slice(0,4)}`;
const weekday=d=>new Date(d+"T12:00:00Z").getUTCDay();

/* ---------- icons ---------- */
const P={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
 bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
 chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
 wallet:'<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 cash:'<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
 mega:'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
 trend:'<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 ok:'<path d="M20 6 9 17l-5-5"/>',
 box:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 truck:'<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
 chev:'<path d="m15 18-6-6 6-6"/>',
 back:'<path d="m9 18 6-6-6-6"/>',
 refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
 out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const I=(n,c="")=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||""}</svg>`;

/* ---------- state ---------- */
const DEF={products:{},expenses:[],goals:{monthly:50000,margin:20},settings:{fee:0,feeFixed:0,feeVat:false,advertiser:"",lowBal:50}};
const S={orders:[],db:JSON.parse(JSON.stringify(DEF)),route:"home",period:"month",from:"",to:"",q:"",status:"all",loaded:false,err:"",tt:{},sup:null,supErr:"",ttErr:"",lastSync:0,camp:null,campErr:"",svc:{}};

/* ---------- platform + bridges ---------- */
const bridge=window.webkit&&window.webkit.messageHandlers;
async function pf(path,opt={}){
  if(!FF.api||!FF.token)throw new Error("offline");
  const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
  try{const r=await fetch(FF.api+path,{...opt,signal:c.signal,headers:{authorization:"Bearer "+FF.token,...(opt.body?{"content-type":"application/json"}:{})}});
    if(r.status===401){try{bridge.api.postMessage({svc:"auth-expired"})}catch(e){}throw new Error("auth")}
    if(!r.ok)throw new Error("http "+r.status);return r}finally{clearTimeout(t)}
}
async function native(req){
  if(!bridge||!bridge.api)throw Object.assign(new Error("ما فيه ربط"),{code:"none"});
  const r=JSON.parse(await bridge.api.postMessage(req));
  if(!r.ok)throw Object.assign(new Error(r.message||"غير مربوط"),{code:r.code});
  if(r.status===401||r.status===403)throw Object.assign(new Error("المفتاح مرفوض"),{code:"auth"});
  let j;try{j=JSON.parse(r.text)}catch(e){throw new Error("رد غير مفهوم")}
  return j;
}
const cacheGet=async()=>{try{if(bridge&&bridge.store)return await bridge.store.postMessage({op:"get"});return localStorage.getItem("ff2-cache")}catch(e){return null}};
const cacheSet=s=>{try{if(bridge&&bridge.store)bridge.store.postMessage({op:"set",data:s});else localStorage.setItem("ff2-cache",s)}catch(e){}};

let saveT=null;
function save(){clearTimeout(saveT);saveT=setTimeout(async()=>{const s=JSON.stringify({v:2,...S.db});
  try{await pf("/api/db",{method:"PUT",body:s})}catch(e){toast("ما انحفظ على السيرفر، بحاول مرة ثانية")}
  cacheSet(JSON.stringify({db:S.db,orders:S.orders}))},350)}

async function loadAll(){
  const c=await cacheGet();
  if(c){try{const j=JSON.parse(c);if(j.db)S.db=merge(j.db);if(Array.isArray(j.orders))S.orders=j.orders;S.loaded=true;render()}catch(e){}}
  try{const r=await pf("/api/db");const j=await r.json();if(j&&j.v===2)S.db=merge(j)}catch(e){}
  await syncOrders();
  loadTikTok();loadCampaigns();loadSuppliers();loadRates();sendPrefs();
}
const merge=j=>({products:j.products||{},expenses:Array.isArray(j.expenses)?j.expenses:[],goals:{...DEF.goals,...(j.goals||{})},settings:{...DEF.settings,...(j.settings||{})}});
async function syncOrders(){
  try{const from=addDays(today(),-400);const r=await pf(`/api/orders?from=${from}&to=${today()}`);const j=await r.json();
    S.orders=(j.data||[]).map(normOrder).filter(Boolean).sort((a,b)=>b.at.localeCompare(a.at));S.err="";S.lastSync=Date.now();
    cacheSet(JSON.stringify({db:S.db,orders:S.orders}));
  }catch(e){S.err=e.message==="auth"?"":"ما قدرت أجيب الطلبات من السيرفر. تأكد من النت."}
  S.loaded=true;render();
}
function normOrder(o){
  if(!o||o.id==null)return null;
  const at=String((o.date&&(o.date.date||o.date))||o.created_at||"").replace("T"," ").slice(0,19);if(!/^\d{4}-\d\d-\d\d/.test(at))return null;
  const amt=num(o.amounts&&o.amounts.total&&o.amounts.total.amount)||num(o.total&&o.total.amount)||num(o.total);
  const st=(o.status&&(o.status.slug||o.status.name))||"";const sname=(o.status&&o.status.name)||st;
  const items=(o.items||[]).map(i=>({name:String(i.name||"منتج"),qty:num(i.quantity)||1,total:num(i.amounts&&i.amounts.total&&i.amounts.total.amount)||num(i.price&&i.price.amount)*(num(i.quantity)||1)}));
  const cust=o.customer||{},sd=o.source_details||{};
  const camp=String(sd.utm_campaign||sd.campaign||(o.utm&&o.utm.campaign)||"").trim();
  return{camp,cid:String(cust.id||cust.mobile||[cust.first_name,cust.last_name].join(" ")||""),id:String(o.id),ref:String(o.reference_id||o.id),at,day:at.slice(0,10),time:at.slice(11,16),amount:amt,status:String(st),sname:String(sname),
    pay:String(o.payment_method||""),items,city:String((cust.city)||((o.shipping&&o.shipping.address&&o.shipping.address.city))||""),
    customer:[cust.first_name,cust.last_name].filter(Boolean).join(" ")};
}
const cancelled=o=>/cancel|refund|ملغ|مسترجع|مرتجع/i.test(o.status+" "+o.sname);

async function loadTikTok(){
  const adv=S.db.settings.advertiser;if(!adv)return;
  const end=today(),start=addDays(end,-29);
  try{const j=await native({svc:"tiktok",path:"/report/integrated/get/",query:{advertiser_id:adv,report_type:"BASIC",data_level:"AUCTION_ADVERTISER",
      dimensions:JSON.stringify(["stat_time_day"]),metrics:JSON.stringify(["spend","impressions","clicks","complete_payment"]),start_date:start,end_date:end,page_size:"100"}});
    if(j.code!==0)throw new Error(j.message||"تيك توك رفض الطلب");
    const m={};(j.data&&j.data.list||[]).forEach(r=>{const d=String(r.dimensions.stat_time_day).slice(0,10);m[d]={spend:num(r.metrics.spend),imp:num(r.metrics.impressions),clk:num(r.metrics.clicks),pur:num(r.metrics.complete_payment)}});
    S.tt=m;S.ttErr="";render();
  }catch(e){S.ttErr=e.code==="server_not_connected"?"تيك توك مو مربوط: حط المفتاح من «الربط».":e.message;render()}
}
/* spend per campaign per day, last 30 days, to match against Salla orders */
async function loadCampaigns(){
  const adv=S.db.settings.advertiser;if(!adv)return;
  const end=today(),start=addDays(end,-29);
  try{const j=await native({svc:"tiktok",path:"/report/integrated/get/",query:{advertiser_id:adv,report_type:"BASIC",data_level:"AUCTION_CAMPAIGN",
      dimensions:JSON.stringify(["campaign_id","stat_time_day"]),metrics:JSON.stringify(["spend","impressions","clicks","campaign_name"]),start_date:start,end_date:end,page_size:"1000",
      filtering:JSON.stringify([{field_name:"campaign_status",filter_type:"IN",filter_value:JSON.stringify(["STATUS_ALL"])}])}});
    if(j.code!==0)throw new Error(j.message||"تيك توك رفض الطلب");
    const m={};(j.data&&j.data.list||[]).forEach(r=>{const id=String(r.dimensions.campaign_id),d=String(r.dimensions.stat_time_day).slice(0,10);
      const c=m[id]||(m[id]={id,name:String(r.metrics.campaign_name||id),days:{}});c.days[d]={spend:num(r.metrics.spend),imp:num(r.metrics.impressions),clk:num(r.metrics.clicks)}});
    S.camp=m;S.campErr="";render();
  }catch(e){S.campErr=e.message;render()}
}
/* ---- supplier prices: products linked to a supplier service get their cost from the live price ---- */
const supCall=(name,args)=>native({svc:"sup",json:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})}).then(j=>{
  const res=j.result||{};if(res.isError)throw new Error((res.content&&res.content[0]&&res.content[0].text)||"المزود رفض الطلب");
  let d=res.structuredContent;if(!d){try{d=JSON.parse(res.content[0].text)}catch(e){d={}}}return d});
/* read one service row whatever the panel calls its fields */
function svcRow(x,sup){const id=String(x.id??x.service??x.service_id??"");let sar=NaN;
  for(const k of ["rate_sar","sar","price_sar","sar_per_1000","rate_sar_per_1000"])if(x[k]!=null){sar=num(x[k]);break}
  if(!isFinite(sar))for(const k in x)if(/sar/i.test(k)&&isFinite(+x[k])){sar=+x[k];break}
  return{id,sup,name:String(x.name||id),sar,min:num(x.min),max:num(x.max),cat:String(x.category||"")}}
const svcList=d=>(Array.isArray(d)?d:(d.services||d.results||d.items||d.data||[]));
const linkCost=l=>{const r=S.svc[l.sup+":"+l.id];return r&&isFinite(r.sar)?r.sar*num(l.units)/1000:NaN};
async function loadRates(){
  const by={};for(const n in S.db.products){const l=S.db.products[n].link;if(l)(by[l.sup]=by[l.sup]||new Set()).add(String(l.id))}
  let changed=false;
  for(const sup in by){try{const d=await supCall("supplier_services",{supplier:sup,ids:[...by[sup]].slice(0,50)});
      svcList(d).forEach(x=>{const r=svcRow(x,sup);if(r.id)S.svc[sup+":"+r.id]=r})}catch(e){}}
  for(const n in S.db.products){const p=S.db.products[n];if(!p.link)continue;const c=linkCost(p.link);if(!isFinite(c))continue;
    const nc=Math.round(c*10000)/10000;
    if(p.cost!==""&&p.cost!=null&&nc>num(p.cost)+0.0001)p.rise={from:num(p.cost),to:nc,day:today()};
    if(num(p.cost)!==nc||p.cost===""){p.cost=nc;changed=true}}
  if(changed)save();render();
}
/* the product's usual selling price per piece, from real orders */
function avgPrice(n){let q=0,r=0;S.orders.forEach(o=>{if(cancelled(o))return;o.items.forEach(i=>{if(i.name===n){q+=i.qty;r+=i.total||o.amount/o.items.length}})});return q?r/q:NaN}
function riseAlerts(){const a=[];for(const n in S.db.products){const p=S.db.products[n],r=p.rise;if(!r)continue;
  const ap=avgPrice(n),lost=r.to-r.from,sug=isFinite(ap)?ap+lost:NaN;
  a.push({n,r,ap,lost,sug})}return a}
function linkSheet(n){S.linkP=n;const p=S.db.products[n]||{},l=p.link||{sup:"drd3m",id:"",units:1000};S.linkRes=null;
  sheet(`<div class="card-h"><h3>ربط بخدمة المزود</h3><button type="button" class="link" data-act="close">إلغاء</button></div>
   <p class="sub" style="margin:0 0 12px">${esc(n)}: التكلفة تنحسب لحالها من سعر المزود وتتحدث لما يتغير.</p>
   <form id="linkForm">
    <div class="field"><label for="lSup">المزود</label><select class="inp" id="lSup"><option value="drd3m" ${l.sup==="drd3m"?"selected":""}>دكتور دعم</option><option value="smmcpan" ${l.sup==="smmcpan"?"selected":""}>smmcpan</option></select></div>
    <div class="field"><label for="lQ">ابحث عن الخدمة أو اكتب رقمها</label><div style="display:flex;gap:8px"><input class="inp" id="lQ" value="${esc(l.id)}" placeholder="مثال: متابعين تيك توك أو 10816"><button type="button" class="btn ghost" data-act="svcFind" style="width:auto;padding:0 16px">ابحث</button></div></div>
    <div id="lRes"></div>
    <div class="field"><label for="lU">كم وحدة في القطعة الوحدة؟</label><input class="inp n" id="lU" inputmode="numeric" value="${esc(l.units)}"><small class="sub">مثال: بكج ١٠٠٠ متابع = 1000</small></div>
    <input type="hidden" id="lId" value="${esc(l.id)}">
    <p class="note" id="lCost"></p>
    <button class="btn pri" type="submit">حفظ الربط</button>
    ${p.link?`<button type="button" class="btn ghost" data-act="unlink" style="margin-top:8px">فك الربط</button>`:""}
   </form>`);linkPreview()}
function linkPreview(){const el=$("#lCost");if(!el)return;const r=S.svc[$("#lSup").value+":"+$("#lId").value],u=num($("#lU").value);
  el.textContent=r&&isFinite(r.sar)?`${r.name} · ${fmt(r.sar,4)} ر.س لكل 1000 ← تكلفة القطعة ${fmt(r.sar*u/1000,2)} ر.س`:"اختر الخدمة عشان تشوف التكلفة."}
async function svcFind(){const sup=$("#lSup").value,q=$("#lQ").value.trim(),box=$("#lRes");if(!q)return;box.innerHTML=`<div class="skel" style="margin:6px 0"></div>`;
  try{const d=await supCall("supplier_services",/^\d+$/.test(q)?{supplier:sup,ids:[q]}:{supplier:sup,query:q,limit:15});
    const rows=svcList(d).map(x=>svcRow(x,sup)).filter(r=>r.id);rows.forEach(r=>S.svc[sup+":"+r.id]=r);
    box.innerHTML=rows.length?`<div class="card list" style="margin:0 0 12px">${rows.map(r=>`<button type="button" class="lrow" data-svc="${esc(r.id)}"><div class="row-main"><b style="white-space:normal">${esc(r.name)}</b><small class="n">#${esc(r.id)} · ${isFinite(r.sar)?fmt(r.sar,4)+" ر.س / 1000":"بدون سعر"}</small></div></button>`).join("")}</div>`:`<p class="note">ما لقيت شي بهالاسم.</p>`;
    if(rows.length===1&&/^\d+$/.test(q)){$("#lId").value=rows[0].id;linkPreview()}
  }catch(e){box.innerHTML=`<p class="note neg">${esc(e.message==="ما فيه ربط"?"البحث يشتغل داخل التطبيق بعد ربط المزودين":e.message)}</p>`}}

/* ---- customers: who comes back, who went quiet ---- */
function custStats(){const m={};S.orders.forEach(o=>{if(cancelled(o)||!o.cid)return;const c=m[o.cid]||(m[o.cid]={id:o.cid,name:o.customer||"عميل",city:o.city,n:0,rev:0,last:""});c.n++;c.rev+=o.amount;if(o.day>c.last)c.last=o.day});return Object.values(m)}

/* ---- monthly report as a PDF (built from the same numbers the screens show) ---- */
function reportHtml(){const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b),os=S.orders.filter(o=>!cancelled(o)&&o.day>=p.a&&o.day<=p.b);
  const ps=prodStats(os).slice(0,10),cs=custStats(),rep=cs.filter(c=>c.n>1).length;
  const row=(a,b,c)=>`<tr><td>${esc(a)}</td><td class="n">${b}</td>${c!=null?`<td class="n">${c}</td>`:""}</tr>`;
  const camps=S.camp?Object.values(S.camp).map(c=>{let sp=0;for(const d in c.days)if(d>=p.a&&d<=p.b)sp+=c.days[d].spend;const k=x=>String(x||"").trim().toLowerCase();const n=os.filter(o=>o.camp&&(k(o.camp)===k(c.id)||k(o.camp)===k(c.name))).length;return{name:c.name,sp,n}}).filter(c=>c.sp||c.n):[];
  return`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>
  body{font-family:-apple-system,"Geeza Pro",sans-serif;color:#16142A;margin:0;padding:28px;font-size:12px}
  h1{font-size:22px;margin:0}h2{font-size:14px;margin:22px 0 8px;color:#D92A66}.sub{color:#666;margin:4px 0 0}
  .k{display:flex;gap:10px;margin-top:16px}.k div{flex:1;border:1px solid #ddd;border-radius:10px;padding:10px}.k b{display:block;font-size:17px;margin-top:4px}
  table{width:100%;border-collapse:collapse}td,th{padding:6px 4px;border-bottom:1px solid #eee;text-align:right}.n{text-align:left;font-variant-numeric:tabular-nums}
  </style></head><body><h1>تقرير فلاش المالية</h1><p class="sub">${esc(p.label)} · من ${esc(p.a)} إلى ${esc(p.b)}</p>
  <div class="k"><div>المبيعات<b>${fmt(R.rev,2)}</b></div><div>الصافي<b>${fmt(R.net,2)}</b></div><div>الطلبات<b>${fmt(R.orders)}</b></div><div>الإعلان<b>${fmt(R.ads,2)}</b></div></div>
  <h2>الأرباح والخسائر</h2><table>${row("المبيعات",fmt(R.rev,2),fmt(Pv.rev,2))}${row("تكلفة المزود",fmt(R.cost,2),fmt(Pv.cost,2))}${row("رسوم الدفع",fmt(R.fees,2),fmt(Pv.fees,2))}${row("الإعلانات",fmt(R.ads,2),fmt(Pv.ads,2))}${row("مصاريف أخرى",fmt(R.other,2),fmt(Pv.other,2))}${row("الصافي",fmt(R.net,2),fmt(Pv.net,2))}</table>
  <p class="sub">العمود الثاني: الفترة اللي قبلها.</p>
  <h2>أفضل المنتجات</h2><table>${ps.map(x=>row(x.name,fmt(x.rev,2),fmt(x.q))).join("")||row("ما فيه مبيعات","—")}</table>
  ${camps.length?`<h2>الحملات</h2><table>${camps.map(c=>row(c.name,fmt(c.sp,2),c.n+" طلب")).join("")}</table>`:""}
  <h2>العملاء</h2><table>${row("عملاء اشتروا أكثر من مرة",fmt(rep))}${row("كل العملاء",fmt(cs.length))}</table>
  <p class="sub" style="margin-top:20px">طلع من التطبيق ${esc(today())}. الأرقام من طلبات سلة المدفوعة وصرف تيك توك والمصاريف المسجلة.</p></body></html>`}
function exportPdf(){const h=reportHtml();
  if(bridge&&bridge.api){bridge.api.postMessage({svc:"pdf",html:h,name:"flash-report-"+period().a}).catch(()=>toast("ما قدرت أطلع الملف"));return}
  const w=window.open("","_blank");if(w){w.document.write(h);w.document.close();setTimeout(()=>w.print(),300)}else toast("افتح التقرير من التطبيق")}

/* ---- numbers for the home-screen widget ---- */
function sendSnapshot(){try{if(!bridge||!bridge.api||!S.loaded)return;const t=today(),TD=calc(t,t),M=calc(mStart(t),t),lo=lastOrder(),low=supList().filter(s=>s.bal<num(S.db.settings.lowBal||50));
  bridge.api.postMessage({svc:"snapshot",data:JSON.stringify({net:TD.net,orders:TD.orders,month:M.net,last:lo?lo.ms:0,low:low.map(s=>s.label+" "+fmt(s.bal,2)).join(" · "),at:Date.now()})})}catch(e){}}

/* tell the app the low-balance line so background checks can warn */
function sendPrefs(){try{if(bridge&&bridge.api)bridge.api.postMessage({svc:"prefs",lowBal:String(num(S.db.settings.lowBal||50))})}catch(e){}}
async function loadSuppliers(){
  try{const j=await native({svc:"sup",json:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"supplier_balance",arguments:{}}})});
    const res=j.result||{};let data=res.structuredContent;if(!data){try{data=JSON.parse(res.content[0].text)}catch(e){}}
    S.sup=data;S.supErr="";render();
  }catch(e){S.supErr=e.code==="server_not_connected"?"المزودين مو مربوطين: حط رابط الموصل من «الربط».":e.message;render()}
}

/* ---------- maths ---------- */
function costOf(o){let c=0,unknown=0;for(const it of o.items){const p=S.db.products[it.name];if(p&&isFinite(+p.cost)&&p.cost!=="")c+=(+p.cost)*it.qty;else unknown++}return{cost:c,unknown}}
const feeOf=a=>{const st=S.db.settings;if(!a)return 0;return(num(st.feeFixed)+a*num(st.fee)/100)*(st.feeVat?1.15:1)};
function expensesIn(a,b){let ads=0,other=0;const days=dayList(a,b).length;
  for(const e of S.db.expenses){if(e.cat==="owner")continue;const amt=num(e.amount);
    if(e.monthly){/* spread a monthly subscription over the days of each month in range */
      for(const d of dayList(a,b)){if(e.start&&d<e.start)continue;other+=amt/daysIn(d)}continue}
    if(e.date>=a&&e.date<=b){if(e.cat==="ads")ads+=amt;else other+=amt}}
  for(const d in S.tt)if(d>=a&&d<=b)ads+=S.tt[d].spend;
  return{ads,other,days}}
function calc(a,b){
  const os=S.orders.filter(o=>o.day>=a&&o.day<=b&&!cancelled(o));
  let rev=0,cost=0,fees=0,unknown=0;const D={};dayList(a,b).forEach(d=>D[d]={rev:0,orders:0});
  for(const o of os){rev+=o.amount;const c=costOf(o);cost+=c.cost;unknown+=c.unknown;fees+=feeOf(o.amount);if(D[o.day]){D[o.day].rev+=o.amount;D[o.day].orders++}}
  const ex=expensesIn(a,b);const net=rev-cost-fees-ex.ads-ex.other;
  return{os,rev,cost,fees,ads:ex.ads,other:ex.other,net,orders:os.length,aov:os.length?rev/os.length:0,roas:ex.ads?rev/ex.ads:NaN,cpa:os.length&&ex.ads?ex.ads/os.length:NaN,margin:rev&&!unknown?net/rev:NaN,unknown,D,days:Object.keys(D)};
}
function period(){const t=today();switch(S.period){
  case"today":return{a:t,b:t,label:"اليوم"};
  case"7":return{a:addDays(t,-6),b:t,label:"آخر ٧ أيام"};
  case"30":return{a:addDays(t,-29),b:t,label:"آخر ٣٠ يوم"};
  case"last":{const e=addDays(mStart(t),-1);return{a:mStart(e),b:e,label:mLabel(e)}}
  case"custom":{const a=S.from||mStart(t),b=S.to||t;return{a:a<=b?a:b,b:a<=b?b:a,label:`${dLabel(a)} – ${dLabel(b)}`}}
  default:return{a:mStart(t),b:t,label:mLabel(t)}}}
function prev(p){const n=dayList(p.a,p.b).length;return{a:addDays(p.a,-n),b:addDays(p.a,-1)}}

/* ---------- ui helpers ---------- */
Object.assign(S,{simP:"",simPrice:null,atab:"pnl",ecat:"ads",emon:false,ptab:"all",tip:0,answer:"",sel:""});
const delta=(a,b,inv)=>{if(!isFinite(a)||!isFinite(b)||b===0)return`<span class="pill eq">—</span>`;const c=(a-b)/Math.abs(b),up=c>=0,good=inv?!up:up;return`<span class="pill ${Math.abs(c)<.005?"eq":good?"up":"dn"}">${up?"▲":"▼"} <span class="n">${fmt(Math.abs(c)*100,0)}%</span></span>`};
const empty=(ic,t,s)=>`<div class="empty">${I(ic)}<b>${esc(t)}</b><span>${esc(s)}</span></div>`;
const first=s=>String(s||"").trim().charAt(0)||"•";
const TONES=["p","v","t","y"];const toneOf=s=>TONES[[...String(s)].reduce((h,c)=>h+c.charCodeAt(0),0)%TONES.length];
const ok=o=>/complet|deliver|مكتمل|تم التنفيذ|تم التوصيل/i.test(o.status+" "+o.sname);
const stPill=o=>cancelled(o)?`<span class="pill r">${esc(o.sname||"ملغي")}</span>`:ok(o)?`<span class="pill g">${esc(o.sname||"مكتمل")}</span>`:`<span class="pill y">${esc(o.sname||"قيد التنفيذ")}</span>`;
const kpi=(ic,tone,lbl,v,unit,dec,cur,pv,inv,pg)=>`<div class="k"><div class="k-top"><span class="ico ${tone}">${I(ic)}</span>${delta(cur,pv,inv)}</div><small>${esc(lbl)}</small><b class="n">${isFinite(v)?fmt(v,dec):"—"}${unit?` <small style="display:inline;font-size:12px">${esc(unit)}</small>`:""}</b>${pg!=null?`<div class="ln ${tone==="p"?"":tone}"><i style="width:${Math.max(3,Math.min(100,(isFinite(pg)?pg:0)*100)).toFixed(0)}%"></i></div>`:""}</div>`;
function hello(){const h=riyadhNow().h;return h<12?"صباح الخير":"مساء الخير"}
function smooth(pts){if(pts.length<2)return pts.length?`M${pts[0][0]},${pts[0][1]}`:"";let d=`M${pts[0][0]},${pts[0][1]}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
  d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]},${p2[1]}`}return d}
function netByDay(a,b){return dayList(a,b).map(d=>{const R=calc(d,d);return{d,v:R.net}})}
function curve(p,pp){const cur=netByDay(p.a,p.b),prv=netByDay(pp.a,pp.b);const n=cur.length;if(n<2)return"";
  const all=[...cur.map(x=>x.v),...prv.slice(0,n).map(x=>x.v)];const mx=Math.max(1,...all),mn=Math.min(0,...all);const W=320,H=100;
  const X=i=>i/(n-1)*W,Y=v=>6+(H-12)*(1-(v-mn)/(mx-mn||1));
  const pc=cur.map((x,i)=>[+X(i).toFixed(1),+Y(x.v).toFixed(1)]),pv=prv.slice(0,n).map((x,i)=>[+X(i).toFixed(1),+Y(x.v).toFixed(1)]);
  const hi=cur.reduce((m,x,i)=>x.v>cur[m].v?i:m,0),t=pc[hi];
  return`<div class="curve"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D24A7C" stop-opacity=".4"/><stop offset="1" stop-color="#D24A7C" stop-opacity="0"/></linearGradient></defs>
   ${[0,1,2,3].map(g=>`<line class="grid" x1="0" x2="${W}" y1="${6+(H-12)*g/3}" y2="${6+(H-12)*g/3}"/>`).join("")}<path class="fill" d="${smooth(pc)} L${W},${H} L0,${H} Z"/><path class="prevl" d="${smooth(pv)}"/><path class="line" d="${smooth(pc)}"/></svg>
   <div class="pts"><span class="vline" style="left:${t[0]/W*100}%;top:${t[1]/H*100}%"></span><span class="pt" style="left:${t[0]/W*100}%;top:${t[1]/H*100}%"><em>${esc(dLabel(cur[hi].d))}<b class="n">${fmt(cur[hi].v,2)}</b></em></span>${[0,1,2,3].map(g=>`<span class="ylab n" style="top:${(6+(H-12)*g/3)/H*100}%">${fmt(mx-(mx-mn)*g/3)}</span>`).join("")}</div></div>
   <div class="axis">${[0,Math.floor((n-1)/2),n-1].map(i=>`<span>${esc(dLabel(cur[i].d))}</span>`).join("")}</div><div class="legend2"><span><i></i>الصافي</span><span><i class="d"></i>الفترة السابقة</span></div>`}
function bars(days,vals,sel,lab){const mx=Math.max(1,...vals);let on=days.indexOf(sel);if(on<0)on=vals.lastIndexOf(Math.max(...vals));
  return`<div class="bars">${days.map((d,i)=>`<button type="button" class="bar${i===on?" on":""}" aria-label="${esc(lab(d,i))}: ${fmt(vals[i])}"><span class="tip"><span class="n">${fmt(vals[i])}</span></span><i style="height:${Math.max(3,vals[i]/mx*100)}%"></i><small>${esc(lab(d,i))}</small></button>`).join("")}</div>`}
function donut(parts,center,sub){const tot=parts.reduce((s,p)=>s+Math.max(0,p[1]),0),C=2*Math.PI*44;let off=0;
  const segs=tot?parts.filter(p=>p[1]>0).map(p=>{const len=p[1]/tot*C;const s=`<circle r="44" cx="60" cy="60" stroke="${p[2]}" stroke-dasharray="${Math.max(0,len-4).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;off+=len;return s}).join(""):"";
  return`<div class="donut"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="track" r="44" cx="60" cy="60"/>${segs}</svg><div><b class="n">${center}</b><small>${esc(sub)}</small></div></div>
   <div class="legend">${parts.map(p=>`<div><i style="background:${p[2]}"></i><span>${esc(p[0])}</span><b class="n">${fmt(p[1])}</b></div>`).join("")}</div>`}
function prodStats(os){const m={};for(const o of os)for(const it of o.items){const x=m[it.name]||(m[it.name]={name:it.name,q:0,rev:0,cost:0,known:true,orders:0});x.q+=it.qty;x.orders++;x.rev+=it.total||o.amount/o.items.length;const c=S.db.products[it.name];if(c&&c.cost!==""&&isFinite(+c.cost))x.cost+=(+c.cost)*it.qty;else x.known=false}
  return Object.values(m).sort((a,b)=>b.rev-a.rev)}
function alerts(R){const a=[];const t=today(),TD=calc(t,t);
  if(S.err)a.push(["p","refresh",S.err]);
  if(R.unknown)a.push(["y","box",`${R.unknown} منتج في طلبات الفترة ما له تكلفة. حدّدها عشان الصافي يطلع صح.`,"#products","حدّد التكلفة"]);
  if(TD.ads>0&&TD.orders===0)a.push(["p","mega",`صرف إعلان اليوم ${fmt(TD.ads,2)} ر.س وما فيه طلبات للحين.`,"#ads","شوف الإعلانات"]);
  if(isFinite(R.margin)){const g=num(S.db.goals.margin)/100;a.push(R.margin<g?["y","trend",`هامش الربح ${fmt(R.margin*100,0)}% أقل من المستهدف ${fmt(g*100,0)}%.`,"#pnl","شوف الأرباح"]:["t","ok",`هامش الربح ${fmt(R.margin*100,0)}% فوق المستهدف. استمر.`,"#pnl","التفاصيل"])}
  const lowAt=num(S.db.settings.lowBal||50),low=supList().filter(s=>s.bal<lowAt);
  if(low.length)a.unshift(["p","truck",`اشحن: ${low.map(s=>`${s.label} ${fmt(s.bal,2)} ر.س`).join(" · ")}. أقل من ${fmt(lowAt)} ر.س وممكن الطلبات ما تتنفذ.`,"#suppliers","المزودين"]);
  const lo=lastOrder();if(lo){const h=(Date.now()-lo.ms)/36e5;if(h>=24)a.push(["y","bag",`ما جاك طلب من ${ago(lo.ms)}.${calc(addDays(t,-6),t).ads>0?" والإعلان شغّال، راجع الحملات.":" الإعلانات واقفة."}`,"#campaigns","الحملات"])}
  riseAlerts().forEach(x=>a.unshift(["p","trend",`المزود رفع تكلفة «${x.n}» من ${fmt(x.r.from,2)} إلى ${fmt(x.r.to,2)} ر.س (${fmt(x.lost,2)} أقل ربح في القطعة).${isFinite(x.sug)?` عشان يبقى ربحك نفسه بيعها بـ ${fmt(x.sug,2)} ر.س.`:""}`,"#products","شوف المنتجات"]));
  stalled().forEach(c=>a.push(["p","mega",`حملة «${c.name}» صرفت ${fmt(c.sp,2)} ر.س آخر ٣ أيام وما جابت ولا طلب.`,"#campaigns","الحملات"]));
  if(!S.orders.length)a.push(["v","link","ما وصل أي طلب للحين. انسخ رابط الويب هوك من الإعدادات وحطه في سلة.","#settings","الإعدادات"]);
  return a}
/* the newest paid order, with its time as epoch ms (Riyadh clock, as Salla sends it) */
/* a campaign that spent in the last 3 days with no Salla order carrying its name */
function stalled(){if(!S.camp)return[];const t=today(),a=addDays(t,-2),k=x=>String(x||"").trim().toLowerCase();
  return Object.values(S.camp).map(c=>{let sp=0;for(const d in c.days)if(d>=a&&d<=t)sp+=c.days[d].spend;
    const n=S.orders.filter(o=>!cancelled(o)&&o.day>=a&&o.camp&&(k(o.camp)===k(c.id)||k(o.camp)===k(c.name))).length;return{name:c.name,sp,n}}).filter(c=>c.sp>=20&&c.n===0)}
function lastOrder(){const o=S.orders.find(x=>!cancelled(x));if(!o)return null;const ms=Date.parse(o.at.replace(" ","T")+"+03:00");return isFinite(ms)?{o,ms}:null}
function ago(ms){const m=Math.max(0,Math.round((Date.now()-ms)/6e4));if(m<1)return"لحظات";if(m<60)return`${m} دقيقة`;const h=Math.round(m/60);if(h<24)return h===1?"ساعة":h===2?"ساعتين":`${h} ساعات`;const d=Math.round(h/24);return d===1?"يوم":d===2?"يومين":`${d} أيام`}
function supList(){if(!S.sup)return[];const raw=Array.isArray(S.sup)?S.sup:(S.sup.balances||S.sup.suppliers||S.sup.panels||Object.entries(S.sup).map(([k,v])=>typeof v==="object"?{label:k,...v}:{label:k,balance_sar:v}));
  return raw.map(b=>({label:String(b.label||b.name||b.panel||"مورد"),bal:num(b.balance_sar!=null?b.balance_sar:b.balance)}))}

/* ---------- ask (answers come from your own numbers, no guessing) ---------- */
function answer(q){const p=period(),R=calc(p.a,p.b),t=today(),TD=calc(t,t);q=String(q||"");
  if(/اليوم/.test(q))return`اليوم: صافي <b class="n">${fmt(TD.net,2)}</b> ر.س من <b>${TD.orders}</b> طلب، والمبيعات <b class="n">${fmt(TD.rev,2)}</b> ر.س.`;
  if(/منتج|يبيع|مبيع/.test(q)){const top=prodStats(R.os)[0];return top?`أكثر منتج في ${esc(p.label)}: <b>${esc(top.name)}</b>، انباع <b>${fmt(top.q)}</b> مرة بـ <b class="n">${fmt(top.rev,2)}</b> ر.س.`:"ما فيه مبيعات في هالفترة."}
  if(/اعلان|إعلان|تيك|صرف/.test(q))return`صرف الإعلان في ${esc(p.label)}: <b class="n">${fmt(R.ads,2)}</b> ر.س، العائد <b class="n">${isFinite(R.roas)?fmt(R.roas,2)+"x":"—"}</b>، وتكلفة الطلب <b class="n">${isFinite(R.cpa)?fmt(R.cpa,2):"—"}</b> ر.س.`;
  if(/طلب/.test(q))return`عدد الطلبات في ${esc(p.label)}: <b>${R.orders}</b>، ومتوسط الطلب <b class="n">${fmt(R.aov,2)}</b> ر.س.`;
  if(/هدف/.test(q)){const M=calc(mStart(t),t),g=num(S.db.goals.monthly);return`وصلت <b class="n">${fmt(g?M.rev/g*100:0)}%</b> من هدف الشهر (<span class="n">${fmt(M.rev)}</span> من <span class="n">${fmt(g)}</span>).`}
  return`صافي ${esc(p.label)}: <b class="n">${fmt(R.net,2)}</b> ر.س. المبيعات <b class="n">${fmt(R.rev,2)}</b>، التكاليف <b class="n">${fmt(R.cost+R.fees+R.other,2)}</b>، والإعلان <b class="n">${fmt(R.ads,2)}</b>.`}

/* ---------- screens ---------- */
function periodBar(){return`<div class="periods" role="tablist" aria-label="الفترة">${PERIODS.map(([k,l])=>`<button type="button" class="chip ${S.period===k?"on":""}" data-period="${k}" role="tab" aria-selected="${S.period===k}">${l}</button>`).join("")}</div>
  <div class="custom ${S.period==="custom"?"on":""}"><input class="inp" type="date" id="cFrom" value="${esc(S.from||mStart(today()))}" aria-label="من"><input class="inp" type="date" id="cTo" value="${esc(S.to||today())}" aria-label="إلى"></div>`}
const card=(t,body,end="",sub="")=>`<div class="card"><div class="card-h"><div><h3>${t}</h3>${sub?`<span class="sub">${sub}</span>`:""}</div>${end}</div>${body}</div>`;
const kvr=(l,v,cls="")=>`<div class="kv"><span>${l}</span><b class="n ${cls}">${v}</b></div>`;
const hrow=(label,v,max,val,tone="")=>`<div class="hrow"><span>${esc(label)}</span><div class="ln ${tone}"><i style="width:${Math.max(2,max?v/max*100:0).toFixed(1)}%"></i></div><b class="n">${val}</b></div>`;
const pctTxt=v=>isFinite(v)?fmt(v*100,1)+"%":"—";
function orderRow(o){return`<button type="button" class="row" data-order="${esc(o.id)}"><span class="oico">${esc(first(o.items[0]&&o.items[0].name))}</span><div class="row-main"><b>${esc(o.items.map(i=>i.name).join("، ")||"طلب")}</b><small><span class="n">#${esc(o.ref)}</span> · ${esc(dLabel(o.day))} · <span class="n">${esc(o.time)}</span></small></div><div class="row-end"><b class="n">${fmt(o.amount,2)}</b>${stPill(o)}</div></button>`}
function monthRange(off){const t=today();let y=+t.slice(0,4),m=+t.slice(5,7)+off;while(m<1){m+=12;y--}const a=`${y}-${String(m).padStart(2,"0")}-01`;return{a,b:off===0?t:mEnd(a)}}

/* month-end forecast: pace so far, projected sales and net, against the goal */
function forecastCard(){const t=today(),ms=mStart(t),dn=+t.slice(8),dm=daysIn(t),M=calc(ms,t),goal=num(S.db.goals.monthly);
  const pr=M.rev/dn*dm,pn=M.net/dn*dm,gp=goal?pr/goal:NaN;
  return card("توقع آخر الشهر",`<div class="fc"><div><small>المبيعات المتوقعة</small><b class="n">${fmt(pr)}</b></div><div><small>الصافي المتوقع</small><b class="n ${pn<0?"neg":"pos"}">${fmt(pn)}</b></div></div>
   ${goal?`<div class="ln ${gp>=1?"g":""}" style="margin-top:12px"><i style="width:${Math.min(100,(gp||0)*100).toFixed(0)}%"></i></div><p class="note">${gp>=1?`على هالمعدل بتتجاوز هدف الشهر (<span class="n">${fmt(goal)}</span>).`:`على هالمعدل بتوصل <span class="n">${fmt((gp||0)*100)}%</span> من الهدف. تحتاج <b class="n">${fmt(Math.max(0,(goal-M.rev)/Math.max(1,dm-dn+1)))}</b> ر.س يوميًا.`}</p>`:""}`,"",`على معدل أول <span class="n">${dn}</span> يوم من ${esc(mLabel(t))}`)}
/* subscriptions due in the next 30 days */
function obligationsCard(){const t=today(),end=addDays(t,30),L=[];
  for(const e of S.db.expenses.filter(x=>x.monthly&&x.cat!=="owner")){const dom=+(e.start||t).slice(8);let d=t.slice(0,8)+String(Math.min(dom,daysIn(t))).padStart(2,"0");if(d<t){const nm=addDays(mEnd(t),1);d=nm.slice(0,8)+String(Math.min(dom,daysIn(nm))).padStart(2,"0")}if(d<=end)L.push({d,e})}
  L.sort((a,b)=>a.d.localeCompare(b.d));const tot=L.reduce((s,x)=>s+num(x.e.amount),0);
  return card("التزامات الـ 30 يوم الجاية",L.length?L.map(x=>`<div class="row"><span class="tl-bar v"></span><div class="row-main"><b>${esc(x.e.note||CATS[x.e.cat]||"اشتراك")}</b><small>${esc(dLabel(x.d))}</small></div><b class="n">${fmt(num(x.e.amount),2)}</b></div>`).join(""):empty("clock","ما فيه التزامات","سجّل اشتراكاتك الشهرية من المصاريف."),L.length?`<span class="sub n">${fmt(tot,2)}</span>`:"")}

function scrHome(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b),t=today(),TD=calc(t,t);
  const al=alerts(R);const last=S.orders.slice().sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time)).slice(0,5);
  return`<div class="screen">
   <section class="hero">
    <div class="hero-top"><span>صافي الأرباح · ${esc(p.label)}</span>${delta(R.net,Pv.net)}</div>
    <div class="hero-val n">${fmt(R.net,2)} <small>ر.س</small></div>
    <p class="say">${TD.orders?`اليوم: صافي <b class="n">${fmt(TD.net,2)}</b> ر.س من <b>${TD.orders} ${TD.orders===1?"طلب":"طلبات"}</b>`:"ما فيه طلبات اليوم للحين"}${(()=>{const lo=lastOrder();return lo?`<span class="last ${Date.now()-lo.ms>864e5?"old":""}">${I("clock")} آخر طلب قبل ${ago(lo.ms)}</span>`:""})()}</p>
    ${curve(p,pp)}
    <div class="mini"><div><small>المبيعات</small><b class="n">${fmt(R.rev)}</b></div><div><small>التكاليف والرسوم</small><b class="n">${fmt(R.cost+R.fees+R.other)}</b></div><div><small>الإعلان</small><b class="n">${fmt(R.ads)}</b></div></div>
   </section>
   <div class="kpis">
    ${kpi("cash","p","الإيرادات",R.rev,"",0,R.rev,Pv.rev)}
    ${kpi("bag","v","الطلبات",R.orders,"",0,R.orders,Pv.orders)}
    ${kpi("trend","t","العائد على الإعلان",R.roas,"x",2,R.roas,Pv.roas)}
    ${kpi("card","y","متوسط الطلب",R.aov,"",2,R.aov,Pv.aov)}
   </div>
   ${al.length?card("تنبيهات",al.map(a=>`<${a[3]?`a href="${a[3]}"`:"div"} class="row"><span class="tile ${a[0]==="p"?"r":a[0]==="t"?"t":a[0]==="y"?"y":"v"}">${I(a[1])}</span><div class="row-main"><b style="white-space:normal">${esc(a[2])}</b>${a[4]?`<small>${esc(a[4])}</small>`:""}</div>${a[3]?I("chev","chev"):""}</${a[3]?"a":"div"}>`).join("")):""}
   ${card("آخر الطلبات",last.length?last.map(orderRow).join(""):empty("bag","ما وصلت طلبات","الطلبات توصل تلقائي من سلة."),`<a class="link" href="#orders">الكل</a>`)}
   ${forecastCard()}
   ${card("اسأل عن أرقامك",`<form class="ask" id="askForm" role="search">${I("search")}<input id="askQ" placeholder="مثال: كم ربحت اليوم؟" aria-label="اسأل عن أرقامك" autocomplete="off"><button type="submit" aria-label="اسأل">${I("chev")}</button></form>
    <div class="sug">${["كم ربحي هالفترة؟","كم ربحت اليوم؟","أكثر منتج يبيع","وين راح الإعلان؟","وين وصلت من الهدف؟"].map(q=>`<button type="button" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>
    ${S.answer?`<div class="answer" role="status">${S.answer}</div>`:""}`,"","الجواب من أرقامك الفعلية")}
  </div>`}

function scrSummary(){const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);const k=R.rev?100/R.rev:0;
  const parts=[["تكلفة المنتجات",R.cost,"#7C6BFF"],["الإعلان",R.ads,"#F2B544"],["رسوم الدفع",R.fees,"#3EA8FF"],["مصاريف واشتراكات",R.other,"#A792E6"],["الصافي",Math.max(0,R.net),"#00E5D4"]];
  return`<div class="screen">
   <button type="button" class="qa" data-act="pdf"><span class="tile p">${I("chart")}</span><div><b>تقرير PDF للفترة</b><small>الأرباح والمنتجات والحملات والعملاء</small></div>${I("chev","chev")}</button>
   ${card("وين راحت كل ريال",R.rev?donut(parts,isFinite(R.margin)?fmt(R.margin*100,0)+"%":"—","هامش الربح")+`<p class="note">من كل <b class="n">100</b> ر.س مبيعات: <span class="n">${fmt(R.cost*k)}</span> للمورد، <span class="n">${fmt(R.ads*k)}</span> للإعلان، <span class="n">${fmt((R.fees+R.other)*k)}</span> رسوم ومصاريف، ويبقى لك <b class="n">${fmt(R.net*k)}</b>.</p>`:empty("chart","ما فيه مبيعات بالفترة",""),"",esc(p.label))}
   ${card("المؤشرات",[
     kvr("هامش الربح",pctTxt(R.margin)+" "+delta(R.margin,Pv.margin)),
     kvr("العائد على الإعلان ROAS",isFinite(R.roas)?fmt(R.roas,2)+"x":"—"),
     kvr("تكلفة الطلب من الإعلان CPA",isFinite(R.cpa)?fmt(R.cpa,2):"—"),
     kvr("متوسط قيمة الطلب",fmt(R.aov,2)),
     kvr("الإعلان من المبيعات",R.rev?pctTxt(R.ads/R.rev):"—"),
     kvr("رسوم الدفع من المبيعات",R.rev?pctTxt(R.fees/R.rev):"—"),
     kvr("طلبات ملغية",S.orders.filter(o=>o.day>=p.a&&o.day<=p.b&&cancelled(o)).length)].join(""))}
   ${forecastCard()}
   ${obligationsCard()}
  </div>`}

function scrRevenue(){const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);const ds=dayList(p.a,p.b).slice(-31);const vals=ds.map(d=>R.D[d]?R.D[d].rev:0);
  const months=[-5,-4,-3,-2,-1,0].map(o=>{const m=monthRange(o);return{m,v:calc(m.a,m.b).rev}});const ps=prodStats(R.os);const mx=Math.max(1,...ps.map(x=>x.rev));const nd=Math.max(1,ds.length);
  return`<div class="screen">
   <div class="kpis">${kpi("cash","p","الإيرادات",R.rev,"",0,R.rev,Pv.rev)}${kpi("bag","v","الطلبات",R.orders,"",0,R.orders,Pv.orders)}${kpi("card","y","متوسط قيمة الطلب",R.aov,"",2,R.aov,Pv.aov)}${kpi("trend","t","متوسط الإيراد اليومي",R.rev/nd,"",0,R.rev/nd,Pv.rev/Math.max(1,dayList(pp.a,pp.b).length))}</div>
   ${card("الإيرادات اليومية",vals.some(v=>v)?bars(ds,vals,S.sel||"",d=>String(+d.slice(8))):empty("chart","ما فيه مبيعات",""),"",esc(p.label))}
   ${card("الإيرادات الشهرية",bars(months.map(x=>x.m.a),months.map(x=>x.v),today().slice(0,8)+"01",d=>AR_M[+d.slice(5,7)-1].slice(0,6)),"","آخر ٦ شهور")}
   ${card("المبيعات حسب المنتج",ps.length?ps.map(x=>hrow(x.name,x.rev,mx,fmt(x.rev))).join(""):empty("box","ما فيه مبيعات",""))}
  </div>`}

function scrOrders(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const all=S.orders.filter(o=>o.day>=p.a&&o.day<=p.b).sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time));
  const cnt={all:all.length,done:all.filter(o=>ok(o)&&!cancelled(o)).length,cancel:all.filter(cancelled).length};cnt.open=cnt.all-cnt.done-cnt.cancel;
  let os=all;if(S.status==="done")os=os.filter(o=>ok(o)&&!cancelled(o));if(S.status==="open")os=os.filter(o=>!cancelled(o)&&!ok(o));if(S.status==="cancel")os=os.filter(cancelled);
  const q=S.q.trim();if(q)os=os.filter(o=>(o.ref+" "+o.items.map(i=>i.name).join(" ")+" "+o.customer+" "+o.city).includes(q));
  const chip=(k,l)=>`<button type="button" class="chip ${S.status===k?"on":""}" data-status="${k}">${l} <span class="n">${cnt[k]}</span></button>`;
  const nd=Math.max(1,dayList(p.a,p.b).length),pre=R.rev-R.cost-R.fees,ppre=Pv.rev-Pv.cost-Pv.fees,ex=all.filter(cancelled);
  return`<div class="screen">
   <div class="kpis">${kpi("bag","v","الطلبات",R.orders,"",0,R.orders,Pv.orders)}${kpi("cash","p","الإيرادات",R.rev,"",0,R.rev,Pv.rev)}${kpi("trend","t","صافي الطلبات قبل الإعلان",pre,"",0,pre,ppre)}${kpi("clock","y","متوسط الطلبات يوميًا",R.orders/nd,"",1)}</div>
   <label class="search">${I("search")}<input id="q" type="search" placeholder="رقم الطلب، المنتج، العميل أو المدينة" value="${esc(S.q)}" aria-label="بحث في الطلبات"></label>
   <div class="chips">${chip("all","الكل")}${chip("done","مكتملة")}${chip("open","قيد التنفيذ")}${chip("cancel","ملغية")}</div>
   ${card("طلبات سلة",os.length?os.slice(0,300).map(orderRow).join(""):empty("bag","ما فيه طلبات هنا",q?"جرّب كلمة ثانية.":"غيّر الفترة أو انتظر وصول طلبات."),`<span class="sub n">${os.length}</span>`)}
   ${ex.length&&S.status!=="cancel"?card("طلبات مستبعدة",`<p class="note" style="margin-top:0">ملغية أو مسترجعة، ما تنحسب في الأرقام.</p>`+ex.slice(0,20).map(orderRow).join(""),`<span class="sub n">${fmt(ex.reduce((s,o)=>s+o.amount,0),2)}</span>`):""}
  </div>`}

function scrPnl(){const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const rows=[["الإيرادات",R.rev,Pv.rev,""],["تكلفة المنتجات",-R.cost,-Pv.cost,"neg"],["رسوم الدفع",-R.fees,-Pv.fees,"neg"],["مجمل الربح",R.rev-R.cost-R.fees,Pv.rev-Pv.cost-Pv.fees,"sum"],["الإعلانات",-R.ads,-Pv.ads,"neg"],["مصاريف واشتراكات",-R.other,-Pv.other,"neg"],["صافي الربح",R.net,Pv.net,"total"]];
  const mx=Math.max(1,R.rev);const col=(v,c,l)=>`<div><i style="height:${Math.max(2,Math.abs(v)/mx*100)}%;background:${c}"></i>${l}</div>`;
  return`<div class="screen">
   ${card("قائمة الأرباح والخسائر",`<div class="tblw"><table class="tbl"><thead><tr><th>البند</th><th class="n">${esc(p.label)}</th><th class="n">السابقة</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r[3]==="total"||r[3]==="sum"?"tot":""}"><td>${r[0]}</td><td class="n ${r[3]==="neg"?"neg":r[3]==="total"?(r[1]<0?"neg":"pos"):""}">${fmt(r[1],2)}</td><td class="n">${fmt(r[2],2)}</td></tr>`).join("")}</tbody></table></div>
    <p class="note">هامش الربح <b class="n">${pctTxt(R.margin)}</b>${R.unknown?` · فيه <span class="n">${R.unknown}</span> منتج بدون تكلفة، الصافي أعلى من الحقيقة.`:""}</p>`)}
   ${card("من المبيعات للصافي",`<div class="wf">${col(R.rev,"#FF3D7F","مبيعات")}${col(R.cost,"#7C6BFF","تكلفة")}${col(R.fees,"#3EA8FF","رسوم")}${col(R.ads,"#F2B544","إعلان")}${col(R.other,"#A792E6","مصاريف")}${col(Math.max(0,R.net),"#00E5D4","صافي")}</div>`)}
   ${forecastCard()}
  </div>`}

function scrReports(){const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const cmp=[["الإيرادات","rev",2],["الطلبات","orders",0],["متوسط الطلب","aov",2],["الإعلان","ads",2,1],["صافي الربح","net",2]];
  const wd=[0,0,0,0,0,0,0],wc=[0,0,0,0,0,0,0];dayList(p.a,p.b).forEach(d=>{wc[weekday(d)]++;wd[weekday(d)]+=R.D[d]?R.D[d].rev:0});const wavg=wd.map((v,i)=>wc[i]?v/wc[i]:0);
  const hr=Array(24).fill(0);R.os.forEach(o=>hr[+o.time.slice(0,2)||0]++);
  const all=S.orders.filter(o=>!cancelled(o));const cm={};all.forEach(o=>{const k=o.customer||"";if(!k)return;const x=cm[k]||(cm[k]={n:k,c:0,s:0,city:o.city,items:new Set()});x.c++;x.s+=o.amount;o.items.forEach(i=>x.items.add(i.name))});
  const cs=Object.values(cm).sort((a,b)=>b.s-a.s),ret=cs.filter(x=>x.c>1).length;
  const geo={};R.os.forEach(o=>{const k=o.city||"غير محدد";const x=geo[k]||(geo[k]={c:0,s:0});x.c++;x.s+=o.amount});const gl=Object.entries(geo).sort((a,b)=>b[1].s-a[1].s);const gm=Math.max(1,...gl.map(x=>x[1].s));
  const pairs={};cs.forEach(x=>{const it=[...x.items].sort();for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length;j++){const k=it[i]+" + "+it[j];pairs[k]=(pairs[k]||0)+1}});const pl=Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const acq=R.ads&&cs.length?R.ads/Math.max(1,new Set(R.os.map(o=>o.customer).filter(Boolean)).size):NaN,ltv=cs.length?cs.reduce((s,x)=>s+x.s,0)/cs.length:0;
  return`<div class="screen">
   ${card("مقارنة الفترات",`<div class="tblw"><table class="tbl"><thead><tr><th></th><th class="n">${esc(p.label)}</th><th class="n">السابقة</th><th class="n">التغيّر</th></tr></thead><tbody>${cmp.map(c=>`<tr><td>${c[0]}</td><td class="n">${fmt(R[c[1]],c[2])}</td><td class="n">${fmt(Pv[c[1]],c[2])}</td><td>${delta(R[c[1]],Pv[c[1]],c[3])}</td></tr>`).join("")}</tbody></table></div>`)}
   ${card("متوسط الإيرادات حسب اليوم",R.orders?bars([0,1,2,3,4,5,6],wavg,wavg.indexOf(Math.max(...wavg)),d=>AR_D[d].replace("ال","").slice(0,5)):empty("chart","ما فيه بيانات",""))}
   ${card("أوقات البيع",R.orders?bars([...Array(24).keys()],hr,hr.indexOf(Math.max(...hr)),h=>h%3?"":String(h)):empty("clock","ما فيه بيانات",""),"",R.orders?`أكثر ساعة: <span class="n">${hr.indexOf(Math.max(...hr))}:00</span>`:"")}
   ${card("العملاء",`<div class="fc"><div><small>عملاء</small><b class="n">${cs.length}</b></div><div><small>رجعوا يشترون</small><b class="n">${ret}</b> <small class="n">${cs.length?fmt(ret/cs.length*100)+"%":""}</small></div></div>`+(cs.length?cs.slice(0,8).map(x=>`<div class="row"><span class="oico">${esc(first(x.n))}</span><div class="row-main"><b>${esc(x.n)}</b><small>${x.c} ${x.c===1?"طلب":"طلبات"}${x.city?" · "+esc(x.city):""}</small></div><b class="n">${fmt(x.s,2)}</b></div>`).join(""):empty("users","ما فيه أسماء عملاء","سلة ترسل اسم العميل مع الطلب.")),"","كل الفترات")}
   ${card("تكلفة جلب العميل ضد قيمته",kvr("تكلفة جلب العميل (الإعلان ÷ العملاء)",isFinite(acq)?fmt(acq,2):"—")+kvr("متوسط ما يصرفه العميل",fmt(ltv,2))+(isFinite(acq)&&ltv?`<p class="note">${ltv>acq?`كل عميل يجيب <b class="n">${fmt(ltv/acq,1)}x</b> من تكلفة جلبه.`:"تكلفة جلب العميل أعلى من قيمته. راجع الإعلانات."}</p>`:""))}
   ${(()=>{const cl=custStats(),t=today(),quiet=cl.filter(c=>c.n>=1&&c.last<addDays(t,-30)).sort((a,b)=>b.rev-a.rev).slice(0,8),top=cl.slice().sort((a,b)=>b.rev-a.rev).slice(0,5);
     const r=c=>`<div class="row"><span class="oico">${esc(first(c.name))}</span><div class="row-main"><b>${esc(c.name)}</b><small>${c.n} ${c.n===1?"طلب":"طلبات"}${c.city?" · "+esc(c.city):""} · آخر شراء ${esc(dLabel(c.last))}</small></div><b class="n">${fmt(c.rev)}</b></div>`;
     return card("أفضل العملاء",top.length?top.map(r).join(""):empty("users","ما فيه عملاء للحين",""))+card("عملاء ما رجعوا من ٣٠ يوم",quiet.length?quiet.map(r).join("")+`<p class="note">هذولي اشتروا قبل وسكتوا. كوبون خاص لهم ممكن يرجعهم.</p>`:empty("users","كل عملائك نشطين","ما فيه أحد غاب أكثر من ٣٠ يوم."),"",quiet.length?`<span class="sub n">${quiet.length}</span>`:"")})()}
   ${card("المدن",gl.length?gl.slice(0,8).map(([k,v])=>hrow(k,v.s,gm,`${fmt(v.s)} · ${v.c}`,"v")).join(""):empty("users","ما فيه بيانات",""))}
   ${card("منتجات يشتريها نفس العميل",pl.length?pl.map(([k,v])=>kvr(esc(k),v+" عميل")).join(""):empty("box","ما فيه تكرار للحين","يطلع لما عميل يشتري أكثر من منتج."))}
   ${card("التصدير",`<p class="note" style="margin-top:0">انسخ طلبات الفترة كجدول وألصقه في Excel أو Numbers.</p><button type="button" class="btn pri" data-act="pdf" style="margin-bottom:8px">${I("chart")} تقرير PDF للفترة</button><button type="button" class="btn ghost" data-act="csv">${I("refresh")} نسخ الطلبات (CSV)</button>`)}
  </div>`}

const CATS={ads:"إعلانات",sub:"اشتراكات وأدوات",supplier:"شحن مورد",content:"تصميم ومحتوى",refund:"تعويضات واسترجاع",bank:"رسوم بنكية",salary:"رواتب",other:"أخرى",owner:"سحب شخصي"};
function expForm(id){return`<form id="${id}" class="expForm" autocomplete="off">
  <div class="field"><label for="${id}Amt">المبلغ (ر.س)</label><input class="inp n" id="${id}Amt" name="amt" inputmode="decimal" required placeholder="0.00"></div>
  <div class="field"><label>التصنيف</label><div class="cats">${Object.entries(CATS).map(([k,l])=>`<button type="button" class="${S.ecat===k?"on":""}" data-cat="${k}">${l}</button>`).join("")}</div></div>
  <div class="field"><div class="seg"><button type="button" class="${S.emon?"":"on"}" data-mon="0">مرة وحدة</button><button type="button" class="${S.emon?"on":""}" data-mon="1">اشتراك شهري</button></div></div>
  <div class="grid2"><div class="field"><label for="${id}Date">التاريخ</label><input class="inp" id="${id}Date" name="date" type="date" value="${today()}"></div><div class="field"><label for="${id}Note">البيان</label><input class="inp" id="${id}Note" name="note" placeholder="مثال: اشتراك سلة"></div></div>
  <button class="btn pri" type="submit">${I("plus")} إضافة</button></form>`}
function expRow(e){return`<div class="row"><span class="tl-bar ${e.cat==="ads"?"y":e.monthly?"v":e.cat==="owner"?"t":""}"></span><div class="row-main"><b>${esc(e.note||CATS[e.cat]||"مصروف")}</b><small>${esc(CATS[e.cat]||"")} · ${e.monthly?"شهري":esc(dLabel(e.date))}</small></div><b class="n">${fmt(num(e.amount),2)}</b><button type="button" class="icon-del" data-del="${esc(e.id)}" aria-label="حذف">${I("trash")}</button></div>`}
function scrExpenses(){
  const p=period(),R=calc(p.a,p.b);const inP=e=>e.date>=p.a&&e.date<=p.b;
  const once=S.db.expenses.filter(e=>!e.monthly&&e.cat!=="owner"&&inP(e)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const subs=S.db.expenses.filter(e=>e.monthly&&e.cat!=="owner");const own=S.db.expenses.filter(e=>e.cat==="owner"&&inP(e));
  const ttp=Object.entries(S.tt).filter(([d])=>d>=p.a&&d<=p.b).reduce((s,[,v])=>s+v.spend,0);
  const reg=once.reduce((s,e)=>s+num(e.amount),0),subP=R.other-once.filter(e=>e.cat!=="ads").reduce((s,e)=>s+num(e.amount),0);
  const byC={};once.forEach(e=>byC[e.cat]=(byC[e.cat]||0)+num(e.amount));if(subP>0)byC.sub=(byC.sub||0)+subP;if(ttp)byC.tt=ttp;const bl=Object.entries(byC).sort((a,b)=>b[1]-a[1]);const bm=Math.max(1,...bl.map(x=>x[1]));
  return`<div class="screen">
   <div class="kpis">${kpi("wallet","p","كل المصروفات",R.ads+R.other,"",0)}${kpi("box","v","مصروفات مسجلة",reg,"",0)}${kpi("clock","y","اشتراكات ثابتة",subP,"",0)}${kpi("mega","t","إعلانات تيك توك",ttp,"",0)}</div>
   ${card("تسجيل مصروف جديد",expForm("expForm"))}
   ${card("المصروفات المسجلة",once.length?once.map(expRow).join(""):empty("wallet","ما فيه مصروفات بالفترة","سجّل الإعلانات اليدوية والرسوم عشان يطلع الصافي صح."),`<span class="sub n">${fmt(reg,2)}</span>`)}
   ${card("حسب التصنيف",bl.length?bl.map(([k,v])=>hrow(k==="tt"?"تيك توك":CATS[k]||k,v,bm,fmt(v,2),k==="ads"||k==="tt"?"y":"v")).join(""):empty("chart","ما فيه بيانات",""))}
   ${card("الاشتراكات والمصاريف الثابتة الشهرية",subs.length?subs.map(expRow).join(""):empty("clock","ما فيه اشتراكات","اختر «اشتراك شهري» وقت التسجيل."),`<span class="sub n">${fmt(subs.reduce((s,e)=>s+num(e.amount),0),2)} / شهر</span>`)}
   ${card("السحوبات الشخصية والكاش",`<p class="note" style="margin-top:0">اللي تسحبه لنفسك ما ينقص من ربح المتجر، بس يوضح لك كم بقى فعليًا.</p>`+(own.length?own.map(expRow).join("")+kvr("الصافي بعد السحوبات",fmt(R.net-own.reduce((s,e)=>s+num(e.amount),0),2)):empty("wallet","ما فيه سحوبات","سجّلها بتصنيف «سحب شخصي».")))}
  </div>`}

function scrMore(){
  const t=today(),M=calc(mStart(t),t),goal=num(S.db.goals.monthly);
  const miss=new Set();S.orders.forEach(o=>o.items.forEach(i=>{const c=S.db.products[i.name];if(!(c&&c.cost!==""))miss.add(i.name)}));
  const low=supList().filter(s=>s.bal<num(S.db.settings.lowBal||50)).length;
  const li=(h,tile,ic,l,s)=>`<a class="lrow" href="#${h}"><span class="tile ${tile}">${I(ic)}</span><div class="row-main"><b>${l}</b>${s?`<small>${s}</small>`:""}</div>${I("chev","chev")}</a>`;
  const grp=(h,rows)=>`<div class="grp"><h4>${h}</h4><div class="card list">${rows}</div></div>`;
  return`<div class="screen">
   ${grp("نظرة عامة",li("summary","","chart","الملخص المالي","وين راح كل ريال · التوقعات"))}
   ${grp("البيع",li("revenue","t","trend","المبيعات","يومي وشهري وحسب المنتج")+li("products","v","box","المنتجات والأسعار",miss.size?`${miss.size} بدون تكلفة`:"كل التكاليف محددة")+li("suppliers","c","truck","المزودين والخدمات",S.supErr?"مو مربوطين":low?`${low} رصيد منخفض`:"الأرصدة"))}
   ${grp("الصرف",li("ads","y","mega","الإعلانات","الصرف مقابل المبيعات")+li("campaigns","p","target","الحملات","تكلفة الطلب لكل حملة")+li("expenses","r","wallet","المصاريف والاشتراكات","تسجيل · ثابتة · سحوبات"))}
   ${grp("التحليل",li("pnl","t","chart","الأرباح والخسائر","القائمة الكاملة")+li("reports","c","users","التحليلات والعملاء","مقارنة · أوقات · مدن")+li("goals","v","target","الأهداف",`<span class="n">${fmt(goal?M.rev/goal*100:0)}%</span> من هدف الشهر`))}
   ${grp("النظام",li("settings","","gear","الإعدادات","الربط · الرسوم · فحص البيانات")+`<button type="button" class="lrow" data-act="link"><span class="tile r">${I("link")}</span><div class="row-main"><b>الحساب والمفاتيح</b><small>تيك توك · المزودين · تسجيل الخروج</small></div>${I("chev","chev")}</button>`)}
  </div>`}

function scrProducts(){
  const ps=prodStats(S.orders.filter(o=>!cancelled(o)));const names=new Set([...ps.map(x=>x.name),...Object.keys(S.db.products)]);
  let arr=[...names].map(n=>ps.find(x=>x.name===n)||{name:n,q:0,rev:0,cost:0,known:true,orders:0});
  const has=n=>{const c=S.db.products[n];return c&&c.cost!==""&&c.cost!=null};
  if(S.ptab==="missing")arr=arr.filter(x=>!has(x.name));if(S.ptab==="top")arr=arr.sort((a,b)=>(b.rev-b.cost)-(a.rev-a.cost));else arr.sort((a,b)=>(has(a.name)?1:0)-(has(b.name)?1:0)||b.rev-a.rev);
  const q=S.q.trim();if(q)arr=arr.filter(x=>x.name.includes(q));
  const chip=(k,l)=>`<button type="button" class="chip ${S.ptab===k?"on":""}" data-ptab="${k}">${l}</button>`;
  const sim=ps.filter(x=>has(x.name)&&x.q);const sel=sim.find(x=>x.name===S.simP)||sim[0];
  let simH="";if(sel){const avg=sel.rev/sel.q,c=+S.db.products[sel.name].cost,np=S.simPrice!==""&&S.simPrice!=null?num(S.simPrice):avg,pr=np-c-feeOf(np),cur=avg-c-feeOf(avg);
    simH=`<div class="field"><label for="simP">المنتج</label><select class="inp" id="simP">${sim.map(x=>`<option ${x===sel?"selected":""}>${esc(x.name)}</option>`).join("")}</select></div>
     <div class="grid2"><div class="field"><label>سعر البيع الحالي</label><div class="inp n" style="display:flex;align-items:center">${fmt(avg,2)}</div></div><div class="field"><label for="simPrice">السعر الجديد</label><input class="inp n" id="simPrice" inputmode="decimal" value="${esc(S.simPrice==null?"":S.simPrice)}" placeholder="${fmt(avg,2)}"></div></div>
     ${kvr("ربح القطعة الحالي",fmt(cur,2))}${kvr("ربح القطعة بالسعر الجديد",fmt(pr,2),pr<0?"neg":"pos")}${kvr("الهامش الجديد",np?pctTxt(pr/np):"—")}
     <p class="note">لو بعت نفس الكمية (<span class="n">${fmt(sel.q)}</span>) يتغيّر ربحك بـ <b class="n ${pr-cur<0?"neg":"pos"}">${fmt((pr-cur)*sel.q,2)}</b> ر.س. هذا حساب فقط، ما يغيّر سعرك في سلة.</p>`}
  return`<div class="screen">
   <label class="search">${I("search")}<input id="q" type="search" placeholder="ابحث عن منتج" value="${esc(S.q)}" aria-label="ابحث عن منتج"></label>
   <div class="chips">${chip("all","الكل")}${chip("missing","بدون تكلفة")}${chip("top","الأكثر ربح")}</div>
   <p class="note" style="margin:0 4px">اضغط ${I("link")} جنب المنتج واربطه بخدمة المزود، وتكلفته تنحسب وتتحدث لحالها.</p>
   ${card("تكلفة المنتجات",arr.length?arr.map(x=>{const c=S.db.products[x.name];const v=has(x.name)?c.cost:"";const mg=x.rev&&has(x.name)?(x.rev-x.cost)/x.rev:NaN;
     return`<div class="row"><span class="oico">${esc(first(x.name))}</span><div class="row-main"><b>${esc(x.name)}</b><small>${x.orders?`${x.orders} طلب · <span class="n">${fmt(x.rev)}</span> ر.س`:"ما انباع للحين"}${isFinite(mg)?` · هامش <span class="n">${fmt(mg*100)}%</span>`:""}</small></div>${c&&c.link?`<button type="button" class="costin linked n" data-linkp="${esc(x.name)}" aria-label="مربوط بالمزود، عدّل الربط">${fmt(num(c.cost),2)}<small>${I("link")} تلقائي</small></button>`:`<input class="inp n costin ${v===""?"miss":""}" inputmode="decimal" data-cost="${esc(x.name)}" value="${esc(v)}" placeholder="التكلفة" aria-label="تكلفة ${esc(x.name)}"><button type="button" class="icon-btn sm" data-linkp="${esc(x.name)}" aria-label="اربط ${esc(x.name)} بخدمة المزود">${I("link")}</button>`}</div>${c&&c.rise?(()=>{const r=riseAlerts().find(z=>z.n===x.name);return`<div class="rise">${I("trend")}<div><b>المزود رفع التكلفة من <span class="n">${fmt(c.rise.from,2)}</span> إلى <span class="n">${fmt(c.rise.to,2)}</span></b><small>${r&&isFinite(r.sug)?`عشان يبقى ربح القطعة نفسه: بيعها بـ <span class="n">${fmt(r.sug,2)}</span> ر.س (حاليًا <span class="n">${fmt(r.ap,2)}</span>). ما أغير سعرك في سلة.`:"راجع سعر البيع."}</small></div><button type="button" class="link" data-ack="${esc(x.name)}">تمام</button></div>`})():""}`}).join(""):empty("box","ما فيه منتجات","تنضاف تلقائي مع أول طلب."),"","تكلفتك للقطعة عند المورد")}
   ${card("محاكي الأسعار",simH||empty("cash","حدّد تكلفة منتج انباع","المحاكي يحتاج تكلفة وسعر بيع فعلي."),"","جرّب سعر جديد وشوف أثره")}
  </div>`}
function scrSuppliers(){
  const list=supList(),tot=list.reduce((s,x)=>s+x.bal,0),mx=Math.max(1,...list.map(x=>x.bal)),lowAt=num(S.db.settings.lowBal||50);
  const days=dayList(addDays(today(),-6),today());const sp=S.db.expenses.filter(e=>e.cat==="supplier"&&e.date>=days[0]).reduce((s,e)=>s+num(e.amount),0)/7;
  return`<div class="screen">
   ${S.supErr?card("المزودين",empty("truck","المزودين مو مربوطين",S.supErr)+`<button type="button" class="btn pri" data-act="link">${I("link")} الربط</button>`):!S.sup?`<div class="card"><div class="skel" style="margin:10px 0"></div><div class="skel" style="width:60%"></div></div>`:`
   <section class="hero"><div class="hero-top"><span>إجمالي الأرصدة</span>${list.some(x=>x.bal<lowAt)?`<span class="pill dn">فيه رصيد منخفض</span>`:`<span class="pill up">تمام</span>`}</div>
    <div class="hero-val n">${fmt(tot,2)} <small>ر.س</small></div>${sp>0?`<p class="say">يكفي تقريبًا <b>${fmt(tot/sp)} يوم</b> على معدل شحنك الأسبوع الماضي</p>`:""}</section>
   ${card("رصيد المورد",list.map(b=>`<div class="row"><span class="oico">${esc(first(b.label).toUpperCase())}</span><div class="row-main"><b>${esc(b.label)}</b><div class="ln ${b.bal<lowAt?"":"t"}" style="margin-top:7px"><i style="width:${Math.max(3,b.bal/mx*100)}%"></i></div></div><div class="row-end"><b class="n">${fmt(b.bal,2)}</b>${b.bal<lowAt?`<span class="pill r">منخفض</span>`:`<span class="pill g">تمام</span>`}</div></div>`).join("")||empty("truck","ما فيه بيانات",""),`<button type="button" class="btn sm ghost" data-act="sup">${I("refresh")} تحديث</button>`)}`}
   ${card("شحن المزودين",(()=>{const L=S.db.expenses.filter(e=>e.cat==="supplier").sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,10);return L.length?L.map(expRow).join(""):empty("wallet","ما فيه شحنات مسجلة","سجّل الشحن بتصنيف «شحن مورد».")})())}
  </div>`}
function scrAds(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const ds=dayList(p.a,p.b).slice(-31),tv=ds.map(d=>S.tt[d]?S.tt[d].spend:0);
  const tt=Object.entries(S.tt).filter(([d])=>d>=p.a&&d<=p.b).reduce((s,[,v])=>({spend:s.spend+v.spend,imp:s.imp+v.imp,clk:s.clk+v.clk,pur:s.pur+v.pur}),{spend:0,imp:0,clk:0,pur:0});
  const dayAds=d=>expensesIn(d,d).ads;
  const rows=ds.slice().reverse().filter(d=>dayAds(d)||(R.D[d]&&R.D[d].rev)).slice(0,14);
  return`<div class="screen">
   <div class="kpis">${kpi("mega","y","صرف الإعلانات",R.ads,"",0,R.ads,Pv.ads,true)}${kpi("trend","t","العائد ROAS",R.roas,"x",2,R.roas,Pv.roas)}${kpi("bag","p","تكلفة الطلب CPA",R.cpa,"",2,R.cpa,Pv.cpa,true)}${kpi("chart","v","الضغطات",tt.clk,"",0)}${kpi("card","v","نسبة الضغط CTR",tt.imp?tt.clk/tt.imp*100:NaN,"%",2)}${kpi("cash","y","تكلفة 1,000 ظهور",tt.imp?tt.spend/tt.imp*1000:NaN,"",2)}</div>
   ${card("الصرف مقابل المبيعات يوم بيوم",rows.length?`<div class="tblw"><table class="tbl"><thead><tr><th>اليوم</th><th class="n">الصرف</th><th class="n">الطلبات</th><th class="n">المبيعات</th><th class="n">ROAS</th></tr></thead><tbody>${rows.map(d=>{const a=dayAds(d),r=R.D[d]||{rev:0,orders:0};return`<tr><td>${esc(dLabel(d))}</td><td class="n">${fmt(a)}</td><td class="n">${r.orders}</td><td class="n">${fmt(r.rev)}</td><td class="n ${a&&r.rev/a<1?"neg":""}">${a?fmt(r.rev/a,1)+"x":"—"}</td></tr>`}).join("")}</tbody></table></div>`:empty("mega","ما فيه صرف ولا مبيعات",""),"",esc(p.label))}
   ${card("تيك توك",S.ttErr?`<p class="note neg">${esc(S.ttErr)}</p>`:!S.db.settings.advertiser?`<p class="note" style="margin-top:0">حط رقم حساب الإعلانات (Advertiser ID) من الإعدادات عشان ينسحب الصرف تلقائي.</p><a class="btn ghost" href="#settings">الإعدادات</a>`:`
    ${tv.some(v=>v)?bars(ds,tv,"",d=>String(+d.slice(8))):""}
    ${kvr("الصرف",fmt(tt.spend,2))}${kvr("الظهور",fmt(tt.imp))}${kvr("الضغطات",fmt(tt.clk))}${kvr("مشتريات حسب تيك توك",fmt(tt.pur))}${kvr("طلبات سلة الفعلية",fmt(R.orders))}
    <p class="note">تيك توك يحسب مشتريات أكثر من الحقيقة. المرجع هو طلبات سلة.</p>`,S.ttErr?`<span class="pill r">مو مربوط</span>`:S.db.settings.advertiser?`<span class="pill g">مربوط</span>`:`<span class="pill y">ناقص</span>`)}
   <button type="button" class="qa" data-act="expense" data-cat-go="ads"><span class="tile y">${I("plus")}</span><div><b>سجّل صرف إعلان يدوي</b><small>سناب، انستقرام، مشاهير</small></div>${I("chev","chev")}</button>
  </div>`}
function scrCampaigns(){
  const p=period(),os=S.orders.filter(o=>!cancelled(o)&&o.day>=p.a&&o.day<=p.b);
  if(!S.db.settings.advertiser)return`<div class="screen">${card("الحملات",empty("mega","حط رقم حساب الإعلانات","من الإعدادات، عشان أجيب صرف كل حملة وأربطه بطلبات سلة."))}<a class="btn pri" href="#settings">الإعدادات</a></div>`;
  if(S.campErr)return`<div class="screen">${card("الحملات",`<p class="note neg">${esc(S.campErr)}</p>`)}</div>`;
  if(!S.camp)return`<div class="screen"><div class="card"><div class="skel" style="margin:10px 0"></div><div class="skel" style="width:60%"></div></div></div>`;
  const key=v=>String(v||"").trim().toLowerCase();
  const list=Object.values(S.camp).map(c=>{let sp=0,imp=0,clk=0;for(const d in c.days)if(d>=p.a&&d<=p.b){sp+=c.days[d].spend;imp+=c.days[d].imp;clk+=c.days[d].clk}
    const mine=os.filter(o=>o.camp&&(key(o.camp)===key(c.id)||key(o.camp)===key(c.name)));
    const rev=mine.reduce((t,o)=>t+o.amount,0),net=mine.reduce((t,o)=>t+o.amount-costOf(o).cost-feeOf(o.amount),0)-sp;
    return{...c,sp,imp,clk,n:mine.length,rev,net,cpa:mine.length?sp/mine.length:NaN}}).filter(c=>c.sp>0||c.n>0).sort((a,b)=>b.sp-a.sp);
  const matched=new Set();list.forEach(c=>os.forEach(o=>{if(o.camp&&(key(o.camp)===key(c.id)||key(o.camp)===key(c.name)))matched.add(o.id)}));
  const tagged=os.filter(o=>o.camp),unknownCamp=tagged.filter(o=>!matched.has(o.id)).length,noTag=os.length-tagged.length;
  const best=list.filter(c=>c.n>0).sort((a,b)=>a.cpa-b.cpa)[0];
  const tot=list.reduce((t,c)=>({sp:t.sp+c.sp,n:t.n+c.n}),{sp:0,n:0});
  return`<div class="screen">
   <div class="kpis">${kpi("mega","y","صرف الحملات",tot.sp,"",0)}${kpi("bag","p","طلبات من الحملات",tot.n,"",0)}${kpi("card","t","تكلفة الطلب",tot.n?tot.sp/tot.n:NaN,"",2)}${kpi("trend","v","تكلفة طلب أفضل حملة",best?best.cpa:NaN,"",2)}</div>
   ${best?`<p class="say" style="margin:0 4px">أفضل حملة: <b>${esc(best.name)}</b>، كل طلب كلّفك <b class="n">${fmt(best.cpa,2)}</b> ر.س.</p>`:""}
   ${card("كل حملة",list.length?`<div class="tblw"><table class="tbl"><thead><tr><th>الحملة</th><th class="n">الصرف</th><th class="n">الطلبات</th><th class="n">تكلفة الطلب</th><th class="n">الصافي</th></tr></thead><tbody>${list.map(c=>`<tr><td>${esc(c.name)}<br><small class="n" style="color:var(--ink-3)">${fmt(c.imp)} ظهور · ${fmt(c.clk)} ضغطة</small></td><td class="n">${fmt(c.sp,2)}</td><td class="n">${c.n}</td><td class="n">${c.n?fmt(c.cpa,2):"—"}</td><td class="n ${c.net<0?"neg":"pos"}">${fmt(c.net,2)}</td></tr>`).join("")}</tbody></table></div>`:empty("mega","ما فيه صرف ولا طلبات حملات","في هذي الفترة."))}
   ${card("من وين جات الطلبات",`${kvr("طلبات الفترة",fmt(os.length))}${kvr("مربوطة بحملة",fmt(matched.size))}${kvr("فيها حملة مو موجودة في تيك توك",fmt(unknownCamp))}${kvr("بدون حملة (مباشر أو غيره)",fmt(noTag))}
    <p class="note">الربط من حقل utm_campaign في طلب سلة. خلّ رابط الإعلان فيه <span class="n">utm_campaign=__CAMPAIGN_NAME__</span> عشان كل طلب ينحسب لحملته.</p>`)}
  </div>`}
function scrGoals(){const g=S.db.goals,t=today(),ms=mStart(t),M=calc(ms,t),goal=num(g.monthly),gp=goal?M.rev/goal:0,dn=+t.slice(8),dm=daysIn(t),left=Math.max(0,goal-M.rev),dl=Math.max(1,dm-dn+1);
  const lm=monthRange(-1),L=calc(lm.a,lm.b),grow=L.rev?goal/L.rev-1:NaN;
  const ds=dayList(ms,mEnd(ms));let acc=0;const cum=ds.map(d=>d<=t?(acc+=(M.D[d]?M.D[d].rev:0)):null);
  const W=320,H=120,X=i=>i/(ds.length-1)*W,Y=v=>H-4-(H-8)*Math.min(1,v/Math.max(1,goal,acc));
  const path=cum.map((v,i)=>v==null?"":`${i&&cum[i-1]!=null?"L":"M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  return`<div class="screen">
  <section class="hero"><div class="hero-top"><span>هدف ${esc(mLabel(t))}</span><span class="pill ${gp>=dn/dm?"up":"dn"} n">${fmt(gp*100)}%</span></div><div class="hero-val n">${fmt(M.rev)} <small>من ${fmt(goal)}</small></div><div class="ln g" style="margin-top:12px"><i style="width:${Math.min(100,gp*100).toFixed(0)}%"></i></div></section>
  ${card("مسار الهدف",`<div class="curve" style="margin-top:6px;height:120px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line class="grid" x1="0" y1="${Y(goal)}" x2="${W}" y2="${Y(goal)}"/><path class="prevl" d="M0,${H-4} L${W},${Y(goal)}"/><path class="line" d="${path}"/></svg></div><div class="legend2"><span><i></i>مبيعاتك المتراكمة</span><span><i class="d"></i>المسار المطلوب</span></div>`)}
  ${card("خطة الوصول للهدف",kvr("الباقي على الهدف",fmt(left,2))+kvr("الأيام الباقية",dl)+kvr("المطلوب يوميًا",fmt(left/dl,2))+kvr("طلبات يومية مطلوبة",M.aov?fmt(left/dl/M.aov,1):"—")+kvr("النمو المطلوب عن الشهر الماضي",isFinite(grow)?pctTxt(grow):"—",grow>0?"":"pos"))}
  ${card("إعدادات الأهداف",`<form id="goalForm"><div class="field"><label for="gM">هدف المبيعات الشهرية (ر.س)</label><input class="inp n" id="gM" inputmode="decimal" value="${esc(g.monthly)}"></div>
  <div class="field"><label for="gG">هامش الربح المستهدف (%)</label><input class="inp n" id="gG" inputmode="decimal" value="${esc(g.margin)}"></div>
  <button class="btn pri" type="submit">حفظ</button></form>`)}</div>`}
function scrSettings(){const s=S.db.settings;
  const miss=new Set();S.orders.forEach(o=>o.items.forEach(i=>{const c=S.db.products[i.name];if(!(c&&c.cost!==""))miss.add(i.name)}));
  const noItems=S.orders.filter(o=>!o.items.length).length;
  const chk=(ok2,t,sub)=>`<div class="row"><span class="tile ${ok2?"t":"y"}">${I(ok2?"ok":"bell")}</span><div class="row-main"><b>${t}</b><small>${sub}</small></div></div>`;
  return`<div class="screen">
  <div class="card" style="display:flex;gap:12px;align-items:center"><span class="avatar">${esc(first(FF.name||"ف"))}</span><div style="flex:1;min-width:0"><b>${esc(FF.name||"حسابي")}</b><small class="sub" style="display:block">فلاش المالية</small></div><button type="button" class="link" data-act="link">الحساب</button></div>
  ${card("المزامنة والربط",S.me?`<label class="field"><span class="sub">رابط الويب هوك في سلة</span><input class="inp n" style="font-size:12px" readonly value="${esc(S.me.webhook||"")}" id="hookUrl"></label><p class="note">في سلة: التطبيقات ← ويب هوك ← أضف الرابط واختر أحداث الطلبات.${S.me.orders?` وصل <b class="n">${S.me.orders}</b> طلب.`:""}</p><button type="button" class="btn ghost" data-act="copy" style="margin-top:10px">${I("link")} نسخ الرابط</button>`:`<div class="skel"></div>`,S.me?S.me.orders?`<span class="pill g">يستقبل</span>`:`<span class="pill y">ما وصل شي</span>`:"")}
  ${card("رسوم سلة وقواعد الحساب",`<form id="setForm">
   <div class="grid2"><div class="field"><label for="sFee">نسبة رسوم الدفع %</label><input class="inp n" id="sFee" inputmode="decimal" value="${esc(s.fee)}"></div><div class="field"><label for="sFix">رسوم ثابتة لكل طلب (ر.س)</label><input class="inp n" id="sFix" inputmode="decimal" value="${esc(s.feeFixed||0)}"></div></div>
   <label class="sw"><span>ضريبة 15% على الرسوم</span><input type="checkbox" id="sVat" ${s.feeVat?"checked":""}></label>
   <div class="grid2"><div class="field"><label for="sAdv">رقم حساب إعلانات تيك توك</label><input class="inp n" id="sAdv" inputmode="numeric" value="${esc(s.advertiser)}" placeholder="Advertiser ID"></div><div class="field"><label for="sLow">حد تنبيه رصيد المورد</label><input class="inp n" id="sLow" inputmode="decimal" value="${esc(s.lowBal||50)}"></div></div>
   <p class="note">الصافي = المبيعات − تكلفة المنتجات − رسوم الدفع − الإعلانات − المصاريف. الطلبات الملغية والمسترجعة مستبعدة، والسحوبات الشخصية ما تنحسب.</p>
   <button class="btn pri" type="submit" style="margin-top:10px">حفظ</button></form>`)}
  ${card("فحص صحة البيانات",chk(S.orders.length>0,"طلبات سلة",S.orders.length?`${S.orders.length} طلب، آخر تحديث ${S.lastSync?new Date(S.lastSync).toLocaleTimeString("ar-SA-u-nu-latn",{hour:"2-digit",minute:"2-digit"}):"—"}`:"ما وصل أي طلب")+chk(!miss.size,"تكلفة المنتجات",miss.size?`${miss.size} منتج بدون تكلفة`:"كلها محددة")+chk(!noItems,"تفاصيل الطلبات",noItems?`${noItems} طلب بدون منتجات`:"سليمة")+chk(!!s.advertiser&&!S.ttErr,"تيك توك",S.ttErr||(s.advertiser?"مربوط":"ناقص رقم الحساب"))+chk(!S.supErr&&!!S.sup,"المزودين",S.supErr||(S.sup?"مربوطين":"جاري التحميل")))}
  <button type="button" class="qa" data-act="sync"><span class="tile t">${I("refresh")}</span><div><b>تحديث البيانات الحين</b><small>سلة · تيك توك · المزودين</small></div></button>
  <button type="button" class="qa" data-act="link"><span class="tile r">${I("out")}</span><div><b>رمز الدخول والمفاتيح وتسجيل الخروج</b><small>من إعدادات التطبيق</small></div>${I("chev","chev")}</button></div>`}

const backTo=`<a class="back" href="#more">${I("back")} المزيد</a>`;
const ROUTES={home:["الرئيسية",scrHome],summary:["الملخص المالي",scrSummary],revenue:["المبيعات",scrRevenue],orders:["الطلبات",scrOrders],products:["المنتجات والأسعار",scrProducts],suppliers:["المزودين والخدمات",scrSuppliers],
  ads:["الإعلانات",scrAds],expenses:["المصاريف والاشتراكات",scrExpenses],pnl:["الأرباح والخسائر",scrPnl],reports:["التحليلات والعملاء",scrReports],campaigns:["الحملات",scrCampaigns],goals:["الأهداف",scrGoals],settings:["الإعدادات",scrSettings],more:["المزيد",scrMore]};
const PERIODS=[["today","اليوم"],["7","٧ أيام"],["month","هذا الشهر"],["last","الشهر الماضي"],["30","٣٠ يوم"],["custom","مخصص"]];
const SUB=new Set(["campaigns","summary","revenue","products","suppliers","ads","expenses","reports","goals","settings"]);
const NO_PERIOD=new Set(["more","products","suppliers","goals","settings"]);

function render(){
  const r=ROUTES[S.route]?S.route:"home";const [title,fn]=ROUTES[r];
  const tab=["home","orders","pnl"].includes(r)?r:"more";
  const nm=(FF.name||"").split(" ")[0];
  const alertsOn=S.err||calc(today(),today()).orders;
  const keep=document.activeElement&&document.activeElement.id;const pos=keep?document.activeElement.selectionStart:null;
  $("#app").innerHTML=`<header class="top">${SUB.has(r)?backTo:""}<div class="top-row">${r==="home"?`<div class="me"><span class="avatar">${esc(first(FF.name||"ف"))}</span><div><small>${hello()}</small><b>أهلًا${nm?`، <span>${esc(nm)}</span>`:""}</b></div></div>`:`<h1>${esc(title)}</h1>`}
     <button type="button" class="icon-btn" data-act="sync" aria-label="تحديث">${I("refresh")}</button>
     ${r==="home"?`<a class="icon-btn" href="#orders" aria-label="الطلبات">${I("bell")}${alertsOn?`<i class="dot"></i>`:""}</a>`:""}</div>
    ${NO_PERIOD.has(r)?"":periodBar()}</header>
   <main id="main">${S.loaded?fn():`<div class="screen"><div class="hero"><div class="skel" style="width:40%"></div><div style="height:90px"></div></div><div class="card"><div class="skel"></div></div></div>`}</main>
   <nav class="tabbar" aria-label="التنقل">
    <a href="#home" class="${tab==="home"?"on":""}">${I("home")}<span>الرئيسية</span></a>
    <a href="#orders" class="${tab==="orders"?"on":""}">${I("bag")}<span>الطلبات</span></a>
    <button type="button" class="fab" data-act="expense" aria-label="سجّل مصروف">${I("plus")}</button>
    <a href="#pnl" class="${tab==="pnl"?"on":""}">${I("chart")}<span>الأرباح</span></a>
    <a href="#more" class="${tab==="more"?"on":""}">${I("grid")}<span>المزيد</span></a></nav>`;
  if(keep){const n=document.getElementById(keep);if(n&&n.tagName==="INPUT"){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}}
  if(S.loaded&&!S.intro&&r==="home"){S.intro=1;intro()}
  clearTimeout(S.snapT);S.snapT=setTimeout(sendSnapshot,800);
}
/* first look at the dashboard: blocks rise in turn, the big number counts up */
function intro(){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const m=$("#main"),kids=m.querySelectorAll(".screen > *");
  kids.forEach((k,i)=>{k.classList.add("rise");k.style.animationDelay=(i*70)+"ms"});
  const tb=$(".tabbar");if(tb)tb.classList.add("pop");
  const v=m.querySelector(".hero-val");if(!v||!v.firstChild)return;
  const txt=v.firstChild.textContent,target=parseFloat(txt.replace(/[^\d.\-]/g,""));if(!isFinite(target))return;
  const t0=performance.now(),D=1100;
  (function step(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);
    v.firstChild.textContent=k<1?fmt(target*e,2)+" ":txt;if(k<1)requestAnimationFrame(step)})(t0);
}

/* ---------- sheet + toast ---------- */
function sheet(html){let bg=$(".sheet-bg"),sh=$(".sheet");if(!bg){bg=document.createElement("div");bg.className="sheet-bg";sh=document.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");document.body.append(bg,sh);bg.onclick=closeSheet}
  sh.innerHTML=`<div class="grab"></div>${html}`;requestAnimationFrame(()=>{bg.classList.add("on");sh.classList.add("on")})}
function closeSheet(){const bg=$(".sheet-bg"),sh=$(".sheet");if(bg){bg.classList.remove("on");sh.classList.remove("on")}}
let tT;function toast(m){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.append(t)}t.textContent=m;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),2200)}
function orderSheet(id){const o=S.orders.find(x=>x.id===id);if(!o)return;const c=costOf(o),fee=feeOf(o.amount),net=o.amount-c.cost-fee;
  sheet(`<div class="card-h"><h3>طلب <span class="n">#${esc(o.ref)}</span></h3>${stPill(o)}</div>
   <p class="sub" style="margin:0 0 12px">${esc(AR_D[weekday(o.day)])} ${esc(dLabel(o.day))} · <span class="n">${esc(o.time)}</span>${o.customer?" · "+esc(o.customer):""}${o.city?" · "+esc(o.city):""}${o.pay?" · "+esc(o.pay):""}</p>
   <section class="hero" style="padding:16px"><div class="orb"></div><div class="hero-top"><span>صافي الطلب</span>${c.unknown?`<span class="pill y">تكلفة ناقصة</span>`:o.amount?`<span class="pill up n">${fmt(net/o.amount*100)}%</span>`:""}</div><div class="hero-val n" style="font-size:32px">${fmt(net,2)} <small>ر.س</small></div></section>
   ${o.items.map(i=>{const p=S.db.products[i.name];return`<div class="kv"><span>${esc(i.name)} <span class="n">×${i.qty}</span></span><b class="n">${p&&p.cost!==""?"تكلفة "+fmt(+p.cost*i.qty,2):"بدون تكلفة"}</b></div>`}).join("")}
   <div class="kv"><span>مبلغ الطلب</span><b class="n">${fmt(o.amount,2)}</b></div><div class="kv"><span>تكلفة المورد</span><b class="n neg">${minus(c.cost)}</b></div><div class="kv"><span>رسوم الدفع</span><b class="n neg">${minus(fee)}</b></div>
   <div class="kv total"><span>الصافي</span><b class="n ${net<0?"neg":"pos"}">${fmt(net,2)} ر.س</b></div>
   <button type="button" class="btn ghost" style="margin-top:14px" data-act="close">إغلاق</button>`)}
function expenseSheet(cat){if(cat)S.ecat=cat;sheet(`<div class="card-h"><h3>سجّل مصروف</h3><button type="button" class="link" data-act="close">إلغاء</button></div>${expForm("expSheet")}`)}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("button,a");if(!t)return;
  if(t.dataset.period){S.period=t.dataset.period;render();return}
  if(t.dataset.status){S.status=t.dataset.status;render();return}
  if(t.dataset.ptab){S.ptab=t.dataset.ptab;render();return}
  if(t.dataset.atab){S.atab=t.dataset.atab;render();return}
  if(t.dataset.atabGo){S.atab=t.dataset.atabGo}
  if(t.dataset.order){orderSheet(t.dataset.order);return}
  if(t.dataset.linkp!=null){linkSheet(t.dataset.linkp);return}
  if(t.dataset.svc){$("#lId").value=t.dataset.svc;t.parentElement.querySelectorAll(".lrow").forEach(b=>b.classList.toggle("on",b===t));linkPreview();return}
  if(t.dataset.ack){const p=S.db.products[t.dataset.ack];if(p){delete p.rise;save();render()}return}
  if(t.dataset.day){const d=t.dataset.day;S.period="custom";S.from=d;S.to=d;S.sel=d;render();return}
  if(t.dataset.tip){S.tip=+t.dataset.tip;render();return}
  if(t.dataset.ask){S.answer=answer(t.dataset.ask);render();return}
  if(t.dataset.cat){S.ecat=t.dataset.cat;t.parentElement.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t));return}
  if(t.dataset.mon){S.emon=t.dataset.mon==="1";t.parentElement.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t));return}
  if(t.dataset.del){if(!confirm("تحذف المصروف؟"))return;S.db.expenses=S.db.expenses.filter(x=>x.id!==t.dataset.del);save();render();return}
  if(t.classList.contains("bar")){t.parentElement.querySelectorAll(".bar.on").forEach(b=>b.classList.remove("on"));t.classList.add("on");return}
  const a=t.dataset.act;if(!a)return;
  if(a==="sync"){toast("جاري التحديث…");syncOrders().then(()=>{loadTikTok();loadSuppliers();loadMe()})}
  else if(a==="link"){try{bridge.api.postMessage({svc:"open-settings"})}catch(err){toast("الربط متاح داخل التطبيق")}}
  else if(a==="sup"){S.sup=null;S.supErr="";render();loadSuppliers()}
  else if(a==="expense")expenseSheet(t.dataset.catGo);
  else if(a==="copy"){const v=S.me&&S.me.webhook;if(!v)return;const done=()=>toast("انسخ الرابط");(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(v):Promise.reject()).then(done).catch(()=>{const i=$("#hookUrl");if(i){i.select();try{document.execCommand("copy");done()}catch(x){toast("حدّد الرابط وانسخه")}}})}
  else if(a==="close")closeSheet();
  else if(a==="svcFind")svcFind();
  else if(a==="unlink"){const p=S.db.products[S.linkP];if(p){delete p.link;delete p.rise;save()}closeSheet();render()}
  else if(a==="pdf")exportPdf();
  else if(a==="csv"){const p=period();const rows=[["رقم الطلب","التاريخ","الوقت","المبلغ","الحالة","العميل","المدينة","المنتجات"]].concat(S.orders.filter(o=>o.day>=p.a&&o.day<=p.b).map(o=>[o.ref,o.day,o.time,o.amount,o.sname,o.customer,o.city,o.items.map(i=>i.name+" x"+i.qty).join(" | ")]));
    const csv=rows.map(r=>r.map(v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"').join(",")).join("\n");
    (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(csv):Promise.reject()).then(()=>toast(`انسخ ${rows.length-1} طلب، ألصقه في Excel`)).catch(()=>toast("ما قدرت أنسخ"))}
});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="q"){S.q=t.value;render()}
  if(t.id==="simPrice"){S.simPrice=t.value;const k=document.getElementById("simPrice");render();return}
  if(t.dataset.cost!=null){const n=t.dataset.cost,v=t.value.trim();if(v===""){delete S.db.products[n]}else if(isFinite(+v)){S.db.products[n]={cost:+v}}save()}
  if(t.id==="lU")linkPreview();
});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="cFrom"||t.id==="cTo"){S.from=$("#cFrom").value;S.to=$("#cTo").value;render()}
  if(t.id==="simP"){S.simP=t.value;S.simPrice=null;render()}
  if(t.id==="lSup"){$("#lId").value="";$("#lRes").innerHTML="";linkPreview()}
  if(t.dataset.cost!=null)render()});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target;
  if(f.id==="askForm"){const q=$("#askQ").value.trim();if(!q)return;S.answer=answer(q);render();return}
  if(f.classList.contains("expForm")){const amt=num(f.elements.amt.value);if(!(amt>0)){toast("اكتب المبلغ");return}
    const d=f.elements.date.value||today();S.db.expenses.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),amount:amt,cat:S.ecat,date:d,monthly:S.emon,start:S.emon?d:undefined,note:f.elements.note.value.trim()});
    save();closeSheet();toast("انضاف المصروف");render();return}
  if(f.id==="linkForm"){const id=$("#lId").value.trim(),sup=$("#lSup").value,u=num($("#lU").value);if(!id){toast("اختر الخدمة");return}if(!(u>0)){toast("اكتب عدد الوحدات");return}
    const p=S.db.products[S.linkP]||{cost:""};p.link={sup,id,units:u};delete p.rise;const c=linkCost(p.link);if(isFinite(c))p.cost=Math.round(c*10000)/10000;S.db.products[S.linkP]=p;
    save();closeSheet();toast("انربط، التكلفة صارت تتحدث لحالها");render();loadRates();return}
  if(f.id==="goalForm"){S.db.goals={monthly:num($("#gM").value),margin:num($("#gG").value)};save();toast("انحفظت الأهداف");location.hash="home"}
  if(f.id==="setForm"){const adv=$("#sAdv").value.trim(),ch=adv!==S.db.settings.advertiser;S.db.settings={fee:num($("#sFee").value),feeFixed:num($("#sFix").value),feeVat:$("#sVat").checked,advertiser:adv,lowBal:num($("#sLow").value)||50};save();sendPrefs();toast("انحفظ");if(ch){S.tt={};S.camp=null;loadTikTok();loadCampaigns()}render()}
});
async function loadMe(){try{const r=await pf("/api/me");S.me=await r.json();if(S.route==="settings")render()}catch(e){}}
function route(){S.route=(location.hash||"#home").slice(1)||"home";S.q="";S.answer="";closeSheet();render();window.scrollTo(0,0)}
addEventListener("hashchange",route);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-S.lastSync>60000)syncOrders()});
setInterval(()=>{if(!document.hidden)syncOrders()},120000);
window.ffIntro=()=>{S.intro=0;render()};
route();loadAll();loadMe();
})();
