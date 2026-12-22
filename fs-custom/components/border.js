import { wrapper } from '../shared/kit.js';

/** border({ children, variant: 'all'|'top'|'strong', tag? }) — border from tokens */
export const border = wrapper('fs-border', { variant: 'all' });
