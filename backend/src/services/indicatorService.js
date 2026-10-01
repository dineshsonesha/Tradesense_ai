import {
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateVolumeAnalysis,
  calculateSMASeries,
} from '../utils/calculations.js';

/**
 * Indicator Service
 * Evaluates raw candle data and outputs technical indicator metrics and statuses.
 */
export const computeIndicators = (candles) => {
  if (!candles || candles.length === 0) {
    throw new Error('No candle data available for technical analysis');
  }

  const closes = candles.map((c) => Number(c.close));
  const highs = candles.map((c) => Number(c.high));
  const lows = candles.map((c) => Number(c.low));
  const volumes = candles.map((c) => Number(c.volume));

  const currentPrice = closes[closes.length - 1];

  // Moving Averages
  const ma20 = calculateSMA(closes, 20);
  const ma50 = calculateSMA(closes, 50);
  const ma200 = calculateSMA(closes, Math.min(200, closes.length));
  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);

  // Series for chart overlays (MA50 & MA20)
  const ma20Series = calculateSMASeries(closes, 20);
  const ma50Series = calculateSMASeries(closes, 50);

  // RSI
  const rsi = calculateRSI(closes, 14);
  let rsiStatus = 'NEUTRAL';
  if (rsi >= 70) rsiStatus = 'OVERBOUGHT';
  else if (rsi <= 30) rsiStatus = 'OVERSOLD';
  else if (rsi > 55) rsiStatus = 'BULLISH';
  else if (rsi < 45) rsiStatus = 'BEARISH';

  // MACD
  const macd = calculateMACD(closes, 12, 26, 9);

  // Bollinger Bands
  const bollinger = calculateBollingerBands(closes, 20, 2);

  // Volume
  const volumeAnalysis = calculateVolumeAnalysis(volumes, 20);

  // MA Trend status
  let maStatus = 'NEUTRAL';
  if (ma50 && currentPrice > ma50) {
    maStatus = 'BULLISH';
  } else if (ma50 && currentPrice < ma50) {
    maStatus = 'BEARISH';
  }

  // Trend determination
  let trend = 'SIDEWAYS';
  if (ma20 && ma50) {
    if (currentPrice > ma20 && ma20 > ma50) {
      trend = 'STRONG_BULLISH';
    } else if (currentPrice > ma50) {
      trend = 'BULLISH';
    } else if (currentPrice < ma20 && ma20 < ma50) {
      trend = 'STRONG_BEARISH';
    } else if (currentPrice < ma50) {
      trend = 'BEARISH';
    }
  }

  return {
    price: currentPrice,
    ma: {
      status: maStatus,
      ma20,
      ma50,
      ma200,
      ema20,
      ema50,
      priceVsMA50: ma50 ? Number(((currentPrice - ma50) / ma50 * 100).toFixed(2)) : 0,
      ma20Series,
      ma50Series,
    },
    rsi: {
      value: rsi,
      status: rsiStatus,
    },
    macd: {
      macdLine: macd.macdLine,
      signalLine: macd.signalLine,
      histogram: macd.histogram,
      trend: macd.trend,
      crossover: macd.crossover,
    },
    volume: {
      current: volumeAnalysis.current,
      average: volumeAnalysis.average,
      ratio: volumeAnalysis.ratio,
      status: volumeAnalysis.status,
    },
    bollinger,
    trend,
  };
};
