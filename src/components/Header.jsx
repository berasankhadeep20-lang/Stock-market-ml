import React, { useState, useEffect } from 'react';
import { Activity, Clock, RefreshCw } from 'lucide-react';

function MarketStatus() {
  const now = new Date();
  // NYSE: 9:30–16:00 ET weekdays
  const etOffset = -5; // UTC-5 (EST; simplified)
  const utcHour = now.getUTCHours();
  const utcMin  = now.getUTCMinutes();
  const etHour  = (utcHour + 24 + etOffset) % 24;
  const etMin   = utcMin;
  const totalMin = etHour * 60 + etMin;
  const day = now.getUTCDay();

  const isWeekday = day >= 1 && day <= 5;
  const isOpen    = isWeekday && totalMin >= 570 && totalMin < 960; // 9:30–16:00
  const isPre     = isWeekday && totalMin >= 240 && totalMin < 570;
  const isAfter   = isWeekday && totalMin >= 960 && totalMin < 1200;

  let label = 'CLOSED';
  let color = 'var(--accent-red)';
  if (isOpen)  { label = 'MARKET OPEN';  color = 'var(--accent-green)'; }
  if (isPre)   { label = 'PRE-MARKET';   color = 'var(--accent-gold)'; }
  if (isAfter) { label = 'AFTER-HOURS';  color = 'var(--accent-gold)'; }

  return (
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full live-pulse" style={{ backgroundColor: color }} />
      <span className="text-xs font-semibold mono" style={{ color }}>{label}</span>
    </div>
  );
}

export default function Header({ lastUpdate, activeTab, setActiveTab }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const tabs = [
    { id: 'chart',     label: 'Chart' },
    { id: 'ml',        label: 'ML Predict' },
    { id: 'risk',      label: 'Risk' },
    { id: 'portfolio', label: 'Portfolio' },
  ];

  return (
    <header style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Activity size={22} style={{ color: 'var(--accent-green)' }} className="spin-slow" />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Stock<span style={{ color: 'var(--accent-green)' }}>ML</span>
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              LSTM · Technical Analysis · Live Data
            </div>
          </div>
        </div>

        {/* Center: tabs */}
        <div className="hidden md:flex items-center gap-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: activeTab === tab.id ? 'rgba(0,255,148,0.12)' : 'transparent',
                color: activeTab === tab.id ? 'var(--accent-green)' : 'var(--text-muted)',
                border: `1px solid ${activeTab === tab.id ? 'rgba(0,255,148,0.3)' : 'transparent'}`,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right: status */}
        <div className="flex items-center gap-4">
          <MarketStatus />
          <div className="flex items-center gap-1.5">
            <Clock size={12} style={{ color: 'var(--text-muted)' }} />
            <span className="mono text-xs" style={{ color: 'var(--text-muted)' }}>
              {time.toLocaleTimeString('en-US', { hour12: false })}
            </span>
          </div>
          {lastUpdate && (
            <div className="flex items-center gap-1">
              <RefreshCw size={10} style={{ color: 'var(--accent-green)' }} />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {lastUpdate.toLocaleTimeString('en-US', { hour12: false })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="flex md:hidden border-t overflow-x-auto" style={{ borderColor: 'var(--border)' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap transition-all"
            style={{
              color: activeTab === tab.id ? 'var(--accent-green)' : 'var(--text-muted)',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent-green)' : '2px solid transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
}
