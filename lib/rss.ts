import Parser from 'rss-parser';
import { NewsItem, Source } from './types';

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded'],
      ['slash:comments', 'slashComments'],
    ],
  },
  timeout: 12000,
});

function extractThumbnail(item: any): string | null {
  const mc = item.mediaContent;
  if (mc) {
    if (Array.isArray(mc)) {
      for (const m of mc) {
        if (m?.$ && m.$.url) return m.$.url;
      }
    } else if (mc?.$ && mc.$.url) {
      return mc.$.url;
    }
  }

  const mt = item.mediaThumbnail;
  if (mt?.$ && mt.$.url) return mt.$.url;

  if (item.enclosure?.url && item.enclosure.type?.startsWith('image')) {
    return item.enclosure.url;
  }

  const content = item.contentEncoded || item.content || item.summary || '';
  if (content) {
    const m = content.match(/<img[^>]+src=["']([^"']+)["']/);
    if (m && m[1].startsWith('http')) return m[1];
  }

  return null;
}

function cleanHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 500);
}

export async function fetchRSSFeed(url: string, source: Source): Promise<NewsItem[]> {
  const feed = await parser.parseURL(url);
  return feed.items.slice(0, 25).map((item: any, i) => {
    const rawDesc = item.contentEncoded || item.content || item.summary || item.contentSnippet || '';
    return {
      id: `${source}-${i}-${item.guid || item.link || Date.now()}`,
      title: (item.title || 'Untitled').trim(),
      link: item.link || '',
      pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
      source,
      thumbnail: extractThumbnail(item),
      description: cleanHtml(rawDesc),
      comments: item.slashComments ? parseInt(item.slashComments) || undefined : undefined,
      author: item.creator || item.author || undefined,
    };
  });
}

export async function fetchRedditFeed(): Promise<NewsItem[]> {
  const res = await fetch(
    'https://www.reddit.com/r/technology/top.json?t=day&limit=25',
    {
      headers: { 'User-Agent': 'TechPulse:1.0 (tech news aggregator)' },
      signal: AbortSignal.timeout(12000),
    }
  );
  if (!res.ok) throw new Error(`Reddit HTTP ${res.status}`);
  const data = await res.json();

  return data.data.children.map((child: any, i: number): NewsItem => {
    const post = child.data;
    let thumbnail: string | null = null;

    if (post.preview?.images?.[0]?.source?.url) {
      thumbnail = post.preview.images[0].source.url.replace(/&amp;/g, '&');
    } else if (post.thumbnail && post.thumbnail.startsWith('http')) {
      thumbnail = post.thumbnail;
    }

    return {
      id: `reddit-${post.id}`,
      title: post.title,
      link: post.url?.startsWith('/r/')
        ? `https://www.reddit.com${post.url}`
        : post.url || '',
      pubDate: new Date(post.created_utc * 1000).toISOString(),
      source: 'reddit',
      thumbnail,
      description: (post.selftext || '').substring(0, 500),
      points: post.score,
      comments: post.num_comments,
      author: post.author,
    };
  });
}
