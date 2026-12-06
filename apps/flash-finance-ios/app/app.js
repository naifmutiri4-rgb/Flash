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
Object.assign(S,{atab:"pnl",ecat:"ads",emon:false,ptab:"all",tip:0,answer:"",sel:""});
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
  if(isFinite(R.margin)){const g=num(S.db.goals.margin)/100;a.push(R.margin<g?["y","trend",`هامش الربح ${fmt(R.margin*100,0)}% أقل من المستهدف ${fmt(g*100,0)}%.`,"#analytics","شوف التحليل"]:["t","ok",`هامش الربح ${fmt(R.margin*100,0)}% فوق المستهدف. استمر.`,"#analytics","التفاصيل"])}
  const low=supList().filter(s=>s.bal<50);if(low.length)a.push(["p","truck",`رصيد ${low.map(s=>s.label).join("، ")} منخفض.`,"#suppliers","المزودين"]);
  if(!S.orders.length)a.push(["v","link","ما وصل أي طلب للحين. انسخ رابط الويب هوك من الإعدادات وحطه في سلة.","#settings","الإعدادات"]);
  return a}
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
function scrHome(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b),t=today(),TD=calc(t,t),M=calc(mStart(t),t);
  const goal=num(S.db.goals.monthly),gp=goal?M.rev/goal:0,dn=+t.slice(8);
  const days=dayList(addDays(t,-13),t),vals=days.map(d=>calc(d,d).rev);
  const al=alerts(R);const tip=al.length?al[S.tip%al.length]:null;
  const ps=prodStats(R.os).slice(0,3);
  const feed=[...R.os.slice(0,4).map(o=>({tone:cancelled(o)?"p":ok(o)?"t":"y",t:`طلب #${o.ref} · ${o.items.map(i=>i.name).join("، ")||"طلب"}`,s:`${dLabel(o.day)} · ${o.time}`,amt:o.amount,id:o.id})),...al.slice(0,2).map(a=>({tone:"v",t:a[2],s:"تنبيه"}))];
  return`<div class="screen">
   <section class="hero"><div class="orb"></div>
    <div class="hero-top"><span>صافي الأرباح · ${esc(p.label)}</span>${delta(R.net,Pv.net)}</div>
    <div class="hero-val n">${fmt(R.net,2)} <small>ر.س</small></div>
    <p class="say">${TD.orders?`ربحت اليوم <b class="n">${fmt(TD.net,2)}</b> ر.س من <b>${TD.orders} ${TD.orders===1?"طلب":"طلبات"}</b>`:"ما فيه طلبات اليوم للحين"}</p>
    ${curve(p,pp)}
    <div class="mini"><div><small>المبيعات</small><b class="n">${fmt(R.rev)}</b></div><div><small>التكاليف</small><b class="n">${fmt(R.cost+R.fees+R.other)}</b></div><div><small>الإعلان</small><b class="n">${fmt(R.ads)}</b></div></div>
   </section>
   <form class="ask" id="askForm" role="search">${I("search")}<input id="askQ" placeholder="اسأل عن أرباحك…" aria-label="اسأل عن أرباحك" autocomplete="off"><button type="submit" aria-label="اسأل">${I("chev")}</button></form>
   <div class="sug">${["كم ربحي هالفترة؟","كم ربحت اليوم؟","أكثر منتج يبيع","وين راح الإعلان؟","وين وصلت من الهدف؟"].map(q=>`<button type="button" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>
   ${S.answer?`<div class="answer" role="status">${S.answer}</div>`:""}
   ${periodBar()}
   <div class="kpis">
    ${kpi("cash","p","المبيعات",R.rev,"",0,R.rev,Pv.rev,false,goal?M.rev/goal:0)}
    ${kpi("bag","v","الطلبات",R.orders,"",0,R.orders,Pv.orders,false,Pv.orders?R.orders/Pv.orders/2:R.orders?.5:0)}
    ${kpi("trend","t","العائد على الإعلان",R.roas,"x",2,R.roas,Pv.roas,false,isFinite(R.roas)?R.roas/6:0)}
    ${kpi("mega","y","صرف الإعلان",R.ads,"",0,R.ads,Pv.ads,true,R.rev?R.ads/R.rev:0)}
    ${kpi("card","v","متوسط الطلب",R.aov,"",2,R.aov,Pv.aov)}
   </div>
   <div class="card"><div class="card-h"><div><h3>المبيعات اليومية</h3><span class="sub">اضغط على أي يوم</span></div><a class="link" href="#analytics">تقرير</a></div>
    ${vals.some(v=>v)?bars(days,vals,S.sel||t,d=>String(+d.slice(8))):empty("chart","ما فيه مبيعات آخر أسبوعين","أول ما توصل طلبات تطلع هنا.")}</div>
   <div class="card"><div class="card-h"><h3>${esc(mLabel(t))}</h3><span class="sub">اختر يوم تشوف أرقامه</span></div>
    <div class="cal">${days.slice(-14).map(d=>{const on=S.period==="custom"&&S.from===d&&S.to===d;return`<button type="button" class="${on?"on":""} ${calc(d,d).orders?"has":""}" data-day="${d}">${esc(AR_D[weekday(d)].replace("ال",""))}<b class="n">${+d.slice(8)}</b></button>`}).join("")}</div></div>
   ${tip?`<div class="promo"><span class="tg">${S.err?"تنبيه":"نصيحة اليوم"}</span><b>${esc(tip[2])}</b>${tip[3]?`<a href="${tip[3]}">${esc(tip[4])}</a>`:""}${al.length>1?`<div class="dots">${al.map((_,i)=>`<button type="button" class="${i===S.tip%al.length?"on":""}" data-tip="${i}" aria-label="نصيحة ${i+1}"></button>`).join("")}</div>`:""}</div>`:""}
   <div class="two">
    <div class="card"><div class="card-h"><h3>وين تروح الفلوس</h3></div>
     ${R.rev?donut([["تكلفة المنتجات",R.cost,"#5B6BC9"],["الإعلان",R.ads,"#C99A45"],["رسوم ومصاريف",R.fees+R.other,"#E07FA2"],["الصافي",Math.max(0,R.net),"#3BAE86"]],isFinite(R.margin)?fmt(R.margin*100,0)+"%":"—","هامش الربح"):empty("chart","ما فيه مبيعات","")}</div>
    <div class="card"><div class="card-h"><h3>هدف الشهر</h3><a class="link" href="#goals">تعديل</a></div>
     <div class="goal-p n">${fmt(Math.min(999,gp*100))}%</div><div class="goal-s"><span class="n">${fmt(M.rev)}</span> من <span class="n">${fmt(goal)}</span></div>
     <div class="ln g" style="margin-top:12px"><i style="width:${Math.min(100,gp*100).toFixed(0)}%"></i></div>
     <p class="goal-s" style="margin-top:10px">تحتاج <b class="n">${fmt(Math.max(0,(goal-M.rev)/Math.max(1,daysIn(t)-dn+1)))}</b> يوميًا</p></div>
   </div>
   <div class="card"><div class="card-h"><h3>منتجاتك</h3><a class="link" href="#products">الكل</a></div>
    <div class="pgrid">${ps.map(x=>{const tn=toneOf(x.name);return`<a class="pc ${x.known?"":"warn"}" href="#products"><div class="pc-top"><span class="ring ${tn==="p"?"":tn}">${esc(first(x.name))}</span>${x.known?`<span class="pill g">${fmt(x.rev?(x.rev-x.cost)/x.rev*100:0)}%</span>`:`<span class="pill y">بدون تكلفة</span>`}</div><b>${esc(x.name)}</b><div class="v n">${fmt(x.rev)}</div><small>${x.orders} ${x.orders===1?"طلب":"طلبات"}</small></a>`}).join("")}
     <a class="pc add" href="#products"><div><i>${I("plus")}</i>أضف تكلفة منتج</div></a></div></div>
   <div class="card"><div class="card-h"><h3>آخر النشاط</h3><a class="link" href="#orders">الكل</a></div>
    ${feed.length?feed.map(f=>`<${f.id?`button type="button" data-order="${esc(f.id)}"`:"div"} class="row"><span class="tl-bar ${f.tone==="p"?"":f.tone}"></span><div class="row-main"><b style="white-space:normal">${esc(f.t)}</b><small class="n">${esc(f.s)}</small></div>${f.amt!=null?`<b class="n">${fmt(f.amt,2)}</b>`:""}</${f.id?"button":"div"}>`).join(""):empty("bag","ما فيه نشاط","الطلبات توصل تلقائي من سلة.")}</div>
   <button type="button" class="qa" data-act="expense"><span class="tile">${I("plus")}</span><div><b>سجّل مصروف</b><small>إعلان، اشتراك، شحن مورد</small></div>${I("chev","chev")}</button>
   <a class="qa" href="#analytics"><span class="tile t">${I("chart")}</span><div><b>تقرير ${esc(p.label)}</b><small>الأرباح والخسائر كاملة</small></div>${I("chev","chev")}</a>
  </div>`}

function scrOrders(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const all=S.orders.filter(o=>o.day>=p.a&&o.day<=p.b);
  const cnt={all:all.length,done:all.filter(ok).length,cancel:all.filter(cancelled).length};cnt.open=cnt.all-cnt.done-cnt.cancel;
  let os=all;if(S.status==="done")os=os.filter(ok);if(S.status==="open")os=os.filter(o=>!cancelled(o)&&!ok(o));if(S.status==="cancel")os=os.filter(cancelled);
  const q=S.q.trim();if(q)os=os.filter(o=>(o.ref+" "+o.items.map(i=>i.name).join(" ")+" "+o.customer).includes(q));
  const chip=(k,l)=>`<button type="button" class="chip ${S.status===k?"on":""}" data-status="${k}">${l} <span class="n">${cnt[k]}</span></button>`;
  return`<div class="screen">
   <div class="kpis">${kpi("bag","v","عدد الطلبات",R.orders,"",0,R.orders,Pv.orders)}${kpi("card","p","متوسط الطلب",R.aov,"",2,R.aov,Pv.aov)}${kpi("trend","t","المبيعات",R.rev,"",0,R.rev,Pv.rev)}</div>
   <label class="search">${I("search")}<input id="q" type="search" placeholder="رقم الطلب أو المنتج أو العميل" value="${esc(S.q)}" aria-label="بحث في الطلبات"></label>
   <div class="chips">${chip("all","الكل")}${chip("done","مكتملة")}${chip("open","قيد التنفيذ")}${chip("cancel","ملغية")}</div>
   <div class="card">${os.length?os.slice(0,300).map(o=>`<button type="button" class="row" data-order="${esc(o.id)}"><span class="oico">${esc(first(o.items[0]&&o.items[0].name))}</span><div class="row-main"><b>${esc(o.items.map(i=>i.name).join("، ")||"طلب")}</b><small><span class="n">#${esc(o.ref)}</span> · ${esc(dLabel(o.day))} · <span class="n">${esc(o.time)}</span></small></div><div class="row-end"><b class="n">${fmt(o.amount,2)}</b>${stPill(o)}</div></button>`).join(""):empty("bag","ما فيه طلبات هنا",q?"جرّب كلمة ثانية.":"غيّر الفترة أو انتظر وصول طلبات.")}</div>
  </div>`}

function scrAnalytics(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const tab=(k,l)=>`<button type="button" class="${S.atab===k?"on":""}" data-atab="${k}">${l}</button>`;
  let body="";
  if(S.atab==="pnl"){const mx=Math.max(1,R.rev);const col=(v,c,l,glow)=>`<div><i style="height:${Math.max(2,v/mx*100)}%;background:${c};${glow?"box-shadow:0 0 18px "+c:""}"></i>${l}</div>`;
    const wd=[0,0,0,0,0,0,0];R.os.forEach(o=>wd[weekday(o.day)]+=o.amount);const hr=Array(24).fill(0);R.os.forEach(o=>hr[+o.time.slice(0,2)||0]++);
    const pay={};R.os.forEach(o=>{const k=o.pay||"غير محدد";pay[k]=(pay[k]||0)+o.amount});
    body=`<div class="card"><div class="card-h"><h3>من المبيعات للصافي</h3><span class="sub">${esc(p.label)}</span></div>
     <div class="wf">${col(R.rev,"#E0457B","مبيعات")}${col(R.cost,"#5B6BC9","تكلفة")}${col(R.fees,"#A3ADE6","رسوم")}${col(R.ads,"#C99A45","إعلان")}${col(R.other,"#8792D8","مصاريف")}${col(Math.max(0,R.net),"#3BAE86","صافي",1)}</div></div>
     <div class="card"><div class="kv"><span>المبيعات</span><b class="n">${fmt(R.rev,2)}</b></div><div class="kv"><span>تكلفة المنتجات</span><b class="n neg">${minus(R.cost)}</b></div><div class="kv"><span>رسوم الدفع (${fmt(num(S.db.settings.fee),1)}%)</span><b class="n neg">${minus(R.fees)}</b></div><div class="kv"><span>الإعلانات</span><b class="n neg">${minus(R.ads)}</b></div><div class="kv"><span>مصاريف واشتراكات</span><b class="n neg">${minus(R.other)}</b></div>
      <div class="kv total"><span>الصافي</span><b class="n ${R.net<0?"neg":"pos"}">${fmt(R.net,2)} ر.س</b></div>
      <p class="note">هامش الربح <b class="n">${isFinite(R.margin)?fmt(R.margin*100,1)+"%":"—"}</b>${R.unknown?" (فيه منتجات بدون تكلفة)":""} · الفترة السابقة <b class="n">${fmt(Pv.net,2)}</b> ${delta(R.net,Pv.net)}</p></div>
     <div class="two"><div class="card"><span class="sub">أكثر ساعة طلبات</span><div class="goal-p n" style="text-align:right">${R.orders?hr.indexOf(Math.max(...hr))+":00":"—"}</div></div><div class="card"><span class="sub">أكثر يوم مبيعات</span><div class="goal-p" style="text-align:right;font-size:24px">${R.orders?AR_D[wd.indexOf(Math.max(...wd))]:"—"}</div></div></div>
     <div class="card"><div class="card-h"><h3>المبيعات حسب اليوم</h3></div>${R.orders?bars([0,1,2,3,4,5,6],wd,wd.indexOf(Math.max(...wd)),(d)=>AR_D[d].replace("ال","")):empty("chart","ما فيه بيانات","")}</div>
     <div class="card"><div class="card-h"><h3>طرق الدفع</h3></div>${Object.keys(pay).length?Object.entries(pay).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="kv"><span>${esc(k)}</span><b class="n">${fmt(v,2)}</b></div>`).join(""):empty("card","ما فيه بيانات","")}</div>`}
  else if(S.atab==="products"){const ps=prodStats(R.os);const mx=Math.max(1,...ps.map(x=>x.rev));
    body=`<div class="card">${ps.length?`<table class="tbl"><thead><tr><th>المنتج</th><th class="n">الكمية</th><th class="n">المبيعات</th><th class="n">الربح</th></tr></thead><tbody>${ps.map(x=>`<tr><td><b>${esc(x.name)}</b><div class="ln" style="margin-top:6px"><i style="width:${x.rev/mx*100}%"></i></div></td><td class="n">${fmt(x.q)}</td><td class="n">${fmt(x.rev)}</td><td class="n ${x.known?(x.rev-x.cost<0?"neg":"pos"):""}">${x.known?fmt(x.rev-x.cost):"—"}</td></tr>`).join("")}</tbody></table>`:empty("box","ما فيه مبيعات","")}</div>`}
  else{const m={};R.os.forEach(o=>{const k=o.customer||"عميل بدون اسم";const x=m[k]||(m[k]={n:k,c:0,s:0,city:o.city});x.c++;x.s+=o.amount});const cs=Object.values(m).sort((a,b)=>b.s-a.s);const ret=cs.filter(x=>x.c>1).length;
    body=`<div class="two"><div class="card"><span class="sub">عملاء الفترة</span><div class="goal-p n" style="text-align:right">${cs.length}</div></div><div class="card"><span class="sub">رجعوا يشترون</span><div class="goal-p n" style="text-align:right">${ret}</div></div></div>
     <div class="card">${cs.length?cs.slice(0,50).map(x=>`<div class="row"><span class="oico" style="background:var(--vio-a);color:var(--vio-2)">${esc(first(x.n))}</span><div class="row-main"><b>${esc(x.n)}</b><small>${x.c} ${x.c===1?"طلب":"طلبات"}${x.city?" · "+esc(x.city):""}</small></div><div class="row-end"><b class="n">${fmt(x.s,2)}</b></div></div>`).join(""):empty("users","ما فيه عملاء","")}</div>`}
  return`<div class="screen"><div class="seg" role="tablist">${tab("pnl","الأرباح والخسائر")}${tab("products","المنتجات")}${tab("customers","العملاء")}</div>${body}</div>`}

