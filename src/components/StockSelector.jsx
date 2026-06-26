import React from 'react';
import { STOCKS } from '../utils/mlEngine';
import { TrendingUp, TrendingDown, Loader } from 'lucide-react';

export default function StockSelector({ selected, onSelect, livePrices, mlPredictions, riskMetrics, loadingStates }) {
  return (
    <div className="flex flex-col gap-1 p-2">
      {Object.entries(STOCKS).map(([ticker, stock]) => {
        const lp     = livePrices[ticker] || {};
        const ml     = mlPredictions[ticker] || {};
        const risk   = riskMetrics[ticker] || {};
        const price  = lp.price || stock.basePrice;
        const pct    = lp.changePct || 0;
        const isUp   = pct >= 0;
        const isSel  = ticker === selected;
        const isLive = lp.source === 'live' || lp.source === 'ws';
        const loading = loadingStates?.[ticker];

        const sigColor = ml.signal === 'BUY' ? 'var(--accent-green)'
          : ml.signal === 'SELL' ? 'var(--accent-red)' : 'var(--accent-gold)';

        return (
          <button key={ticker} onClick={() => onSelect(ticker)}
            className="w-full text-left rounded-xl p-3 transition-all card-hover"
            style={{
              backgroundColor: isSel ? `${stock.color}12` : 'transparent',
              border: `1px solid ${isSel ? stock.color + '40' : 'transparent'}`,
              boxShadow: isSel ? `0 0 20px ${stock.color}15` : 'none',
            }}>
            {/* Row 1: ticker + signal */}
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-2.5 h-2.5 rounded-full" style={{
                    backgroundColor: stock.color,
                    boxShadow: isSel ? `0 0 8px ${stock.color}` : 'none',
                  }} />
                  {isLive && <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full live-dot"
                    style={{ backgroundColor: 'var(--accent-cyan)' }} />}
                </div>
                <span className="mono font-bold text-sm" style={{ color: isSel ? stock.color : 'var(--text-primary)' }}>
                  {ticker}
                </span>
              </div>
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded-md mono"
                style={{ backgroundColor: sigColor + '18', color: sigColor, fontSize: '9px', letterSpacing: '0.05em' }}>
                {ml.signalStr || '—'}
              </span>
            </div>

            {/* Row 2: price + change */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                {loading
                  ? <div className="skeleton h-4 w-16" />
                  : <span className="mono font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                      ${price.toFixed(2)}
                    </span>
                }
              </div>
              <span className="mono text-xs flex items-center gap-0.5"
                style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {isUp ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                {isUp ? '+' : ''}{pct.toFixed(2)}%
              </span>
            </div>

            {/* Risk bar */}
            <div className="flex items-center gap-1.5">
              <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '9px' }}>RISK</span>
              <div className="flex-1 h-1 rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                <div className="h-1 rounded-full transition-all duration-500"
                  style={{
                    width: `${risk.dangerScore || 0}%`,
                    background: (risk.dangerScore || 0) > 60
                      ? 'linear-gradient(90deg, #FF3860, #FF6B6B)'
                      : (risk.dangerScore || 0) > 35
                        ? 'linear-gradient(90deg, #FFB800, #FFD700)'
                        : 'linear-gradient(90deg, #00FFA3, #00E5FF)',
                  }} />
              </div>
              <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '9px' }}>
                {risk.dangerScore || 0}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
