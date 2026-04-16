import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const { title, description } = await req.json();

  if (!title) {
    return NextResponse.json({ error: 'Title required' }, { status: 400 });
  }

  const prompt = `Summarize the following tech news article in 2-3 concise sentences. Highlight what happened, who is involved, and why it matters. Be direct and informative.

Title: ${title}
Content: ${(description || '').substring(0, 1000)}

Summary:`;

  try {
    const response = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        model: 'openai',
        seed: 42,
        private: true,
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const summary = data?.choices?.[0]?.message?.content?.trim();
    if (!summary) throw new Error('Empty response');

    return NextResponse.json({ summary });
  } catch (err) {
    console.error('Summarize error:', err);
    const fallback = description
      ? description.substring(0, 280) + (description.length > 280 ? '…' : '')
      : 'Summary unavailable.';
    return NextResponse.json({ summary: fallback, fallback: true });
  }
}
