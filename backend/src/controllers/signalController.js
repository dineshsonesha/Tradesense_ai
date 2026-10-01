import { getKlines, get24hrTicker } from '../services/binanceService.js';
import { computeIndicators } from '../services/indicatorService.js';
import { generateSignal } from '../services/signalService.js';
import { Signal } from '../models/Signal.js';

export const getSignal = async (req, res) => {
  try {
    const { symbol = 'BTCUSDT' } = req.params;
    const { timeframe = '15m' } = req.query;

    const candles = await getKlines(symbol, timeframe, 100);
    const ticker = await get24hrTicker(symbol);

    if (!candles || candles.length === 0) {
      return res.status(404).json({ message: 'No candle data available' });
    }

    const indicators = computeIndicators(candles);
    const signalData = generateSignal(indicators, ticker.lastPrice);

    return res.json({
      symbol: symbol.toUpperCase(),
      timeframe,
      price: ticker.lastPrice,
      signal: signalData.signal,
      score: signalData.score,
      maxScore: signalData.maxScore,
      badgeColor: signalData.badgeColor,
      recommendation: signalData.recommendation,
      conditions: signalData.conditions,
      reasons: signalData.reasons,
      indicators: {
        ma: indicators.ma.status,
        rsi: indicators.rsi.value,
        macd: indicators.macd.trend,
        volume: indicators.volume.status,
        trend: indicators.trend,
        ma50: indicators.ma.ma50,
        ma20: indicators.ma.ma20,
        ma200: indicators.ma.ma200,
      },
      timestamp: new Date(),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const saveSignal = async (req, res) => {
  try {
    const { symbol, timeframe, price, signal, score, indicators, reasons, scoreDetails } = req.body;

    if (!symbol || !signal || score === undefined) {
      return res.status(400).json({ message: 'Missing required signal fields' });
    }

    const savedSignal = await Signal.create({
      symbol: symbol.toUpperCase(),
      timeframe: timeframe || '15m',
      price: price || 0,
      signal,
      score,
      indicators: indicators || {},
      reasons: reasons || [],
      scoreDetails: scoreDetails || {},
    });

    return res.status(201).json(savedSignal);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSignalHistory = async (req, res) => {
  try {
    const { symbol } = req.params;
    const filter = symbol && symbol !== 'ALL' ? { symbol: symbol.toUpperCase() } : {};
    const history = await Signal.find(filter).sort({ createdAt: -1 }).limit(50);
    return res.json(history);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
