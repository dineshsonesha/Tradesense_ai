import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    defaultSymbol: {
      type: String,
      default: 'BTCUSDT',
    },
    defaultTimeframe: {
      type: String,
      default: '15m',
    },
    riskTolerance: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    notifications: {
      inApp: { type: Boolean, default: true },
      telegram: { type: Boolean, default: false },
      telegramChatId: { type: String, default: '' },
      email: { type: Boolean, default: false },
      emailAddress: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);
