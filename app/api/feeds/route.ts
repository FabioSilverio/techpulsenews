import { NextResponse } from 'next/server';
import { fetchRSSFeed, fetchRedditFeed } from '@/lib/rss';

export const runtime = 'nodejs';
export const revalidate = 300;

const RSS_FEEDS = [
  { url: 'https://www.theverge.com/rss/index.xml',           source: 'verge'      as const },
  { url: 'https://techcrunch.com/feed/',                      source: 'techcrunch' as const },
  { url: 'https://hnrss.org/frontpage?count=30&points=10',   source: 'hackernews' as const },
];

export async function GET() {
  const rssResults = await Promise.allSettled(
    RSS_FEEDS.map(f => fetchRSSFeed(f.url, f.source))
  );
  const redditResult = await Promise.allSettled([fetchRedditFeed()]);

  const allItems = [
    ...rssResults.flatMap((r, i) => {
      if (r.status === 'fulfilled') return r.value;
      console.error(`Feed ${RSS_FEEDS[i].source} failed:`, r.reason);
      return [];
    }),
    ...(redditResult[0].status === 'fulfilled' ? redditResult[0].value : []),
  ];

  allItems.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return NextResponse.json(allItems, {
    headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
  });
}
