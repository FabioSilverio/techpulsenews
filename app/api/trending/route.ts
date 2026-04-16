import { NextResponse } from 'next/server';
import { TrendingItem } from '@/lib/types';

export const runtime = 'nodejs';
export const revalidate = 600;

interface HNHit {
  objectID: string;
  title: string;
  url: string;
  points: number;
  num_comments: number;
  created_at: string;
  author: string;
}

export async function GET() {
  try {
    const res = await fetch(
      'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20',
      { signal: AbortSignal.timeout(8000) }
    );

    if (!res.ok) throw new Error(`HN Algolia HTTP ${res.status}`);
    const data = await res.json();

    const trending: TrendingItem[] = (data.hits as HNHit[])
      .filter(h => h.points > 0 && h.title)
      .sort((a, b) => (b.points + b.num_comments * 0.5) - (a.points + a.num_comments * 0.5))
      .slice(0, 8)
      .map(h => ({
        id: h.objectID,
        title: h.title,
        link: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        points: h.points,
        comments: h.num_comments,
        pubDate: h.created_at,
        author: h.author,
      }));

    return NextResponse.json(trending, {
      headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200' },
    });
  } catch (err) {
    console.error('Trending error:', err);
    return NextResponse.json([]);
  }
}
