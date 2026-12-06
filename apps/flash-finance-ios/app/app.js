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
const DEF={products:{},expenses:[],goals:{monthly:50000,margin:20},settings:{fee:0,advertiser:""}};
const S={orders:[],db:JSON.parse(JSON.stringify(DEF)),route:"home",period:"month",from:"",to:"",q:"",status:"all",loaded:false,err:"",tt:{},sup:null,supErr:"",ttErr:"",lastSync:0};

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
  loadTikTok();loadSuppliers();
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
  const cust=o.customer||{};
  return{id:String(o.id),ref:String(o.reference_id||o.id),at,day:at.slice(0,10),time:at.slice(11,16),amount:amt,status:String(st),sname:String(sname),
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
async function loadSuppliers(){
  try{const j=await native({svc:"sup",json:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"supplier_balance",arguments:{}}})});
    const res=j.result||{};let data=res.structuredContent;if(!data){try{data=JSON.parse(res.content[0].text)}catch(e){}}
    S.sup=data;S.supErr="";render();
  }catch(e){S.supErr=e.code==="server_not_connected"?"المزودين مو مربوطين: حط رابط الموصل من «الربط».":e.message;render()}
}

/* ---------- maths ---------- */
function costOf(o){let c=0,unknown=0;for(const it of o.items){const p=S.db.products[it.name];if(p&&isFinite(+p.cost)&&p.cost!=="")c+=(+p.cost)*it.qty;else unknown++}return{cost:c,unknown}}
const feeOf=a=>a*(num(S.db.settings.fee)/100);
function expensesIn(a,b){let ads=0,other=0;const days=dayList(a,b).length;
  for(const e of S.db.expenses){const amt=num(e.amount);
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
const badge=(a,b,inv)=>{if(!isFinite(a)||!isFinite(b)||b===0)return`<span class="badge eq">—</span>`;const c=(a-b)/Math.abs(b),up=c>=0,good=inv?!up:up;return`<span class="badge ${Math.abs(c)<.005?"eq":good?"up":"dn"}">${up?"▲":"▼"} <span class="n">${fmt(Math.abs(c)*100,0)}%</span></span>`};
const stat=(ic,tone,lbl,v,unit,dec,cur,pv,inv,pg)=>`<div class="stat ${tone}"><div class="stat-top"><span class="ico ${tone}">${I(ic)}</span>${badge(cur,pv,inv)}</div><div class="lbl">${esc(lbl)}</div><div class="val"><span class="n">${isFinite(v)?fmt(v,dec):"—"}</span>${unit?`<small>${esc(unit)}</small>`:""}</div>${pg!=null?`<div class="prog"><i style="width:${Math.max(3,Math.min(100,(isFinite(pg)?pg:0)*100)).toFixed(0)}%"></i></div>`:""}</div>`;
const empty=(ic,t,s)=>`<div class="empty">${I(ic)}<b>${esc(t)}</b><span>${esc(s)}</span></div>`;
function bars(R,key="rev"){const last=R.days.slice(-14);const vals=last.map(d=>R.D[d][key]),mx=Math.max(1,...vals);const t=today();let on=last.indexOf(t);if(on<0)on=vals.indexOf(Math.max(...vals));
  return`<div class="bars">${last.map((d,i)=>`<button type="button" class="bar${i===on?" on":""}" aria-label="${esc(dLabel(d))}: ${esc(fmt(vals[i]))}"><span class="tip n">${fmt(vals[i])}</span><i style="height:${Math.max(3,vals[i]/mx*100)}%"></i><small class="n">${+d.slice(8)}</small></button>`).join("")}</div>`}
function gauge(p){const N=26,on=Math.round(Math.max(0,Math.min(1,p))*N);let s="";for(let i=0;i<N;i++){const a=Math.PI*(1-i/(N-1)),cx=110,cy=104;s+=`<line x1="${(cx+74*Math.cos(a)).toFixed(1)}" y1="${(cy-74*Math.sin(a)).toFixed(1)}" x2="${(cx+96*Math.cos(a)).toFixed(1)}" y2="${(cy-96*Math.sin(a)).toFixed(1)}" class="${i<on?"on":""}"/>`}return`<svg class="gauge" viewBox="0 0 220 110" aria-hidden="true">${s}</svg>`}
function orderRow(o){const c=costOf(o),net=o.amount-c.cost-feeOf(o.amount);const x=cancelled(o);const ok=/complet|deliver|مكتمل|تم التنفيذ|تم التوصيل/i.test(o.status+" "+o.sname);
  return`<button type="button" class="row" data-order="${esc(o.id)}"><span class="ico ${x?"r":ok?"g":"y"}">${I("bag")}</span><div class="row-main"><b>${esc(o.items.map(i=>i.name).join("، ")||"طلب")}</b><small><span class="n">#${esc(o.ref)}</span> · ${esc(dLabel(o.day))} · <span class="n">${esc(o.time)}</span></small></div><div class="row-end"><b class="n">${fmt(o.amount,2)}</b><small class="${x?"neg":c.unknown?"":net<0?"neg":"pos"}">${x?"ملغي":c.unknown?"التكلفة ناقصة":`صافي <span class="n">${fmt(net,2)}</span>`}</small></div></button>`}
function alerts(R,T){const a=[];const t=today(),TD=calc(t,t);
  if(R.unknown)a.push(["r","box",`${R.unknown} منتج في طلبات الفترة ما له تكلفة. حدّدها من «المنتجات والتكلفة» عشان الصافي يطلع صح.`]);
  if(TD.ads>0&&TD.orders===0)a.push(["r","mega",`صرف إعلان اليوم ${fmt(TD.ads,2)} ر.س وما فيه طلبات للحين.`]);
  if(isFinite(R.margin)){const g=num(S.db.goals.margin)/100;if(R.margin<g)a.push(["y","trend",`هامش الربح ${fmt(R.margin*100,0)}% أقل من المستهدف ${fmt(g*100,0)}%.`]);else a.push(["g","ok",`هامش الربح ${fmt(R.margin*100,0)}% فوق المستهدف.`])}
  if(!S.orders.length)a.push(["b","link","ما وصل أي طلب للحين. انسخ رابط الويب هوك من «الربط» وحطه في سلة."]);
  if(S.err)a.unshift(["r","refresh",S.err]);
  return a}

/* ---------- screens ---------- */
function hello(){const h=riyadhNow().h;return h<12?"صباح الخير":"مساء الخير"}
/* smooth path through points (catmull-rom -> bezier) */
function smooth(pts){if(pts.length<2)return"";let d=`M${pts[0][0]},${pts[0][1]}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
  d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]},${p2[1]}`}return d}
function series(a,b){const days=dayList(a,b);if(days.length>1)return{labels:days.map(d=>+d.slice(8)),vals:days.map(d=>calcDay(d))};
  const h=Array(24).fill(0);S.orders.forEach(o=>{if(o.day===a&&!cancelled(o))h[+o.time.slice(0,2)||0]+=o.amount});let c=0;return{labels:h.map((_,i)=>i),vals:h.map(v=>c+=v),hourly:true}}
function calcDay(d){let s=0;for(const o of S.orders)if(o.day===d&&!cancelled(o))s+=o.amount;return s}
function area(p,pp){const cur=series(p.a,p.b),prv=series(pp.a,pp.b);const n=cur.vals.length,W=320,H=150,T=14,B=20;
  const mx=Math.max(1,...cur.vals,...prv.vals.slice(0,n));const X=i=>n<2?W/2:(i/(n-1))*W,Y=v=>T+(H-T-B)*(1-v/mx);
  const pc=cur.vals.map((v,i)=>[+X(i).toFixed(1),+Y(v).toFixed(1)]),pv=prv.vals.slice(0,n).map((v,i)=>[+X(i).toFixed(1),+Y(v).toFixed(1)]);
  let hi=cur.vals.indexOf(Math.max(...cur.vals));const last=pc[pc.length-1],top=pc[hi];
  const ticks=[0,Math.floor((n-1)/2),n-1].filter((v,i,a)=>a.indexOf(v)===i);
  return`<svg class="area" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="منحنى المبيعات"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--brand)" stop-opacity=".38"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></linearGradient></defs>
   ${[0,.33,.66].map(f=>`<line class="grid" x1="0" x2="${W}" y1="${(T+(H-T-B)*f).toFixed(1)}" y2="${(T+(H-T-B)*f).toFixed(1)}"/>`).join("")}
   <path class="prev" d="${smooth(pv)}"/><path class="fill" d="${smooth(pc)} L${W},${H-B} L0,${H-B} Z"/><path class="line" d="${smooth(pc)}"/></svg>
   <div class="area-pts">${top&&cur.vals[hi]>0?`<span class="pt" style="left:${top[0]/W*100}%;top:${top[1]/H*100}%"><em class="n">${fmt(cur.vals[hi])}</em></span>`:""}<span class="pt live" style="left:${last[0]/W*100}%;top:${last[1]/H*100}%"></span></div>
   <div class="area-x n">${ticks.map(i=>`<span>${cur.hourly?cur.labels[i]+":00":cur.labels[i]}</span>`).join("")}</div>`}
function donut(parts,center,sub){const tot=parts.reduce((s,p)=>s+Math.max(0,p[1]),0);const C=2*Math.PI*42;let off=0;
  const segs=tot?parts.filter(p=>p[1]>0).map(p=>{const len=p[1]/tot*C;const s=`<circle r="42" cx="60" cy="60" stroke="${p[2]}" stroke-dasharray="${Math.max(0,len-3).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;off+=len;return s}).join(""):"";
  return`<div class="donut"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="track" r="42" cx="60" cy="60"/>${segs}</svg><div class="donut-c"><b class="n">${center}</b><small>${esc(sub)}</small></div></div>
   <div class="legend">${parts.map(p=>`<div><i style="background:${p[2]}"></i><span>${esc(p[0])}</span><b class="n">${fmt(p[1])}</b></div>`).join("")}</div>`}
function scrHome(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b),t=today(),TD=calc(t,t),M=calc(mStart(t),t);
  const goal=num(S.db.goals.monthly),gp=goal?M.rev/goal:0,dn=+t.slice(8),proj=M.rev/dn*daysIn(t);
  const wd=[0,0,0,0,0,0,0];R.os.forEach(o=>wd[weekday(o.day)]+=o.amount);const wmx=Math.max(1,...wd),tw=weekday(t);
  const al=alerts(R);
  const feed=[...al.map(([tone,ic,tx])=>({tone,ic,t:tx,s:"تنبيه"})),...R.os.slice(0,4).map(o=>({tone:cancelled(o)?"r":"g",ic:"bag",t:`طلب #${o.ref} · ${o.items.map(i=>i.name).join("، ")||"طلب"}`,s:`${dLabel(o.day)} · ${o.time}`,amt:o.amount,id:o.id}))];
  return`<div class="screen">
   <section class="hero ${R.net<0?"neg":""}">
    <div class="hero-top"><span class="hero-lbl">${I("wallet")} صافي الأرباح</span>${badge(R.net,Pv.net)}</div>
    <div class="hero-val"><span class="n">${fmt(R.net,2)}</span><small>ر.س</small></div>
    <p class="hero-note">${esc(p.label)} · الفترة السابقة <b class="n">${fmt(Pv.net,2)}</b></p>
    <div class="mini">
     <div><small>المبيعات</small><b class="n">${fmt(R.rev)}</b></div>
     <div><small>التكاليف</small><b class="n">${fmt(R.cost+R.fees+R.other)}</b></div>
     <div><small>الإعلان</small><b class="n">${fmt(R.ads)}</b></div>
    </div>
   </section>
   <div class="stats">
    ${stat("cash","g","المبيعات",R.rev,"ر.س",0,R.rev,Pv.rev,false,goal?M.rev/goal:0)}
    ${stat("bag","b","الطلبات",R.orders,"",0,R.orders,Pv.orders,false,Pv.orders?R.orders/Pv.orders/2:R.orders?.5:0)}
    ${stat("mega","y","صرف الإعلان",R.ads,"ر.س",0,R.ads,Pv.ads,true,R.rev?R.ads/R.rev:0)}
    ${stat("trend","v","العائد على الإعلان",R.roas,"x",2,R.roas,Pv.roas,false,isFinite(R.roas)?R.roas/5:0)}
   </div>
   <div class="card glass">
    <div class="card-h"><div><h3>تدفق المبيعات</h3><span class="sub">${esc(p.label)}</span></div><div class="key"><span><i class="k1"></i>الحالية</span><span><i class="k2"></i>السابقة</span></div></div>
    <div class="big"><span class="n">${fmt(R.rev,2)}</span><small>ر.س</small> ${badge(R.rev,Pv.rev)}</div>
    <div class="area-wrap">${area(p,pp)}</div>
   </div>
   <div class="two">
    <div class="card glass"><div class="card-h"><h3>هدف ${esc(AR_M[+t.slice(5,7)-1])}</h3><a class="link" href="#goals">تعديل</a></div>
     <div class="gauge-wrap">${gauge(gp)}<div class="gauge-v"><b class="n">${fmt(Math.min(999,gp*100))}%</b><small><span class="n">${fmt(M.rev)}</span> من <span class="n">${fmt(goal)}</span></small></div></div>
     <div class="kv"><span>المتوقع آخر الشهر</span><b class="n">${fmt(proj)}</b></div>
     <div class="kv"><span>المطلوب يوميًا</span><b class="n">${fmt(Math.max(0,(goal-M.rev)/Math.max(1,daysIn(t)-dn+1)))}</b></div></div>
    <div class="card glass"><div class="card-h"><h3>وين تروح الفلوس</h3><span class="sub">${esc(p.label)}</span></div>
     ${R.rev?donut([["تكلفة المنتجات",R.cost,"var(--blue)"],["الإعلان",R.ads,"var(--amber)"],["رسوم ومصاريف",R.fees+R.other,"var(--violet)"],["الصافي",Math.max(0,R.net),"var(--brand)"]],isFinite(R.margin)?fmt(R.margin*100,0)+"%":"—","هامش الربح"):empty("chart","ما فيه مبيعات","")}</div>
   </div>
   <div class="card glass"><div class="card-h"><div><h3>المبيعات حسب اليوم</h3><span class="sub">اليوم مميّز</span></div></div>
    <div class="bars week">${[0,1,2,3,4,5,6].map(i=>`<button type="button" class="bar${i===tw?" on":""}" aria-label="${AR_D[i]}: ${fmt(wd[i])}"><span class="tip n">${fmt(wd[i])}</span><i style="height:${Math.max(4,wd[i]/wmx*100)}%"></i><small>${AR_D[i].replace("ال","")}${i===tw?" ·":""}</small></button>`).join("")}</div></div>
   <div class="actions">
    <a href="#expenses" class="action"><span class="tile">${I("plus")}</span><div><b>سجّل مصروف</b><small>إعلان، اشتراك، شحن مورد</small></div>${I("chev","chev")}</a>
    <a href="#products" class="action"><span class="tile alt">${I("box")}</span><div><b>تكلفة المنتجات</b><small>${R.unknown?`${R.unknown} بدون تكلفة`:"كلها محددة"}</small></div>${I("chev","chev")}</a>
   </div>
   <div class="card glass"><div class="card-h"><h3>النشاط الأخير</h3><a class="link" href="#orders">عرض الكل</a></div>
    <div class="tl">${feed.length?feed.map(f=>`<${f.id?`button type="button" data-order="${esc(f.id)}"`:"div"} class="tl-row ${f.tone}"><span class="tl-bar"></span><div class="row-main"><b>${esc(f.t)}</b><small class="n">${esc(f.s)}</small></div>${f.amt!=null?`<b class="n">${fmt(f.amt,2)}</b>`:""}</${f.id?"button":"div"}>`).join(""):empty("bag","ما فيه نشاط","الطلبات توصل تلقائي من سلة.")}</div></div>
   <div class="today"><div><small>صافي اليوم</small><b class="n ${TD.net<0?"neg":""}">${fmt(TD.net,2)}</b></div><div><small>طلبات اليوم</small><b class="n">${fmt(TD.orders)}</b></div><div><small>إعلان اليوم</small><b class="n">${fmt(TD.ads,2)}</b></div></div>
  </div>`}

function scrOrders(){
  const p=period(),R=calc(p.a,p.b);
  let os=S.orders.filter(o=>o.day>=p.a&&o.day<=p.b);
  if(S.status==="done")os=os.filter(o=>/complet|deliver|مكتمل|تم/i.test(o.status+" "+o.sname));
  if(S.status==="open")os=os.filter(o=>!cancelled(o)&&!/complet|deliver|مكتمل|تم/i.test(o.status+" "+o.sname));
  if(S.status==="cancel")os=os.filter(cancelled);
  const q=S.q.trim();if(q)os=os.filter(o=>(o.ref+" "+o.items.map(i=>i.name).join(" ")+" "+o.customer).includes(q));
  const chip=(k,l)=>`<button type="button" class="chip ${S.status===k?"on":""}" data-status="${k}">${l}</button>`;
  return`<div class="screen">
   <div class="stats">${stat("bag","b","الطلبات",R.orders,"",0)}${stat("cash","g","متوسط الطلب",R.aov,"ر.س",2)}</div>
   <div class="search">${I("search")}<input class="inp" id="q" type="search" inputmode="search" placeholder="رقم الطلب أو المنتج أو العميل" value="${esc(S.q)}" aria-label="بحث في الطلبات"></div>
   <div class="chips">${chip("all","الكل")}${chip("done","مكتملة")}${chip("open","قيد التنفيذ")}${chip("cancel","ملغية")}</div>
   <div class="card">${os.length?os.slice(0,300).map(orderRow).join(""):empty("bag","ما فيه طلبات هنا",q?"جرّب كلمة ثانية.":"غيّر الفترة أو انتظر وصول طلبات.")}</div>
  </div>`}

function scrAnalytics(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const prod={};R.os.forEach(o=>{o.items.forEach(i=>{const x=prod[i.name]||(prod[i.name]={q:0,rev:0,cost:0,known:true});x.q+=i.qty;x.rev+=i.total||o.amount/o.items.length;const c=S.db.products[i.name];if(c&&c.cost!==""&&isFinite(+c.cost))x.cost+=(+c.cost)*i.qty;else x.known=false})});
  const top=Object.entries(prod).sort((a,b)=>b[1].rev-a[1].rev).slice(0,8);const mx=Math.max(1,...top.map(x=>x[1].rev));
  const wd=[0,0,0,0,0,0,0];R.os.forEach(o=>wd[weekday(o.day)]+=o.amount);const wmx=Math.max(1,...wd);
  const hr=Array(24).fill(0);R.os.forEach(o=>hr[+o.time.slice(0,2)||0]++);const best=hr.indexOf(Math.max(...hr));
  const pay={};R.os.forEach(o=>{const k=o.pay||"غير محدد";pay[k]=(pay[k]||0)+o.amount});
  return`<div class="screen">
   <div class="card"><div class="card-h"><h3>الأرباح والخسائر</h3><span class="sub">${esc(p.label)}</span></div>
    <div class="kv"><span>المبيعات</span><b class="n">${fmt(R.rev,2)}</b></div>
    <div class="kv"><span>تكلفة المنتجات (المورد)</span><b class="n neg">${minus(R.cost)}</b></div>
    <div class="kv"><span>رسوم الدفع (${fmt(num(S.db.settings.fee),1)}%)</span><b class="n neg">${minus(R.fees)}</b></div>
    <div class="kv"><span>الإعلانات</span><b class="n neg">${minus(R.ads)}</b></div>
    <div class="kv"><span>مصاريف واشتراكات</span><b class="n neg">${minus(R.other)}</b></div>
    <div class="kv total"><span>الصافي</span><b class="n ${R.net<0?"neg":"pos"}">${fmt(R.net,2)} ر.س</b></div>
    <p class="note">هامش الربح <b class="n">${isFinite(R.margin)?fmt(R.margin*100,1)+"%":"—"}</b> · الفترة السابقة <b class="n">${fmt(Pv.net,2)}</b> ر.س ${badge(R.net,Pv.net)}</p></div>
   <div class="stats">${stat("cash","g","متوسط الطلب",R.aov,"ر.س",2,R.aov,Pv.aov)}${stat("mega","y","تكلفة الطلب من الإعلان",R.cpa,"ر.س",2,R.cpa,Pv.cpa,true)}${stat("trend","v","هامش الربح",R.margin*100,"%",1,R.margin,Pv.margin)}${stat("clock","b","أكثر ساعة طلبات",R.orders?best:NaN,":00",0)}</div>
   <div class="card"><div class="card-h"><h3>أكثر المنتجات مبيعًا</h3></div>
    ${top.length?`<table class="tbl"><thead><tr><th>المنتج</th><th class="n">الكمية</th><th class="n">المبيعات</th><th class="n">الربح</th></tr></thead><tbody>${top.map(([n,x])=>`<tr><td><b>${esc(n)}</b><div class="meter" style="margin-top:6px"><i style="width:${x.rev/mx*100}%"></i></div></td><td class="n">${fmt(x.q)}</td><td class="n">${fmt(x.rev)}</td><td class="n ${x.known?(x.rev-x.cost<0?"neg":"pos"):""}">${x.known?fmt(x.rev-x.cost):"—"}</td></tr>`).join("")}</tbody></table>`:empty("box","ما فيه مبيعات","")}</div>
   <div class="card"><div class="card-h"><h3>المبيعات حسب اليوم</h3></div>
    <div class="bars" style="height:150px">${[0,1,2,3,4,5,6].map(i=>`<button type="button" class="bar${wd[i]===Math.max(...wd)&&wd[i]>0?" on":""}"><span class="tip n">${fmt(wd[i])}</span><i style="height:${Math.max(3,wd[i]/wmx*100)}%"></i><small>${AR_D[i].replace("ال","")}</small></button>`).join("")}</div></div>
   <div class="card"><div class="card-h"><h3>طرق الدفع</h3></div>${Object.keys(pay).length?Object.entries(pay).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="kv"><span>${esc(k)}</span><b class="n">${fmt(v,2)}</b></div>`).join(""):empty("card","ما فيه بيانات","")}</div>
  </div>`}

const CATS={ads:"إعلانات",sub:"اشتراكات",supplier:"شحن مورد",refund:"تعويض عميل",salary:"رواتب",other:"أخرى"};
function scrExpenses(){
  const p=period(),R=calc(p.a,p.b);const list=S.db.expenses.filter(e=>e.monthly||(e.date>=p.a&&e.date<=p.b)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  return`<div class="screen">
   <div class="stats">${stat("mega","y","الإعلانات",R.ads,"ر.س",0)}${stat("wallet","v","مصاريف واشتراكات",R.other,"ر.س",0)}</div>
   <div class="card"><div class="card-h"><h3>تسجيل مصروف</h3></div>
    <form id="expForm" autocomplete="off">
     <div class="grid2"><div class="field"><label for="eAmt">المبلغ (ر.س)</label><input class="inp n" id="eAmt" inputmode="decimal" required placeholder="0.00"></div>
      <div class="field"><label for="eCat">التصنيف</label><select class="inp" id="eCat">${Object.entries(CATS).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></div></div>
     <div class="grid2"><div class="field"><label for="eDate">التاريخ</label><input class="inp" id="eDate" type="date" value="${today()}"></div>
      <div class="field"><label for="eMon">النوع</label><select class="inp" id="eMon"><option value="0">مرة وحدة</option><option value="1">اشتراك شهري</option></select></div></div>
     <div class="field"><label for="eNote">البيان</label><input class="inp" id="eNote" placeholder="مثال: اشتراك سلة"></div>
     <button class="btn pri block" type="submit">${I("plus")} إضافة</button></form></div>
   <div class="card"><div class="card-h"><h3>مصاريف الفترة</h3><span class="sub">${esc(p.label)}</span></div>
    ${list.length?list.map(e=>`<div class="row"><span class="ico ${e.cat==="ads"?"y":e.monthly?"v":"b"}">${I(e.cat==="ads"?"mega":e.monthly?"clock":"wallet")}</span><div class="row-main"><b>${esc(e.note||CATS[e.cat]||"مصروف")}</b><small>${esc(CATS[e.cat]||"")} · ${e.monthly?"شهري":esc(dLabel(e.date))}</small></div><div class="row-end"><b class="n">${fmt(num(e.amount),2)}</b></div><button type="button" class="icon-del" data-del="${esc(e.id)}" aria-label="حذف">${I("trash")}</button></div>`).join(""):empty("wallet","ما فيه مصاريف","سجّل الإعلانات والاشتراكات عشان يطلع الصافي صح.")}
    ${Object.keys(S.tt).length?`<p class="note">صرف تيك توك ينحسب تلقائي من الربط (${fmt(Object.entries(S.tt).filter(([d])=>d>=p.a&&d<=p.b).reduce((s,[,v])=>s+v.spend,0),2)} ر.س في الفترة).</p>`:""}</div>
  </div>`}

function scrMore(){
  const it=(h,ic,tone,l)=>`<a href="#${h}"><span class="ico ${tone}">${I(ic)}</span>${l}${I("chev","chev")}</a>`;
  return`<div class="screen">
   <div class="card menu">${it("products","box","g","المنتجات والتكلفة")}${it("suppliers","truck","b","المزودين")}${it("ads","mega","y","الإعلانات")}${it("goals","target","v","الأهداف")}</div>
   <div class="card menu"><button type="button" data-act="link"><span class="ico g">${I("link")}</span>الربط (ويب هوك سلة، تيك توك، المزودين)${I("chev","chev")}</button>${it("settings","gear","b","الإعدادات")}</div>
  </div>`}
const backTo=`<a class="back" href="#more">${I("back")} المزيد</a>`;
function scrProducts(){
  const names=new Set(Object.keys(S.db.products));S.orders.forEach(o=>o.items.forEach(i=>names.add(i.name)));
  const arr=[...names].sort((a,b)=>{const ua=!(S.db.products[a]&&S.db.products[a].cost!==""),ub=!(S.db.products[b]&&S.db.products[b].cost!=="");return ua===ub?a.localeCompare(b,"ar"):ua?-1:1});
  return`<div class="screen">${backTo}
   <div class="card"><div class="card-h"><h3>تكلفة كل منتج</h3><span class="sub">${arr.length} منتج</span></div>
    <p class="note" style="margin:0 0 8px">اكتب كم يكلفك المنتج الواحد عند المورد. المنتجات تنضاف هنا تلقائي أول ما تنباع.</p>
    ${arr.length?arr.map(n=>{const c=S.db.products[n];const v=c&&c.cost!==undefined?c.cost:"";return`<div class="row"><div class="row-main"><b>${esc(n)}</b>${v===""?`<small class="neg">بدون تكلفة</small>`:""}</div><input class="inp n" style="width:110px;text-align:center" inputmode="decimal" data-cost="${esc(n)}" value="${esc(v)}" placeholder="0.00" aria-label="تكلفة ${esc(n)}"></div>`}).join(""):empty("box","ما فيه منتجات للحين","تنضاف تلقائي مع أول طلب.")}</div>
  </div>`}
function scrSuppliers(){
  let body;
  if(S.supErr)body=empty("truck","المزودين مو مربوطين",S.supErr);
  else if(!S.sup)body=`<div class="skel" style="margin:10px 0"></div><div class="skel" style="width:60%"></div>`;
  else{const list=Array.isArray(S.sup)?S.sup:(S.sup.balances||S.sup.suppliers||S.sup.panels||Object.entries(S.sup).map(([k,v])=>typeof v==="object"?{label:k,...v}:{label:k,balance_sar:v}));
    body=list.map(b=>{const bal=num(b.balance_sar!=null?b.balance_sar:b.balance);return`<div class="row"><span class="ico ${bal<50?"r":"g"}">${I("truck")}</span><div class="row-main"><b>${esc(b.label||b.name||b.panel||"مورد")}</b>${bal<50?`<small class="neg">الرصيد منخفض</small>`:""}</div><div class="row-end"><b class="n">${fmt(bal,2)}</b><small>ر.س</small></div></div>`}).join("")||empty("truck","ما فيه بيانات","")}
  return`<div class="screen">${backTo}<div class="card"><div class="card-h"><h3>أرصدة المزودين</h3><button type="button" class="btn sm ghost" data-act="sup">${I("refresh")} تحديث</button></div>${body}</div></div>`}
function scrAds(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const tt=Object.entries(S.tt).filter(([d])=>d>=p.a&&d<=p.b).reduce((s,[,v])=>({spend:s.spend+v.spend,imp:s.imp+v.imp,clk:s.clk+v.clk,pur:s.pur+v.pur}),{spend:0,imp:0,clk:0,pur:0});
  return`<div class="screen">${backTo}
   <div class="stats">${stat("mega","y","صرف الإعلان",R.ads,"ر.س",0,R.ads,Pv.ads,true)}${stat("trend","v","العائد (ROAS)",R.roas,"x",2,R.roas,Pv.roas)}${stat("bag","b","تكلفة الطلب",R.cpa,"ر.س",2,R.cpa,Pv.cpa,true)}${stat("users","g","نقرات تيك توك",tt.clk,"",0)}</div>
   <div class="card"><div class="card-h"><h3>تيك توك</h3></div>
    ${S.ttErr?`<p class="note neg">${esc(S.ttErr)}</p>`:!S.db.settings.advertiser?`<p class="note">حط رقم حساب الإعلانات (Advertiser ID) من الإعدادات عشان ينسحب الصرف تلقائي.</p>`:`
    <div class="kv"><span>الصرف</span><b class="n">${fmt(tt.spend,2)}</b></div><div class="kv"><span>الظهور</span><b class="n">${fmt(tt.imp)}</b></div><div class="kv"><span>النقرات</span><b class="n">${fmt(tt.clk)}</b></div>
    <div class="kv"><span>مشتريات حسب تيك توك</span><b class="n">${fmt(tt.pur)}</b></div><div class="kv"><span>طلبات سلة الفعلية</span><b class="n">${fmt(R.orders)}</b></div>
    <p class="note">تيك توك يحسب مشتريات أكثر من الحقيقة. المرجع هو طلبات سلة.</p>`}</div>
  </div>`}
function scrGoals(){const g=S.db.goals;return`<div class="screen">${backTo}<div class="card"><div class="card-h"><h3>الأهداف</h3></div>
  <form id="goalForm"><div class="field"><label for="gM">هدف المبيعات الشهري (ر.س)</label><input class="inp n" id="gM" inputmode="decimal" value="${esc(g.monthly)}"></div>
  <div class="field"><label for="gG">هامش الربح المستهدف (%)</label><input class="inp n" id="gG" inputmode="decimal" value="${esc(g.margin)}"></div>
  <button class="btn pri block" type="submit">حفظ</button></form></div></div>`}
function scrSettings(){const s=S.db.settings,dark=document.documentElement.dataset.theme!=="light";return`<div class="screen">${backTo}
  <div class="card"><div class="card-h"><h3>المظهر</h3></div><div class="seg" role="group" aria-label="المظهر"><button type="button" class="${dark?"on":""}" data-theme="dark">داكن</button><button type="button" class="${dark?"":"on"}" data-theme="light">فاتح</button></div></div>
  <div class="card"><div class="card-h"><h3>الحساب</h3></div><form id="setForm">
   <div class="field"><label for="sFee">نسبة رسوم الدفع (%)</label><input class="inp n" id="sFee" inputmode="decimal" value="${esc(s.fee)}"><span class="note" style="margin:0">تنخصم من كل طلب. لو ما تعرفها خلّها 0.</span></div>
   <div class="field"><label for="sAdv">رقم حساب إعلانات تيك توك (Advertiser ID)</label><input class="inp n" id="sAdv" inputmode="numeric" value="${esc(s.advertiser)}"></div>
   <button class="btn pri block" type="submit">حفظ</button></form></div>
  <div class="card menu"><button type="button" data-act="sync"><span class="ico b">${I("refresh")}</span>تحديث البيانات الحين</button><button type="button" data-act="link"><span class="ico g">${I("link")}</span>الربط وتسجيل الخروج</button></div>
  <p class="note" style="text-align:center">${S.lastSync?`آخر تحديث ${new Date(S.lastSync).toLocaleTimeString("ar-SA-u-nu-latn",{hour:"2-digit",minute:"2-digit"})}`:""}</p></div>`}

const ROUTES={home:["الرئيسية",scrHome],orders:["الطلبات",scrOrders],analytics:["التحليلات",scrAnalytics],expenses:["المصاريف",scrExpenses],more:["المزيد",scrMore],
  products:["المنتجات",scrProducts],suppliers:["المزودين",scrSuppliers],ads:["الإعلانات",scrAds],goals:["الأهداف",scrGoals],settings:["الإعدادات",scrSettings]};
const TABS=[["home","home","الرئيسية"],["orders","bag","الطلبات"],["analytics","chart","التحليلات"],["expenses","wallet","المصاريف"],["more","grid","المزيد"]];
const PERIODS=[["today","اليوم"],["7","٧ أيام"],["month","هذا الشهر"],["last","الشهر الماضي"],["30","٣٠ يوم"],["custom","مخصص"]];
const NO_PERIOD=new Set(["more","products","suppliers","goals","settings"]);

function render(){
  const r=ROUTES[S.route]?S.route:"home";const [title,fn]=ROUTES[r];
  const tab=TABS.some(t=>t[0]===r)?r:"more";
  const light=document.documentElement.dataset.theme==="light";
  $("#app").innerHTML=`<header class="top"><div class="top-row">${r==="home"?`<div class="me"><span class="avatar">${esc((FF.name||"ف").trim().charAt(0))}</span><div><small>${hello()}</small><b>${esc((FF.name||"").split(" ")[0]||"فلاش ستور")}</b></div></div>`:`<h1>${esc(title)}</h1>`}
     <button type="button" class="icon-btn" data-act="sync" aria-label="تحديث">${I("refresh")}</button>${r==="home"?`<a class="icon-btn bell" href="#orders" aria-label="الطلبات">${I("bell")}${S.err||calc(today(),today()).orders?`<i class="dot"></i>`:""}</a>`:""}
     <button type="button" class="icon-btn" data-act="theme" aria-label="${light?"الوضع الداكن":"الوضع الفاتح"}">${I(light?"moon":"sun")}</button></div>
    ${NO_PERIOD.has(r)?"":`<div class="periods" role="tablist" aria-label="الفترة">${PERIODS.map(([k,l])=>`<button type="button" class="chip ${S.period===k?"on":""}" data-period="${k}" role="tab" aria-selected="${S.period===k}">${l}</button>`).join("")}</div>
    <div class="custom ${S.period==="custom"?"on":""}"><input class="inp" type="date" id="cFrom" value="${esc(S.from||mStart(today()))}" aria-label="من"><input class="inp" type="date" id="cTo" value="${esc(S.to||today())}" aria-label="إلى"></div>`}</header>
   <main id="main">${S.loaded?fn():`<div class="screen"><div class="hero"><div class="skel" style="width:40%;opacity:.5"></div><div style="height:60px"></div></div><div class="card"><div class="skel"></div></div></div>`}</main>
   <nav class="tabbar" aria-label="التنقل">${TABS.map(([k,ic,l])=>`<a href="#${k}" class="${tab===k?"on":""}" ${tab===k?'aria-current="page"':""}>${I(ic)}<span>${l}</span></a>`).join("")}</nav>`;
}
function rerenderKeepFocus(id){const el=document.getElementById(id);const pos=el?el.selectionStart:null;render();const n=document.getElementById(id);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}}

/* ---------- sheet + toast ---------- */
function sheet(html){let bg=$(".sheet-bg"),sh=$(".sheet");if(!bg){bg=document.createElement("div");bg.className="sheet-bg";sh=document.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");document.body.append(bg,sh);bg.onclick=closeSheet}
  sh.innerHTML=`<div class="grab"></div>${html}`;requestAnimationFrame(()=>{bg.classList.add("on");sh.classList.add("on")})}
function closeSheet(){const bg=$(".sheet-bg"),sh=$(".sheet");if(bg){bg.classList.remove("on");sh.classList.remove("on")}}
let tT;function toast(m){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.append(t)}t.textContent=m;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),2200)}
function orderSheet(id){const o=S.orders.find(x=>x.id===id);if(!o)return;const c=costOf(o),fee=feeOf(o.amount),net=o.amount-c.cost-fee;
  sheet(`<div class="card-h"><h3>طلب <span class="n">#${esc(o.ref)}</span></h3><span class="pill ${cancelled(o)?"r":"g"}">${esc(o.sname||o.status||"—")}</span></div>
   <p class="sub" style="margin:0 0 10px">${esc(AR_D[weekday(o.day)])} ${esc(dLabel(o.day))} · <span class="n">${esc(o.time)}</span>${o.customer?" · "+esc(o.customer):""}${o.city?" · "+esc(o.city):""}</p>
   ${o.items.map(i=>{const p=S.db.products[i.name];return`<div class="kv"><span>${esc(i.name)} <span class="n">×${i.qty}</span></span><b class="n">${p&&p.cost!==""?"تكلفة "+fmt(+p.cost*i.qty,2):"بدون تكلفة"}</b></div>`}).join("")}
   <div class="kv"><span>مبلغ الطلب</span><b class="n">${fmt(o.amount,2)}</b></div><div class="kv"><span>تكلفة المورد</span><b class="n neg">${minus(c.cost)}</b></div><div class="kv"><span>رسوم الدفع</span><b class="n neg">${minus(fee)}</b></div>
   <div class="kv total"><span>صافي الطلب</span><b class="n ${net<0?"neg":"pos"}">${fmt(net,2)} ر.س</b></div>${o.pay?`<p class="note">طريقة الدفع: ${esc(o.pay)}</p>`:""}
   <button type="button" class="btn ghost block" style="margin-top:14px" data-act="close">إغلاق</button>`)}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("button,a");if(!t)return;
  if(t.dataset.period){S.period=t.dataset.period;render();return}
  if(t.dataset.status){S.status=t.dataset.status;render();return}
  if(t.dataset.order){orderSheet(t.dataset.order);return}
  if(t.dataset.del){if(!confirm("تحذف المصروف؟"))return;S.db.expenses=S.db.expenses.filter(x=>x.id!==t.dataset.del);save();render();return}
  if(t.dataset.theme){setTheme(t.dataset.theme);return}
  if(t.classList.contains("bar")){t.parentElement.querySelectorAll(".bar.on").forEach(b=>b.classList.remove("on"));t.classList.add("on");return}
  const a=t.dataset.act;if(!a)return;
  if(a==="theme")setTheme(document.documentElement.dataset.theme==="light"?"dark":"light");
  else if(a==="sync"){toast("جاري التحديث…");syncOrders().then(()=>{loadTikTok();loadSuppliers()})}
  else if(a==="link"){try{bridge.api.postMessage({svc:"open-settings"})}catch(err){toast("الربط متاح داخل التطبيق")}}
  else if(a==="sup"){S.sup=null;S.supErr="";render();loadSuppliers()}
  else if(a==="close")closeSheet();
});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="q"){S.q=t.value;rerenderKeepFocus("q")}
  if(t.dataset.cost!=null){const n=t.dataset.cost,v=t.value.trim();if(v===""){delete S.db.products[n]}else if(isFinite(+v)){S.db.products[n]={cost:+v}}save()}
});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="cFrom"||t.id==="cTo"){S.from=$("#cFrom").value;S.to=$("#cTo").value;render()}});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target;
  if(f.id==="expForm"){const amt=num($("#eAmt").value);if(!(amt>0)){toast("اكتب المبلغ");return}
    const mon=$("#eMon").value==="1";S.db.expenses.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),amount:amt,cat:$("#eCat").value,date:$("#eDate").value||today(),monthly:mon,start:mon?($("#eDate").value||today()):undefined,note:$("#eNote").value.trim()});
    save();toast("انضاف المصروف");render()}
  if(f.id==="goalForm"){S.db.goals={monthly:num($("#gM").value),margin:num($("#gG").value)};save();toast("انحفظت الأهداف");location.hash="home"}
  if(f.id==="setForm"){const adv=$("#sAdv").value.trim(),ch=adv!==S.db.settings.advertiser;S.db.settings={fee:num($("#sFee").value),advertiser:adv};save();toast("انحفظ");if(ch){S.tt={};loadTikTok()}render()}
});
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("ff2-theme",t)}catch(e){}render()}
function route(){S.route=(location.hash||"#home").slice(1)||"home";closeSheet();render();window.scrollTo(0,0)}
addEventListener("hashchange",route);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-S.lastSync>60000)syncOrders()});
setInterval(()=>{if(!document.hidden)syncOrders()},120000);

try{const th=localStorage.getItem("ff2-theme");if(th)document.documentElement.dataset.theme=th}catch(e){}
route();loadAll();
})();
