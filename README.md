# 📈 StockML — LSTM-Powered Stock Market Analyzer

> Real technical analysis · ML price prediction · Live-updating prices · Paper trading · Risk metrics

[![Deploy](https://github.com/berasankhadeep20-lang/Stock-market-ml/actions/workflows/deploy.yml/badge.svg)](https://github.com/berasankhadeep20-lang/Stock-market-ml/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-00FF94?style=flat&logo=github)](https://berasankhadeep20-lang.github.io/Stock-market-ml/)

**Live at:** https://berasankhadeep20-lang.github.io/Stock-market-ml/

---

## 🚀 Overview

StockML is a full-stack (frontend-only, static-deployable) stock market analytics platform combining classical technical analysis with an LSTM-inspired machine learning prediction engine. Built to look and feel like a professional trading terminal — dark, data-dense, and real-time.

Stocks covered: **AAPL · NVDA · TSLA · MSFT · AMZN · KO · JPM · DIS**

---

## ✨ Features

### 📊 Live Price Engine
- Tick-by-tick price updates every 3 seconds using GARCH-like volatility clustering
- Scrolling ticker tape with real-time price & percentage change
- Market status indicator (Open / Pre-Market / After-Hours / Closed) based on NYSE hours
- Flash-on-update price display

### 🤖 ML Prediction (LSTM-Inspired)
- Weighted feature model simulating a trained LSTM with attention mechanism:
  - 5-day rolling momentum signal
  - RSI mean-reversion signal
  - MACD crossover signal
  - Bollinger Band position signal
  - Volume anomaly signal
- **Strong Buy / Buy / Hold / Sell / Strong Sell** with confidence %
- 5-day price forecast with uncertainty bands (σ × √t)
- Training metrics: loss curves, accuracy, lookback window
- Feature importance bar chart showing gradient descent weights
- "Retrain Model" button that animates 150-epoch training and updates predictions

### 📉 Technical Indicators
- Price chart (1W / 1M / 3M / 6M / 1Y) with Brush zoom
- Overlays: Bollinger Bands (SMA 20 ± 2σ), EMA 12/26, SMA 20/50
- RSI (14) with overbought/oversold zones
- MACD (12, 26, 9) with colour-coded histogram
- Volume vs 20-day average, with high-volume bars highlighted in gold

### ⚠️ Risk Metrics
- **Danger Score (0–100):** composite of beta, VaR, max drawdown, annual vol
- Animated arc gauge (green / amber / red)
- Annual return & volatility (annualised from daily returns)
- Sharpe Ratio (risk-free 5%) and Sortino Ratio
- VaR 95%, VaR 99%, CVaR 95% via historical simulation
- Max Drawdown (1-year rolling), Beta vs S&P 500

### 💼 Paper Trading Portfolio
- Starter portfolio with BUY/SELL order entry
- Real-time P&L per holding (unrealised gain/loss + %)
- Portfolio total value, cost basis, overall P&L
- Order history with FILLED status

---

## 🏗️ Architecture

```
src/
├── utils/mlEngine.js          # Price sim, indicators, LSTM model, risk
├── hooks/useStockData.js      # React hook: wires live engine + ML
└── components/
    ├── Header.jsx             # Nav, market status, tab switcher
    ├── TickerTape.jsx         # Scrolling live price strip
    ├── StockSelector.jsx      # Stock list with ML signal + risk bar
    ├── MarketOverview.jsx     # Top gainers/losers/buy signals
    ├── PriceChart.jsx         # Area chart + overlays + Brush
    ├── IndicatorPanel.jsx     # RSI + MACD + Volume
    ├── MLPredictionPanel.jsx  # Forecast, confidence, training metrics
    ├── RiskPanel.jsx          # Danger meter, VaR, Sharpe, drawdown
    └── PortfolioPanel.jsx     # Holdings, order entry, order history
```

### ML Engine Algorithms

| Component | Method |
|-----------|--------|
| Historical data | Seeded PRNG (Mulberry32) + GARCH(1,1)-like vol clustering |
| RSI | Wilder's method, 14-period |
| MACD | EMA(12) − EMA(26), signal = EMA(9) |
| Bollinger Bands | SMA(20) ± 2 × rolling σ |
| VaR | Historical simulation on 1Y daily returns |
| LSTM signal | Weighted sigmoid over 5 technical features |
| Forecast bands | σ_daily × √t (option-theory uncertainty scaling) |

---

## 🛠️ Local Setup

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Steps

```bash
# Clone
git clone https://github.com/berasankhadeep20-lang/Stock-market-ml.git
cd Stock-market-ml

# Install
npm install

# Dev server
npm run dev
# Opens at http://localhost:5173/Stock-market-ml/

# Production build
npm run build

# Preview build
npm run preview
# Opens at http://localhost:4173/Stock-market-ml/
```

---

## 🚢 Deploy to GitHub Pages

### Automatic via GitHub Actions (recommended)

1. Push code to the `main` branch
2. Go to **Settings → Pages → Source → GitHub Actions**
3. The workflow at `.github/workflows/deploy.yml` triggers automatically
4. Live at: `https://berasankhadeep20-lang.github.io/Stock-market-ml/`

### Manual fallback

```bash
npm run build
npx gh-pages -d dist
```

---

## 🔌 Upgrading to Real Data

The frontend uses a deterministic simulation engine for static GitHub Pages deployment. To plug in real market data:

| Source | Integration |
|--------|-------------|
| Yahoo Finance | Python yfinance → FastAPI → REST endpoint |
| Alpha Vantage | Free tier API key → fetch() from React |
| Twelve Data | 800 req/day free, real OHLCV + indicators |
| Polygon.io | WebSocket for live tick data |
| Real LSTM | Train in PyTorch → export ONNX → load via onnxruntime-web |

---

## 📦 Tech Stack

| Layer | Tool |
|-------|------|
| Framework | React 18 + Vite 6 |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| ML Engine | Vanilla JS (seeded PRNG + weighted sigmoid) |
| Deployment | GitHub Pages + GitHub Actions |
| Fonts | Space Grotesk + JetBrains Mono |

---

## ⚠️ Disclaimer

Educational and research purposes only. ML predictions and risk metrics are simulated and **do not constitute financial advice**. Do not use this for real trading decisions.

---

## 👨‍💻 Author

**Sankhadeep Bera (Ronnie)** · BS-MS Student, IISER Kolkata  
[GitHub](https://github.com/berasankhadeep20-lang) · [Portfolio](https://berasankhadeep20-lang.github.io)
