/**
 * Student news search: ask about ANY news topic.
 * Phase 1 (instant, ~0.5s): live headlines from Google News RSS (no API key) - always real links.
 * Phase 2 (a few seconds): AI summary written ONLY from those headlines/snippets (no invention),
 *   with sources listed. Both phases are cached and in-flight requests are de-duplicated,
 *   so repeated or simultaneous searches cost nothing and never lag.
 */
import crypto from 'crypto';

export interface Headline { title: string; source: string; url: string; published: string; snippet: string }

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
const tag = (block: string, name: string) => {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? m[1] : '';
};

const hCache = new Map<string, { at: number; items: Headline[] }>();
const sCache = new Map<string, { at: number; summary: any }>();
const inflight = new Map<string, Promise<any>>();
const H_TTL = 10 * 60_000, S_TTL = 30 * 60_000;

export const normalizeQuery = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);

function dedupe<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const ex = inflight.get(key); if (ex) return ex as Promise<T>;
  const p = fn().finally(() => inflight.delete(key));
  inflight.set(key, p); return p;
}

export async function searchHeadlines(query: string, days = 14): Promise<Headline[]> {
  const q = normalizeQuery(query);
  if (!q) return [];
  const hit = hCache.get(q);
  if (hit && Date.now() - hit.at < H_TTL) return hit.items;
  return dedupe('h:' + q, async () => {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ` when:${days}d`)}&hl=en-IN&gl=IN&ceid=IN:en`;
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; InfinityStudyHub/2.0)' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const xml = await res.text();
      const items: Headline[] = [];
      for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
        const b = m[1];
        const rawTitle = decode(tag(b, 'title'));
        const src = decode(tag(b, 'source')) || (rawTitle.includes(' - ') ? rawTitle.split(' - ').pop()! : 'News');
        const title = rawTitle.replace(new RegExp(`\\s+-\\s+${src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '');
        const link = decode(tag(b, 'link'));
        if (!title || !link) continue;
        items.push({ title, source: src, url: link, published: decode(tag(b, 'pubDate')), snippet: decode(decode(tag(b, 'description'))).replace(title, '').replace(src, '').trim().slice(0, 300) });
        if (items.length >= 12) break;
      }
      hCache.set(q, { at: Date.now(), items });
      if (hCache.size > 300) hCache.delete(hCache.keys().next().value as string);
      return items;
    } finally { clearTimeout(t); }
  });
}

export async function summarizeNews(
  query: string, grade: string,
  generate: (params: any) => Promise<any>
): Promise<{ ok: boolean; summary?: any; headlines: Headline[]; error?: string }> {
  const q = normalizeQuery(query);
  let headlines: Headline[] = [];
  try { headlines = await searchHeadlines(q); } catch {}
  if (headlines.length === 0) return { ok: false, headlines, error: 'No recent news found for this topic. Try different words.' };

  const key = `${q}|${grade}`;
  const hit = sCache.get(key);
  if (hit && Date.now() - hit.at < S_TTL) return { ok: true, summary: hit.summary, headlines };

  return dedupe('s:' + key, async () => {
    const context = headlines.slice(0, 10).map((h, i) => `[${i + 1}] ${h.title} (${h.source}, ${h.published})${h.snippet ? ' - ' + h.snippet : ''}`).join('\n');
    try {
      const r = await generate({
        contents: [{ role: 'user', parts: [{ text: `Student question / topic: "${query}"\n\nLatest headlines found (the ONLY facts you may use):\n${context}` }] }],
        config: {
          systemInstruction: `You are the Infinity Study Hub news explainer for a ${grade} student. Write a clear, detailed, student-friendly summary of the topic using ONLY the headlines/snippets provided. Never invent facts, numbers, quotes or dates. If the headlines don't settle something, say it is not yet clear. Return ONLY JSON:
{"overview":"3-5 sentence plain-language explanation","keyPoints":["4-6 specific points from the headlines, each citing source numbers like [1][3]"],"whyItMatters":"2 sentences for a school student","examLink":"how it connects to school subjects / general knowledge, or empty string","timeline":["short dated steps if the headlines show a sequence, else empty array"],"toThink":"one question to make the student think"}`,
          temperature: 0.2, maxOutputTokens: 1200, responseMimeType: 'application/json',
        },
        timeoutMs: 14_000, totalBudgetMs: 17_000,
      });
      if (r?.degraded) return { ok: false, headlines, error: 'The AI summary is busy right now - the live headlines are shown below.' };
      const txt = String(r?.text || '').replace(/^```json\s*|```$/g, '').trim();
      const summary = JSON.parse(txt);
      sCache.set(key, { at: Date.now(), summary });
      if (sCache.size > 200) sCache.delete(sCache.keys().next().value as string);
      return { ok: true, summary, headlines };
    } catch {
      return { ok: false, headlines, error: 'Could not generate the summary this time - the live headlines are shown below. Tap Retry.' };
    }
  });
}
