'use client';

import { TrendingUp, ExternalLink, ArrowUp, MessageSquare } from 'lucide-react';
import { TrendingItem } from '@/lib/types';

interface TrendingSectionProps {
  items: TrendingItem[];
  isLoading: boolean;
}

export function TrendingSection({ items, isLoading }: TrendingSectionProps) {
  if (isLoading) {
    return (
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5" style={{ color: '#F59E0B' }} />
          <h2 className="text-lg font-bold text-white">Trending Now</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (!items.length) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5" style={{ color: '#F59E0B' }} />
        <h2 className="text-lg font-bold text-white">Trending Now</h2>
        <span
          className="px-2.5 py-0.5 rounded-full text-xs font-medium border"
          style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B', borderColor: 'rgba(245,158,11,0.25)' }}
        >
          Hacker News Top
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((item, i) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col p-4 rounded-xl border transition-all duration-200"
            style={{ background: '#10101C', borderColor: '#1E1E35' }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(245,158,11,0.4)';
              (e.currentTarget as HTMLElement).style.background = '#14141F';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.borderColor = '#1E1E35';
              (e.currentTarget as HTMLElement).style.background = '#10101C';
            }}
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="text-3xl font-black leading-none shrink-0 mt-0.5" style={{ color: 'rgba(245,158,11,0.25)' }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-sm font-medium leading-snug line-clamp-2" style={{ color: '#C8C8E0' }}>
                {item.title}
              </h3>
            </div>

            <div className="flex items-center gap-4 mt-auto" style={{ color: '#4A4A6A' }}>
              <span className="flex items-center gap-1 text-xs">
                <ArrowUp className="w-3 h-3" style={{ color: '#F59E0B' }} />
                {item.points.toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-xs">
                <MessageSquare className="w-3 h-3" />
                {item.comments.toLocaleString()}
              </span>
              <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-60 transition-opacity" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
