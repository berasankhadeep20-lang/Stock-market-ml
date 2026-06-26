import React from 'react';
import { Shield, AlertTriangle, TrendingDown, BarChart2 } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

function DangerMeter({ score }) {
  const color = score > 60 ? 'var(--accent-red)' : score > 35 ? 'var(--accent-gold)' : 'var(--accent-green)';
  const label = score > 60 ? 'HIGH RISK' : score > 35 ? 'MODERATE' : 'LOW RISK';
  const segments = 20;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Arc meter */}
      <div className="relative" style={{ width: 130, height: 70 }}>
        <svg width="130" height="70" viewBox="0 0 130 70">
          {/* Background arc */}
          <path d="M 10 65 A 55 55 0 0 1 120 65" fill="none" stroke="var(--border)" strokeWidth="10" strokeLinecap="round" />
          {/* Filled arc */}
          <path
            d="M 10 65 A 55 55 0 0 1 120 65"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${score * 1.73} 200`}
            style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          />
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((tick, i) => {
            const angle = (-180 + tick * 1.8) * Math.PI / 180;
            const r = 55, cx = 65, cy = 65;
            const x1 = cx + (r - 14) * Math.cos(angle);
            const y1 = cy + (r - 14) * Math.sin(angle);
            const x2 = cx + (r - 6) * Math.cos(angle);
            const y2 = cy + (r - 6) * Math.sin(angle);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--border-bright)" strokeWidth="1.5" />;
          })}
          {/* Score text */}
          <text x="65" y="60" textAnchor="middle" fontSize="20" fontWeight="bold"
            fill={color} fontFamily="JetBrains Mono">{score}</text>
        </svg>
      </div>
      <span className="text-xs font-bold mono" style={{ color, letterSpacing: '0.1em' }}>{label}</span>
    </div>
  );
}

function MetricRow({ label, value, unit = '', positive, negative, note }) {
  let color = 'var(--text-primary)';
  if (positive !== undefined) color = value >= positive ? 'var(--accent-green)' : value <= negative ? 'var(--accent-red)' : 'var(--accent-gold)';
  return (
    <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
      <div>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
        {note && <div className="text-xs" style={{ color: 'var(--text-muted)', fontSize: '10px', opacity: 0.7 }}>{note}</div>}
      </div>
      <span className="mono font-semibold text-sm" style={{ color }}>
        {typeof value === 'number' ? value.toFixed(2) : value}{unit}
      </span>
    </div>
  );
}

export default function RiskPanel({ riskMetrics, ticker }) {
  if (!riskMetrics) return null;
  const stock = STOCKS[ticker];
  const { annReturn, annVol, sharpe, sortino, maxDD, var95, var99, cvar95, beta, dangerScore } = riskMetrics;

  return (
    <div className="flex flex-col gap-3">
      {/* Danger meter */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={14} style={{ color: 'var(--accent-gold)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Danger Score</span>
        </div>
        <div className="flex items-center justify-around">
          <DangerMeter score={dangerScore} />
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-green)' }} />
              <span style={{ color: 'var(--text-muted)' }}>0–35  Low</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-gold)' }} />
              <span style={{ color: 'var(--text-muted)' }}>36–60 Moderate</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-red)' }} />
              <span style={{ color: 'var(--text-muted)' }}>61+  High</span>
            </div>
          </div>
        </div>
        <div className="mt-3 p-2.5 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <span style={{ color: 'var(--text-muted)' }}>Composite of: </span>
          <span style={{ color: 'var(--text-secondary)' }}>Beta ({beta}x) · VaR · Max Drawdown · Annualised Volatility</span>
        </div>
      </div>

      {/* Return & Vol */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-2">
          <BarChart2 size={14} style={{ color: 'var(--accent-blue)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Performance (1Y)</span>
        </div>
        <MetricRow label="Annual Return" value={annReturn} unit="%" positive={10} negative={0} />
        <MetricRow label="Annual Volatility" value={annVol} unit="%" />
        <MetricRow label="Sharpe Ratio" value={sharpe} positive={1.5} negative={0.5} note="Risk-free: 5%" />
        <MetricRow label="Sortino Ratio" value={sortino} positive={2} negative={1} note="Downside deviation" />
        <MetricRow label="Beta (vs S&P500)" value={beta} />
      </div>

      {/* Value at Risk */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-2">
          <TrendingDown size={14} style={{ color: 'var(--accent-red)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Value at Risk (1-Day)</span>
        </div>
        <MetricRow label="VaR 95%" value={var95} unit="%" note="5% chance of worse loss" />
        <MetricRow label="VaR 99%" value={var99} unit="%" note="1% chance of worse loss" />
        <MetricRow label="CVaR 95%" value={cvar95} unit="%" note="Expected loss beyond VaR" />
        <MetricRow label="Max Drawdown (1Y)" value={maxDD} unit="%" />
      </div>

      {/* Warning box */}
      <div className="rounded-xl p-3 flex items-start gap-2" style={{
        backgroundColor: 'rgba(255,59,92,0.08)',
        border: '1px solid rgba(255,59,92,0.2)',
      }}>
        <Shield size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--accent-red)' }} />
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-bold" style={{ color: 'var(--accent-red)' }}>Disclaimer: </span>
          This tool is for educational and research purposes only. ML predictions are not financial advice.
          Past performance does not guarantee future results. Always consult a licensed financial advisor.
        </p>
      </div>
    </div>
  );
}
