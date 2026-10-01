import { Watchlist } from '../models/Watchlist.js';
import { get24hrTicker } from '../services/binanceService.js';

export const getWatchlist = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.query.userId;
    if (!userId) {
      return res.json([]);
    }

    const items = await Watchlist.find({ userId }).sort({ createdAt: -1 });

    // Enrich each watchlist item with current 24hr ticker data
    const enriched = await Promise.all(
      items.map(async (item) => {
        try {
          const ticker = await get24hrTicker(item.symbol);
          return {
            _id: item._id,
            symbol: item.symbol,
            exchange: item.exchange,
            ticker: ticker || null,
            createdAt: item.createdAt,
          };
        } catch {
          return {
            _id: item._id,
            symbol: item.symbol,
            exchange: item.exchange,
            ticker: null,
            createdAt: item.createdAt,
          };
        }
      })
    );

    return res.json(enriched);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const addToWatchlist = async (req, res) => {
  try {
    const { symbol, exchange = 'BINANCE' } = req.body;
    const userId = req.user._id;

    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const cleanSymbol = symbol.toUpperCase().replace('/', '');

    const existing = await Watchlist.findOne({ userId, symbol: cleanSymbol });
    if (existing) {
      return res.status(400).json({ message: 'Symbol already in watchlist' });
    }

    const item = await Watchlist.create({
      userId,
      symbol: cleanSymbol,
      exchange: exchange.toUpperCase(),
    });

    const ticker = await get24hrTicker(cleanSymbol);

    return res.status(201).json({
      _id: item._id,
      symbol: item.symbol,
      exchange: item.exchange,
      ticker,
      createdAt: item.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const removeFromWatchlist = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const item = await Watchlist.findOneAndDelete({ _id: id, userId });
    if (!item) {
      return res.status(404).json({ message: 'Watchlist item not found' });
    }

    return res.json({ message: 'Removed from watchlist', id });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
