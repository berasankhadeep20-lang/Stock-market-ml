import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

export default function MarketOverview({ livePrices, mlPredictions, riskMetrics, onSelect }) {
  const stockList = Object.entries(STOCKS).map(([ticker, stock]) => {
    const lp   = livePrices[ticker] || {};
    const ml   = mlPredictions[ticker] || {};
    const risk = riskMetrics[ticker] || {};
    return {
      ticker, stock,
      price:    lp.price || stock.basePrice,
      changePct: lp.changePct || 0,
      signal:   ml.signal,
      signalStr: ml.signalStr,
      confidence: ml.confidence,
      dangerScore: risk.dangerScore || 0,
      sharpe: risk.sharpe || 0,
    };
  });

  const topGainers = [...stockList].sort((a, b) => b.changePct - a.changePct).slice(0, 3);
  const topLosers  = [...stockList].sort((a, b) => a.changePct - b.changePct).slice(0, 3);
  const topBuys    = [...stockList].filter(s => s.signal === 'BUY').sort((a, b) => b.confidence - a.confidence).slice(0, 3);

  const Card = ({ s }) => {
    const isUp = s.changePct >= 0;
    const signalColor = s.signal === 'BUY' ? 'var(--accent-green)' : s.signal === 'SELL' ? 'var(--accent-red)' : 'var(--accent-gold)';
    return (
      <button
        onClick={() => onSelect(s.ticker)}
        className="rounded-xl p-3 text-left w-full transition-all hover:scale-[1.02]"
        style={{
          backgroundColor: 'var(--bg-card)',
          border: `1px solid ${s.stock.color}30`,
        }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.stock.color }} />
            <span className="mono font-bold text-sm" style={{ color: s.stock.color }}>{s.ticker}</span>
          </div>
          <span className="mono text-xs font-semibold" style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>
            {isUp ? '+' : ''}{s.changePct.toFixed(2)}%
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="mono text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            ${s.price.toFixed(2)}
          </span>
          <span className="text-xs px-1.5 py-0.5 rounded" style={{
            backgroundColor: signalColor + '15',
            color: signalColor,
            fontSize: '10px',
          }}>
            {s.signalStr || '—'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Top Gainers */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp size={14} style={{ color: 'var(--accent-green)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
            TOP GAINERS
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {topGainers.map(s => <Card key={s.ticker} s={s} />)}
        </div>
      </div>

      {/* Top Losers */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <TrendingDown size={14} style={{ color: 'var(--accent-red)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
            TOP LOSERS
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {topLosers.map(s => <Card key={s.ticker} s={s} />)}
        </div>
      </div>

      {/* ML Buy Signals */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full live-pulse" style={{ backgroundColor: 'var(--accent-green)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
            ML BUY SIGNALS
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {topBuys.length > 0
            ? topBuys.map(s => <Card key={s.ticker} s={s} />)
            : <div className="text-xs text-center py-3" style={{ color: 'var(--text-muted)' }}>No strong buy signals</div>
          }
        </div>
      </div>
    </div>
  );
}
