import axios from 'axios';
import WebSocket from 'ws';

export const SUPPORTED_SYMBOLS = [
  { symbol: 'BTCUSDT', pair: 'BTC/USDT', name: 'Bitcoin', icon: '₿' },
  { symbol: 'ETHUSDT', pair: 'ETH/USDT', name: 'Ethereum', icon: 'Ξ' },
  { symbol: 'BNBUSDT', pair: 'BNB/USDT', name: 'BNB', icon: '🔶' },
  { symbol: 'SOLUSDT', pair: 'SOL/USDT', name: 'Solana', icon: '◎' },
  { symbol: 'XRPUSDT', pair: 'XRP/USDT', name: 'XRP', icon: '✕' },
  { symbol: 'ADAUSDT', pair: 'ADA/USDT', name: 'Cardano', icon: '₳' },
  { symbol: 'DOGEUSDT', pair: 'DOGE/USDT', name: 'Dogecoin', icon: 'Ð' },
];

export const SUPPORTED_TIMEFRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1d'];

// In-memory caches to prevent rate limiting
const tickerCache = new Map();
const candleCache = new Map();
const CACHE_TTL_MS = 3000;

// Base Binance REST API
const BINANCE_REST_URL = 'https://api.binance.com/api/v3';

/**
 * Fetch 24-hour ticker statistics for a single symbol
 */
export const get24hrTicker = async (symbol = 'BTCUSDT') => {
  const cleanSymbol = symbol.toUpperCase().replace('/', '');
  const cached = tickerCache.get(cleanSymbol);
  const now = Date.now();

  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const res = await axios.get(`${BINANCE_REST_URL}/ticker/24hr`, {
      params: { symbol: cleanSymbol },
      timeout: 5000,
    });

    const data = {
      symbol: res.data.symbol,
      lastPrice: parseFloat(res.data.lastPrice),
      priceChange: parseFloat(res.data.priceChange),
      priceChangePercent: parseFloat(res.data.priceChangePercent),
      highPrice: parseFloat(res.data.highPrice),
      lowPrice: parseFloat(res.data.lowPrice),
      volume: parseFloat(res.data.volume),
      quoteVolume: parseFloat(res.data.quoteVolume),
      timestamp: res.data.closeTime || now,
    };

    tickerCache.set(cleanSymbol, { data, timestamp: now });
    return data;
  } catch (error) {
    console.warn(`[BinanceService] Error fetching ticker for ${cleanSymbol}:`, error.message);
    if (cached) return cached.data;
    return generateFallbackTicker(cleanSymbol);
  }
};

/**
 * Fetch 24-hour tickers for all supported symbols
 */
export const getAllTickers = async () => {
  const promises = SUPPORTED_SYMBOLS.map((s) => get24hrTicker(s.symbol));
  return await Promise.all(promises);
};

/**
 * Fetch historical Kline/Candlestick data
 * interval: '1m' | '5m' | '15m' | '1h' | '4h' | '1d'
 */
export const getKlines = async (symbol = 'BTCUSDT', interval = '15m', limit = 100) => {
  const cleanSymbol = symbol.toUpperCase().replace('/', '');
  const cacheKey = `${cleanSymbol}_${interval}_${limit}`;
  const cached = candleCache.get(cacheKey);
  const now = Date.now();

  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const res = await axios.get(`${BINANCE_REST_URL}/klines`, {
      params: {
        symbol: cleanSymbol,
        interval,
        limit,
      },
      timeout: 6000,
    });

    const candles = res.data.map((item) => ({
      time: Math.floor(item[0] / 1000), // UNIX timestamp in seconds for TradingView Lightweight Charts
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[5]),
    }));

    candleCache.set(cacheKey, { data: candles, timestamp: now });
    return candles;
  } catch (error) {
    console.warn(`[BinanceService] Error fetching candles for ${cleanSymbol} (${interval}):`, error.message);
    if (cached) return cached.data;
    return generateFallbackCandles(cleanSymbol, interval, limit);
  }
};

/**
 * Fallback generator in case of network timeout / geo-restriction
 */
const BASE_PRICES = {
  BTCUSDT: 85200,
  ETHUSDT: 3100,
  BNBUSDT: 640,
  SOLUSDT: 185,
  XRPUSDT: 2.35,
  ADAUSDT: 1.52,
  DOGEUSDT: 0.25,
};

const INTERVAL_SECONDS_MAP = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
};

function generateFallbackTicker(symbol) {
  const base = BASE_PRICES[symbol] || 100;
  const decimals = base < 10 ? 4 : 2;
  const changePercent = Number((Math.sin(Date.now() / 10000) * 3.5).toFixed(2));
  const lastPrice = Number((base * (1 + changePercent / 100)).toFixed(decimals));

  return {
    symbol,
    lastPrice,
    priceChange: Number((lastPrice - base).toFixed(decimals)),
    priceChangePercent: changePercent,
    highPrice: Number((base * 1.04).toFixed(decimals)),
    lowPrice: Number((base * 0.96).toFixed(decimals)),
    volume: 18245.5,
    quoteVolume: 18245.5 * base,
    timestamp: Date.now(),
  };
}

function generateFallbackCandles(symbol, interval = '15m', limit = 100) {
  const base = BASE_PRICES[symbol] || 100;
  const decimals = base < 10 ? 4 : 2;
  const candles = [];
  const nowSec = Math.floor(Date.now() / 1000);
  const intervalSec = INTERVAL_SECONDS_MAP[interval] || 900;

  let price = base * 0.98;
  for (let i = limit; i >= 0; i--) {
    const time = nowSec - i * intervalSec;
    const fluctuation = (Math.random() - 0.48) * (base * 0.008);
    const open = price;
    price = open + fluctuation;
    const high = Math.max(open, price) + Math.random() * (base * 0.004);
    const low = Math.min(open, price) - Math.random() * (base * 0.004);
    const volume = Math.floor(100 + Math.random() * 500);

    candles.push({
      time,
      open: Number(open.toFixed(decimals)),
      high: Number(high.toFixed(decimals)),
      low: Number(low.toFixed(decimals)),
      close: Number(price.toFixed(decimals)),
      volume,
    });
  }
  return candles;
}
