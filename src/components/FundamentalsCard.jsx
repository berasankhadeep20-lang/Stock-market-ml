import React from 'react';
import { Building2, TrendingUp } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

function Stat({ label, value, color }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span className="mono font-bold text-sm" style={{ color: color || 'var(--text-primary)' }}>
        {value ?? '—'}
      </span>
    </div>
  );
}

function fmt(n, prefix = '', suffix = '') {
  if (n == null) return '—';
  if (Math.abs(n) >= 1e9) return `${prefix}${(n/1e9).toFixed(2)}B${suffix}`;
  if (Math.abs(n) >= 1e6) return `${prefix}${(n/1e6).toFixed(2)}M${suffix}`;
  return `${prefix}${n.toFixed(2)}${suffix}`;
}

export default function FundamentalsCard({ ticker, profile, metrics, livePrice }) {
  const stock = STOCKS[ticker];

  const high52 = metrics?.high52w;
  const low52  = metrics?.low52w;
  const price  = livePrice || stock.basePrice;
  const pos52  = high52 && low52 ? ((price - low52) / (high52 - low52) * 100) : null;

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      {/* Company header */}
      <div className="flex items-center gap-3 mb-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
        {profile?.logo && (
          <img src={profile.logo} alt="" className="w-10 h-10 rounded-lg object-contain p-1"
            style={{ backgroundColor: 'white' }}
            onError={e => e.target.style.display = 'none'} />
        )}
        <div>
          <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
            {profile?.name || stock.name}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {profile?.exchange || 'NASDAQ'} · {stock.sector}
            {profile?.country && ` · ${profile.country}`}
          </div>
        </div>
        {profile?.weburl && (
          <a href={profile.weburl} target="_blank" rel="noopener noreferrer"
            className="ml-auto text-xs px-2 py-1 rounded hover:opacity-80 transition-opacity"
            style={{ color: 'var(--accent-blue)', backgroundColor: 'rgba(77,166,255,0.1)', border: '1px solid rgba(77,166,255,0.2)' }}>
            ↗ Website
          </a>
        )}
      </div>

      {/* Key metrics grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <Stat label="Market Cap"   value={fmt(metrics?.marketCap, '$')} />
        <Stat label="P/E Ratio"    value={metrics?.pe?.toFixed(1) || '—'} />
        <Stat label="EPS (TTM)"    value={metrics?.eps ? `$${metrics.eps.toFixed(2)}` : '—'} />
        <Stat label="Beta"         value={metrics?.beta?.toFixed(2) || stock.beta} />
        <Stat label="Div Yield"    value={metrics?.dividendYield ? `${metrics.dividendYield.toFixed(2)}%` : '—'} />
        <Stat label="ROE"          value={metrics?.roe ? `${metrics.roe.toFixed(1)}%` : '—'}
          color={metrics?.roe > 15 ? 'var(--accent-green)' : metrics?.roe < 0 ? 'var(--accent-red)' : undefined} />
        <Stat label="ROA"          value={metrics?.roa ? `${metrics.roa.toFixed(1)}%` : '—'} />
        <Stat label="Current Ratio" value={metrics?.currentRatio?.toFixed(2) || '—'}
          color={metrics?.currentRatio > 1.5 ? 'var(--accent-green)' : metrics?.currentRatio < 1 ? 'var(--accent-red)' : undefined} />
        <Stat label="Debt/Equity"  value={metrics?.debtEquity?.toFixed(2) || '—'}
          color={metrics?.debtEquity < 1 ? 'var(--accent-green)' : metrics?.debtEquity > 2 ? 'var(--accent-red)' : undefined} />
      </div>

      {/* 52-week range */}
      {pos52 !== null && (
        <div>
          <div className="flex justify-between text-xs mono mb-1.5">
            <span style={{ color: 'var(--text-muted)' }}>52W Low: ${low52?.toFixed(2)}</span>
            <span style={{ color: 'var(--text-primary)' }}>Current: ${price.toFixed(2)}</span>
            <span style={{ color: 'var(--text-muted)' }}>52W High: ${high52?.toFixed(2)}</span>
          </div>
          <div className="relative h-2 rounded-full" style={{ backgroundColor: 'var(--border)' }}>
            <div className="h-2 rounded-full"
              style={{ width: `${pos52}%`, background: 'linear-gradient(90deg, var(--accent-red), var(--accent-gold), var(--accent-green))' }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2"
              style={{ left: `calc(${pos52}% - 6px)`, backgroundColor: 'var(--text-primary)', borderColor: stock.color }} />
          </div>
          <div className="text-right text-xs mono mt-1" style={{ color: 'var(--text-muted)' }}>
            {pos52.toFixed(0)}% of 52-week range
          </div>
        </div>
      )}
    </div>
  );
}
