import React from 'react';
import { STOCKS } from '../utils/mlEngine';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function TickerTape({ livePrices }) {
  const items = Object.entries(STOCKS).map(([ticker, stock]) => {
    const lp = livePrices[ticker] || {};
    const price = lp.price || stock.basePrice;
    const pct = lp.changePct || 0;
    return { ticker, stock, price, pct, isUp: pct >= 0 };
  });
  const all = [...items, ...items, ...items];

  return (
    <div className="relative overflow-hidden" style={{
      height: '34px',
      backgroundColor: 'rgba(3,8,16,0.95)',
      borderBottom: '1px solid var(--border)',
    }}>
      {/* Left fade */}
      <div className="absolute left-0 top-0 h-full w-12 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, var(--bg-primary), transparent)' }} />
      {/* Right fade */}
      <div className="absolute right-0 top-0 h-full w-12 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(-90deg, var(--bg-primary), transparent)' }} />

      <div className="flex items-center h-full ticker-run" style={{ width: 'max-content' }}>
        {all.map((item, idx) => (
          <div key={idx}
            className="flex items-center gap-2 px-4 h-full shrink-0"
            style={{ borderRight: '1px solid var(--border)' }}>
            <span className="mono font-bold text-xs" style={{ color: item.stock.color }}>
              {item.ticker}
            </span>
            <span className="mono text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              ${item.price.toFixed(2)}
            </span>
            <span className="flex items-center gap-0.5 mono text-xs" style={{
              color: item.isUp ? 'var(--accent-green)' : 'var(--accent-red)'
            }}>
              {item.isUp ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
              {item.isUp ? '+' : ''}{item.pct.toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
