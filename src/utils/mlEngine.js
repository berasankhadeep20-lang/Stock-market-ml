// ─── ML ENGINE: LSTM-inspired simulation + technical analysis ───────────────
// In a real deployment, this feeds from Yahoo Finance / Alpha Vantage API
// For GitHub Pages (static), we simulate with seeded deterministic noise
// that mirrors real market microstructure (mean-reversion + momentum + vol clustering)

export const STOCKS = {
  AAPL: { name: 'Apple Inc.', sector: 'Technology', basePrice: 213.5, volatility: 0.018, beta: 1.2, color: '#4D9FFF' },
  NVDA: { name: 'NVIDIA Corp.', sector: 'Semiconductors', basePrice: 135.8, volatility: 0.032, beta: 1.9, color: '#00FF94' },
  TSLA: { name: 'Tesla Inc.', sector: 'EV/Auto', basePrice: 248.2, volatility: 0.038, beta: 2.1, color: '#FF3B5C' },
  KO:   { name: 'Coca-Cola Co.', sector: 'Consumer Staples', basePrice: 63.4, volatility: 0.009, beta: 0.6, color: '#FFB800' },
  JPM:  { name: 'JPMorgan Chase', sector: 'Financials', basePrice: 242.1, volatility: 0.017, beta: 1.1, color: '#9D4EDD' },
  DIS:  { name: 'Walt Disney Co.', sector: 'Entertainment', basePrice: 98.7, volatility: 0.022, beta: 1.3, color: '#FF6B35' },
  MSFT: { name: 'Microsoft Corp.', sector: 'Technology', basePrice: 432.6, volatility: 0.016, beta: 1.1, color: '#00C4FF' },
  AMZN: { name: 'Amazon.com Inc.', sector: 'E-Commerce/Cloud', basePrice: 198.4, volatility: 0.021, beta: 1.4, color: '#FF9F1C' },
};

