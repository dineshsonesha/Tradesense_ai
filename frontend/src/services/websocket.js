import { io } from 'socket.io-client';

const WS_URL = 'http://localhost:5000';

class MarketSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.subscribers = new Map();
  }

  connect() {
    if (this.socket) return;

    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    this.socket.on('connect', () => {
      this.isConnected = true;
      console.log('⚡ Connected to TradeSense Market WebSocket');
      this.emitSubscription();
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
      console.log('🔌 Disconnected from Market WebSocket');
    });

    this.socket.on('connect_error', (err) => {
      console.warn('WebSocket connection error:', err.message);
    });
  }

  subscribe(symbol, interval, callback) {
    this.connect();
    const cleanSymbol = (symbol || 'BTCUSDT').toUpperCase().replace('/', '').trim();
    const cleanInterval = interval || '15m';

    // Unsubscribe from previous symbol/interval if changing
    if (this.socket && this.activeSymbol && (this.activeSymbol !== cleanSymbol || this.activeInterval !== cleanInterval)) {
      this.socket.emit('market:unsubscribe', {
        symbol: this.activeSymbol,
        interval: this.activeInterval || '15m',
      });
    }

    this.activeSymbol = cleanSymbol;
    this.activeInterval = cleanInterval;
    this.subscribers.set('onMarketUpdate', callback);

    if (this.socket && this.isConnected) {
      this.emitSubscription();
    }

    // Attach listeners with strict symbol matching
    this.socket.off('market:tick');
    this.socket.on('market:tick', (data) => {
      if (!data) return;
      if (data.symbol && data.symbol !== this.activeSymbol) return;
      const cb = this.subscribers.get('onMarketUpdate');
      if (cb) cb(data);
    });

    this.socket.off('market:snapshot');
    this.socket.on('market:snapshot', (data) => {
      if (!data) return;
      if (data.symbol && data.symbol !== this.activeSymbol) return;
      const cb = this.subscribers.get('onMarketUpdate');
      if (cb) cb(data);
    });
  }

  emitSubscription() {
    if (this.socket && this.activeSymbol) {
      this.socket.emit('market:subscribe', {
        symbol: this.activeSymbol,
        interval: this.activeInterval || '15m',
      });
    }
  }

  onNotification(callback) {
    this.connect();
    if (this.socket) {
      this.socket.on('market:notification', (data) => {
        if (callback) callback(data);
      });
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }
}

export const marketSocket = new MarketSocketService();
