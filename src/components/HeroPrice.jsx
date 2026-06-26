import React, { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown, Zap, Wifi } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

export default function HeroPrice({ ticker, livePrices, riskMetrics, mlPredictions }) {
  const stock  = STOCKS[ticker];
  const lp     = livePrices[ticker] || {};
  const risk   = riskMetrics[ticker] || {};
  const ml     = mlPredictions[ticker] || {};
  const price  = lp.price || stock.basePrice;
  const pct    = lp.changePct || 0;
  const chg    = lp.change || 0;
  const isUp   = pct >= 0;

  const [flashClass, setFlashClass] = useState('');
  const prevPriceRef = useRef(price);

  useEffect(() => {
    if (price !== prevPriceRef.current) {
      setFlashClass(price > prevPriceRef.current ? 'flash-up' : 'flash-down');
      const t = setTimeout(() => setFlashClass(''), 800);
      prevPriceRef.current = price;
      return () => clearTimeout(t);
    }
  }, [price]);

  const sigColor = ml.signal === 'BUY' ? 'var(--accent-green)'
    : ml.signal === 'SELL' ? 'var(--accent-red)' : 'var(--accent-gold)';

  const dangerColor = (risk.dangerScore || 0) > 60 ? 'var(--accent-red)'
    : (risk.dangerScore || 0) > 35 ? 'var(--accent-gold)' : 'var(--accent-green)';

  return (
    <div className={`rounded-2xl p-5 relative overflow-hidden ${flashClass}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        border: `1px solid ${stock.color}25`,
        boxShadow: `0 0 40px ${stock.color}10`,
      }}>
      {/* Background glow orb */}
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${stock.color}08 0%, transparent 70%)` }} />

      <div className="flex items-start justify-between flex-wrap gap-4">
        {/* Left: price block */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="mono font-bold text-xs px-2 py-0.5 rounded"
              style={{ color: stock.color, backgroundColor: `${stock.color}15`, border: `1px solid ${stock.color}30` }}>
              {ticker}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{stock.name}</span>
            {lp.source === 'ws' && (
              <span className="flex items-center gap-1 text-xs badge-live px-1.5 py-0.5 rounded">
                <Wifi size={9} /> WS
              </span>
            )}
            {lp.source === 'live' && (
              <span className="text-xs badge-live px-1.5 py-0.5 rounded">LIVE</span>
            )}
          </div>

          <div className="flex items-end gap-3 mb-1">
            <span className="mono font-bold text-4xl" style={{ color: 'var(--text-primary)' }}>
              ${price.toFixed(2)}
            </span>
            <div className="pb-1">
              <div className="mono text-lg font-bold flex items-center gap-1"
                style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {isUp ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                {isUp ? '+' : ''}{pct.toFixed(2)}%
              </div>
              <div className="mono text-sm" style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {chg >= 0 ? '+' : ''}${Math.abs(chg).toFixed(2)} today
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            {lp.open  && <span>O: <span className="mono text-white">${lp.open.toFixed(2)}</span></span>}
            {lp.high  && <span>H: <span className="mono" style={{ color: 'var(--accent-green)' }}>${lp.high.toFixed(2)}</span></span>}
            {lp.low   && <span>L: <span className="mono" style={{ color: 'var(--accent-red)' }}>${lp.low.toFixed(2)}</span></span>}
            {lp.prevClose && <span>PC: <span className="mono">${lp.prevClose.toFixed(2)}</span></span>}
          </div>
        </div>

        {/* Right: quick stats */}
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'ML Signal',   value: ml.signalStr || '—',            color: sigColor },
            { label: 'Confidence',  value: ml.confidence ? `${ml.confidence}%` : '—', color: sigColor },
            { label: 'Risk Score',  value: risk.dangerScore ?? '—',         color: dangerColor },
            { label: 'Sharpe',      value: risk.sharpe?.toFixed(2) || '—',  color: (risk.sharpe || 0) > 1 ? 'var(--accent-green)' : 'var(--accent-gold)' },
            { label: 'Beta',        value: stock.beta + 'x',                color: stock.beta > 1.5 ? 'var(--accent-red)' : 'var(--text-primary)' },
            { label: 'Ann. Vol',    value: risk.annVol ? `${risk.annVol}%` : '—', color: 'var(--text-primary)' },
          ].map((s, i) => (
            <div key={i} className="rounded-xl px-3 py-2 text-center min-w-[72px]"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
              <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
              <div className="mono font-bold text-sm" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
