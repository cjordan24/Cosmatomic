export type TopicKey = 'general' | 'cosmic' | 'atomic' | 'spectral' | 'biologic' | 'engineering' | 'meteorology';
export const TOPICS: Record<TopicKey, [name: string, covers: string]>;
export const OUTLETS: Record<string, [name: string, links: RegExp]>;
export const FEEDS: [outlet: string, url: string, topic: TopicKey][];
export const PICTURES: string[];
