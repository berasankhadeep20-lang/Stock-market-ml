import React from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Cell
} from 'recharts';

export default function IndicatorPanel({ data, ticker }) {
  const filtered = (data || []).slice(-90).map(d => ({
    ...d,
    dateStr: new Date(d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    macdHistColor: (d.macdHist || 0) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
  }));

  const lastRsi = filtered[filtered.length - 1]?.rsi || 50;
  const rsiColor = lastRsi > 70 ? 'var(--accent-red)' : lastRsi < 30 ? 'var(--accent-green)' : 'var(--accent-gold)';
  const rsiLabel = lastRsi > 70 ? 'Overbought' : lastRsi < 30 ? 'Oversold' : 'Neutral';

  const TooltipStyle = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    return (
      <div className="glass rounded p-2 text-xs mono" style={{ minWidth: '120px' }}>
        <div style={{ color: 'var(--text-muted)' }}>{d?.dateStr}</div>
        {payload.map((p, i) => (
          <div key={i} className="flex justify-between gap-3">
            <span style={{ color: p.color || 'var(--text-secondary)' }}>{p.name}</span>
            <span style={{ color: 'var(--text-primary)' }}>{typeof p.value === 'number' ? p.value.toFixed(2) : '—'}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {/* RSI Panel */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            RSI (14)
          </span>
          <div className="flex items-center gap-2">
            <span className="mono font-bold" style={{ color: rsiColor }}>{lastRsi?.toFixed(1)}</span>
            <span className="text-xs px-2 py-0.5 rounded" style={{ 
              backgroundColor: rsiColor + '20', color: rsiColor, fontSize: '10px' 
            }}>{rsiLabel}</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={90}>
          <ComposedChart data={filtered} margin={{ top: 2, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.3} />
            <XAxis dataKey="dateStr" hide />
            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              ticks={[0, 30, 50, 70, 100]} width={28} axisLine={false} tickLine={false} />
            <Tooltip content={<TooltipStyle />} />
            <ReferenceLine y={70} stroke="var(--accent-red)" strokeDasharray="4 2" strokeOpacity={0.5} />
            <ReferenceLine y={30} stroke="var(--accent-green)" strokeDasharray="4 2" strokeOpacity={0.5} />
            <ReferenceLine y={50} stroke="var(--border-bright)" strokeDasharray="2 4" strokeOpacity={0.4} />
            <Line dataKey="rsi" name="RSI" stroke="var(--accent-gold)" strokeWidth={1.5} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* MACD Panel */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>MACD (12,26,9)</span>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1">
              <span style={{ color: 'var(--accent-blue)' }}>─</span>
              <span style={{ color: 'var(--text-muted)' }}>MACD</span>
            </span>
            <span className="flex items-center gap-1">
              <span style={{ color: '#FF9F1C' }}>─</span>
              <span style={{ color: 'var(--text-muted)' }}>Signal</span>
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={90}>
          <ComposedChart data={filtered} margin={{ top: 2, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.3} />
            <XAxis dataKey="dateStr" hide />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              width={36} axisLine={false} tickLine={false} tickFormatter={v => v.toFixed(1)} />
            <Tooltip content={<TooltipStyle />} />
            <ReferenceLine y={0} stroke="var(--border-bright)" />
            <Bar dataKey="macdHist" name="Histogram" maxBarSize={4}>
              {filtered.map((entry, index) => (
                <Cell key={index} fill={(entry.macdHist || 0) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'} fillOpacity={0.7} />
              ))}
            </Bar>
            <Line dataKey="macd" name="MACD" stroke="var(--accent-blue)" strokeWidth={1.5} dot={false} />
            <Line dataKey="macdSignal" name="Signal" stroke="#FF9F1C" strokeWidth={1.5} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Panel */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Volume</span>
          <span className="text-xs mono" style={{ color: 'var(--text-muted)' }}>
            vs 20d avg
          </span>
        </div>
        <ResponsiveContainer width="100%" height={80}>
          <ComposedChart data={filtered} margin={{ top: 2, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.3} />
            <XAxis dataKey="dateStr" hide />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              width={42} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : `${(v / 1e3).toFixed(0)}K`} />
            <Tooltip content={<TooltipStyle />} />
            <Bar dataKey="volume" name="Volume" maxBarSize={6}>
              {filtered.map((entry, index) => (
                <Cell key={index}
                  fill={(entry.volRatio || 1) > 1.5 ? 'var(--accent-gold)' : 'var(--accent-blue)'}
                  fillOpacity={0.6}
                />
              ))}
            </Bar>
            <Line dataKey="volSma20" name="Vol SMA20" stroke="var(--accent-purple)" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
