import { NextResponse } from 'next/server';
import { fetchRSSFeed, fetchRedditRSSFeed } from '@/lib/rss';

export const runtime = 'nodejs';
export const revalidate = 300;

const RSS_FEEDS = [
  { url: 'https://www.theverge.com/rss/index.xml',           source: 'verge'      as const },
  { url: 'https://techcrunch.com/feed/',                      source: 'techcrunch' as const },
  { url: 'https://hnrss.org/frontpage?count=30&points=10',   source: 'hackernews' as const },
];

const REDDIT_TECH_SUBS = ['technology', 'gadgets', 'tech'];
const REDDIT_AI_SUBS   = ['artificial', 'MachineLearning', 'singularity', 'ChatGPT', 'LocalLLaMA'];

export async function GET() {
  const rssResults = await Promise.allSettled(
    RSS_FEEDS.map(f => fetchRSSFeed(f.url, f.source))
  );
  const redditResults = await Promise.allSettled([
    fetchRedditRSSFeed(REDDIT_TECH_SUBS, 'reddit'),
    fetchRedditRSSFeed(REDDIT_AI_SUBS, 'reddit_ai'),
  ]);

  const allItems = [
    ...rssResults.flatMap((r, i) => {
      if (r.status === 'fulfilled') return r.value;
      console.error(`Feed ${RSS_FEEDS[i].source} failed:`, r.reason);
      return [];
    }),
    ...redditResults.flatMap(r => {
      if (r.status === 'fulfilled') return r.value;
      console.error('Reddit feed failed:', r.reason);
      return [];
    }),
  ];

  allItems.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return NextResponse.json(allItems, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
  });
}
