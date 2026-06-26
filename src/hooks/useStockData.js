import { useState, useEffect, useRef, useCallback } from 'react';
import {
  STOCKS, generateHistoricalData, computeIndicators,
  runMLPrediction, computeRiskMetrics, LivePriceEngine
} from '../utils/mlEngine';
import {
  fetchAllQuotes, fetchCandles, fetchProfile,
  fetchNews, fetchMetrics, fetchEarnings,
  fetchInsiderSentiment, fetchMarketNews,
  FinnhubWebSocket
} from '../utils/finnhubApi';

const TICKERS = Object.keys(STOCKS);
const simEngine = new LivePriceEngine();

export function useStockData() {
  const [livePrices,      setLivePrices]      = useState({});
  const [historicalData,  setHistoricalData]   = useState({});
  const [mlPredictions,   setMlPredictions]    = useState({});
  const [riskMetrics,     setRiskMetrics]      = useState({});
  const [profiles,        setProfiles]         = useState({});
  const [metrics,         setMetrics]          = useState({});
  const [news,            setNews]             = useState({});
  const [marketNews,      setMarketNews]       = useState([]);
  const [earnings,        setEarnings]         = useState({});
  const [insiderSentiment,setInsiderSentiment] = useState({});
  const [lastUpdate,      setLastUpdate]       = useState(null);
  const [isTraining,      setIsTraining]       = useState(false);
  const [trainingProgress,setTrainingProgress] = useState(0);
  const [wsStatus,        setWsStatus]         = useState('disconnected'); // connected|disconnected|error
  const [apiMode,         setApiMode]          = useState('sim'); // 'live' | 'sim'
  const [loadingStates,   setLoadingStates]    = useState({});

  const wsRef       = useRef(null);
  const simRef      = useRef(null);
  const trainingRef = useRef(null);
  const hasKey      = !!import.meta.env.VITE_FINNHUB_KEY;

  // ── Build sim baseline (always runs — used as fallback + ML base) ──
  useEffect(() => {
    const hist = {}, ml = {}, risk = {}, initPrices = {};
    for (const ticker of TICKERS) {
      const raw  = generateHistoricalData(ticker, 365);
      const full = computeIndicators(raw);
      hist[ticker]  = full;
      ml[ticker]    = runMLPrediction(full, ticker);
      risk[ticker]  = computeRiskMetrics(full, ticker);
      const last    = full[full.length - 1]?.close || STOCKS[ticker].basePrice;
      initPrices[ticker] = {
        price: last, change: 0, changePct: 0,
        high: last, low: last, open: last, prevClose: last,
        direction: 'up', source: 'sim',
      };
    }
    setHistoricalData(hist);
    setMlPredictions(ml);
    setRiskMetrics(risk);
    setLivePrices(initPrices);
    setLastUpdate(new Date());
  }, []);

  // ── Live API path (when key exists) ──
  useEffect(() => {
    if (!hasKey) return;
    setApiMode('live');

    // 1. Fetch real candle history for all tickers
    const loadHistory = async () => {
      for (const ticker of TICKERS) {
        try {
          setLoadingStates(p => ({ ...p, [ticker]: true }));
          const candles = await fetchCandles(ticker, 'D');
          if (candles.length > 10) {
            const full = computeIndicators(candles);
            setHistoricalData(p => ({ ...p, [ticker]: full }));
            setMlPredictions(p => ({ ...p, [ticker]: runMLPrediction(full, ticker) }));
            setRiskMetrics(p =>   ({ ...p, [ticker]: computeRiskMetrics(full, ticker) }));
          }
        } catch (e) {
          console.warn(`History load failed for ${ticker}:`, e.message);
        } finally {
          setLoadingStates(p => ({ ...p, [ticker]: false }));
        }
        await new Promise(r => setTimeout(r, 300));
      }
    };

    // 2. Batch quote fetch on load + every 30s
    const loadQuotes = async () => {
      await fetchAllQuotes(TICKERS, ({ ticker, data }) => {
        setLivePrices(p => ({
          ...p,
          [ticker]: {
            price:      data.price,
            change:     data.change,
            changePct:  data.changePct,
            high:       data.high,
            low:        data.low,
            open:       data.open,
            prevClose:  data.prevClose,
            direction:  (data.change || 0) >= 0 ? 'up' : 'down',
            source:     'live',
          }
        }));
        setLastUpdate(new Date());
      });
    };

    // 3. Load ancillary data (profiles, metrics, news, earnings)
    const loadAncillary = async () => {
      for (const ticker of TICKERS) {
        try {
          const [profile, metric, stockNews, earn, insider] = await Promise.all([
            fetchProfile(ticker),
            fetchMetrics(ticker),
            fetchNews(ticker),
            fetchEarnings(ticker),
            fetchInsiderSentiment(ticker),
          ]);
          if (profile) setProfiles(p  => ({ ...p,  [ticker]: profile }));
          if (metric)  setMetrics(p   => ({ ...p,  [ticker]: metric  }));
          if (stockNews?.length) setNews(p => ({ ...p, [ticker]: stockNews }));
          if (earn?.length)      setEarnings(p => ({ ...p, [ticker]: earn }));
          if (insider?.length)   setInsiderSentiment(p => ({ ...p, [ticker]: insider }));
        } catch {}
        await new Promise(r => setTimeout(r, 500));
      }
      try {
        const mn = await fetchMarketNews();
        setMarketNews(mn);
      } catch {}
    };

    // 4. WebSocket for real-time trades
    const connectWs = () => {
      wsRef.current = new FinnhubWebSocket(
        import.meta.env.VITE_FINNHUB_KEY,
        ({ symbol, price }) => {
          setLivePrices(p => {
            if (!p[symbol]) return p;
            const prev = p[symbol].price;
            const chg  = price - (p[symbol].prevClose || prev);
            const chgPct = p[symbol].prevClose
              ? (chg / p[symbol].prevClose * 100)
              : p[symbol].changePct;
            return {
              ...p,
              [symbol]: {
                ...p[symbol],
                price:      +price.toFixed(2),
                change:     +chg.toFixed(2),
                changePct:  +chgPct.toFixed(2),
                direction:  price >= prev ? 'up' : 'down',
                source:     'ws',
              }
            };
          });
          setLastUpdate(new Date());
          setWsStatus('connected');
        },
        () => setWsStatus('error')
      );
      wsRef.current.connect();
      wsRef.current.subscribe(TICKERS);
    };

    loadHistory();
    loadQuotes();
    loadAncillary();
    connectWs();

    const quoteInterval = setInterval(loadQuotes, 30000);
    return () => {
      clearInterval(quoteInterval);
      wsRef.current?.disconnect();
    };
  }, [hasKey]);

  // ── Sim price ticker (runs when no API key, or as supplement) ──
  useEffect(() => {
    if (hasKey) return;
    simRef.current = setInterval(() => {
      const updates = simEngine.tick();
      setLivePrices(prev => {
        const next = { ...prev };
        for (const [t, u] of Object.entries(updates)) {
          const base = STOCKS[t].basePrice;
          next[t] = {
            ...prev[t],
            price:      u.price,
            change:     +(u.price - base).toFixed(2),
            changePct:  +((u.price - base) / base * 100).toFixed(2),
            direction:  u.direction,
            source:     'sim',
          };
        }
        return next;
      });
      setLastUpdate(new Date());
    }, 3000);
    return () => clearInterval(simRef.current);
  }, [hasKey]);

  // ── Retrain ML model ──
  const triggerTraining = useCallback(() => {
    if (isTraining) return;
    setIsTraining(true);
    setTrainingProgress(0);
    let epoch = 0;
    trainingRef.current = setInterval(() => {
      epoch++;
      setTrainingProgress(Math.round(epoch / 30 * 100));
      if (epoch >= 30) {
        clearInterval(trainingRef.current);
        setIsTraining(false);
        setTrainingProgress(100);
        setMlPredictions(prev => {
          const next = { ...prev };
          for (const [t, hist] of Object.entries(historicalData)) {
            next[t] = runMLPrediction(hist, t);
          }
          return next;
        });
      }
    }, 120);
  }, [isTraining, historicalData]);

  return {
    livePrices, historicalData, mlPredictions, riskMetrics,
    profiles, metrics, news, marketNews, earnings, insiderSentiment,
    lastUpdate, isTraining, trainingProgress, wsStatus, apiMode,
    loadingStates, triggerTraining, stocks: STOCKS, hasKey,
  };
}
