import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TechPulse — Tech News Hub',
  description: 'Stay up to date with The Verge, TechCrunch, Hacker News & Reddit Tech — AI-powered summaries, no API keys.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
