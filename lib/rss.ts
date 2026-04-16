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
    let thumbnail = extractThumbnail(item);

    // If no thumbnail in RSS, use OG image scraper endpoint
    if (!thumbnail && item.link) {
      thumbnail = `/api/og-image?url=${encodeURIComponent(item.link)}`;
    }

    return {
      id: `${source}-${i}-${item.guid || item.link || Date.now()}`,
      title: (item.title || 'Untitled').trim(),
      link: item.link || '',
      pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
      source,
      thumbnail,
      description: cleanHtml(rawDesc),
      comments: item.slashComments ? parseInt(item.slashComments) || undefined : undefined,
      author: item.creator || item.author || undefined,
    };
  });
}

export async function fetchRedditRSSFeed(subreddits: string[], source: Source): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    subreddits.map(sub =>
      parser.parseURL(`https://www.reddit.com/r/${sub}/hot/.rss?limit=15`)
    )
  );

  const items: NewsItem[] = [];
  results.forEach((r, ri) => {
    if (r.status === 'fulfilled') {
      r.value.items.slice(0, 15).forEach((item: any, i: number) => {
        const rawDesc = item.content || item.summary || item.contentSnippet || '';
        let thumbnail = extractThumbnail(item);

        // If no thumbnail in RSS, use OG image scraper endpoint
        if (!thumbnail && item.link) {
          thumbnail = `/api/og-image?url=${encodeURIComponent(item.link)}`;
        }

        // Extract score from Reddit RSS title like "Title : 234 points : 56 comments"
        const titleMatch = (item.title || '').match(/^(.+?)\s*:\s*(\d+)\s*points?\s*:\s*(\d+)\s*comments?$/i);
        const cleanTitle = titleMatch ? titleMatch[1].trim() : (item.title || 'Untitled').trim();
        const points = titleMatch ? parseInt(titleMatch[2]) : undefined;
        const comments = titleMatch ? parseInt(titleMatch[3]) : undefined;

        items.push({
          id: `${source}-${subreddits[ri]}-${i}-${item.id || item.link || Date.now()}`,
          title: cleanTitle,
          link: item.link || '',
          pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
          source,
          thumbnail,
          description: cleanHtml(rawDesc),
          points,
          comments,
          author: item.author || item.creator || undefined,
        });
      });
    } else {
      console.error(`Reddit r/${subreddits[ri]} RSS failed:`, r.reason);
    }
  });

  // Deduplicate by link
  const seen = new Set<string>();
  return items.filter(item => {
    if (seen.has(item.link)) return false;
    seen.add(item.link);
    return true;
  });
}
