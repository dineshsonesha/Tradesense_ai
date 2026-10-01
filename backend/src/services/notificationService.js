import { Alert } from '../models/Alert.js';

// In-memory list of recent in-app notifications
const recentNotifications = [];

export const evaluateAlerts = async (ticker, indicators, signalData, io) => {
  try {
    const symbol = ticker.symbol.toUpperCase();
    const activeAlerts = await Alert.find({ symbol, enabled: true }).populate('userId', 'name email');

    if (!activeAlerts || activeAlerts.length === 0) return;

    for (const alert of activeAlerts) {
      let triggered = false;
      let alertMessage = '';

      switch (alert.condition) {
        case 'PRICE_ABOVE':
          if (ticker.lastPrice >= alert.targetPrice) {
            triggered = true;
            alertMessage = `🚨 ${symbol} Price Alert: Crossed above $${alert.targetPrice} (Current: $${ticker.lastPrice})`;
          }
          break;

        case 'PRICE_BELOW':
          if (ticker.lastPrice <= alert.targetPrice) {
            triggered = true;
            alertMessage = `🚨 ${symbol} Price Alert: Dropped below $${alert.targetPrice} (Current: $${ticker.lastPrice})`;
          }
          break;

        case 'RSI_OVERBOUGHT':
          if (indicators && indicators.rsi && indicators.rsi.value >= 70) {
            triggered = true;
            alertMessage = `⚠️ ${symbol} RSI Alert: Entered Overbought territory (${indicators.rsi.value})`;
          }
          break;

        case 'RSI_OVERSOLD':
          if (indicators && indicators.rsi && indicators.rsi.value <= 30) {
            triggered = true;
            alertMessage = `⚠️ ${symbol} RSI Alert: Entered Oversold territory (${indicators.rsi.value})`;
          }
          break;

        case 'MACD_CROSSOVER':
          if (indicators && indicators.macd && indicators.macd.crossover === 'BULLISH') {
            triggered = true;
            alertMessage = `📈 ${symbol} MACD Alert: Bullish Crossover detected!`;
          }
          break;

        default:
          break;
      }

      if (triggered) {
        // Prevent spamming triggers within 5 minutes
        const now = Date.now();
        if (alert.lastTriggeredAt && now - new Date(alert.lastTriggeredAt).getTime() < 5 * 60 * 1000) {
          continue;
        }

        alert.triggered = true;
        alert.lastTriggeredAt = new Date();
        await alert.save();

        const notificationPayload = {
          id: `${alert._id}_${Date.now()}`,
          alertId: alert._id,
          userId: alert.userId ? alert.userId._id : null,
          symbol,
          message: alertMessage,
          price: ticker.lastPrice,
          signal: signalData ? signalData.signal : 'INFO',
          timeframe: alert.timeframe || '15m',
          indicators: {
            rsi: indicators?.rsi?.value,
            macd: indicators?.macd?.trend,
            volume: indicators?.volume?.status,
          },
          createdAt: new Date(),
        };

        recentNotifications.unshift(notificationPayload);
        if (recentNotifications.length > 50) recentNotifications.pop();

        // Broadcast to clients via WebSocket
        if (io) {
          io.emit('market:notification', notificationPayload);
        }

        console.log(`[NotificationService] ${alertMessage}`);
      }
    }
  } catch (error) {
    console.error('[NotificationService] Error evaluating alerts:', error.message);
  }
};

export const getRecentNotifications = () => recentNotifications;
