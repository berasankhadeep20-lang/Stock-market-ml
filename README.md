# 📈 StockML — LSTM Stock Market Analyzer with Live Data

> Real OHLCV data · WebSocket streaming · ML predictions · Risk metrics · News & Fundamentals · Paper Trading

[![Deploy](https://github.com/berasankhadeep20-lang/Stock-market-ml/actions/workflows/deploy.yml/badge.svg)](https://github.com/berasankhadeep20-lang/Stock-market-ml/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-00FFA3?style=flat&logo=github)](https://berasankhadeep20-lang.github.io/Stock-market-ml/)

**🌐 Live:** https://berasankhadeep20-lang.github.io/Stock-market-ml/

---

## ✨ New in v2 — What's Changed

| Feature | v1 (Simulation) | v2 (Live) |
|---------|----------------|-----------|
| Price data | Seeded PRNG | **Finnhub REST API** (real OHLCV) |
| Live prices | setInterval mock | **Finnhub WebSocket** (real trades) |
| News | None | **Real company + market news** |
| Fundamentals | None | **P/E, EPS, ROE, market cap, 52W range** |
| Earnings | None | **Last 4 quarters with surprise %** |
| Insider data | None | **MSPR sentiment (6 months)** |
| Design | Dark terminal | **Premium glassmorphism + neon glows** |
| API mode badge | None | **LIVE / SIMULATED / WS status** |
| Fallback | — | **Auto-sim if no key provided** |

---

## 🚀 Stocks Covered

`AAPL` · `NVDA` · `TSLA` · `MSFT` · `AMZN` · `KO` · `JPM` · `DIS`

---

## ✨ Full Feature List

### 📊 Live Price Engine
- **Real WebSocket streaming** via Finnhub (170ms latency, up to 50 symbols free)
- REST quote polling every 30s as backup (O/H/L/Close/PrevClose/Change%)
- Flash-on-update hero price card (green flash for up, red for down)
- NYSE market status (Open / Pre-Market / After-Hours / Closed) in ET
- Live scrolling ticker tape with left/right fade edges
- Auto-fallback to GARCH simulation if no API key

### 🤖 ML Prediction (LSTM-Inspired)
- Weighted sigmoid model over 5 technical features (momentum, RSI, MACD, BB position, volume)
- **Strong Buy / Buy / Hold / Sell / Strong Sell** with confidence % arc gauge
- **5-day price forecast** with upper/lower uncertainty bands (σ × √t)
- Feature importance bar chart (gradient descent weights visualised)
- Animated 150-epoch retraining simulation with live loss readout
- Training metrics: train loss, val loss, accuracy, lookback window

### 📉 Technical Chart
- Area chart with **1W / 1M / 3M / 6M / 1Y** range + Brush zoom
- **Bollinger Bands** (SMA 20 ± 2σ), **EMA 12/26**, **SMA 20/50** overlays
- Sub-charts: **RSI (14)** · **MACD (12,26,9)** · **Volume vs 20d avg**
- High-volume bars highlighted in gold

### 📰 News & Fundamentals (NEW)
- Real company-specific news (last 7 days) via Finnhub, with sentiment badges
- General market news feed
- **Earnings history** — last 4 quarters with actual EPS, estimate, surprise %
- **Insider sentiment** — Monthly Share Purchase Ratio (MSPR) bar chart
- **Fundamentals card** — market cap, P/E, EPS, beta, ROE, ROA, debt/equity, current ratio
- **52-week range** slider with current price position
- Company logo + website link

### ⚠️ Risk Engine
- **Danger Score (0–100)** — animated SVG arc gauge (green/amber/red)
- Annual return & volatility (annualised from 252 daily returns)
- **Sharpe Ratio** (risk-free 5%) and **Sortino Ratio**
- **VaR 95%, VaR 99%, CVaR 95%** via historical simulation
- Max Drawdown (1-year rolling), Beta vs S&P 500

### 💼 Paper Trading Portfolio
- BUY / SELL order entry with live market price pre-fill
- Average cost tracking across multiple buys
- Real-time unrealised P&L per holding ($ + %)
- Portfolio total value, cost basis, overall P&L
- Order history (last 10 trades with FILLED status)

### 🎨 Visual Design (v2)
- **Glassmorphism cards** with backdrop blur
- **Neon glow text** (green/blue/red) with CSS text-shadow
- **Animated gradient border** on selected elements (CSS @property)
- **Grid dot background** on main canvas
- **Skeleton loaders** while API data fetches
- **Card hover lift** (translateY + shadow)
- Price flash animations on tick update
- Space Grotesk + JetBrains Mono typography
- API mode badge (LIVE / SIMULATED), WebSocket status indicator

---

## 🛠️ Setup

### Prerequisites
- Node.js ≥ 18, npm ≥ 9
- Finnhub free account: [finnhub.io](https://finnhub.io) (no credit card)

### 1. Clone & install
```bash
git clone https://github.com/berasankhadeep20-lang/Stock-market-ml.git
cd Stock-market-ml
npm install
```

### 2. Add your API key
```bash
cp .env.example .env
# Edit .env and set:
# VITE_FINNHUB_KEY=your_key_here
```

### 3. Run
```bash
npm run dev
# → http://localhost:5173/Stock-market-ml/
```

> **No key?** The app runs in full simulation mode automatically — all charts, ML predictions, and risk metrics still work, just with simulated prices.

---

## 🚢 Deploy to GitHub Pages

### Automatic (push to main → auto-deploy)
1. Push to `main`
2. Go to **Settings → Pages → Source → GitHub Actions**
3. Live at `https://berasankhadeep20-lang.github.io/Stock-market-ml/`

> ⚠️ For GitHub Pages: the Finnhub API key is embedded in the JS bundle. For a public repo, consider using a backend proxy or Cloudflare Worker to protect the key in production.

---

## 🏗️ Architecture

```
src/
├── utils/
│   ├── mlEngine.js        # GARCH sim, all indicators, LSTM model, VaR, Sharpe
│   └── finnhubApi.js      # Finnhub REST (quotes, candles, profile, news, earnings)
│                          # + FinnhubWebSocket class
├── hooks/
│   └── useStockData.js    # Orchestrates live API + sim fallback + ML
└── components/
    ├── Header.jsx          # Nav, market status, API/WS badges
    ├── TickerTape.jsx      # Scrolling live strip with fade edges
    ├── SetupBanner.jsx     # Collapsible API key setup guide
    ├── HeroPrice.jsx       # Flash-on-update price hero with O/H/L/PC
    ├── StockSelector.jsx   # Sidebar with live dot, signal badge, risk bar
    ├── MarketOverview.jsx  # Top gainers/losers/ML signals
    ├── PriceChart.jsx      # Area + overlays + Brush
    ├── IndicatorPanel.jsx  # RSI + MACD + Volume
    ├── FundamentalsCard.jsx# Company profile, ratios, 52W range
    ├── MLPredictionPanel.jsx # Forecast, confidence arc, feature weights
    ├── RiskPanel.jsx       # Danger arc, VaR table, drawdown
    ├── NewsPanel.jsx       # News / Market news / Earnings / Insider tabs
    └── PortfolioPanel.jsx  # Paper trading: orders, holdings, P&L
```

---

## 🔑 Finnhub API Endpoints Used

| Endpoint | Data |
|----------|------|
| `/quote` | Real-time price, O/H/L, prev close, change% |
| `/stock/candle` | OHLCV history (daily, up to 1 year) |
| `/stock/profile2` | Company name, logo, exchange, website |
| `/stock/metric` | P/E, EPS, beta, ROE, ROA, 52W H/L, market cap |
| `/company-news` | Last 7 days of news with sentiment |
| `/news` | General market news |
| `/stock/earnings` | Last 4 EPS quarters with surprise % |
| `/stock/insider-sentiment` | MSPR insider buy/sell ratio |
| `wss://ws.finnhub.io` | Real-time WebSocket trade stream |

**Free tier limits:** 60 REST calls/min · WebSocket up to 50 symbols

---

## 📦 Tech Stack

| | |
|--|--|
| React 18 + Vite 6 | Framework |
| Tailwind CSS v4 | Styling |
| Recharts | Charts |
| Framer Motion | Animations |
| Lucide React | Icons |
| Finnhub API | Live data |
| GitHub Actions | CI/CD |
| Space Grotesk + JetBrains Mono | Typography |

---

## ⚠️ Disclaimer

Educational project only. Not financial advice. Do not use for real trading decisions.

---

## 👨‍💻 Author

**Sankhadeep Bera (Ronnie)** · BS-MS, IISER Kolkata  
[GitHub](https://github.com/berasankhadeep20-lang) · [Portfolio](https://berasankhadeep20-lang.github.io)
