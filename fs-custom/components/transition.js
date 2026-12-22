import { wrapper } from '../shared/kit.js';

/** transition({ children, variant: 'colors'|'lift', tag? }) — timing for state changes */
export const transition = wrapper('fs-transition', { variant: 'colors' });
