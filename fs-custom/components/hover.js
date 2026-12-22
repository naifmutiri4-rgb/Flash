import { wrapper } from '../shared/kit.js';

/** hover({ children, variant: 'lift'|'outline'|'dim', tag? }) — pointer hover feedback, never the only cue */
export const hover = wrapper('fs-hover', { variant: 'lift' });