const CATS={ads:"إعلانات",sub:"اشتراكات",supplier:"شحن مورد",refund:"تعويض عميل",salary:"رواتب",other:"أخرى"};
function expForm(id){return`<form id="${id}" class="expForm" autocomplete="off">
  <div class="field"><label for="${id}Amt">المبلغ (ر.س)</label><input class="inp n" id="${id}Amt" name="amt" inputmode="decimal" required placeholder="0.00"></div>
  <div class="field"><label>التصنيف</label><div class="cats">${Object.entries(CATS).map(([k,l])=>`<button type="button" class="${S.ecat===k?"on":""}" data-cat="${k}">${l}</button>`).join("")}</div></div>
  <div class="field"><div class="seg"><button type="button" class="${S.emon?"":"on"}" data-mon="0">مرة وحدة</button><button type="button" class="${S.emon?"on":""}" data-mon="1">اشتراك شهري</button></div></div>
  <div class="grid2"><div class="field"><label for="${id}Date">التاريخ</label><input class="inp" id="${id}Date" name="date" type="date" value="${today()}"></div><div class="field"><label for="${id}Note">البيان</label><input class="inp" id="${id}Note" name="note" placeholder="مثال: اشتراك سلة"></div></div>
  <button class="btn pri" type="submit">${I("plus")} إضافة</button></form>`}
