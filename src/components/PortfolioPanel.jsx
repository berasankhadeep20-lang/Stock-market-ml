import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Plus, Trash2, Wallet } from 'lucide-react';
import { STOCKS } from '../utils/mlEngine';

const DEFAULT_HOLDINGS = [
  { ticker: 'AAPL', shares: 10, avgCost: 195.0 },
  { ticker: 'NVDA', shares: 5,  avgCost: 110.0 },
  { ticker: 'MSFT', shares: 3,  avgCost: 410.0 },
];

export default function PortfolioPanel({ livePrices }) {
  const [holdings, setHoldings] = useState(DEFAULT_HOLDINGS);
  const [form, setForm] = useState({ ticker: 'AAPL', shares: '', price: '' });
  const [orderType, setOrderType] = useState('BUY');
  const [orders, setOrders] = useState([]);

  const getPrice = (t) => livePrices[t]?.price || STOCKS[t]?.basePrice || 0;

  // Portfolio totals
  const totalValue = holdings.reduce((sum, h) => sum + h.shares * getPrice(h.ticker), 0);
  const totalCost  = holdings.reduce((sum, h) => sum + h.shares * h.avgCost, 0);
  const totalPnl   = totalValue - totalCost;
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost * 100) : 0;

  const handleOrder = () => {
    const shares = parseFloat(form.shares);
    const price  = parseFloat(form.price) || getPrice(form.ticker);
    if (!form.ticker || !shares || shares <= 0) return;

    const newOrder = {
      id: Date.now(),
      type: orderType,
      ticker: form.ticker,
      shares,
      price,
      time: new Date().toLocaleTimeString(),
      status: 'FILLED',
    };
    setOrders(prev => [newOrder, ...prev.slice(0, 9)]);

    setHoldings(prev => {
      const existing = prev.find(h => h.ticker === form.ticker);
      if (orderType === 'BUY') {
        if (existing) {
          const totalShares = existing.shares + shares;
          const avgCost = (existing.shares * existing.avgCost + shares * price) / totalShares;
          return prev.map(h => h.ticker === form.ticker ? { ...h, shares: totalShares, avgCost } : h);
        }
        return [...prev, { ticker: form.ticker, shares, avgCost: price }];
      } else {
        if (existing) {
          const remaining = existing.shares - shares;
          if (remaining <= 0) return prev.filter(h => h.ticker !== form.ticker);
          return prev.map(h => h.ticker === form.ticker ? { ...h, shares: remaining } : h);
        }
        return prev;
      }
    });

    setForm(f => ({ ...f, shares: '', price: '' }));
  };

  const removeHolding = (ticker) => setHoldings(prev => prev.filter(h => h.ticker !== ticker));

  return (
    <div className="flex flex-col gap-3">
      {/* Portfolio Summary */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Wallet size={14} style={{ color: 'var(--accent-blue)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>My Portfolio</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Value</div>
            <div className="mono text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="rounded-lg p-3" style={{
            backgroundColor: 'var(--bg-secondary)',
            border: `1px solid ${totalPnl >= 0 ? 'rgba(0,255,148,0.2)' : 'rgba(255,59,92,0.2)'}`
          }}>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total P&L</div>
            <div className="mono text-xl font-bold" style={{ color: totalPnl >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
              {totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}
            </div>
            <div className="mono text-xs" style={{ color: totalPnl >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
              {totalPnlPct >= 0 ? '+' : ''}{totalPnlPct.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Holdings table */}
        <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <table className="w-full text-xs mono">
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <th className="px-3 py-2 text-left" style={{ color: 'var(--text-muted)' }}>Stock</th>
                <th className="px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>Shares</th>
                <th className="px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>Price</th>
                <th className="px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>P&L</th>
                <th className="px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {holdings.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center" style={{ color: 'var(--text-muted)' }}>
                    No holdings. Place a BUY order below.
                  </td>
                </tr>
              )}
              {holdings.map(h => {
                const price = getPrice(h.ticker);
                const value = h.shares * price;
                const pnl   = h.shares * (price - h.avgCost);
                const pnlPct = ((price - h.avgCost) / h.avgCost * 100);
                const isPos = pnl >= 0;
                const stock = STOCKS[h.ticker];
                return (
                  <tr key={h.ticker} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stock?.color }} />
                        <span className="font-bold" style={{ color: stock?.color }}>{h.ticker}</span>
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                        avg ${h.avgCost.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right" style={{ color: 'var(--text-secondary)' }}>{h.shares}</td>
                    <td className="px-3 py-2 text-right" style={{ color: 'var(--text-primary)' }}>${price.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">
                      <div style={{ color: isPos ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                        {isPos ? '+' : ''}${pnl.toFixed(2)}
                      </div>
                      <div style={{ color: isPos ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '10px' }}>
                        {pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-2 py-2">
                      <button onClick={() => removeHolding(h.ticker)}
                        className="p-1 rounded hover:opacity-70 transition-opacity">
                        <Trash2 size={11} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Entry */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Plus size={14} style={{ color: 'var(--accent-green)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Place Order</span>
          <span className="text-xs px-2 py-0.5 rounded ml-auto" style={{
            backgroundColor: 'rgba(0,255,148,0.1)', color: 'var(--accent-green)', fontSize: '10px'
          }}>PAPER TRADING</span>
        </div>

        {/* Buy/Sell toggle */}
        <div className="flex rounded-lg overflow-hidden mb-3" style={{ border: '1px solid var(--border)' }}>
          {['BUY', 'SELL'].map(t => (
            <button key={t} onClick={() => setOrderType(t)}
              className="flex-1 py-2 text-sm font-bold transition-all"
              style={{
                backgroundColor: orderType === t
                  ? (t === 'BUY' ? 'var(--accent-green)' : 'var(--accent-red)')
                  : 'transparent',
                color: orderType === t ? '#000' : 'var(--text-muted)',
              }}>
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 mb-3">
          <select
            value={form.ticker}
            onChange={e => setForm(f => ({ ...f, ticker: e.target.value }))}
            className="w-full rounded-lg px-3 py-2 text-sm"
            style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', fontFamily: 'JetBrains Mono' }}
          >
            {Object.keys(STOCKS).map(t => (
              <option key={t} value={t}>{t} — {STOCKS[t].name}</option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Shares"
              value={form.shares}
              onChange={e => setForm(f => ({ ...f, shares: e.target.value }))}
              className="rounded-lg px-3 py-2 text-sm"
              style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', fontFamily: 'JetBrains Mono' }}
            />
            <input
              type="number"
              placeholder={`Price (${(livePrices[form.ticker]?.price || STOCKS[form.ticker]?.basePrice || 0).toFixed(2)})`}
              value={form.price}
              onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
              className="rounded-lg px-3 py-2 text-sm"
              style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', fontFamily: 'JetBrains Mono' }}
            />
          </div>

          {form.shares && (
            <div className="text-xs mono px-1" style={{ color: 'var(--text-muted)' }}>
              Est. total: ${((parseFloat(form.shares) || 0) * (parseFloat(form.price) || getPrice(form.ticker))).toFixed(2)}
            </div>
          )}
        </div>

        <button
          onClick={handleOrder}
          className="w-full py-2.5 rounded-lg text-sm font-bold transition-all"
          style={{
            backgroundColor: orderType === 'BUY' ? 'var(--accent-green)' : 'var(--accent-red)',
            color: '#000',
          }}
        >
          {orderType} {form.shares || '—'} {form.ticker}
        </button>
      </div>

      {/* Order history */}
      {orders.length > 0 && (
        <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Order History</div>
          <div className="flex flex-col gap-1">
            {orders.map(o => (
              <div key={o.id} className="flex items-center justify-between text-xs mono py-1.5"
                style={{ borderBottom: '1px solid var(--border)' }}>
                <span className="font-bold px-1.5 py-0.5 rounded" style={{
                  backgroundColor: o.type === 'BUY' ? 'rgba(0,255,148,0.15)' : 'rgba(255,59,92,0.15)',
                  color: o.type === 'BUY' ? 'var(--accent-green)' : 'var(--accent-red)',
                  fontSize: '10px',
                }}>{o.type}</span>
                <span style={{ color: 'var(--text-primary)' }}>{o.shares} × {o.ticker}</span>
                <span style={{ color: 'var(--text-secondary)' }}>${o.price.toFixed(2)}</span>
                <span style={{ color: 'var(--text-muted)' }}>{o.time}</span>
                <span className="px-1 py-0.5 rounded" style={{ backgroundColor: 'rgba(0,255,148,0.1)', color: 'var(--accent-green)', fontSize: '10px' }}>
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
