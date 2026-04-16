'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from '@/components/Header';
import { NewsCard } from '@/components/NewsCard';
import { TrendingSection } from '@/components/TrendingSection';
import { SkeletonCard } from '@/components/SkeletonCard';
import { NewsItem, TrendingItem, Source } from '@/lib/types';

export default function Home() {
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [trending, setTrending] = useState<TrendingItem[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<Source | 'all'>('all');
  const [feedError, setFeedError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadArticles = useCallback(async () => {
    const isFirstLoad = articles.length === 0;
    if (isFirstLoad) {
      setLoadingArticles(true);
    } else {
      setIsRefreshing(true);
    }
    setFeedError(false);
    try {
      const res = await fetch(`/api/feeds?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Feed error');
      const data: NewsItem[] = await res.json();
      setArticles(data);
      setLastUpdated(new Date());
    } catch {
      if (isFirstLoad) setFeedError(true);
    } finally {
      setLoadingArticles(false);
      setIsRefreshing(false);
    }
  }, [articles.length]);

  const loadTrending = useCallback(async () => {
    const isFirstLoad = trending.length === 0;
    if (isFirstLoad) setLoadingTrending(true);
    try {
      const res = await fetch(`/api/trending?t=${Date.now()}`, { cache: 'no-store' });
      const data: TrendingItem[] = await res.json();
      setTrending(data);
    } catch {
      if (isFirstLoad) setTrending([]);
    } finally {
      setLoadingTrending(false);
    }
  }, [trending.length]);

  useEffect(() => {
    loadArticles();
    loadTrending();
    const interval = setInterval(() => {
      loadArticles();
      loadTrending();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadArticles, loadTrending]);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return articles;
    return articles.filter(a => a.source === activeFilter);
  }, [articles, activeFilter]);

  const handleRefresh = useCallback(() => {
    loadArticles();
    loadTrending();
  }, [loadArticles, loadTrending]);

  return (
    <div className="min-h-screen" style={{ background: '#080810' }}>
      <Header
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onRefresh={handleRefresh}
        isLoading={isRefreshing || loadingArticles}
        totalCount={articles.length}
        lastUpdated={lastUpdated}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Trending */}
        <TrendingSection items={trending} isLoading={loadingTrending} />

        {/* Feed header */}
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-lg font-bold text-white">Latest News</h2>
          {!loadingArticles && (
            <span className="text-sm" style={{ color: '#4A4A6A' }}>
              {filtered.length} articles
            </span>
          )}
        </div>

        {/* Error state */}
        {feedError && !loadingArticles && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">📡</div>
            <h3 className="text-lg font-semibold text-white mb-2">Could not load feeds</h3>
            <p className="text-sm mb-6" style={{ color: '#6A6A8A' }}>
              Check your internet connection and try again.
            </p>
            <button
              onClick={handleRefresh}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all"
              style={{ background: 'linear-gradient(90deg,#7C3AED,#4F46E5)' }}
            >
              Try again
            </button>
          </div>
        )}

        {/* Cards grid */}
        {!feedError && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {loadingArticles && articles.length === 0
              ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
              : filtered.map(item => <NewsCard key={item.link || item.id} item={item} />)
            }
          </div>
        )}

        {/* Empty state */}
        {!loadingArticles && !feedError && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-white mb-2">No articles found</h3>
            <p className="text-sm" style={{ color: '#6A6A8A' }}>
              Try selecting a different source or refreshing.
            </p>
          </div>
        )}
      </main>

      <footer className="mt-16 py-8 border-t text-center text-sm" style={{ borderColor: '#1E1E35', color: '#4A4A6A' }}>
        <p className="font-medium" style={{ color: '#6A6A8A' }}>TechPulse</p>
        <p className="mt-1">The Verge · TechCrunch · Hacker News · Reddit Tech · Reddit AI</p>
        <p className="mt-1">AI summaries via <a href="https://pollinations.ai" target="_blank" rel="noopener" className="underline hover:text-white transition-colors">Pollinations.ai</a> — free, no API keys</p>
      </footer>
    </div>
  );
}