function scrExpenses(){
  const p=period(),R=calc(p.a,p.b);const list=S.db.expenses.filter(e=>e.monthly||(e.date>=p.a&&e.date<=p.b)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const ttp=Object.entries(S.tt).filter(([d])=>d>=p.a&&d<=p.b).reduce((s,[,v])=>s+v.spend,0);
  return`<div class="screen">
   <div class="kpis">${kpi("mega","y","الإعلانات",R.ads,"",0)}${kpi("wallet","p","مصاريف واشتراكات",R.other,"",0)}${kpi("trend","t","من المبيعات",R.rev?(R.ads+R.other)/R.rev*100:NaN,"%",0)}</div>
   <div class="card"><div class="card-h"><h3>سجّل مصروف</h3></div>${expForm("expForm")}</div>
   <div class="card"><div class="card-h"><h3>مصاريف الفترة</h3><span class="sub n">${fmt(R.ads+R.other,2)}</span></div>
    ${list.length?list.map(e=>`<div class="row"><span class="tl-bar ${e.cat==="ads"?"y":e.monthly?"v":""}"></span><div class="row-main"><b>${esc(e.note||CATS[e.cat]||"مصروف")}</b><small>${esc(CATS[e.cat]||"")} · ${e.monthly?"شهري":esc(dLabel(e.date))}</small></div><b class="n">${fmt(num(e.amount),2)}</b><button type="button" class="icon-del" data-del="${esc(e.id)}" aria-label="حذف">${I("trash")}</button></div>`).join(""):empty("wallet","ما فيه مصاريف","سجّل الإعلانات والاشتراكات عشان يطلع الصافي صح.")}
    ${ttp?`<p class="note">صرف تيك توك ينحسب تلقائي من الربط (<span class="n">${fmt(ttp,2)}</span> ر.س في الفترة).</p>`:""}</div>
  </div>`}

function scrMore(){
  const t=today(),M=calc(mStart(t),t),goal=num(S.db.goals.monthly),R=calc(period().a,period().b);
  const miss=new Set();S.orders.forEach(o=>o.items.forEach(i=>{const c=S.db.products[i.name];if(!(c&&c.cost!==""))miss.add(i.name)}));
  const low=supList().filter(s=>s.bal<50).length;
  const mi=(h,tile,ic,l,s,badge)=>`<a class="mi" href="#${h}"><span class="tile ${tile}">${I(ic)}</span><b>${l}</b><small>${s}</small>${badge||""}</a>`;
  return`<div class="screen"><div class="mgrid">
   ${mi("products","","box","المنتجات والتكلفة",miss.size?`${miss.size} بدون تكلفة`:"كلها محددة",miss.size?`<span class="pill y n">${miss.size}</span>`:"")}
   ${mi("suppliers","t","truck","المزودين",S.supErr?"مو مربوطين":low?`${low} رصيد منخفض`:"الأرصدة",low?`<span class="pill r">!</span>`:"")}
   ${mi("ads","y","mega","الإعلانات",`<span class="n">${fmt(R.ads)}</span> ر.س الفترة`)}
   ${mi("goals","v","target","الأهداف",`<span class="n">${fmt(goal?M.rev/goal*100:0)}%</span> من هدف الشهر`)}
   ${mi("expenses","r","wallet","المصاريف",`<span class="n">${fmt(R.ads+R.other)}</span> ر.س الفترة`)}
   <a class="mi" href="#analytics" data-atab-go="customers"><span class="tile c">${I("users")}</span><b>العملاء</b><small>من رجع يشتري</small></a>
  </div>
  <button type="button" class="qa" data-act="link"><span class="tile">${I("link")}</span><div><b>الربط</b><small>ويب هوك سلة · تيك توك · المزودين</small></div>${I("chev","chev")}</button>
  <a class="qa" href="#settings"><span class="tile t">${I("gear")}</span><div><b>الإعدادات</b><small>الحساب · الرسوم · الرابط</small></div>${I("chev","chev")}</a></div>`}

const backTo=`<a class="back" href="#more">${I("back")} المزيد</a>`;
function scrProducts(){
  const ps=prodStats(S.orders.filter(o=>!cancelled(o)));const names=new Set([...ps.map(x=>x.name),...Object.keys(S.db.products)]);
  let arr=[...names].map(n=>ps.find(x=>x.name===n)||{name:n,q:0,rev:0,cost:0,known:true,orders:0});
  const has=n=>{const c=S.db.products[n];return c&&c.cost!==""&&c.cost!=null};
  if(S.ptab==="missing")arr=arr.filter(x=>!has(x.name));if(S.ptab==="top")arr=arr.sort((a,b)=>(b.rev-b.cost)-(a.rev-a.cost));else arr.sort((a,b)=>(has(a.name)?1:0)-(has(b.name)?1:0)||b.rev-a.rev);
  const q=S.q.trim();if(q)arr=arr.filter(x=>x.name.includes(q));
  const chip=(k,l)=>`<button type="button" class="chip ${S.ptab===k?"on":""}" data-ptab="${k}">${l}</button>`;
  return`<div class="screen">
   <label class="search">${I("search")}<input id="q" type="search" placeholder="ابحث عن منتج" value="${esc(S.q)}" aria-label="ابحث عن منتج"></label>
   <div class="chips">${chip("all","الكل")}${chip("missing","بدون تكلفة")}${chip("top","الأكثر ربح")}</div>
   <p class="note" style="margin:0">اكتب كم يكلفك المنتج الواحد عند المورد. المنتجات تنضاف تلقائي أول ما تنباع، وما نغيّر أسعار متجرك.</p>
   ${arr.length?`<div class="pgrid">${arr.map(x=>{const c=S.db.products[x.name];const v=has(x.name)?c.cost:"";const tn=toneOf(x.name);const mg=x.rev&&has(x.name)?(x.rev-x.cost)/x.rev*100:NaN;
     return`<div class="pc ${v===""?"warn":""}"><div class="pc-top"><span class="ring ${v===""?"y":tn==="p"?"":tn}">${esc(first(x.name))}</span>${v===""?`<span class="pill y">ناقص</span>`:isFinite(mg)?`<span class="pill g n">${fmt(mg)}%</span>`:""}</div><b>${esc(x.name)}</b><small>${x.orders?`${x.orders} طلب · <span class="n">${fmt(x.rev)}</span> ر.س`:"ما انباع للحين"}</small><input class="inp n" inputmode="decimal" data-cost="${esc(x.name)}" value="${esc(v)}" placeholder="تكلفتك للواحد" aria-label="تكلفة ${esc(x.name)}"></div>`}).join("")}</div>`:empty("box","ما فيه منتجات","تنضاف تلقائي مع أول طلب.")}
  </div>`}
function scrSuppliers(){
  const list=supList(),tot=list.reduce((s,x)=>s+x.bal,0),mx=Math.max(1,...list.map(x=>x.bal));
  const days=dayList(addDays(today(),-6),today());const sp=S.db.expenses.filter(e=>e.cat==="supplier"&&e.date>=days[0]).reduce((s,e)=>s+num(e.amount),0)/7;
  return`<div class="screen">
   ${S.supErr?`<div class="card">${empty("truck","المزودين مو مربوطين",S.supErr)}<button type="button" class="btn pri" data-act="link">${I("link")} الربط</button></div>`:!S.sup?`<div class="card"><div class="skel" style="margin:10px 0"></div><div class="skel" style="width:60%"></div></div>`:`
   <section class="hero"><div class="orb"></div><div class="hero-top"><span>إجمالي الأرصدة</span>${list.some(x=>x.bal<50)?`<span class="pill dn">فيه رصيد منخفض</span>`:`<span class="pill up">تمام</span>`}</div>
    <div class="hero-val n">${fmt(tot,2)} <small>ر.س</small></div>${sp>0?`<p class="say">يكفي تقريبًا <b>${fmt(tot/sp)} يوم</b> على معدل شحنك الأسبوع الماضي</p>`:""}</section>
   <div class="card"><div class="card-h"><h3>الموردين</h3><button type="button" class="btn sm ghost" data-act="sup">${I("refresh")} تحديث</button></div>
    ${list.map(b=>`<div class="row"><span class="oico" style="${b.bal<50?"":"background:var(--teal-a);color:var(--teal)"}">${esc(first(b.label).toUpperCase())}</span><div class="row-main"><b>${esc(b.label)}</b><div class="ln ${b.bal<50?"":"t"}" style="margin-top:7px"><i style="width:${Math.max(3,b.bal/mx*100)}%"></i></div></div><div class="row-end"><b class="n">${fmt(b.bal,2)}</b>${b.bal<50?`<span class="pill r">منخفض</span>`:`<span class="pill g">تمام</span>`}</div></div>`).join("")||empty("truck","ما فيه بيانات","")}</div>`}
  </div>`}
function scrAds(){
  const p=period(),R=calc(p.a,p.b),pp=prev(p),Pv=calc(pp.a,pp.b);
  const ds=dayList(p.a,p.b).slice(-14),tv=ds.map(d=>S.tt[d]?S.tt[d].spend:0);
  const tt=Object.entries(S.tt).filter(([d])=>d>=p.a&&d<=p.b).reduce((s,[,v])=>({spend:s.spend+v.spend,imp:s.imp+v.imp,clk:s.clk+v.clk,pur:s.pur+v.pur}),{spend:0,imp:0,clk:0,pur:0});
  return`<div class="screen">
   <div class="kpis">${kpi("mega","y","صرف الإعلان",R.ads,"",0,R.ads,Pv.ads,true)}${kpi("trend","t","العائد ROAS",R.roas,"x",2,R.roas,Pv.roas)}${kpi("bag","p","تكلفة الطلب",R.cpa,"",2,R.cpa,Pv.cpa,true)}</div>
   <div class="card"><div class="card-h"><h3>تيك توك</h3>${S.ttErr?`<span class="pill r">مو مربوط</span>`:S.db.settings.advertiser?`<span class="pill g">مربوط</span>`:`<span class="pill y">ناقص</span>`}</div>
    ${S.ttErr?`<p class="note neg">${esc(S.ttErr)}</p>`:!S.db.settings.advertiser?`<p class="note">حط رقم حساب الإعلانات (Advertiser ID) من الإعدادات عشان ينسحب الصرف تلقائي.</p><a class="btn ghost" href="#settings" style="margin-top:10px">الإعدادات</a>`:`
    ${tv.some(v=>v)?bars(ds,tv,"",d=>String(+d.slice(8))):""}
    <div class="kv"><span>الصرف</span><b class="n">${fmt(tt.spend,2)}</b></div><div class="kv"><span>الظهور</span><b class="n">${fmt(tt.imp)}</b></div><div class="kv"><span>النقرات</span><b class="n">${fmt(tt.clk)}</b></div>
    <div class="kv"><span>مشتريات حسب تيك توك</span><b class="n">${fmt(tt.pur)}</b></div><div class="kv"><span>طلبات سلة الفعلية</span><b class="n">${fmt(R.orders)}</b></div>
    <p class="note">تيك توك يحسب مشتريات أكثر من الحقيقة. المرجع هو طلبات سلة.</p>`}</div>
   <button type="button" class="qa" data-act="expense" data-cat-go="ads"><span class="tile y">${I("plus")}</span><div><b>سجّل صرف إعلان يدوي</b><small>سناب، انستقرام، مشاهير</small></div>${I("chev","chev")}</button>
  </div>`}
function scrGoals(){const g=S.db.goals,t=today(),M=calc(mStart(t),t),gp=num(g.monthly)?M.rev/num(g.monthly):0;return`<div class="screen">
  <section class="hero"><div class="orb"></div><div class="hero-top"><span>هدف ${esc(mLabel(t))}</span><span class="pill up n">${fmt(gp*100)}%</span></div><div class="hero-val n">${fmt(M.rev)} <small>من ${fmt(num(g.monthly))}</small></div><div class="ln g" style="margin-top:12px"><i style="width:${Math.min(100,gp*100).toFixed(0)}%"></i></div></section>
  <div class="card"><form id="goalForm"><div class="field"><label for="gM">هدف المبيعات الشهري (ر.س)</label><input class="inp n" id="gM" inputmode="decimal" value="${esc(g.monthly)}"></div>
  <div class="field"><label for="gG">هامش الربح المستهدف (%)</label><input class="inp n" id="gG" inputmode="decimal" value="${esc(g.margin)}"></div>
  <button class="btn pri" type="submit">حفظ</button></form></div></div>`}
function scrSettings(){const s=S.db.settings;return`<div class="screen">
  <div class="card" style="display:flex;gap:12px;align-items:center"><span class="avatar">${esc(first(FF.name||"ف"))}</span><div style="flex:1;min-width:0"><b>${esc(FF.name||"حسابي")}</b><small class="sub" style="display:block">حساب فلاش المالية</small></div><button type="button" class="link" data-act="link">الحساب</button></div>
  <div class="card"><div class="card-h"><h3>ويب هوك سلة</h3>${S.me?S.me.orders?`<span class="pill g">يستقبل</span>`:`<span class="pill y">ما وصل شي</span>`:""}</div>
   ${S.me?`<input class="inp n" style="font-size:12px" readonly value="${esc(S.me.webhook||"")}" id="hookUrl" aria-label="رابط الويب هوك"><p class="note">في سلة: التطبيقات ← ويب هوك ← أضف الرابط واختر أحداث الطلبات.${S.me.orders?` وصل <b class="n">${S.me.orders}</b> طلب.`:""}</p><button type="button" class="btn pri" data-act="copy" style="margin-top:10px">${I("link")} نسخ الرابط</button>`:`<div class="skel"></div>`}</div>
  <div class="card"><form id="setForm">
   <div class="sw"><label for="sFee">نسبة رسوم الدفع %</label><input class="inp n" id="sFee" inputmode="decimal" value="${esc(s.fee)}"></div>
   <div class="sw"><label for="sAdv">رقم حساب إعلانات تيك توك</label><input class="inp n" id="sAdv" inputmode="numeric" value="${esc(s.advertiser)}" placeholder="Advertiser ID"></div>
   <button class="btn pri" type="submit" style="margin-top:10px">حفظ</button></form></div>
  <button type="button" class="qa" data-act="sync"><span class="tile t">${I("refresh")}</span><div><b>تحديث البيانات الحين</b><small>${S.lastSync?`آخر تحديث ${new Date(S.lastSync).toLocaleTimeString("ar-SA-u-nu-latn",{hour:"2-digit",minute:"2-digit"})}`:"—"}</small></div></button>
  <button type="button" class="qa" data-act="link"><span class="tile r">${I("out")}</span><div><b>المفاتيح وتسجيل الخروج</b><small>تيك توك، المزودين، الخروج من الحساب</small></div>${I("chev","chev")}</button></div>`}

const ROUTES={home:["الرئيسية",scrHome],orders:["الطلبات",scrOrders],analytics:["التحليلات",scrAnalytics],expenses:["المصاريف",scrExpenses],more:["المزيد",scrMore],
  products:["المنتجات",scrProducts],suppliers:["المزودين",scrSuppliers],ads:["الإعلانات",scrAds],goals:["الأهداف",scrGoals],settings:["الإعدادات",scrSettings]};
const PERIODS=[["today","اليوم"],["7","٧ أيام"],["month","هذا الشهر"],["last","الشهر الماضي"],["30","٣٠ يوم"],["custom","مخصص"]];
const SUB=new Set(["products","suppliers","ads","goals","settings","expenses"]);
const NO_PERIOD=new Set(["home","more","products","suppliers","goals","settings"]);

function render(){
  const r=ROUTES[S.route]?S.route:"home";const [title,fn]=ROUTES[r];
  const tab=["home","orders","analytics"].includes(r)?r:"more";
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
    <a href="#analytics" class="${tab==="analytics"?"on":""}">${I("chart")}<span>التحليلات</span></a>
    <a href="#more" class="${tab==="more"?"on":""}">${I("grid")}<span>المزيد</span></a></nav>`;
  if(keep){const n=document.getElementById(keep);if(n&&n.tagName==="INPUT"){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}}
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
});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="q"){S.q=t.value;render()}
  if(t.dataset.cost!=null){const n=t.dataset.cost,v=t.value.trim();if(v===""){delete S.db.products[n]}else if(isFinite(+v)){S.db.products[n]={cost:+v}}save()}
});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="cFrom"||t.id==="cTo"){S.from=$("#cFrom").value;S.to=$("#cTo").value;render()}
  if(t.dataset.cost!=null)render()});
document.addEventListener("submit",e=>{e.preventDefault();const f=e.target;
  if(f.id==="askForm"){const q=$("#askQ").value.trim();if(!q)return;S.answer=answer(q);render();return}
  if(f.classList.contains("expForm")){const amt=num(f.elements.amt.value);if(!(amt>0)){toast("اكتب المبلغ");return}
    const d=f.elements.date.value||today();S.db.expenses.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),amount:amt,cat:S.ecat,date:d,monthly:S.emon,start:S.emon?d:undefined,note:f.elements.note.value.trim()});
    save();closeSheet();toast("انضاف المصروف");render();return}
  if(f.id==="goalForm"){S.db.goals={monthly:num($("#gM").value),margin:num($("#gG").value)};save();toast("انحفظت الأهداف");location.hash="home"}
  if(f.id==="setForm"){const adv=$("#sAdv").value.trim(),ch=adv!==S.db.settings.advertiser;S.db.settings={fee:num($("#sFee").value),advertiser:adv};save();toast("انحفظ");if(ch){S.tt={};loadTikTok()}render()}
});
async function loadMe(){try{const r=await pf("/api/me");S.me=await r.json();if(S.route==="settings")render()}catch(e){}}
function route(){S.route=(location.hash||"#home").slice(1)||"home";S.q="";S.answer="";closeSheet();render();window.scrollTo(0,0)}
addEventListener("hashchange",route);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-S.lastSync>60000)syncOrders()});
setInterval(()=>{if(!document.hidden)syncOrders()},120000);
route();loadAll();loadMe();
})();
