/**
 * Technical Analysis Calculations
 * Standard trading formulas for SMA, EMA, RSI, MACD, Bollinger Bands, and Volume Analysis.
 */

// Simple Moving Average (SMA)
export const calculateSMA = (prices, period) => {
  if (!prices || prices.length < period) return null;
  const slice = prices.slice(prices.length - period);
  const sum = slice.reduce((acc, val) => acc + val, 0);
  return Number((sum / period).toFixed(4));
};

// Full array of SMA values for charting
export const calculateSMASeries = (prices, period) => {
  const result = [];
  for (let i = 0; i < prices.length; i++) {
    if (i + 1 < period) {
      result.push(null);
    } else {
      const slice = prices.slice(i + 1 - period, i + 1);
      const sum = slice.reduce((acc, val) => acc + val, 0);
      result.push(Number((sum / period).toFixed(4)));
    }
  }
  return result;
};

// Exponential Moving Average (EMA)
export const calculateEMA = (prices, period) => {
  if (!prices || prices.length < period) return null;
  const k = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((acc, val) => acc + val, 0) / period;
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  return Number(ema.toFixed(4));
};

// Full array of EMA values
export const calculateEMASeries = (prices, period) => {
  if (!prices || prices.length < period) return prices.map(() => null);
  const result = new Array(period - 1).fill(null);
  const k = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((acc, val) => acc + val, 0) / period;
  result.push(Number(ema.toFixed(4)));
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
    result.push(Number(ema.toFixed(4)));
  }
  return result;
};

// Relative Strength Index (RSI - 14 standard)
export const calculateRSI = (closes, period = 14) => {
  if (!closes || closes.length <= period) return 50;

  let gains = 0;
  let losses = 0;

  // First period average gain/loss
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Wilder's smoothed method for remaining periods
  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);
  return Number(rsi.toFixed(2));
};

// MACD (12, 26, 9)
export const calculateMACD = (closes, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) => {
  if (!closes || closes.length < slowPeriod + signalPeriod) {
    return {
      macdLine: 0,
      signalLine: 0,
      histogram: 0,
      trend: 'NEUTRAL',
      crossover: 'NONE',
    };
  }

  // Calculate Fast EMA and Slow EMA series
  const fastEMAs = calculateEMASeries(closes, fastPeriod);
  const slowEMAs = calculateEMASeries(closes, slowPeriod);

  // Calculate MACD series: Fast - Slow
  const macdSeries = [];
  const validMacdValues = [];
  for (let i = 0; i < closes.length; i++) {
    if (fastEMAs[i] === null || slowEMAs[i] === null) {
      macdSeries.push(null);
    } else {
      const diff = fastEMAs[i] - slowEMAs[i];
      macdSeries.push(diff);
      validMacdValues.push(diff);
    }
  }

  // Signal line is 9-day EMA of MACD values
  const signalEMAs = calculateEMASeries(validMacdValues, signalPeriod);
  const currentMacd = validMacdValues[validMacdValues.length - 1] || 0;
  const currentSignal = signalEMAs[signalEMAs.length - 1] || 0;
  const previousMacd = validMacdValues[validMacdValues.length - 2] || currentMacd;
  const previousSignal = signalEMAs[signalEMAs.length - 2] || currentSignal;

  const histogram = currentMacd - currentSignal;
  const prevHistogram = previousMacd - previousSignal;

  let crossover = 'NONE';
  if (prevHistogram <= 0 && histogram > 0) {
    crossover = 'BULLISH';
  } else if (prevHistogram >= 0 && histogram < 0) {
    crossover = 'BEARISH';
  }

  const trend = histogram > 0 ? 'BULLISH' : histogram < 0 ? 'BEARISH' : 'NEUTRAL';

  return {
    macdLine: Number(currentMacd.toFixed(4)),
    signalLine: Number(currentSignal.toFixed(4)),
    histogram: Number(histogram.toFixed(4)),
    trend,
    crossover,
  };
};

// Bollinger Bands (20, 2)
export const calculateBollingerBands = (closes, period = 20, stdDevMultiplier = 2) => {
  if (!closes || closes.length < period) {
    const last = closes && closes.length ? closes[closes.length - 1] : 0;
    return { upper: last, middle: last, lower: last, percentB: 50 };
  }

  const middle = calculateSMA(closes, period);
  const slice = closes.slice(closes.length - period);
  const variance = slice.reduce((sum, val) => sum + Math.pow(val - middle, 2), 0) / period;
  const stdDev = Math.sqrt(variance);

  const upper = middle + stdDevMultiplier * stdDev;
  const lower = middle - stdDevMultiplier * stdDev;
  const currentPrice = closes[closes.length - 1];

  let percentB = 50;
  if (upper !== lower) {
    percentB = ((currentPrice - lower) / (upper - lower)) * 100;
  }

  return {
    upper: Number(upper.toFixed(2)),
    middle: Number(middle.toFixed(2)),
    lower: Number(lower.toFixed(2)),
    percentB: Number(percentB.toFixed(2)),
  };
};

// Volume Analysis
export const calculateVolumeAnalysis = (volumes, period = 20) => {
  if (!volumes || volumes.length === 0) {
    return { current: 0, average: 0, ratio: 1, status: 'NORMAL' };
  }

  const current = volumes[volumes.length - 1];
  const p = Math.min(period, volumes.length);
  const avg = volumes.slice(volumes.length - p).reduce((sum, v) => sum + v, 0) / p;
  const ratio = avg > 0 ? current / avg : 1;

  let status = 'NORMAL';
  if (ratio >= 1.25) {
    status = 'INCREASING';
  } else if (ratio <= 0.75) {
    status = 'DECREASING';
  }

  return {
    current: Number(current.toFixed(2)),
    average: Number(avg.toFixed(2)),
    ratio: Number(ratio.toFixed(2)),
    status,
  };
};
