'use client';

import { Zap, RefreshCw } from 'lucide-react';
import { Source } from '@/lib/types';

const FILTERS = [
  { id: 'all'        as const, label: 'All Sources',  color: '' },
  { id: 'verge'      as const, label: 'The Verge',    color: '#FA4C5B' },
  { id: 'techcrunch' as const, label: 'TechCrunch',   color: '#00D46A' },
  { id: 'hackernews' as const, label: 'Hacker News',  color: '#FF6600' },
  { id: 'reddit'     as const, label: 'Reddit Tech',  color: '#FF4500' },
  { id: 'reddit_ai'  as const, label: 'Reddit AI',    color: '#A855F7' },
];

interface HeaderProps {
  activeFilter: Source | 'all';
  onFilterChange: (f: Source | 'all') => void;
  onRefresh: () => void;
  isLoading: boolean;
  totalCount: number;
  lastUpdated: Date | null;
}

export function Header({ activeFilter, onFilterChange, onRefresh, isLoading, totalCount, lastUpdated }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#1E1E35]" style={{ backdropFilter: 'blur(20px)', background: 'rgba(8,8,16,0.85)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7C3AED,#4F46E5)' }}>
              <Zap className="w-5 h-5 text-white" fill="currentColor" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white leading-none tracking-tight">TechPulse</h1>
              <p className="text-xs mt-0.5" style={{ color: '#4A4A6A' }}>
                {totalCount > 0 ? `${totalCount} articles` : 'Loading feeds…'}
                {lastUpdated && (
                  <span className="ml-2">· Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm transition-all disabled:opacity-40"
            style={{ background: '#10101C', borderColor: '#1E1E35', color: '#8888AA' }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTERS.map(f => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => onFilterChange(f.id)}
                className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                style={
                  active
                    ? { background: f.color || 'linear-gradient(90deg,#7C3AED,#4F46E5)', color: '#fff', boxShadow: f.color ? `0 0 16px ${f.color}55` : '0 0 16px #7C3AED55' }
                    : { background: '#10101C', color: '#8888AA', border: '1px solid #1E1E35' }
                }
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
