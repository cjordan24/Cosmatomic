export interface FeedRow { o: string; t: string; u: string; d: string; ts: number; s: string; img: string }
export const PER_FEED: number;
export const MAX_AGE_DAYS: number;
export const UA: string;
export function ent(s: string): string;
export function blurb(x: string): string;
export function parse(o: string, xml: string): FeedRow[];
export function keep(rows: FeedRow[], now?: number): FeedRow[];
export function readTopic(topic: string, fetcher?: typeof fetch): Promise<{ feeds: Record<string, number | string>; items: (FeedRow & { k: string })[] }>;
