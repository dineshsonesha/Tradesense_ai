import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { fetchCandles, fetchAllTickers, saveSignalSnapshot, fetchNotifications } from '../services/api';
import { marketSocket } from '../services/websocket';

const MarketContext = createContext(null);

const DEMO_PRICES = {
  BTCUSDT: 82965,
  ETHUSDT: 3180,
  BNBUSDT: 685,
  SOLUSDT: 188,
  XRPUSDT: 2.4,
  ADAUSDT: 0.72,
  DOGEUSDT: 0.18,
};

const createDemoMarketData = (symbol, interval) => {
  const basePrice = DEMO_PRICES[symbol] || 185;
  const intervalSeconds = { '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400, '1d': 86400 }[interval] || 900;
  const now = Math.floor(Date.now() / 1000);
  const candles = Array.from({ length: 100 }, (_, candleIndex) => {
    const trend = Math.sin(candleIndex / 11) * basePrice * 0.018;
    const close = basePrice + trend + (candleIndex - 50) * basePrice * 0.00012;
    const open = close - Math.cos(candleIndex / 5) * basePrice * 0.004;
    const high = Math.max(open, close) + basePrice * 0.006;
    const low = Math.min(open, close) - basePrice * 0.006;
    return { time: now - (99 - candleIndex) * intervalSeconds, open, high, low, close, volume: 400 + Math.abs(Math.sin(candleIndex)) * 500 };
  });
  const lastCandle = candles[candles.length - 1];
  const changePercent = 2.4;
  const ma20 = lastCandle.close * 0.992;
  const ma50 = lastCandle.close * 0.984;

  return {
    ticker: {
      symbol,
      lastPrice: lastCandle.close,
      priceChangePercent: changePercent,
      priceChange: lastCandle.close * (changePercent / 100),
      highPrice: lastCandle.high,
      lowPrice: lastCandle.low,
    },
    candles,
    indicators: {
      ma: { status: 'BULLISH', ma20, ma50, priceVsMA50: 1.6, ma20Series: candles.map((candle) => candle.close * 0.992), ma50Series: candles.map((candle) => candle.close * 0.984) },
      rsi: { status: 'BULLISH', value: 62.4 },
      macd: { trend: 'BULLISH', macdLine: 18.2, signalLine: 12.6, histogram: 5.6 },
      volume: { status: 'INCREASING', ratio: 1.32 },
      trend: 'BULLISH',
    },
    signal: {
      signal: 'BUY', score: 4, maxScore: 5, recommendation: 'Positive momentum, with one factor needing confirmation.',
      conditions: [
        { name: 'Moving Average (MA50)', description: 'Price is above the 50-period moving average.', met: true },
        { name: 'RSI (14)', description: 'RSI shows healthy bullish momentum at 62.4.', met: true },
        { name: 'MACD (12, 26, 9)', description: 'MACD histogram is positive.', met: true },
        { name: 'Volume Analysis', description: 'Volume is above the recent average.', met: true },
        { name: 'Overall Trend Structure', description: 'Market structure is bullish.', met: false },
      ],
    },
  };
};

export const MarketProvider = ({ children }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [selectedInterval, setSelectedInterval] = useState('15m');
  const [ticker, setTicker] = useState(null);
  const [candles, setCandles] = useState([]);
  const [indicators, setIndicators] = useState(null);
  const [signal, setSignal] = useState(null);
  const [allTickers, setAllTickers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentRequestRef = useRef(null);

  // Initial data fetch and ticker list load
  const loadMarketData = useCallback(async (symbol, interval) => {
    const requestId = `${symbol}_${interval}_${Date.now()}`;
    currentRequestRef.current = requestId;

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchCandles(symbol, interval, 100);
      // Discard stale in-flight responses if symbol/interval changed
      if (currentRequestRef.current !== requestId) return;

      if (res.data) {
        setTicker(res.data.ticker);
        setCandles(res.data.candles || []);
        setIndicators(res.data.indicators);
        setSignal(res.data.signal);
      }
    } catch (err) {
      if (currentRequestRef.current !== requestId) return;
      console.error('Error fetching candles:', err);
      const demoData = createDemoMarketData(symbol, interval);
      setTicker(demoData.ticker);
      setCandles(demoData.candles);
      setIndicators(demoData.indicators);
      setSignal(demoData.signal);
      setError('Live market data is unavailable. Showing demo data.');
    } finally {
      if (currentRequestRef.current === requestId) {
        setIsLoading(false);
      }
    }
  }, []);

  // Fetch all tickers for ticker bar & watchlist
  const loadAllTickers = useCallback(async () => {
    try {
      const res = await fetchAllTickers();
      if (res.data) {
        setAllTickers(res.data);
      }
    } catch (err) {
      console.warn('Error fetching all tickers:', err);
    }
  }, []);

  // Subscribe to WebSocket updates when symbol or interval changes
  useEffect(() => {
    // Immediately clear state for new symbol
    setCandles([]);
    setIndicators(null);
    setSignal(null);
    setTicker(null);

    loadMarketData(selectedSymbol, selectedInterval);
    loadAllTickers();

    // Subscribe to WebSocket stream
    marketSocket.subscribe(selectedSymbol, selectedInterval, (data) => {
      if (!data) return;

      // CRITICAL: Reject any data for a different symbol or interval
      const cleanDataSymbol = (data.symbol || '').toUpperCase().replace('/', '').trim();
      if (cleanDataSymbol && cleanDataSymbol !== selectedSymbol) return;
      if (data.interval && data.interval !== selectedInterval) return;

      if (data.ticker) {
        setTicker(data.ticker);
      }

      if (data.indicators) {
        setIndicators(data.indicators);
      }

      if (data.signal) {
        setSignal(data.signal);
      }

      // Update or append candle in real-time
      if (data.latestCandle) {
        setCandles((prevCandles) => {
          if (!prevCandles || prevCandles.length === 0) return [data.latestCandle];
          const last = prevCandles[prevCandles.length - 1];

          // If same timestamp, update in place
          if (last.time === data.latestCandle.time) {
            const updated = [...prevCandles];
            updated[updated.length - 1] = data.latestCandle;
            return updated;
          } else if (data.latestCandle.time > last.time) {
            // New candle started
            return [...prevCandles.slice(-120), data.latestCandle];
          }
          return prevCandles;
        });
      }
    });

    // Listen for alerts notifications
    marketSocket.onNotification((notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadNotificationsCount((c) => c + 1);
    });

    // Fetch initial notifications
    fetchNotifications()
      .then((res) => {
        if (res.data) {
          setNotifications(res.data);
        }
      })
      .catch(() => {});

    // Periodic refresh of all tickers list
    const tickerInterval = setInterval(loadAllTickers, 8000);

    return () => {
      clearInterval(tickerInterval);
    };
  }, [selectedSymbol, selectedInterval, loadMarketData, loadAllTickers]);

  const changeSymbol = (symbol) => {
    if (!symbol) return;
    const clean = String(symbol).toUpperCase().replace('/', '').trim();
    if (clean === selectedSymbol) return;

    // Clear immediately to prevent stale chart render
    setCandles([]);
    setIndicators(null);
    setSignal(null);
    setTicker(null);
    setSelectedSymbol(clean);
  };

  const changeInterval = (interval) => {
    if (!interval || interval === selectedInterval) return;
    setCandles([]);
    setIndicators(null);
    setSignal(null);
    setSelectedInterval(interval);
  };

  const clearUnreadNotifications = () => {
    setUnreadNotificationsCount(0);
  };

  const saveCurrentSignalToDb = async () => {
    if (!signal || !ticker) return null;
    try {
      const res = await saveSignalSnapshot({
        symbol: selectedSymbol,
        timeframe: selectedInterval,
        price: ticker.lastPrice,
        signal: signal.signal,
        score: signal.score,
        indicators: {
          ma: indicators?.ma?.status,
          rsi: indicators?.rsi?.value,
          macd: indicators?.macd?.trend,
          volume: indicators?.volume?.status,
          trend: indicators?.trend,
        },
        reasons: signal.reasons,
        scoreDetails: signal.scoreDetails,
      });
      return res.data;
    } catch (err) {
      console.error('Error saving signal:', err);
      throw err;
    }
  };

  return (
    <MarketContext.Provider
      value={{
        selectedSymbol,
        selectedInterval,
        ticker,
        candles,
        indicators,
        signal,
        allTickers,
        notifications,
        unreadNotificationsCount,
        isLoading,
        error,
        changeSymbol,
        changeInterval,
        clearUnreadNotifications,
        saveCurrentSignalToDb,
        refresh: () => loadMarketData(selectedSymbol, selectedInterval),
      }}
    >
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => {
  const context = useContext(MarketContext);
  if (!context) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
};
