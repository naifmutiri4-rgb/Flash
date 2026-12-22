import { h } from './dom.js';
const P = {
  dashboard: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z', products: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
  categories: 'M4 6h6l2 2h8v11H4z', orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', customers: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 4.500a3.500 3.500 0 010 6.500M18 14.500c2 .800 3 2.800 3 5.500',
  coupons: 'M4 7h16v3.500a1.500 1.500 0 000 3V17H4v-3.500a1.500 1.500 0 000-3zM14 7v2M14 11v2M14 15v2', shipping: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  payments: 'M3 6h18v12H3zM3 10h18M7 15h3', reviews: 'M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.800L7 19l1.100-5.500L4 9.700 9.600 9z', pages: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  domains: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18', members: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c.500-4 3-6 7-6s6.500 2 7 6',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 100-4 2 2 0 000 4zM8 19a2 2 0 100-4 2 2 0 000 4z', audit: 'M12 7v5l3.500 2M4.500 9a8 8 0 111 7M4 4.500V9h4.500',
  themes: 'M12 3a9 9 0 100 18c1.500 0 2-1 2-2 0-1.500-1-1.800-1-3 0-1 .800-1.500 2-1.500h2.500c2 0 3.500-1.500 3.500-3.500 0-4.500-4-8-9-8zM7.500 11h.010M10.500 7h.010M15.500 7.500h.010',
  review: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4', guard: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM12 8v5M12 16h.010', store: 'M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M10 20v-6h4v6',
  menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 100-6 3 3 0 000 6z', eyeoff: 'M4 4l16 16M9.500 6A10 10 0 0112 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 01-3 3.700M6.500 7.500A16 16 0 002.500 12S6 18.500 12 18.500c1.500 0 2.800-.400 4-1',
  drag: 'M9 6h.010M15 6h.010M9 12h.010M15 12h.010M9 18h.010M15 18h.010', edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', undo: 'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 010 11h-3', redo: 'M16 5l4 4-4 4M20 9H10a5.500 5.500 0 000 11h3', check: 'M5 12.500l4.500 4.500L19 7.500',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.010', phone: 'M8 3h8v18H8zM11 18h2', tablet: 'M5 3h14v18H5zM11 18h2', desktop: 'M3 5h18v11H3zM9 20h6M12 16v4', external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', logout: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4', upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  search: 'M10.500 17a6.500 6.500 0 100-13 6.500 6.500 0 000 13zM15.500 15.500L20 20', back: 'M15 5l-7 7 7 7', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', refresh: 'M20 11a8 8 0 10-2 6M20 5v6h-6', link: 'M10 14l4-4M9 7l2-2a4 4 0 016 6l-2 2M15 17l-2 2a4 4 0 01-6-6l2-2'
};
const FLIP = new Set(['back', 'undo', 'redo', 'logout', 'shipping']);
export function icon(name) {
  return h('svg', { class: ['fs-admin-app__icon', FLIP.has(name) && 'fs-admin-app__icon--flip'], viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, h('path', { d: P[name] || '' }));
}