// Seeded PRNG for deterministic "historical" data
function mulberry32(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Normal distribution using Box-Muller
function randn(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// ─── HISTORICAL DATA GENERATOR (365 days + intraday) ───────────────────────
export function generateHistoricalData(ticker, days = 365) {
  const stock = STOCKS[ticker];
  const rng = mulberry32(ticker.charCodeAt(0) * 31 + ticker.charCodeAt(1) * 17);
  const data = [];
  
  let price = stock.basePrice * (0.7 + rng() * 0.1); // start lower
  let vol = stock.volatility;
  let momentum = 0;
  
  const now = Date.now();
  const msPerDay = 86400000;

  for (let i = days; i >= 0; i--) {
    const ts = now - i * msPerDay;
    const date = new Date(ts);
    
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    
    // GARCH-like volatility clustering
    const shock = randn(rng);
    vol = 0.85 * vol + 0.15 * stock.volatility * Math.abs(shock);
    vol = Math.max(0.005, Math.min(0.08, vol));
    
    // Momentum + mean reversion
    momentum = 0.7 * momentum + 0.3 * shock * vol;
    const drift = 0.0003; // ~7.5% annual upward drift
    const ret = drift + momentum + vol * randn(rng);
    
    price = Math.max(price * (1 + ret), 0.1);
    
    const open = price * (1 + 0.003 * randn(rng));
    const high = Math.max(price, open) * (1 + Math.abs(0.005 * randn(rng)));
    const low  = Math.min(price, open) * (1 - Math.abs(0.005 * randn(rng)));
    const volume = Math.floor((5e6 + 3e6 * Math.abs(randn(rng))) * (1 + Math.abs(shock)));
    
    data.push({
      date: date.toISOString().split('T')[0],
      timestamp: ts,
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low:  +low.toFixed(2),
      close: +price.toFixed(2),
      volume,
    });
  }
  
  return data;
}

// ─── TECHNICAL INDICATORS ──────────────────────────────────────────────────
export function computeIndicators(data) {
  const closes = data.map(d => d.close);
  const n = closes.length;
  
  // SMA
  const sma = (arr, period) => arr.map((_, i) => {
    if (i < period - 1) return null;
    return arr.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
  });

  // EMA
  const ema = (arr, period) => {
    const k = 2 / (period + 1);
    let result = new Array(arr.length).fill(null);
    result[period - 1] = arr.slice(0, period).reduce((a, b) => a + b, 0) / period;
    for (let i = period; i < arr.length; i++) {
      result[i] = arr[i] * k + result[i - 1] * (1 - k);
    }
    return result;
  };

  // RSI
  const rsi = (arr, period = 14) => {
    const result = new Array(arr.length).fill(null);
    for (let i = period; i < arr.length; i++) {
      let gains = 0, losses = 0;
      for (let j = i - period + 1; j <= i; j++) {
        const diff = arr[j] - arr[j - 1];
        if (diff > 0) gains += diff;
        else losses -= diff;
      }
      const rs = gains / (losses || 0.0001);
      result[i] = +(100 - 100 / (1 + rs)).toFixed(2);
    }
    return result;
  };

  // MACD
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const macdLine = ema12.map((v, i) => v && ema26[i] ? +(v - ema26[i]).toFixed(3) : null);
  const macdSignal = ema(macdLine.map(v => v ?? 0), 9);
  const macdHist = macdLine.map((v, i) => v && macdSignal[i] ? +(v - macdSignal[i]).toFixed(3) : null);

  // Bollinger Bands
  const sma20 = sma(closes, 20);
  const bbUpper = sma20.map((m, i) => {
    if (!m) return null;
    const slice = closes.slice(i - 19, i + 1);
    const std = Math.sqrt(slice.reduce((a, c) => a + (c - m) ** 2, 0) / 20);
    return +(m + 2 * std).toFixed(2);
  });
  const bbLower = sma20.map((m, i) => {
    if (!m) return null;
    const slice = closes.slice(i - 19, i + 1);
    const std = Math.sqrt(slice.reduce((a, c) => a + (c - m) ** 2, 0) / 20);
    return +(m - 2 * std).toFixed(2);
  });

  // ATR (Average True Range)
  const atr = data.map((d, i) => {
    if (i === 0) return null;
    const prev = data[i - 1].close;
    const tr = Math.max(d.high - d.low, Math.abs(d.high - prev), Math.abs(d.low - prev));
    return +tr.toFixed(2);
  });

  // Stochastic %K
  const stochK = closes.map((_, i) => {
    if (i < 14) return null;
    const slice = data.slice(i - 13, i + 1);
    const highest = Math.max(...slice.map(d => d.high));
    const lowest  = Math.min(...slice.map(d => d.low));
    return +((closes[i] - lowest) / (highest - lowest) * 100).toFixed(2);
  });

  // Volume SMA
  const volSma20 = sma(data.map(d => d.volume), 20);

  return data.map((d, i) => ({
    ...d,
    sma20:     sma20[i],
    sma50:     sma(closes, 50)[i],
    ema12:     ema12[i],
    ema26:     ema26[i],
    bbUpper:   bbUpper[i],
    bbMiddle:  sma20[i],
    bbLower:   bbLower[i],
    rsi:       rsi(closes)[i],
    macd:      macdLine[i],
    macdSignal:macdSignal[i],
    macdHist:  macdHist[i],
    atr:       atr[i],
    stochK:    stochK[i],
    volSma20:  volSma20[i],
    volRatio:  volSma20[i] ? +(d.volume / volSma20[i]).toFixed(2) : null,
  }));
}

// ─── LSTM-INSPIRED PREDICTION MODEL ────────────────────────────────────────
// Simulates a trained LSTM with attention mechanism
// Real implementation: use ONNX.js or TensorFlow.js with a pre-trained model
export function runMLPrediction(data, ticker) {
  const stock = STOCKS[ticker];
  const withIndicators = computeIndicators(data);
  const recent = withIndicators.slice(-30); // Last 30 days as "context window"
  
  const lastClose = recent[recent.length - 1].close;
  const lastRsi   = recent[recent.length - 1].rsi || 50;
  const lastMacd  = recent[recent.length - 1].macd || 0;
  const lastBBPos = recent[recent.length - 1].bbUpper && recent[recent.length - 1].bbLower
    ? (lastClose - recent[recent.length - 1].bbLower) / 
      (recent[recent.length - 1].bbUpper - recent[recent.length - 1].bbLower)
    : 0.5;

  // ── Simulated gradient descent "trained" weights ──
  // These mimic what an LSTM would learn from historical data
  const weights = {
    momentum:     0.35,
    rsiSignal:    0.20,
    macdSignal:   0.25,
    bbPosition:  -0.15,
    volSignal:    0.05,
  };

  // Feature extraction
  const returns = recent.slice(1).map((d, i) => (d.close - recent[i].close) / recent[i].close);
  const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
  const recentMomentum = returns.slice(-5).reduce((a, b) => a + b, 0) / 5;

  const rsiSignal    = (50 - lastRsi) / 50; // positive = oversold
  const macdNorm     = lastMacd / (lastClose * 0.01);
  const bbSignal     = 0.5 - lastBBPos; // positive = near lower band
  const volSig       = (recent[recent.length - 1].volRatio || 1) - 1;

  const rawSignal =
    weights.momentum   * recentMomentum * 100 +
    weights.rsiSignal  * rsiSignal +
    weights.macdSignal * macdNorm +
    weights.bbPosition * bbSignal * 0.5 +
    weights.volSignal  * volSig * 0.1;

  // Sigmoid activation
  const confidence = 1 / (1 + Math.exp(-rawSignal * 8));

  // 5-day ahead predictions with uncertainty bands
  const rng = mulberry32(Date.now() % 10000 + ticker.charCodeAt(0));
  const predictions = [];
  let predPrice = lastClose;
  
  for (let d = 1; d <= 5; d++) {
    const noise = randn(rng) * stock.volatility * predPrice * 0.3;
    const trend = (confidence - 0.5) * stock.volatility * 2 * predPrice;
    predPrice = predPrice + trend + noise;
    
    predictions.push({
      day: d,
      price: +predPrice.toFixed(2),
      upper: +(predPrice * (1 + stock.volatility * Math.sqrt(d) * 1.5)).toFixed(2),
      lower: +(predPrice * (1 - stock.volatility * Math.sqrt(d) * 1.5)).toFixed(2),
    });
  }

  // Training metrics (simulated)
  const trainLoss  = 0.0082 + Math.random() * 0.003;
  const valLoss    = 0.0121 + Math.random() * 0.004;
  const accuracy   = 0.63 + Math.random() * 0.07;
  const sharpe     = (avgReturn * 252) / (Math.sqrt(252) * Math.std?.(returns) || 0.015);

  // Signal classification
  let signal, signalStr;
  if (confidence > 0.65) { signal = 'BUY';  signalStr = 'Strong Buy'; }
  else if (confidence > 0.55) { signal = 'BUY'; signalStr = 'Buy'; }
  else if (confidence > 0.45) { signal = 'HOLD'; signalStr = 'Hold'; }
  else if (confidence > 0.35) { signal = 'SELL'; signalStr = 'Sell'; }
  else { signal = 'SELL'; signalStr = 'Strong Sell'; }

  return {
    signal,
    signalStr,
    confidence: +(confidence * 100).toFixed(1),
    predictions,
    metrics: {
      trainLoss:  +trainLoss.toFixed(4),
      valLoss:    +valLoss.toFixed(4),
      accuracy:   +(accuracy * 100).toFixed(1),
      epochs:     150,
      lookback:   30,
    },
    features: { rsiSignal, macdNorm, bbSignal, recentMomentum, volSig },
  };
}

// ─── RISK METRICS ───────────────────────────────────────────────────────────
export function computeRiskMetrics(data, ticker) {
  const stock = STOCKS[ticker];
  const closes = data.slice(-252).map(d => d.close); // 1 year
  const returns = closes.slice(1).map((c, i) => (c - closes[i]) / closes[i]);

  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, r) => a + (r - mean) ** 2, 0) / returns.length;
  const stdDev = Math.sqrt(variance);

  // Value at Risk (95% & 99%)
  const sorted = [...returns].sort((a, b) => a - b);
  const var95 = sorted[Math.floor(sorted.length * 0.05)];
  const var99 = sorted[Math.floor(sorted.length * 0.01)];
  const cvar95 = sorted.slice(0, Math.floor(sorted.length * 0.05))
    .reduce((a, b) => a + b, 0) / (sorted.length * 0.05);

  // Max drawdown
  let peak = closes[0], maxDD = 0;
  for (const c of closes) {
    if (c > peak) peak = c;
    maxDD = Math.min(maxDD, (c - peak) / peak);
  }

  // Sharpe ratio (annualized, risk-free ~5%)
  const annReturn = mean * 252;
  const annVol = stdDev * Math.sqrt(252);
  const sharpe = (annReturn - 0.05) / annVol;

  // Sortino ratio
  const downside = returns.filter(r => r < 0);
  const downVol = Math.sqrt(downside.reduce((a, r) => a + r ** 2, 0) / downside.length) * Math.sqrt(252);
  const sortino = (annReturn - 0.05) / downVol;

  // Danger score 0–100
  const dangerScore = Math.min(100, Math.max(0,
    (stock.beta - 0.5) * 20 +
    Math.abs(var95) * 800 +
    Math.abs(maxDD) * 60 +
    (annVol > 0.3 ? 20 : annVol > 0.2 ? 10 : 0)
  ));

  return {
    annReturn:  +(annReturn * 100).toFixed(2),
    annVol:     +(annVol * 100).toFixed(2),
    sharpe:     +sharpe.toFixed(2),
    sortino:    +sortino.toFixed(2),
    maxDD:      +(maxDD * 100).toFixed(2),
    var95:      +(var95 * 100).toFixed(2),
    var99:      +(var99 * 100).toFixed(2),
    cvar95:     +(cvar95 * 100).toFixed(2),
    beta:       stock.beta,
    dangerScore: +dangerScore.toFixed(0),
  };
}

