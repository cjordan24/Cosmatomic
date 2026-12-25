// GET /api/news?topic=K (K a topic key in src/shared/news/feeds.js, default general): the newest stories in that topic's
// feeds, newest first, for the news feed (#/news). Headlines, links, dates, the feed's own short summary and picture only.
// One topic per call, so the CDN can keep each answer: 15 minutes, which means each feed is read at most four times an
// hour however many people open the page. A feed that does not answer is named in `feeds` and is not asked again in that call.
import { TOPICS, readTopic } from './_feed.js';

export default async function handler(req, res) {
  const q = new URL(req.url || '/', 'http://x').searchParams.get('topic');
  const topic = q && Object.hasOwn(TOPICS, q) ? q : 'general';
  const { feeds, items } = await readTopic(topic);
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=900, stale-while-revalidate=3600');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.statusCode = 200;
  res.end(JSON.stringify({ at: new Date().toISOString(), topic, feeds, items }));
}
