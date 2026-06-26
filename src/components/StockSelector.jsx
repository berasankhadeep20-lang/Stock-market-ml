import React from 'react';
import { STOCKS } from '../utils/mlEngine';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StockSelector({ selectedTicker, onSelect, livePrices, mlPredictions, riskMetrics }) {
  return (
    <div className="flex flex-col gap-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 120px)' }}>
      {Object.entries(STOCKS).map(([ticker, stock]) => {
        const lp = livePrices[ticker] || {};
        const ml = mlPredictions[ticker] || {};
        const risk = riskMetrics[ticker] || {};
        const price = lp.price || stock.basePrice;
        const changePct = lp.changePct || 0;
        const isUp = changePct >= 0;
        const isSelected = ticker === selectedTicker;

        const signalColor = ml.signal === 'BUY' 
          ? 'var(--accent-green)' 
          : ml.signal === 'SELL' 
            ? 'var(--accent-red)' 
            : 'var(--accent-gold)';

        return (
          <button
            key={ticker}
            onClick={() => onSelect(ticker)}
            className="w-full text-left p-3 rounded-lg transition-all duration-150"
            style={{
              backgroundColor: isSelected ? 'var(--bg-card-hover)' : 'transparent',
              border: `1px solid ${isSelected ? stock.color + '60' : 'transparent'}`,
              boxShadow: isSelected ? `0 0 12px ${stock.color}20` : 'none',
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: stock.color, boxShadow: isSelected ? `0 0 6px ${stock.color}` : 'none' }}
                />
                <span className="mono font-bold text-sm" style={{ color: isSelected ? stock.color : 'var(--text-primary)' }}>
                  {ticker}
                </span>
              </div>
              <span 
                className="text-xs font-semibold px-1.5 py-0.5 rounded"
                style={{ 
                  color: signalColor, 
                  backgroundColor: signalColor + '15',
                  fontSize: '10px'
                }}
              >
                {ml.signalStr || '—'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                ${price.toFixed(2)}
              </span>
              <span 
                className="mono text-xs flex items-center gap-0.5"
                style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}
              >
                {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {isUp ? '+' : ''}{changePct.toFixed(2)}%
              </span>
            </div>

            {/* Danger mini-bar */}
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="text-xs" style={{ color: 'var(--text-muted)', fontSize: '10px' }}>Risk</span>
              <div className="flex-1 rounded-full h-1" style={{ backgroundColor: 'var(--border)' }}>
                <div 
                  className="h-1 rounded-full transition-all"
                  style={{ 
                    width: `${risk.dangerScore || 0}%`,
                    backgroundColor: (risk.dangerScore || 0) > 60 
                      ? 'var(--accent-red)' 
                      : (risk.dangerScore || 0) > 35 
                        ? 'var(--accent-gold)' 
                        : 'var(--accent-green)'
                  }}
                />
              </div>
              <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                {risk.dangerScore || 0}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
