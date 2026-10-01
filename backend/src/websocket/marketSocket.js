import { Server } from 'socket.io';
import { get24hrTicker, getKlines, SUPPORTED_SYMBOLS } from '../services/binanceService.js';
import { computeIndicators } from '../services/indicatorService.js';
import { generateSignal } from '../services/signalService.js';
import { evaluateAlerts } from '../services/notificationService.js';
import { Signal } from '../models/Signal.js';

let ioInstance = null;

export const initWebSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  ioInstance = io;

  // Track active client subscriptions
  const clientSubscriptions = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Default subscription
    clientSubscriptions.set(socket.id, { symbol: 'BTCUSDT', interval: '15m' });

    // Handle symbol / interval subscription
    socket.on('market:subscribe', async (data) => {
      const symbol = (data?.symbol || 'BTCUSDT').toUpperCase().replace('/', '').trim();
      const interval = data?.interval || '15m';

      // Leave previous room if subscribed to a different pair
      const prevSub = clientSubscriptions.get(socket.id);
      if (prevSub && (prevSub.symbol !== symbol || prevSub.interval !== interval)) {
        socket.leave(`${prevSub.symbol}_${prevSub.interval}`);
      }

      clientSubscriptions.set(socket.id, { symbol, interval });
      socket.join(`${symbol}_${interval}`);

      // Immediately push current snapshot
      try {
        const ticker = await get24hrTicker(symbol);
        const candles = await getKlines(symbol, interval, 100);
        let indicators = null;
        let signalData = null;

        if (candles && candles.length > 0) {
          indicators = computeIndicators(candles);
          signalData = generateSignal(indicators, ticker.lastPrice);
        }

        socket.emit('market:snapshot', {
          symbol,
          interval,
          ticker,
          candles,
          indicators,
          signal: signalData,
        });
      } catch (err) {
        console.warn(`Snapshot push failed for ${socket.id}:`, err.message);
      }
    });

    socket.on('market:unsubscribe', (data) => {
      const symbol = (data?.symbol || 'BTCUSDT').toUpperCase().replace('/', '').trim();
      const interval = data?.interval || '15m';
      socket.leave(`${symbol}_${interval}`);
    });

    socket.on('disconnect', () => {
      clientSubscriptions.delete(socket.id);
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  // Background broadcast loop: periodically updates active market pairs every 3 seconds
  let broadcastCount = 0;
  setInterval(async () => {
    if (io.sockets.sockets.size === 0) return;

    // Collect all unique symbol-interval pairs currently subscribed
    const activePairs = new Set();
    for (const sub of clientSubscriptions.values()) {
      if (sub && sub.symbol) {
        activePairs.add(`${sub.symbol}_${sub.interval || '15m'}`);
      }
    }

    // Always include BTCUSDT_15m as default
    activePairs.add('BTCUSDT_15m');

    for (const pair of activePairs) {
      const [symbol, interval] = pair.split('_');

      try {
        const ticker = await get24hrTicker(symbol);
        const candles = await getKlines(symbol, interval, 60);

        if (!candles || candles.length === 0) continue;

        const latestCandle = candles[candles.length - 1];
        const indicators = computeIndicators(candles);
        const signalData = generateSignal(indicators, ticker.lastPrice);

        // Emit ticker and current candle updates to subscribers
        io.to(pair).emit('market:tick', {
          symbol,
          interval,
          ticker,
          latestCandle,
          indicators,
          signal: signalData,
        });

        // Broadcast general ticker updates
        io.emit('market:ticker_update', {
          symbol,
          price: ticker.lastPrice,
          changePercent: ticker.priceChangePercent,
        });

        // Evaluate user alerts
        await evaluateAlerts(ticker, indicators, signalData, io);

        // Periodically (every ~60 iterations = 3 minutes) persist signal snapshot to MongoDB
        broadcastCount++;
        if (broadcastCount % 60 === 0 && symbol === 'BTCUSDT') {
          await Signal.create({
            symbol,
            timeframe: interval,
            price: ticker.lastPrice,
            signal: signalData.signal,
            score: signalData.score,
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
            reasons: signalData.reasons,
            scoreDetails: signalData.scoreDetails,
          }).catch(() => {});
        }
      } catch (err) {
        // Suppress repeated background loop errors
      }
    }
  }, 3000);

  return io;
};

export const getIO = () => ioInstance;
