import React, { useState } from 'react';
import { ExternalLink, TrendingUp, TrendingDown, Minus, Newspaper, Globe } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

function SentimentBadge({ sentiment }) {
  if (!sentiment) return null;
  const s = typeof sentiment === 'number'
    ? (sentiment > 0.1 ? 'positive' : sentiment < -0.1 ? 'negative' : 'neutral')
    : sentiment;
  const map = {
    positive: { color: 'var(--accent-green)', label: '▲ Bullish', bg: 'rgba(0,255,163,.1)' },
    negative: { color: 'var(--accent-red)',   label: '▼ Bearish', bg: 'rgba(255,56,96,.1)' },
    neutral:  { color: 'var(--accent-gold)',  label: '– Neutral', bg: 'rgba(255,184,0,.1)' },
  };
  const c = map[s] || map.neutral;
  return (
    <span className="mono text-xs px-1.5 py-0.5 rounded font-semibold"
      style={{ color: c.color, backgroundColor: c.bg, fontSize: '10px' }}>
      {c.label}
    </span>
  );
}

function NewsCard({ article }) {
  const ago = article.datetime
    ? (() => {
        const d = Math.floor((Date.now() - article.datetime * 1000) / 60000);
        return d < 60 ? `${d}m ago` : d < 1440 ? `${Math.floor(d/60)}h ago` : `${Math.floor(d/1440)}d ago`;
      })()
    : '';

  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer"
      className="block rounded-xl p-4 transition-all card-hover group"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="flex gap-3">
        {article.image && (
          <img src={article.image} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0"
            onError={e => e.target.style.display = 'none'} />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-blue-400 transition-colors"
              style={{ color: 'var(--text-primary)' }}>
              {article.headline}
            </h3>
            <ExternalLink size={12} className="shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--accent-blue)' }} />
          </div>
          {article.summary && (
            <p className="text-xs line-clamp-2 mb-2" style={{ color: 'var(--text-secondary)' }}>
              {article.summary}
            </p>
          )}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium px-2 py-0.5 rounded"
              style={{ backgroundColor: 'var(--border)', color: 'var(--text-muted)' }}>
              {article.source}
            </span>
            <span className="text-xs mono" style={{ color: 'var(--text-muted)' }}>{ago}</span>
            <SentimentBadge sentiment={article.sentiment} />
          </div>
        </div>
      </div>
    </a>
  );
}

function InsiderPanel({ data }) {
  if (!data?.length) return null;
  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
        Insider Sentiment (MSPR)
      </div>
      <div className="flex flex-col gap-2">
        {data.map((d, i) => {
          const mspr = d.mspr || 0;
          const isPos = mspr > 0;
          return (
            <div key={i} className="flex items-center gap-3">
              <span className="mono text-xs w-16 shrink-0" style={{ color: 'var(--text-muted)' }}>{d.month}</span>
              <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                <div className="h-2 rounded-full" style={{
                  width: `${Math.min(100, Math.abs(mspr))}%`,
                  marginLeft: isPos ? '50%' : `${50 - Math.min(50, Math.abs(mspr))}%`,
                  backgroundColor: isPos ? 'var(--accent-green)' : 'var(--accent-red)',
                }} />
              </div>
              <span className="mono text-xs w-10 text-right" style={{
                color: isPos ? 'var(--accent-green)' : 'var(--accent-red)'
              }}>
                {mspr > 0 ? '+' : ''}{mspr?.toFixed(1)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
        Monthly Share Purchase Ratio: +100 = all buying, -100 = all selling
      </p>
    </div>
  );
}

export default function NewsPanel({ news, marketNews, earnings, insiderSentiment, selectedTicker }) {
  const [tab, setTab] = useState('stock');
  const stockNews  = news[selectedTicker] || [];
  const stockEarn  = earnings[selectedTicker] || [];
  const stockInsider = insiderSentiment[selectedTicker];
  const allNews    = [...stockNews].sort((a, b) => (b.datetime || 0) - (a.datetime || 0));

  return (
    <div className="flex flex-col gap-4">
      {/* Tab switcher */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        {[['stock', `${selectedTicker} News`], ['market', 'Market News'], ['earnings', 'Earnings'], ['insider', 'Insider']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{
              backgroundColor: tab === id ? 'rgba(0,255,163,0.12)' : 'transparent',
              color: tab === id ? 'var(--accent-green)' : 'var(--text-muted)',
              border: `1px solid ${tab === id ? 'rgba(0,255,163,0.25)' : 'transparent'}`,
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* Stock news */}
      {tab === 'stock' && (
        <div className="flex flex-col gap-3">
          {allNews.length === 0 ? (
            <div className="rounded-xl p-8 text-center" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <Newspaper size={28} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {import.meta.env.VITE_FINNHUB_KEY
                  ? 'No news found for this period.'
                  : 'Add your Finnhub API key to .env to load real news.'}
              </p>
              {!import.meta.env.VITE_FINNHUB_KEY && (
                <code className="mono text-xs mt-2 block px-3 py-1.5 rounded"
                  style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--accent-green)' }}>
                  VITE_FINNHUB_KEY=your_key_here
                </code>
              )}
            </div>
          ) : (
            allNews.map((a, i) => <NewsCard key={a.id || i} article={a} />)
          )}
        </div>
      )}

      {/* Market news */}
      {tab === 'market' && (
        <div className="flex flex-col gap-3">
          {marketNews.length === 0 ? (
            <div className="rounded-xl p-8 text-center" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <Globe size={28} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Market news loads with a Finnhub API key.</p>
            </div>
          ) : (
            marketNews.map((a, i) => <NewsCard key={i} article={a} />)
          )}
        </div>
      )}

      {/* Earnings */}
      {tab === 'earnings' && (
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="px-4 py-3 font-semibold text-sm" style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>
            {selectedTicker} Earnings History (Last 4Q)
          </div>
          {stockEarn.length === 0 ? (
            <div className="p-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Earnings data loads with Finnhub API key.
            </div>
          ) : (
            <table className="w-full text-xs mono">
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-secondary)' }}>
                  {['Period','Actual EPS','Estimate','Surprise','Surprise %'].map(h => (
                    <th key={h} className="px-4 py-2 text-left" style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stockEarn.map((e, i) => {
                  const isPos = (e.surprise || 0) >= 0;
                  return (
                    <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                      <td className="px-4 py-2.5" style={{ color: 'var(--text-secondary)' }}>{e.period}</td>
                      <td className="px-4 py-2.5 font-bold" style={{ color: 'var(--text-primary)' }}>${e.actual?.toFixed(2)}</td>
                      <td className="px-4 py-2.5" style={{ color: 'var(--text-muted)' }}>${e.estimate?.toFixed(2)}</td>
                      <td className="px-4 py-2.5" style={{ color: isPos ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                        {isPos ? '+' : ''}${e.surprise?.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5" style={{ color: isPos ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                        {isPos ? '+' : ''}{e.surprisePct?.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Insider */}
      {tab === 'insider' && (
        <div className="flex flex-col gap-3">
          <InsiderPanel data={stockInsider} />
          {!stockInsider && (
            <div className="rounded-xl p-8 text-center" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Insider data loads with Finnhub API key.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
