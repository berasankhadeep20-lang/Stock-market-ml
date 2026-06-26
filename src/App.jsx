import React, { useState } from 'react';
import { useStockData } from './hooks/useStockData';
import Header         from './components/Header';
import TickerTape     from './components/TickerTape';
import SetupBanner    from './components/SetupBanner';
import StockSelector  from './components/StockSelector';
import MarketOverview from './components/MarketOverview';
import HeroPrice      from './components/HeroPrice';
import PriceChart     from './components/PriceChart';
import IndicatorPanel from './components/IndicatorPanel';
import MLPredictionPanel from './components/MLPredictionPanel';
import RiskPanel      from './components/RiskPanel';
import NewsPanel      from './components/NewsPanel';
import PortfolioPanel from './components/PortfolioPanel';
import FundamentalsCard from './components/FundamentalsCard';

export default function App() {
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [activeTab,      setActiveTab]      = useState('chart');
  const [leftPanel,      setLeftPanel]      = useState('stocks');

  const {
    livePrices, historicalData, mlPredictions, riskMetrics,
    profiles, metrics, news, marketNews, earnings, insiderSentiment,
    lastUpdate, isTraining, trainingProgress, wsStatus, apiMode,
    loadingStates, triggerTraining, stocks, hasKey,
  } = useStockData();

  const hist    = historicalData[selectedTicker]  || [];
  const pred    = mlPredictions[selectedTicker];
  const risk    = riskMetrics[selectedTicker];
  const profile = profiles[selectedTicker];
  const metric  = metrics[selectedTicker];
  const liveP   = livePrices[selectedTicker]?.price;

  return (
    <div className="flex flex-col min-h-screen bg-grid" style={{ backgroundColor: 'var(--bg-primary)', minHeight: '100vh' }}>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        wsStatus={wsStatus}
        apiMode={apiMode}
        lastUpdate={lastUpdate}
        hasKey={hasKey}
      />
      <TickerTape livePrices={livePrices} />
      <SetupBanner hasKey={hasKey} apiMode={apiMode} />

      <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>

        {/* ── LEFT SIDEBAR ── */}
        <aside className="hidden lg:flex flex-col shrink-0"
          style={{ width: '228px', backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', overflowY: 'auto' }}>

          {/* Panel toggle */}
          <div className="flex sticky top-0 z-10" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
            {[['stocks', 'Stocks'], ['overview', 'Market']].map(([id, label]) => (
              <button key={id} onClick={() => setLeftPanel(id)}
                className="flex-1 py-2.5 text-xs font-semibold transition-all"
                style={{
                  color: leftPanel === id ? 'var(--accent-green)' : 'var(--text-muted)',
                  borderBottom: `2px solid ${leftPanel === id ? 'var(--accent-green)' : 'transparent'}`,
                  backgroundColor: 'transparent',
                }}>
                {label}
              </button>
            ))}
          </div>

          {leftPanel === 'stocks'
            ? <StockSelector
                selected={selectedTicker}
                onSelect={setSelectedTicker}
                livePrices={livePrices}
                mlPredictions={mlPredictions}
                riskMetrics={riskMetrics}
                loadingStates={loadingStates}
              />
            : <MarketOverview
                livePrices={livePrices}
                mlPredictions={mlPredictions}
                riskMetrics={riskMetrics}
                onSelect={t => { setSelectedTicker(t); setLeftPanel('stocks'); }}
              />
          }
        </aside>

        {/* ── MAIN ── */}
        <main className="flex-1 overflow-y-auto p-4 flex flex-col gap-4"
          style={{ backgroundColor: 'var(--bg-primary)' }}>

          {/* Mobile stock pill row */}
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-1 shrink-0">
            {Object.entries(stocks).map(([t, s]) => {
              const lp  = livePrices[t] || {};
              const pct = lp.changePct || 0;
              const up  = pct >= 0;
              return (
                <button key={t} onClick={() => setSelectedTicker(t)}
                  className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold mono transition-all"
                  style={{
                    backgroundColor: selectedTicker === t ? `${s.color}18` : 'var(--bg-card)',
                    color:           selectedTicker === t ? s.color : 'var(--text-secondary)',
                    border:         `1px solid ${selectedTicker === t ? s.color + '50' : 'var(--border)'}`,
                  }}>
                  {t}
                  <span className="ml-1.5" style={{ color: up ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '9px' }}>
                    {up ? '▲' : '▼'}{Math.abs(pct).toFixed(1)}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Hero price block */}
          <HeroPrice
            ticker={selectedTicker}
            livePrices={livePrices}
            riskMetrics={riskMetrics}
            mlPredictions={mlPredictions}
          />

          {/* ── TAB CONTENT ── */}
          <div className="fade-up">
            {activeTab === 'chart' && (
              <div className="flex flex-col gap-4">
                <PriceChart data={hist} ticker={selectedTicker} livePrice={liveP} />
                <IndicatorPanel data={hist} ticker={selectedTicker} />
                <FundamentalsCard ticker={selectedTicker} profile={profile} metrics={metric} livePrice={liveP} />
              </div>
            )}

            {activeTab === 'ml' && (
              <MLPredictionPanel
                prediction={pred}
                ticker={selectedTicker}
                livePrice={liveP}
                onRetrain={triggerTraining}
                isTraining={isTraining}
                trainingProgress={trainingProgress}
              />
            )}

            {activeTab === 'risk' && (
              <RiskPanel riskMetrics={risk} ticker={selectedTicker} />
            )}

            {activeTab === 'news' && (
              <NewsPanel
                news={news}
                marketNews={marketNews}
                earnings={earnings}
                insiderSentiment={insiderSentiment}
                selectedTicker={selectedTicker}
              />
            )}

            {activeTab === 'portfolio' && (
              <PortfolioPanel livePrices={livePrices} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
