export type Source = 'verge' | 'techcrunch' | 'hackernews' | 'reddit';

export interface NewsItem {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  source: Source;
  thumbnail: string | null;
  description: string;
  points?: number;
  comments?: number;
  author?: string;
}

export interface TrendingItem {
  id: string;
  title: string;
  link: string;
  points: number;
  comments: number;
  pubDate: string;
  author: string;
}

export const SOURCE_META: Record<Source, { name: string; color: string; bg: string; icon: string }> = {
  verge:      { name: 'The Verge',    color: '#FA4C5B', bg: 'rgba(250,76,91,0.15)',   icon: '▲' },
  techcrunch: { name: 'TechCrunch',   color: '#00D46A', bg: 'rgba(0,212,106,0.15)',   icon: '⚡' },
  hackernews: { name: 'Hacker News',  color: '#FF6600', bg: 'rgba(255,102,0,0.15)',   icon: '◉' },
  reddit:     { name: 'Reddit Tech',  color: '#FF4500', bg: 'rgba(255,69,0,0.15)',    icon: '●' },
};
