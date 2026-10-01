/**
 * Signal Generator Engine
 * 5-Factor Technical Scoring System:
 * 1. MA condition (+1 if Price > MA50)
 * 2. RSI condition (+1 if RSI between 52 and 70, or bullish recovery)
 * 3. MACD condition (+1 if MACD histogram > 0 or Bullish Crossover)
 * 4. Volume condition (+1 if Volume increasing or ratio >= 1.05)
 * 5. Trend condition (+1 if Price > MA20 & MA20 > MA50 or Bullish Trend)
 * 
 * Score >= 4 => BUY
 * Score <= 1 => SELL
 * Score 2 - 3 => WAIT
 */

export const generateSignal = (indicators, currentPrice) => {
  const { ma, rsi, macd, volume, trend } = indicators;

  let score = 0;
  const conditions = [];
  const reasons = [];

  // 1. Moving Average Condition
  const maBullish = ma.ma50 ? currentPrice >= ma.ma50 : true;
  if (maBullish) {
    score += 1;
    conditions.push({
      name: 'Moving Average (MA50)',
      met: true,
      description: `Price ($${currentPrice.toLocaleString()}) is above MA50 ($${ma.ma50 ? ma.ma50.toLocaleString() : 'N/A'})`,
      weight: 1,
    });
    reasons.push('Price trading comfortably above MA50 support level');
  } else {
    conditions.push({
      name: 'Moving Average (MA50)',
      met: false,
      description: `Price ($${currentPrice.toLocaleString()}) is below MA50 ($${ma.ma50 ? ma.ma50.toLocaleString() : 'N/A'})`,
      weight: 0,
    });
    reasons.push('Price below MA50 resistance level');
  }

  // 2. RSI Condition
  // Healthy bullish zone: between 50 and 70, or oversold bounce (> 30 and increasing)
  const rsiBullish = rsi.value >= 52 && rsi.value <= 72;
  if (rsiBullish) {
    score += 1;
    conditions.push({
      name: 'RSI (14)',
      met: true,
      description: `RSI is healthy bullish at ${rsi.value} (between 52 and 72)`,
      weight: 1,
    });
    reasons.push(`Momentum is bullish with RSI at ${rsi.value}`);
  } else {
    conditions.push({
      name: 'RSI (14)',
      met: false,
      description: rsi.value > 72 ? `RSI is overbought at ${rsi.value}` : `RSI is bearish/weak at ${rsi.value}`,
      weight: 0,
    });
    reasons.push(rsi.value > 72 ? 'RSI indicates overextended/overbought market' : `RSI below threshold at ${rsi.value}`);
  }

  // 3. MACD Condition
  const macdBullish = macd.trend === 'BULLISH' || macd.crossover === 'BULLISH';
  if (macdBullish) {
    score += 1;
    conditions.push({
      name: 'MACD (12, 26, 9)',
      met: true,
      description: `MACD histogram is positive (${macd.histogram}) or showing bullish crossover`,
      weight: 1,
    });
    reasons.push('MACD histogram confirming positive upward momentum');
  } else {
    conditions.push({
      name: 'MACD (12, 26, 9)',
      met: false,
      description: `MACD histogram is negative (${macd.histogram})`,
      weight: 0,
    });
    reasons.push('MACD showing negative or declining momentum');
  }

  // 4. Volume Condition
  const volumeBullish = volume.status === 'INCREASING' || volume.ratio >= 1.05;
  if (volumeBullish) {
    score += 1;
    conditions.push({
      name: 'Volume Analysis',
      met: true,
      description: `Volume is above 20-period average (${(volume.ratio * 100).toFixed(0)}% of avg)`,
      weight: 1,
    });
    reasons.push('Elevated volume confirms market conviction');
  } else {
    conditions.push({
      name: 'Volume Analysis',
      met: false,
      description: `Volume is normal or subdued (${(volume.ratio * 100).toFixed(0)}% of avg)`,
      weight: 0,
    });
    reasons.push('Volume lacks aggressive buying expansion');
  }

  // 5. Trend Condition
  const trendBullish = trend.includes('BULLISH');
  if (trendBullish) {
    score += 1;
    conditions.push({
      name: 'Overall Trend Structure',
      met: true,
      description: `Market structure is ${trend.replace('_', ' ')}`,
      weight: 1,
    });
    reasons.push('Short-term and medium-term moving averages aligned bullishly');
  } else {
    conditions.push({
      name: 'Overall Trend Structure',
      met: false,
      description: `Market structure is ${trend.replace('_', ' ')}`,
      weight: 0,
    });
    reasons.push('Market structure is consolidating or trending downward');
  }

  // Determine final signal
  let signal = 'WAIT';
  let badgeColor = 'amber';
  let recommendation = 'Wait for clearer confirmation';

  if (score >= 4) {
    signal = 'BUY';
    badgeColor = 'emerald';
    recommendation = 'Strong multi-indicator bullish alignment detected';
  } else if (score <= 1) {
    signal = 'SELL';
    badgeColor = 'rose';
    recommendation = 'Bearish pressures dominate across indicators';
  } else {
    signal = 'WAIT';
    badgeColor = 'amber';
    recommendation = 'Mixed technical signals; hold off on new positions';
  }

  return {
    signal,
    score,
    maxScore: 5,
    badgeColor,
    recommendation,
    conditions,
    reasons,
    scoreDetails: {
      maScore: maBullish ? 1 : 0,
      rsiScore: rsiBullish ? 1 : 0,
      macdScore: macdBullish ? 1 : 0,
      volumeScore: volumeBullish ? 1 : 0,
      trendScore: trendBullish ? 1 : 0,
    },
  };
};
