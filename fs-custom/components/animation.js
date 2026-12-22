import { wrapper } from '../shared/kit.js';

/**
 * animation({ children, variant: 'rise'|'fade', tag? }) — entrance animation. Content is visible without JS;
 * the client adds `data-fs-animate="in"` when it enters the viewport, and reduced motion disables it.
 */
export const animation = wrapper('fs-animation', { variant: 'rise', attributes: () => ({ 'data-fs-animate': 'idle' }) });
