import {
  get24hrTicker,
  getAllTickers,
  getKlines,
  SUPPORTED_SYMBOLS,
  SUPPORTED_TIMEFRAMES,
} from '../services/binanceService.js';
import { computeIndicators } from '../services/indicatorService.js';
import { generateSignal } from '../services/signalService.js';

export const getTicker = async (req, res) => {
  try {
    const { symbol = 'BTCUSDT' } = req.params;
    const ticker = await get24hrTicker(symbol);
    return res.json(ticker);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getTickersList = async (req, res) => {
  try {
    const tickers = await getAllTickers();
    return res.json(tickers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getCandles = async (req, res) => {
  try {
    const { symbol = 'BTCUSDT' } = req.params;
    const { interval = '15m', limit = 100 } = req.query;

    const candles = await getKlines(symbol, interval, parseInt(limit, 10));
    const ticker = await get24hrTicker(symbol);

    let indicators = null;
    let signal = null;

    if (candles && candles.length > 0) {
      indicators = computeIndicators(candles);
      signal = generateSignal(indicators, ticker.lastPrice || candles[candles.length - 1].close);
    }

    return res.json({
      symbol: symbol.toUpperCase(),
      interval,
      ticker,
      candles,
      indicators,
      signal,
    });
  } catch (error) {
    console.error('getCandles error:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

export const getMarketConfig = (req, res) => {
  return res.json({
    symbols: SUPPORTED_SYMBOLS,
    timeframes: SUPPORTED_TIMEFRAMES,
  });
};
