import React, { useState, useMemo } from 'react';
import {
  ComposedChart, Area, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Brush
} from 'recharts';
import { STOCKS } from '../utils/mlEngine';

const RANGE_OPTIONS = [
  { label: '1W', days: 7 },
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '6M', days: 180 },
  { label: '1Y', days: 365 },
];

export default function PriceChart({ data, ticker, livePrice }) {
  const [range, setRange] = useState('3M');
  const [overlay, setOverlay] = useState('BB');
  const stock = STOCKS[ticker];

  const rangeObj = RANGE_OPTIONS.find(r => r.label === range) || RANGE_OPTIONS[2];

  const filtered = useMemo(() => {
    if (!data || !data.length) return [];
    const sliced = data.slice(-rangeObj.days);
    return sliced.map(d => ({
      ...d,
      dateStr: new Date(d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));
  }, [data, range]);

  const minPrice = useMemo(() => Math.min(...filtered.map(d => d.low || d.close).filter(Boolean)) * 0.98, [filtered]);
  const maxPrice = useMemo(() => Math.max(...filtered.map(d => d.high || d.close).filter(Boolean)) * 1.02, [filtered]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    if (!d) return null;
    return (
      <div className="glass rounded-lg p-3 text-xs mono" style={{ minWidth: '180px' }}>
        <div className="font-bold mb-2" style={{ color: stock.color }}>{d.dateStr}</div>
        <div className="space-y-1">
          <div className="flex justify-between gap-4">
            <span style={{ color: 'var(--text-muted)' }}>Open</span>
            <span style={{ color: 'var(--text-primary)' }}>${d.open?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span style={{ color: 'var(--text-muted)' }}>High</span>
            <span style={{ color: 'var(--accent-green)' }}>${d.high?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span style={{ color: 'var(--text-muted)' }}>Low</span>
            <span style={{ color: 'var(--accent-red)' }}>${d.low?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span style={{ color: 'var(--text-muted)' }}>Close</span>
            <span className="font-bold" style={{ color: 'var(--text-primary)' }}>${d.close?.toFixed(2)}</span>
          </div>
          {d.rsi && (
            <div className="flex justify-between gap-4 pt-1 border-t" style={{ borderColor: 'var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>RSI</span>
              <span style={{ color: d.rsi > 70 ? 'var(--accent-red)' : d.rsi < 30 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                {d.rsi?.toFixed(1)}
              </span>
            </div>
          )}
          {d.volRatio && (
            <div className="flex justify-between gap-4">
              <span style={{ color: 'var(--text-muted)' }}>Vol Ratio</span>
              <span style={{ color: d.volRatio > 1.5 ? 'var(--accent-gold)' : 'var(--text-secondary)' }}>
                {d.volRatio?.toFixed(2)}x
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="mono font-bold text-xl" style={{ color: stock.color }}>{ticker}</span>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{stock.name}</span>
        </div>
        
        {/* Range picker */}
        <div className="flex items-center gap-1">
          {RANGE_OPTIONS.map(r => (
            <button
              key={r.label}
              onClick={() => setRange(r.label)}
              className="px-2.5 py-1 rounded text-xs mono font-medium transition-all"
              style={{
                backgroundColor: range === r.label ? stock.color : 'transparent',
                color: range === r.label ? '#000' : 'var(--text-muted)',
                border: `1px solid ${range === r.label ? stock.color : 'var(--border)'}`,
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Overlay picker */}
        <div className="flex items-center gap-1">
          {['BB', 'EMA', 'SMA'].map(o => (
            <button
              key={o}
              onClick={() => setOverlay(overlay === o ? null : o)}
              className="px-2 py-1 rounded text-xs mono transition-all"
              style={{
                backgroundColor: overlay === o ? 'rgba(77,159,255,0.2)' : 'transparent',
                color: overlay === o ? 'var(--accent-blue)' : 'var(--text-muted)',
                border: `1px solid ${overlay === o ? 'var(--accent-blue)' : 'var(--border)'}`,
              }}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      {/* Main chart */}
      <ResponsiveContainer width="100%" height={340}>
        <ComposedChart data={filtered} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
          <defs>
            <linearGradient id={`grad-${ticker}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stock.color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={stock.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.4} />
          <XAxis
            dataKey="dateStr"
            tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[minPrice, maxPrice]}
            tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={v => `$${v.toFixed(0)}`}
            width={58}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Bollinger Bands */}
          {overlay === 'BB' && (
            <>
              <Area dataKey="bbUpper" fill="rgba(77,159,255,0.05)" stroke="rgba(77,159,255,0.3)" strokeWidth={1} dot={false} strokeDasharray="4 2" />
              <Line dataKey="bbMiddle" stroke="rgba(77,159,255,0.5)" strokeWidth={1} dot={false} strokeDasharray="2 2" />
              <Area dataKey="bbLower" fill="rgba(77,159,255,0.05)" stroke="rgba(77,159,255,0.3)" strokeWidth={1} dot={false} strokeDasharray="4 2" />
            </>
          )}

          {/* EMA overlay */}
          {overlay === 'EMA' && (
            <>
              <Line dataKey="ema12" stroke="#FFB800" strokeWidth={1.5} dot={false} />
              <Line dataKey="ema26" stroke="#9D4EDD" strokeWidth={1.5} dot={false} />
            </>
          )}

          {/* SMA overlay */}
          {overlay === 'SMA' && (
            <>
              <Line dataKey="sma20" stroke="#FFB800" strokeWidth={1.5} dot={false} />
              <Line dataKey="sma50" stroke="#9D4EDD" strokeWidth={1.5} dot={false} />
            </>
          )}

          {/* Main price area */}
          <Area
            dataKey="close"
            type="monotone"
            fill={`url(#grad-${ticker})`}
            stroke={stock.color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: stock.color, stroke: '#fff', strokeWidth: 1 }}
          />

          {/* Live price line */}
          {livePrice && (
            <ReferenceLine
              y={livePrice}
              stroke={stock.color}
              strokeDasharray="5 3"
              strokeOpacity={0.6}
              strokeWidth={1}
            />
          )}

          <Brush
            dataKey="dateStr"
            height={20}
            stroke="var(--border)"
            fill="var(--bg-secondary)"
            travellerWidth={8}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Legend */}
      {overlay === 'BB' && (
        <div className="flex items-center gap-4 mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>─ ─  Bollinger Upper/Lower (2σ)</span>
          <span>──  Middle Band (SMA 20)</span>
        </div>
      )}
      {overlay === 'EMA' && (
        <div className="flex items-center gap-4 mt-2 text-xs">
          <span style={{ color: '#FFB800' }}>── EMA 12</span>
          <span style={{ color: '#9D4EDD' }}>── EMA 26</span>
        </div>
      )}
      {overlay === 'SMA' && (
        <div className="flex items-center gap-4 mt-2 text-xs">
          <span style={{ color: '#FFB800' }}>── SMA 20</span>
          <span style={{ color: '#9D4EDD' }}>── SMA 50</span>
        </div>
      )}
    </div>
  );
}
