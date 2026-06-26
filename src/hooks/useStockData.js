import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  STOCKS, generateHistoricalData, computeIndicators, 
  runMLPrediction, computeRiskMetrics, LivePriceEngine 
} from '../utils/mlEngine';

const engine = new LivePriceEngine();

export function useStockData(selectedTicker = 'AAPL') {
  const [livePrices, setLivePrices] = useState({});
  const [historicalData, setHistoricalData] = useState({});
  const [mlPredictions, setMlPredictions] = useState({});
  const [riskMetrics, setRiskMetrics] = useState({});
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [flashStates, setFlashStates] = useState({});
  const intervalRef = useRef(null);
  const trainingRef = useRef(null);

  // Generate all historical data once
  useEffect(() => {
    const hist = {};
    const ml = {};
    const risk = {};
    
    for (const ticker of Object.keys(STOCKS)) {
      const raw = generateHistoricalData(ticker, 365);
      const withIndicators = computeIndicators(raw);
      hist[ticker] = withIndicators;
      ml[ticker] = runMLPrediction(withIndicators, ticker);
      risk[ticker] = computeRiskMetrics(withIndicators, ticker);
    }
    
    setHistoricalData(hist);
    setMlPredictions(ml);
    setRiskMetrics(risk);
    
    // Initial prices
    const init = {};
    for (const [t, s] of Object.entries(STOCKS)) {
      const last = hist[t][hist[t].length - 1]?.close || s.basePrice;
      init[t] = { price: last, change: 0, changePct: 0, direction: 'up' };
    }
    setLivePrices(init);
    setLastUpdate(new Date());
  }, []);

  // Live price updates every 3 seconds (simulates minute bars)
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const updates = engine.tick();
      setFlashStates(updates);
      setLivePrices(prev => {
        const next = { ...prev };
        for (const [t, u] of Object.entries(updates)) {
          next[t] = {
            ...prev[t],
            price: u.price,
            change: +(u.price - (STOCKS[t]?.basePrice || u.price)).toFixed(2),
            changePct: +((u.price - STOCKS[t]?.basePrice) / STOCKS[t]?.basePrice * 100).toFixed(2),
            direction: u.direction,
            lastChange: u.change,
            lastChangePct: u.changePct,
          };
        }
        return next;
      });
      setLastUpdate(new Date());
    }, 3000);

    return () => clearInterval(intervalRef.current);
  }, []);

  // Simulate model retraining
  const triggerTraining = useCallback(() => {
    if (isTraining) return;
    setIsTraining(true);
    setTrainingProgress(0);
    
    let epoch = 0;
    const totalEpochs = 30;
    trainingRef.current = setInterval(() => {
      epoch++;
      setTrainingProgress(Math.round(epoch / totalEpochs * 100));
      if (epoch >= totalEpochs) {
        clearInterval(trainingRef.current);
        setIsTraining(false);
        setTrainingProgress(100);
        
        // Update predictions after "retraining"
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
    livePrices,
    historicalData,
    mlPredictions,
    riskMetrics,
    lastUpdate,
    isTraining,
    trainingProgress,
    flashStates,
    triggerTraining,
    stocks: STOCKS,
  };
}
