import { Setting } from '../models/Setting.js';

export const getSettings = async (req, res) => {
  try {
    const userId = req.user._id;
    let settings = await Setting.findOne({ userId });

    if (!settings) {
      settings = await Setting.create({
        userId,
        defaultSymbol: 'BTCUSDT',
        defaultTimeframe: '15m',
        riskTolerance: 'MEDIUM',
      });
    }

    return res.json(settings);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { defaultSymbol, defaultTimeframe, riskTolerance, notifications } = req.body;

    let settings = await Setting.findOne({ userId });
    if (!settings) {
      settings = new Setting({ userId });
    }

    if (defaultSymbol) settings.defaultSymbol = defaultSymbol;
    if (defaultTimeframe) settings.defaultTimeframe = defaultTimeframe;
    if (riskTolerance) settings.riskTolerance = riskTolerance;
    if (notifications) {
      settings.notifications = {
        ...settings.notifications,
        ...notifications,
      };
    }

    await settings.save();
    return res.json(settings);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
