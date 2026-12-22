import { wrapper } from '../shared/kit.js';

/** gradient({ children, variant: 'brand'|'fade', tag? }) — token-based gradient */
export const gradient = wrapper('fs-gradient', { variant: 'brand' });
