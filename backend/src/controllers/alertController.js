import { Alert } from '../models/Alert.js';
import { get24hrTicker } from '../services/binanceService.js';
import { getRecentNotifications } from '../services/notificationService.js';

export const getAlerts = async (req, res) => {
  try {
    const userId = req.user._id;
    const alerts = await Alert.find({ userId }).sort({ createdAt: -1 });

    const enrichedAlerts = await Promise.all(
      alerts.map(async (alert) => {
        const ticker = await get24hrTicker(alert.symbol);
        return {
          ...alert.toObject(),
          currentPrice: ticker ? ticker.lastPrice : null,
        };
      })
    );

    return res.json(enrichedAlerts);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createAlert = async (req, res) => {
  try {
    const userId = req.user._id;
    const { symbol, condition, targetPrice, timeframe = '15m' } = req.body;

    if (!symbol || !targetPrice) {
      return res.status(400).json({ message: 'Symbol and target price are required' });
    }

    const cleanSymbol = symbol.toUpperCase().replace('/', '');

    const alert = await Alert.create({
      userId,
      symbol: cleanSymbol,
      condition: condition || 'PRICE_ABOVE',
      targetPrice: parseFloat(targetPrice),
      timeframe,
      enabled: true,
    });

    const ticker = await get24hrTicker(cleanSymbol);

    return res.status(201).json({
      ...alert.toObject(),
      currentPrice: ticker ? ticker.lastPrice : null,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const alert = await Alert.findOne({ _id: id, userId });
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    if (req.body.enabled !== undefined) alert.enabled = req.body.enabled;
    if (req.body.targetPrice !== undefined) alert.targetPrice = parseFloat(req.body.targetPrice);
    if (req.body.condition !== undefined) alert.condition = req.body.condition;

    await alert.save();
    return res.json(alert);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const alert = await Alert.findOneAndDelete({ _id: id, userId });
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    return res.json({ message: 'Alert removed successfully', id });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getNotifications = (req, res) => {
  return res.json(getRecentNotifications());
};
