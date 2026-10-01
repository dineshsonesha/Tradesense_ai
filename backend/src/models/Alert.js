import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    condition: {
      type: String,
      enum: ['PRICE_ABOVE', 'PRICE_BELOW', 'RSI_OVERBOUGHT', 'RSI_OVERSOLD', 'MACD_CROSSOVER'],
      default: 'PRICE_ABOVE',
    },
    targetPrice: {
      type: Number,
      required: true,
    },
    timeframe: {
      type: String,
      default: '15m',
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    triggered: {
      type: Boolean,
      default: false,
    },
    lastTriggeredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export const Alert = mongoose.model('Alert', alertSchema);
