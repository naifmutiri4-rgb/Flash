import { wrapper } from '../shared/kit.js';

/** background({ children, variant: 'surface'|'brand'|'contrast'|'plain', tag? }) — coloured surface whose text colour always matches */
export const background = wrapper('fs-background', { variant: 'surface' });