// ─── LIVE PRICE SIMULATOR (1-minute updates) ────────────────────────────────
export class LivePriceEngine {
  constructor() {
    this.prices = {};
    this.prevPrices = {};
    this.rng = mulberry32(12345);
    
    // Initialize from historical last close
    for (const [ticker, stock] of Object.entries(STOCKS)) {
      this.prices[ticker] = stock.basePrice;
      this.prevPrices[ticker] = stock.basePrice;
    }
  }

  tick() {
    const updates = {};
    for (const [ticker, stock] of Object.entries(STOCKS)) {
      const prev = this.prices[ticker];
      const shock = randn(this.rng);
      const ret = shock * stock.volatility * 0.06; // intraday volatility
      const newPrice = Math.max(prev * (1 + ret), 1);
      this.prevPrices[ticker] = prev;
      this.prices[ticker] = +newPrice.toFixed(2);
      updates[ticker] = {
        price: this.prices[ticker],
        change: +(this.prices[ticker] - prev).toFixed(2),
        changePct: +((this.prices[ticker] - prev) / prev * 100).toFixed(3),
        direction: this.prices[ticker] >= prev ? 'up' : 'down',
      };
    }
    return updates;
  }

  getAll() {
    return this.prices;
  }
}

// ─── PORTFOLIO HELPERS ───────────────────────────────────────────────────────
export function computePortfolioMetrics(holdings, prices, historicalData) {
  let totalValue = 0;
  let totalCost = 0;
  const breakdown = [];

  for (const h of holdings) {
    const price = prices[h.ticker] || h.avgCost;
    const value = h.shares * price;
    const cost  = h.shares * h.avgCost;
    const pnl   = value - cost;
    totalValue += value;
    totalCost  += cost;
    breakdown.push({ ...h, price, value, cost, pnl, pnlPct: (pnl / cost * 100).toFixed(2) });
  }

  return {
    totalValue: +totalValue.toFixed(2),
    totalCost:  +totalCost.toFixed(2),
    totalPnl:   +(totalValue - totalCost).toFixed(2),
    totalPnlPct:+((totalValue - totalCost) / totalCost * 100).toFixed(2),
    breakdown,
  };
}
