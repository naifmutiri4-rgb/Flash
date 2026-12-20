/*!
 * Crafted with ❤ by Salla
 */
function a(a,t,n){const s=salla.lang.get(a,t);return s&&s!==a?s:n}function t(a,t){return t.split(".").reduce(((a,t)=>a?.[t]),salla.lang.messages?.[a])}function n(a){const n=Object.entries(a).reduce(((a,[n,s])=>(Object.entries(s).forEach((([s,c])=>{void 0===t(`${s}.trans`,n)&&((a[n]=a[n]||{})[s]=c)})),a)),{});Object.keys(n).length&&salla.lang.addBulk(n)}function s(a,n,s){const c=salla.lang.messages?.[a];c&&void 0===t(a,n)&&salla.helpers.setNested(c,n,s)}export{n as a,s,a as t}