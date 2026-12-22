// Motion for wide screens: the goods beside the dashboard drift with the scroll, each column at its own pace.
// Nothing is hidden before it moves, and gsap.matchMedia() undoes everything when the window narrows or motion is reduced.
const BASE = '/assets/fs-storefront/platform/vendor/gsap';
const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); Object.assign(s, { src, onload: ok, onerror: no }); document.head.append(s); });

export async function start(query) {
  await script(`${BASE}/gsap.min.js`);
  await script(`${BASE}/ScrollTrigger.min.js`);
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add(query, () => {
    const stage = document.querySelector('[data-part="stage"]');
    const drift = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-part="hero"]', start: 'top top', end: 'bottom top', scrub: 0.4 } });
    for (const side of stage.querySelectorAll(':scope > div:not([data-part])')) [...side.children].forEach((img, i) => drift.to(img, { y: i % 2 ? -150 : -60 }, 0));
  });
}
