import { readFileSync } from 'node:fs';

export const registry = JSON.parse(readFileSync(new URL('./class-registry.json', import.meta.url), 'utf8'));
const TIER = new Map();
for (const [tier, def] of Object.entries(registry.tiers)) for (const list of Object.values(def.groups)) for (const c of list) TIER.set(c, tier);

const SHAPE = /^fs-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

export const blockOf = (cls) => cls.split(/__|--/, 1)[0];
/** 'core' | 'core-extension' | 'custom' | 'custom-extension' | 'admin' | 'unknown'. Unknown is treated as core. */
export const tierOf = (cls) => (SHAPE.test(cls) ? TIER.get(blockOf(cls)) ?? 'unknown' : 'unknown');
export const isEditable = (cls) => { const t = tierOf(cls); return t === 'custom' || t === 'custom-extension'; };
export const classesOf = (tier) => Object.values(registry.tiers[tier].groups).flat();
