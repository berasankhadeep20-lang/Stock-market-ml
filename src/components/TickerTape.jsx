import React, { useEffect, useRef } from 'react';
import { STOCKS } from '../utils/mlEngine';

export default function TickerTape({ livePrices }) {
  const items = Object.entries(STOCKS).map(([ticker, stock]) => {
    const lp = livePrices[ticker] || {};
    const price = lp.price || stock.basePrice;
    const changePct = lp.changePct || 0;
    const isUp = changePct >= 0;
    return { ticker, stock, price, changePct, isUp };
  });

  const allItems = [...items, ...items]; // duplicate for seamless scroll

  return (
    <div className="w-full overflow-hidden border-b" style={{ 
      borderColor: 'var(--border)', 
      backgroundColor: 'rgba(10,22,40,0.95)',
      height: '36px'
    }}>
      <div className="flex items-center ticker-animate h-full" style={{ width: 'max-content' }}>
        {allItems.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 px-5 h-full border-r"
            style={{ borderColor: 'var(--border)', minWidth: '160px' }}
          >
            <span className="mono font-semibold text-sm" style={{ color: item.stock.color }}>
              {item.ticker}
            </span>
            <span className="mono text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              ${item.price.toFixed(2)}
            </span>
            <span
              className="mono text-xs font-medium"
              style={{ color: item.isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}
            >
              {item.isUp ? '▲' : '▼'} {Math.abs(item.changePct).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
