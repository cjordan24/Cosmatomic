export type TopicKey = 'general' | 'cosmic' | 'atomic' | 'spectral' | 'biologic' | 'engineering' | 'meteorology';
export type KindKey = 'journal' | 'university' | 'lab' | 'media';
export const TOPICS: Record<TopicKey, [name: string, covers: string]>;
export const KINDS: Record<KindKey, string>;
export const OUTLETS: Record<string, [name: string, links: RegExp, kind: KindKey]>;
export const FILED: Record<string, { only?: RegExp; not?: RegExp; from?: RegExp; skip?: RegExp }>;
export const FEEDS: [outlet: string, url: string, topic: TopicKey][];
export const PICTURES: string[];
