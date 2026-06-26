import React, { useState } from 'react';
import { useStockData } from './hooks/useStockData';
import Header from './components/Header';
import TickerTape from './components/TickerTape';
import StockSelector from './components/StockSelector';
import MarketOverview from './components/MarketOverview';
import PriceChart from './components/PriceChart';
import IndicatorPanel from './components/IndicatorPanel';
import MLPredictionPanel from './components/MLPredictionPanel';
import RiskPanel from './components/RiskPanel';
import PortfolioPanel from './components/PortfolioPanel';

export default function App() {
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [activeTab, setActiveTab] = useState('chart');
  const [leftPanel, setLeftPanel] = useState('stocks'); // 'stocks' | 'overview'

  const {
    livePrices, historicalData, mlPredictions, riskMetrics,
    lastUpdate, isTraining, trainingProgress, triggerTraining, stocks,
  } = useStockData(selectedTicker);

  const currentHistorical = historicalData[selectedTicker] || [];
  const currentPrediction = mlPredictions[selectedTicker];
  const currentRisk       = riskMetrics[selectedTicker];
  const currentLivePrice  = livePrices[selectedTicker]?.price;

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Header lastUpdate={lastUpdate} activeTab={activeTab} setActiveTab={setActiveTab} />
      <TickerTape livePrices={livePrices} />

      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 100px)' }}>

        {/* ── LEFT SIDEBAR ─────────────────────────────── */}
        <aside className="hidden lg:flex flex-col shrink-0 overflow-hidden"
          style={{ width: '220px', backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}>

          {/* Left panel toggle */}
          <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
            {[['stocks', 'Stocks'], ['overview', 'Market']].map(([id, label]) => (
              <button key={id} onClick={() => setLeftPanel(id)}
                className="flex-1 py-2.5 text-xs font-semibold transition-all"
                style={{
                  color: leftPanel === id ? 'var(--accent-green)' : 'var(--text-muted)',
                  borderBottom: leftPanel === id ? '2px solid var(--accent-green)' : '2px solid transparent',
                  backgroundColor: 'transparent',
                }}>
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {leftPanel === 'stocks' ? (
              <div className="p-2">
                <StockSelector
                  selectedTicker={selectedTicker}
                  onSelect={setSelectedTicker}
                  livePrices={livePrices}
                  mlPredictions={mlPredictions}
                  riskMetrics={riskMetrics}
                />
              </div>
            ) : (
              <MarketOverview
                livePrices={livePrices}
                mlPredictions={mlPredictions}
                riskMetrics={riskMetrics}
                onSelect={(t) => { setSelectedTicker(t); setLeftPanel('stocks'); }}
              />
            )}
          </div>
        </aside>

        {/* ── MAIN CONTENT ──────────────────────────────── */}
        <main className="flex-1 overflow-y-auto p-4 flex flex-col gap-4"
          style={{ backgroundColor: 'var(--bg-primary)' }}>

          {/* Mobile stock selector */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-1">
            {Object.entries(stocks).map(([ticker, stock]) => {
              const lp = livePrices[ticker] || {};
              const isUp = (lp.changePct || 0) >= 0;
              return (
                <button key={ticker} onClick={() => setSelectedTicker(ticker)}
                  className="shrink-0 px-3 py-2 rounded-lg text-xs font-bold mono transition-all"
                  style={{
                    backgroundColor: selectedTicker === ticker ? stock.color + '20' : 'var(--bg-card)',
                    color: selectedTicker === ticker ? stock.color : 'var(--text-secondary)',
                    border: `1px solid ${selectedTicker === ticker ? stock.color + '60' : 'var(--border)'}`,
                  }}>
                  {ticker}
                  <span className="ml-1.5" style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '9px' }}>
                    {isUp ? '▲' : '▼'}{Math.abs(lp.changePct || 0).toFixed(1)}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live price hero */}
          <div className="rounded-xl p-4 flex items-center justify-between flex-wrap gap-3"
            style={{ backgroundColor: 'var(--bg-card)', border: `1px solid ${stocks[selectedTicker]?.color}30` }}>
            <div>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-bold mono" style={{ color: 'var(--text-primary)' }}>
                  ${(currentLivePrice || 0).toFixed(2)}
                </span>
                {livePrices[selectedTicker] && (
                  <div>
                    <div className="mono text-lg font-bold"
                      style={{ color: (livePrices[selectedTicker].changePct || 0) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                      {(livePrices[selectedTicker].changePct || 0) >= 0 ? '+' : ''}
                      {(livePrices[selectedTicker].changePct || 0).toFixed(2)}%
                    </div>
                    <div className="mono text-sm"
                      style={{ color: (livePrices[selectedTicker].change || 0) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                      {(livePrices[selectedTicker].change || 0) >= 0 ? '+' : ''}
                      ${Math.abs(livePrices[selectedTicker].change || 0).toFixed(2)} today
                    </div>
                  </div>
                )}
              </div>
              <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {stocks[selectedTicker]?.name} · {stocks[selectedTicker]?.sector}
              </div>
            </div>

            {/* Quick stats */}
            <div className="flex gap-4 flex-wrap">
              {[
                { label: 'Beta', value: stocks[selectedTicker]?.beta + 'x' },
                { label: 'Vol', value: ((stocks[selectedTicker]?.volatility || 0) * 100).toFixed(1) + '%' },
                { label: 'Sharpe', value: currentRisk?.sharpe?.toFixed(2) || '—' },
                { label: 'VaR 95%', value: currentRisk?.var95 + '%' || '—' },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
                  <div className="mono font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Tab content */}
          {activeTab === 'chart' && (
            <>
              <PriceChart
                data={currentHistorical}
                ticker={selectedTicker}
                livePrice={currentLivePrice}
              />
              <IndicatorPanel data={currentHistorical} ticker={selectedTicker} />
            </>
          )}

          {activeTab === 'ml' && (
            <MLPredictionPanel
              prediction={currentPrediction}
              ticker={selectedTicker}
              livePrice={currentLivePrice}
              onRetrain={triggerTraining}
              isTraining={isTraining}
              trainingProgress={trainingProgress}
            />
          )}

          {activeTab === 'risk' && (
            <RiskPanel riskMetrics={currentRisk} ticker={selectedTicker} />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioPanel livePrices={livePrices} />
          )}
        </main>
      </div>
    </div>
  );
}
