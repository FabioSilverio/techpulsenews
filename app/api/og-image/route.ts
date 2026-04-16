import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

const OG_CACHE = new Map<string, { url: string; expires: number }>();

export async function GET(req: NextRequest) {
  const articleUrl = req.nextUrl.searchParams.get('url');
  if (!articleUrl) return new NextResponse('Missing url', { status: 400 });

  // Check cache
  const cached = OG_CACHE.get(articleUrl);
  if (cached && cached.expires > Date.now()) {
    return NextResponse.redirect(cached.url);
  }

  try {
    const res = await fetch(articleUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; TechPulse/1.0; +https://techpulse.app)',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(8000),
      redirect: 'follow',
    });

    if (!res.ok) return new NextResponse('Upstream error', { status: 502 });

    const html = await res.text();

    // Try og:image first, then twitter:image
    const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);

    const twMatch = html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i);

    const imageUrl = ogMatch?.[1] || twMatch?.[1];

    if (!imageUrl) return new NextResponse('No image found', { status: 404 });

    // Cache for 1 hour
    OG_CACHE.set(articleUrl, { url: imageUrl, expires: Date.now() + 3600000 });

    // Keep cache bounded
    if (OG_CACHE.size > 500) {
      const oldest = Array.from(OG_CACHE.entries()).sort((a, b) => a[1].expires - b[1].expires);
      for (let i = 0; i < 100; i++) OG_CACHE.delete(oldest[i][0]);
    }

    return NextResponse.redirect(imageUrl);
  } catch {
    return new NextResponse('Fetch failed', { status: 502 });
  }
}
