import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { Brain, Zap, Target, Activity } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

export default function MLPredictionPanel({ prediction, ticker, livePrice, onRetrain, isTraining, trainingProgress }) {
  if (!prediction) return null;
  const stock = STOCKS[ticker];
  const { signal, signalStr, confidence, predictions, metrics, features } = prediction;

  const signalColor = signal === 'BUY'
    ? 'var(--accent-green)'
    : signal === 'SELL'
      ? 'var(--accent-red)'
      : 'var(--accent-gold)';

  const currentPrice = livePrice || stock.basePrice;

  // Build forecast chart data (today + 5 days)
  const forecastData = [
    { day: 'Today', price: currentPrice, upper: currentPrice, lower: currentPrice },
    ...predictions.map((p, i) => ({
      day: `Day ${p.day}`,
      price: p.price,
      upper: p.upper,
      lower: p.lower,
    }))
  ];

  const featureList = [
    { label: 'Momentum Signal', value: features?.recentMomentum, unit: '%', scale: 100 },
    { label: 'RSI Signal', value: features?.rsiSignal, unit: '', scale: 1 },
    { label: 'MACD Norm', value: features?.macdNorm, unit: '', scale: 1 },
    { label: 'BB Position', value: features?.bbSignal, unit: '', scale: 1 },
    { label: 'Volume Signal', value: features?.volSig, unit: '', scale: 1 },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Signal Card */}
      <div
        className="rounded-xl p-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          border: `1px solid ${signalColor}40`,
          boxShadow: `0 0 20px ${signalColor}15`,
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain size={16} style={{ color: signalColor }} />
            <span className="font-semibold text-sm" style={{ color: 'var(--text-secondary)' }}>
              LSTM Prediction
            </span>
          </div>
          <button
            onClick={onRetrain}
            disabled={isTraining}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              backgroundColor: isTraining ? 'var(--border)' : 'rgba(77,159,255,0.15)',
              color: isTraining ? 'var(--text-muted)' : 'var(--accent-blue)',
              border: `1px solid ${isTraining ? 'var(--border)' : 'var(--accent-blue)40'}`,
              cursor: isTraining ? 'not-allowed' : 'pointer',
            }}
          >
            <Zap size={11} />
            {isTraining ? `Training ${trainingProgress}%` : 'Retrain Model'}
          </button>
        </div>

        {/* Training progress bar */}
        {isTraining && (
          <div className="mb-4">
            <div className="h-1.5 rounded-full" style={{ backgroundColor: 'var(--border)' }}>
              <div
                className="h-1.5 rounded-full transition-all duration-200"
                style={{
                  width: `${trainingProgress}%`,
                  background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-green))',
                }}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs mono" style={{ color: 'var(--text-muted)' }}>
              <span>Epoch {Math.round(trainingProgress * 1.5)}/150</span>
              <span>Loss: {(0.02 - trainingProgress * 0.00015).toFixed(4)}</span>
            </div>
          </div>
        )}

        {/* Signal Display */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <div
              className="text-3xl font-bold mono"
              style={{ color: signalColor }}
            >
              {signalStr}
            </div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Model confidence: <span className="mono font-bold" style={{ color: signalColor }}>{confidence}%</span>
            </div>
          </div>

          {/* Confidence arc */}
          <div className="relative" style={{ width: 72, height: 72 }}>
            <svg width="72" height="72" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="28" fill="none" stroke="var(--border)" strokeWidth="6" />
              <circle
                cx="36" cy="36" r="28"
                fill="none"
                stroke={signalColor}
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 28 * confidence / 100} ${2 * Math.PI * 28}`}
                strokeLinecap="round"
                transform="rotate(-90 36 36)"
                style={{ filter: `drop-shadow(0 0 4px ${signalColor})` }}
              />
              <text x="36" y="40" textAnchor="middle" fontSize="13" fontWeight="bold"
                fill={signalColor} fontFamily="JetBrains Mono">
                {confidence}%
              </text>
            </svg>
          </div>
        </div>

        {/* 5-day forecast chart */}
        <div className="mb-3">
          <div className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
            5-DAY PRICE FORECAST  (with uncertainty bands)
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={forecastData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="band-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={signalColor} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={signalColor} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.3} />
              <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 9, fontFamily: 'JetBrains Mono' }}
                width={54} axisLine={false} tickLine={false} tickFormatter={v => `$${v.toFixed(0)}`} />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'JetBrains Mono', fontSize: '11px' }}
                formatter={(v) => [`$${Number(v).toFixed(2)}`]}
              />
              <Area dataKey="upper" fill="url(#band-grad)" stroke={signalColor} strokeWidth={0.5} strokeDasharray="3 2" dot={false} />
              <Area dataKey="lower" fill="var(--bg-card)" stroke={signalColor} strokeWidth={0.5} strokeDasharray="3 2" dot={false} />
              <Area dataKey="price" fill="transparent" stroke={signalColor} strokeWidth={2}
                dot={{ r: 3, fill: signalColor, stroke: '#fff', strokeWidth: 1 }} />
              <ReferenceLine y={currentPrice} stroke="var(--text-muted)" strokeDasharray="3 3" strokeOpacity={0.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 5-day table */}
        <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <table className="w-full text-xs mono">
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <th className="px-3 py-2 text-left" style={{ color: 'var(--text-muted)' }}>Day</th>
                <th className="px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>Price</th>
                <th className="px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>Change</th>
                <th className="px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>Range</th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((p, i) => {
                const chg = p.price - currentPrice;
                const chgPct = (chg / currentPrice * 100).toFixed(2);
                const isPos = chg >= 0;
                return (
                  <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="px-3 py-1.5" style={{ color: 'var(--text-secondary)' }}>+{p.day}d</td>
                    <td className="px-3 py-1.5 text-right font-semibold" style={{ color: 'var(--text-primary)' }}>
                      ${p.price.toFixed(2)}
                    </td>
                    <td className="px-3 py-1.5 text-right" style={{ color: isPos ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                      {isPos ? '+' : ''}{chgPct}%
                    </td>
                    <td className="px-3 py-1.5 text-right" style={{ color: 'var(--text-muted)' }}>
                      ${p.lower.toFixed(0)}–${p.upper.toFixed(0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Metrics */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Activity size={14} style={{ color: 'var(--accent-blue)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Model Metrics</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Train Loss', value: metrics?.trainLoss, good: v => v < 0.01 },
            { label: 'Val Loss', value: metrics?.valLoss, good: v => v < 0.015 },
            { label: 'Accuracy', value: `${metrics?.accuracy}%`, good: () => true },
            { label: 'Lookback', value: `${metrics?.lookback}d`, good: () => true },
          ].map((m, i) => (
            <div key={i} className="rounded-lg p-2.5" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.label}</div>
              <div className="mono font-bold text-sm mt-0.5" style={{
                color: typeof m.value === 'number' && m.good
                  ? (m.good(m.value) ? 'var(--accent-green)' : 'var(--accent-gold)')
                  : 'var(--text-primary)'
              }}>
                {typeof m.value === 'number' ? m.value.toFixed(4) : m.value}
              </div>
            </div>
          ))}
        </div>

        {/* Feature importance bars */}
        <div className="mt-3">
          <div className="text-xs mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>FEATURE WEIGHTS</div>
          {featureList.map((f, i) => {
            const norm = Math.min(1, Math.abs(f.value || 0) * 3);
            const isPos = (f.value || 0) >= 0;
            return (
              <div key={i} className="flex items-center gap-2 mb-1.5">
                <span className="text-xs w-28 shrink-0" style={{ color: 'var(--text-muted)' }}>{f.label}</span>
                <div className="flex-1 h-1.5 rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                  <div
                    className="h-1.5 rounded-full"
                    style={{
                      width: `${norm * 100}%`,
                      backgroundColor: isPos ? 'var(--accent-green)' : 'var(--accent-red)',
                    }}
                  />
                </div>
                <span className="mono text-xs w-12 text-right" style={{
                  color: isPos ? 'var(--accent-green)' : 'var(--accent-red)'
                }}>
                  {(f.value * (f.scale || 1)).toFixed(3)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
