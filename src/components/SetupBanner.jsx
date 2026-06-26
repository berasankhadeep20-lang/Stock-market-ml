import React, { useState } from 'react';
import { Key, X, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

export default function SetupBanner({ hasKey, apiMode }) {
  const [open, setOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  if (!open || hasKey) return null;

  return (
    <div className="mx-4 mt-3 rounded-xl overflow-hidden fade-up"
      style={{ border: '1px solid rgba(255,184,0,0.3)', backgroundColor: 'rgba(255,184,0,0.06)' }}>
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer"
        onClick={() => setCollapsed(c => !c)}>
        <div className="flex items-center gap-2.5">
          <Key size={15} style={{ color: 'var(--accent-gold)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--accent-gold)' }}>
            Running in Simulation Mode — Connect Finnhub for Live Data
          </span>
        </div>
        <div className="flex items-center gap-2">
          {collapsed ? <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
            : <ChevronUp size={14} style={{ color: 'var(--text-muted)' }} />}
          <button onClick={e => { e.stopPropagation(); setOpen(false); }}
            className="p-1 rounded hover:opacity-70 transition-opacity">
            <X size={14} style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4">
          <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
            All prices and indicators are currently simulated. To load real stock data, news, and WebSocket streaming:
          </p>
          <ol className="text-xs space-y-1.5 mb-4" style={{ color: 'var(--text-secondary)' }}>
            <li>1. Sign up at <a href="https://finnhub.io" target="_blank" rel="noopener noreferrer"
              className="underline" style={{ color: 'var(--accent-blue)' }}>finnhub.io</a> (free, no credit card)</li>
            <li>2. Copy your API key from the dashboard</li>
            <li>3. Create a <code className="mono px-1 py-0.5 rounded"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-green)' }}>.env</code> file in the project root</li>
            <li>4. Add: <code className="mono px-1 py-0.5 rounded"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-green)' }}>VITE_FINNHUB_KEY=your_key_here</code></li>
            <li>5. Restart with <code className="mono px-1 py-0.5 rounded"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-green)' }}>npm run dev</code></li>
          </ol>
          <div className="flex items-center gap-2">
            <a href="https://finnhub.io/dashboard" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ backgroundColor: 'rgba(255,184,0,0.15)', color: 'var(--accent-gold)', border: '1px solid rgba(255,184,0,0.3)' }}>
              <ExternalLink size={11} /> Get Free API Key
            </a>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Free tier: 60 req/min · WebSocket streaming · No credit card</span>
          </div>
        </div>
      )}
    </div>
  );
}
