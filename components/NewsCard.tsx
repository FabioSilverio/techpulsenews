'use client';

import { useState, useCallback } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, Sparkles, ChevronDown, ChevronUp, MessageSquare, ArrowUp, Clock } from 'lucide-react';
import { NewsItem, SOURCE_META } from '@/lib/types';

interface NewsCardProps {
  item: NewsItem;
}

export function NewsCard({ item }: NewsCardProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [imgError, setImgError] = useState(false);

  const meta = SOURCE_META[item.source];

  const timeAgo = (() => {
    try {
      return formatDistanceToNow(new Date(item.pubDate), { addSuffix: true });
    } catch {
      return '';
    }
  })();

  const handleSummarize = useCallback(async () => {
    if (summary !== null) {
      setShowSummary(v => !v);
      return;
    }
    setShowSummary(true);
    setLoadingSummary(true);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: item.title, description: item.description }),
      });
      const data = await res.json();
      setSummary(data.summary || item.description || 'No summary available.');
    } catch {
      setSummary(item.description || 'Summary unavailable.');
    } finally {
      setLoadingSummary(false);
    }
  }, [item, summary]);

  const hasImage = item.thumbnail && !imgError;

  const imgSrc = hasImage
    ? item.thumbnail!.startsWith('/api/')
      ? item.thumbnail!
      : `/api/proxy-image?url=${encodeURIComponent(item.thumbnail!)}`
    : '';

  return (
    <article
      className="group flex flex-col rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1"
      style={{ background: '#10101C', borderColor: '#1E1E35' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = '#3A3A55'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#1E1E35'}
    >
      {/* Thumbnail */}
      <div className="relative overflow-hidden" style={{ height: '192px', background: '#0D0D1A' }}>
        {hasImage ? (
          <img
            src={imgSrc}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-7xl opacity-[0.07]" style={{ color: meta.color }}>
              {meta.icon}
            </span>
          </div>
        )}
        {/* bottom fade */}
        <div
          className="absolute inset-x-0 bottom-0 h-20 pointer-events-none"
          style={{ background: 'linear-gradient(to top, #10101C, transparent)' }}
        />
        {/* Source badge */}
        <div className="absolute top-3 left-3">
          <span
            className="px-2.5 py-1 rounded-full text-xs font-semibold border"
            style={{
              color: meta.color,
              background: meta.bg,
              borderColor: `${meta.color}30`,
              backdropFilter: 'blur(8px)',
            }}
          >
            {meta.name}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Meta row */}
        <div className="flex items-center justify-between text-xs" style={{ color: '#4A4A6A' }}>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeAgo}
          </span>
          <div className="flex items-center gap-3">
            {item.points !== undefined && (
              <span className="flex items-center gap-1">
                <ArrowUp className="w-3 h-3" />
                {item.points.toLocaleString()}
              </span>
            )}
            {item.comments !== undefined && (
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                {item.comments.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <h2
          className="font-semibold leading-snug line-clamp-3 transition-colors"
          style={{ color: '#E0E0F0', fontSize: '0.9rem' }}
        >
          {item.title}
        </h2>

        {/* Description / Summary */}
        <div className="flex-1">
          {!showSummary && item.description && (
            <p className="text-sm line-clamp-2 leading-relaxed" style={{ color: '#6A6A8A' }}>
              {item.description}
            </p>
          )}

          {showSummary && (
            <div className="rounded-xl p-3 border text-sm leading-relaxed" style={{ background: '#0D0D1A', borderColor: '#1E1E35', color: '#A8A8C8' }}>
              {loadingSummary ? (
                <div className="space-y-2">
                  <div className="skeleton h-3 rounded-full w-full" />
                  <div className="skeleton h-3 rounded-full w-5/6" />
                  <div className="skeleton h-3 rounded-full w-4/6" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: '#A78BFA' }} />
                    <span className="text-xs font-semibold" style={{ color: '#A78BFA' }}>AI Summary</span>
                  </div>
                  <p>{summary}</p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={handleSummarize}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all"
            style={
              showSummary
                ? { background: 'rgba(124,58,237,0.15)', color: '#A78BFA', borderColor: 'rgba(124,58,237,0.3)' }
                : { background: '#16162A', color: '#8888AA', borderColor: '#1E1E35' }
            }
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loadingSummary ? 'Summarizing…' : showSummary ? 'Hide' : 'AI Summary'}
            {!loadingSummary && (
              showSummary
                ? <ChevronUp className="w-3 h-3" />
                : <ChevronDown className="w-3 h-3" />
            )}
          </button>

          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl border transition-all"
            style={{ background: '#16162A', color: '#8888AA', borderColor: '#1E1E35' }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.color = '#E0E0F0';
              (e.currentTarget as HTMLElement).style.borderColor = '#3A3A55';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.color = '#8888AA';
              (e.currentTarget as HTMLElement).style.borderColor = '#1E1E35';
            }}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
