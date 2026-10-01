import React from 'react';
import { ArrowUpRight, Clock3, ExternalLink, Newspaper } from 'lucide-react';
import { useMarket } from '../context/MarketContext';

const NEWS = {
  AAPL: [
    ['Apple expands services momentum as investors watch product demand', 'Market Desk', 'Positive'],
    ['Analysts review Apple growth outlook ahead of the next earnings cycle', 'Financial Wire', 'Neutral'],
    ['Technology stocks lift broader market sentiment in afternoon trading', 'Market Brief', 'Positive'],
  ],
  TSLA: [
    ['EV makers draw fresh attention as delivery expectations shift', 'Market Desk', 'Positive'],
    ['Tesla production outlook remains a focus for investors this week', 'Financial Wire', 'Neutral'],
    ['Automotive sector sees elevated trading volume across major names', 'Market Brief', 'Positive'],
  ],
  DEFAULT: [
    ['Digital assets trade actively as investors assess momentum and liquidity', 'Market Desk', 'Neutral'],
    ['Technical traders monitor trend strength across major markets', 'Financial Wire', 'Positive'],
    ['Macro uncertainty keeps risk management at the center of the session', 'Market Brief', 'Neutral'],
  ],
};

const NewsPanel = ({ compact = false }) => {
  const { selectedSymbol } = useMarket();
  const key = selectedSymbol.replace('USDT', '');
  const articles = NEWS[key] || NEWS.DEFAULT;

  return (
    <section className="watt-surface rounded-xl p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">Market context</p>
          <h2 className="flex items-center gap-2 text-lg font-extrabold watt-title"><Newspaper className="h-5 w-5 text-blue-600" /> Latest News</h2>
          <p className="mt-1 text-xs watt-muted">Related headlines for {key} with AI-generated sentiment labels.</p>
        </div>
        <button className="hidden items-center gap-1 text-xs font-bold text-blue-600 sm:flex">View all <ArrowUpRight className="h-3.5 w-3.5" /></button>
      </div>
      <div className="space-y-3">
        {articles.slice(0, compact ? 2 : 3).map(([title, source, sentiment]) => (
          <article key={title} className="rounded-xl border watt-grid-line p-3 transition hover:border-blue-400">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-bold leading-snug watt-title">{title}</h3>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 watt-muted" />
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-semibold watt-muted">
              <span className="flex items-center gap-1"><Clock3 className="h-3 w-3" /> {source} · 2h ago</span>
              <span className={`rounded-full px-2 py-1 ${sentiment === 'Positive' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>{sentiment}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default NewsPanel;
