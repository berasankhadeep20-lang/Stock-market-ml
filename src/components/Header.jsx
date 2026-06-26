import React, { useState, useEffect } from 'react';
import { Activity, Wifi, WifiOff, Clock, Zap, Database } from 'lucide-react';

function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);

  const et = new Date(t.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const h = et.getHours(), m = et.getMinutes(), d = et.getDay();
  const totalMin = h * 60 + m;
  const isWeekday = d >= 1 && d <= 5;
  const isOpen    = isWeekday && totalMin >= 570  && totalMin < 960;
  const isPre     = isWeekday && totalMin >= 240  && totalMin < 570;
  const isAfter   = isWeekday && totalMin >= 960  && totalMin < 1200;
  const label     = isOpen ? 'NYSE OPEN' : isPre ? 'PRE-MKT' : isAfter ? 'AFTER-HRS' : 'CLOSED';
  const color     = isOpen ? 'var(--accent-green)' : (isPre || isAfter) ? 'var(--accent-gold)' : 'var(--accent-red)';

  return (
    <div className="flex items-center gap-2.5">
      <div className="live-dot w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="mono text-xs font-semibold" style={{ color }}>{label}</span>
      <span className="mono text-xs" style={{ color: 'var(--text-muted)' }}>
        {t.toLocaleTimeString('en-US', { hour12: false })} UTC
      </span>
    </div>
  );
}

const TABS = [
  { id: 'chart',     label: 'Chart',      icon: '📊' },
  { id: 'ml',        label: 'ML Predict', icon: '🤖' },
  { id: 'risk',      label: 'Risk',       icon: '⚠️' },
  { id: 'news',      label: 'News',       icon: '📰' },
  { id: 'portfolio', label: 'Portfolio',  icon: '💼' },
];

export default function Header({ activeTab, setActiveTab, wsStatus, apiMode, lastUpdate, hasKey }) {
  return (
    <header className="relative" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', zIndex: 40 }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2.5 gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-lg" style={{ background: 'linear-gradient(135deg, rgba(0,255,163,0.15), rgba(77,166,255,0.15))', border: '1px solid rgba(0,255,163,0.3)' }} />
            <Activity size={18} className="absolute inset-0 m-auto" style={{ color: 'var(--accent-green)' }} />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight leading-none">
              Stock<span className="neon-green">ML</span>
            </div>
            <div className="text-xs leading-none mt-0.5" style={{ color: 'var(--text-muted)' }}>
              LSTM · Live Data · Risk Engine
            </div>
          </div>
        </div>

        {/* Desktop tabs */}
        <nav className="hidden md:flex items-center gap-1">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: activeTab === tab.id ? 'rgba(0,255,163,0.1)' : 'transparent',
                color: activeTab === tab.id ? 'var(--accent-green)' : 'var(--text-muted)',
                border: `1px solid ${activeTab === tab.id ? 'rgba(0,255,163,0.3)' : 'transparent'}`,
                boxShadow: activeTab === tab.id ? '0 0 12px rgba(0,255,163,0.1)' : 'none',
              }}>
              <span style={{ fontSize: '13px' }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Status bar */}
        <div className="flex items-center gap-3 shrink-0">
          {/* API mode badge */}
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-semibold ${apiMode === 'live' ? 'badge-live' : 'badge-sim'}`}>
            {apiMode === 'live' ? <Wifi size={10} /> : <Database size={10} />}
            {apiMode === 'live' ? 'LIVE' : 'SIMULATED'}
          </div>

          {/* WS status */}
          {hasKey && (
            <div className="flex items-center gap-1 text-xs" style={{ color: wsStatus === 'connected' ? 'var(--accent-green)' : 'var(--text-muted)' }}>
              {wsStatus === 'connected' ? <Wifi size={11} /> : <WifiOff size={11} />}
              <span className="mono hidden sm:inline">WS</span>
            </div>
          )}

          <LiveClock />
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="flex md:hidden border-t overflow-x-auto" style={{ borderColor: 'var(--border)' }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className="flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium whitespace-nowrap transition-all min-w-[56px]"
            style={{
              color: activeTab === tab.id ? 'var(--accent-green)' : 'var(--text-muted)',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent-green)' : '2px solid transparent',
            }}>
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
}
