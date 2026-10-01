import mongoose from 'mongoose';

const signalSchema = new mongoose.Schema(
  {
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      index: true,
    },
    timeframe: {
      type: String,
      required: true,
      default: '15m',
    },
    price: {
      type: Number,
      required: true,
    },
    signal: {
      type: String,
      enum: ['BUY', 'SELL', 'WAIT'],
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
    },
    indicators: {
      ma: { type: String, default: 'NEUTRAL' },
      rsi: { type: Number, default: 50 },
      macd: { type: String, default: 'NEUTRAL' },
      volume: { type: String, default: 'NORMAL' },
      trend: { type: String, default: 'SIDEWAYS' },
      ma50: { type: Number },
      ma20: { type: Number },
      ma200: { type: Number },
    },
    reasons: {
      type: [String],
      default: [],
    },
    scoreDetails: {
      maScore: { type: Number, default: 0 },
      rsiScore: { type: Number, default: 0 },
      macdScore: { type: Number, default: 0 },
      volumeScore: { type: Number, default: 0 },
      trendScore: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

signalSchema.index({ symbol: 1, createdAt: -1 });

export const Signal = mongoose.model('Signal', signalSchema);
