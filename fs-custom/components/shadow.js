import { wrapper } from '../shared/kit.js';

/** shadow({ children, variant: 'sm'|'md'|'none', tag? }) — elevation from tokens */
export const shadow = wrapper('fs-shadow', { variant: 'sm' });
