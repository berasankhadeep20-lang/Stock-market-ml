// ─── FINNHUB API LAYER ───────────────────────────────────────────────────────
// Free tier: 60 API calls/min, WebSocket for real-time trades, no credit card needed
// Sign up at https://finnhub.io → Dashboard → API Key
// Paste your key into the .env file as VITE_FINNHUB_KEY=your_key_here

const BASE = 'https://finnhub.io/api/v1';
const KEY  = import.meta.env.VITE_FINNHUB_KEY || '';

function apiUrl(path, params = {}) {
  const p = new URLSearchParams({ ...params, token: KEY });
  return `${BASE}${path}?${p}`;
}

// ── Quote (current price, day H/L/O, prev close, change%) ──
export async function fetchQuote(symbol) {
  const r = await fetch(apiUrl('/quote', { symbol }));
  if (!r.ok) throw new Error(`Quote fetch failed: ${r.status}`);
  const d = await r.json();
  return {
    price:       d.c,
    high:        d.h,
    low:         d.l,
    open:        d.o,
    prevClose:   d.pc,
    change:      d.d,
    changePct:   d.dp,
    timestamp:   d.t,
  };
}

// ── Candles (OHLCV history) ──
export async function fetchCandles(symbol, resolution = 'D', from, to) {
  const now   = to   || Math.floor(Date.now() / 1000);
  const start = from || now - 365 * 86400;
  const r = await fetch(apiUrl('/stock/candle', { symbol, resolution, from: start, to: now }));
  if (!r.ok) throw new Error(`Candle fetch failed: ${r.status}`);
  const d = await r.json();
  if (d.s !== 'ok') return [];

  return d.t.map((ts, i) => ({
    timestamp: ts * 1000,
    date:      new Date(ts * 1000).toISOString().split('T')[0],
    open:      +d.o[i].toFixed(2),
    high:      +d.h[i].toFixed(2),
    low:       +d.l[i].toFixed(2),
    close:     +d.c[i].toFixed(2),
    volume:    d.v[i],
  }));
}

// ── Company profile (name, logo, exchange, market cap, website) ──
export async function fetchProfile(symbol) {
  const r = await fetch(apiUrl('/stock/profile2', { symbol }));
  if (!r.ok) return null;
  return r.json();
}

// ── Company news (last 7 days) ──
export async function fetchNews(symbol) {
  const to   = new Date().toISOString().split('T')[0];
  const from = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
  const r = await fetch(apiUrl('/company-news', { symbol, from, to }));
  if (!r.ok) return [];
  const data = await r.json();
  return (data || []).slice(0, 8).map(n => ({
    id:       n.id,
    headline: n.headline,
    summary:  n.summary,
    source:   n.source,
    url:      n.url,
    image:    n.image,
    datetime: n.datetime,
    sentiment: n.sentiment,
  }));
}

// ── Basic financials (52w H/L, PE, EPS, market cap, beta etc.) ──
export async function fetchMetrics(symbol) {
  const r = await fetch(apiUrl('/stock/metric', { symbol, metric: 'all' }));
  if (!r.ok) return null;
  const d = await r.json();
  const m = d.metric || {};
  return {
    pe:           m['peNormalizedAnnual'],
    eps:          m['epsNormalizedAnnual'],
    beta:         m['beta'],
    high52w:      m['52WeekHigh'],
    low52w:       m['52WeekLow'],
    marketCap:    m['marketCapitalization'],
    dividendYield:m['dividendYieldIndicatedAnnual'],
    revenueTTM:   m['revenuePerShareTTM'],
    roa:          m['roaTTM'],
    roe:          m['roeTTM'],
    currentRatio: m['currentRatioAnnual'],
    debtEquity:   m['totalDebt/totalEquityAnnual'],
  };
}

// ── Earnings surprises ──
export async function fetchEarnings(symbol) {
  const r = await fetch(apiUrl('/stock/earnings', { symbol, limit: 4 }));
  if (!r.ok) return [];
  const data = await r.json();
  return (data || []).map(e => ({
    period:    e.period,
    actual:    e.actual,
    estimate:  e.estimate,
    surprise:  e.surprise,
    surprisePct: e.surprisePercent,
  }));
}

// ── Insider sentiment (MSPR) ──
export async function fetchInsiderSentiment(symbol) {
  const to   = new Date().toISOString().split('T')[0];
  const from = new Date(Date.now() - 180 * 86400000).toISOString().split('T')[0];
  const r = await fetch(apiUrl('/stock/insider-sentiment', { symbol, from, to }));
  if (!r.ok) return null;
  const d = await r.json();
  return (d.data || []).slice(-3);
}

// ── Market news (general) ──
export async function fetchMarketNews() {
  const r = await fetch(apiUrl('/news', { category: 'general' }));
  if (!r.ok) return [];
  const data = await r.json();
  return (data || []).slice(0, 6);
}

// ── Batch quotes (all 8 stocks, sequential, rate-limited) ──
export async function fetchAllQuotes(tickers, onUpdate) {
  const results = {};
  for (const t of tickers) {
    try {
      results[t] = await fetchQuote(t);
      onUpdate?.({ ticker: t, data: results[t] });
    } catch (e) {
      console.warn(`Quote failed for ${t}:`, e.message);
    }
    await new Promise(r => setTimeout(r, 200)); // 5/sec max
  }
  return results;
}

// ── WebSocket real-time trades ──
export class FinnhubWebSocket {
  constructor(apiKey, onTrade, onError) {
    this.key     = apiKey;
    this.onTrade = onTrade;
    this.onError = onError;
    this.ws      = null;
    this.subs    = new Set();
    this.retries = 0;
  }

  connect() {
    if (!this.key) {
      this.onError?.('No API key — add VITE_FINNHUB_KEY to .env');
      return;
    }
    this.ws = new WebSocket(`wss://ws.finnhub.io?token=${this.key}`);

    this.ws.onopen = () => {
      this.retries = 0;
      for (const sym of this.subs) {
        this.ws.send(JSON.stringify({ type: 'subscribe', symbol: sym }));
      }
    };

    this.ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'trade' && msg.data) {
          for (const trade of msg.data) {
            this.onTrade?.({ symbol: trade.s, price: trade.p, volume: trade.v, time: trade.t });
          }
        }
      } catch {}
    };

    this.ws.onerror = () => this.onError?.('WebSocket error');

    this.ws.onclose = () => {
      if (this.retries < 5) {
        this.retries++;
        setTimeout(() => this.connect(), 2000 * this.retries);
      }
    };
  }

  subscribe(symbols) {
    for (const s of symbols) {
      this.subs.add(s);
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'subscribe', symbol: s }));
      }
    }
  }

  disconnect() {
    this.ws?.close();
  }
}
