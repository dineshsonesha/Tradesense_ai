import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { useAuth } from '../context/AuthContext';
import { fetchWatchlist, addToWatchlistApi, removeFromWatchlistApi } from '../services/api';
import { Bookmark, Plus, Trash2, ArrowUpRight, ArrowDownRight, ExternalLink, ShieldAlert } from 'lucide-react';

const Watchlist = ({ setActiveTab }) => {
  const { user, openAuthModal } = useAuth();
  const { changeSymbol, allTickers } = useMarket();

  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssetToAdd, setSelectedAssetToAdd] = useState('SOLUSDT');
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await fetchWatchlist();
      setWatchlist(res.data || []);
    } catch (err) {
      console.error('Error loading watchlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleAdd = async () => {
    if (!user) {
      openAuthModal('login');
      return;
    }
    try {
      setIsAdding(true);
      setMessage('');
      await addToWatchlistApi(selectedAssetToAdd);
      await loadData();
      setMessage('Added to watchlist!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.status === 401 || err.response?.status === 403
        ? 'Your account is signed in, but watchlist sync is unavailable until the backend authorization is configured.'
        : 'Could not add to watchlist. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeFromWatchlistApi(id);
      setWatchlist((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error('Failed to remove item:', err);
    }
  };

  const handleSelectToTrade = (symbol) => {
    changeSymbol(symbol);
    if (setActiveTab) setActiveTab('dashboard');
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Asset Form */}
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center space-x-2">
            <Bookmark className="w-5 h-5 text-emerald-400" />
            <span>Personal Watchlist</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track key crypto pairs, real-time prices, and 24-hour performance.
          </p>
        </div>

        {user ? (
          <div className="flex items-center space-x-2">
            <select
              value={selectedAssetToAdd}
              onChange={(e) => setSelectedAssetToAdd(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="BTCUSDT">BTC/USDT (Bitcoin)</option>
              <option value="ETHUSDT">ETH/USDT (Ethereum)</option>
              <option value="BNBUSDT">BNB/USDT (Binance Coin)</option>
              <option value="SOLUSDT">SOL/USDT (Solana)</option>
              <option value="XRPUSDT">XRP/USDT (Ripple)</option>
              <option value="ADAUSDT">ADA/USDT (Cardano)</option>
              <option value="DOGEUSDT">DOGE/USDT (Dogecoin)</option>
            </select>
            <button
              onClick={handleAdd}
              disabled={isAdding}
              className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add Pair</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => openAuthModal('login')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20"
          >
            Sign In to Manage Watchlist
          </button>
        )}
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-medium">
          {message}
        </div>
      )}

      {/* Watchlist Cards Grid */}
      {user ? (
        watchlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {watchlist.map((item) => {
              const ticker = item.ticker;
              const isPositive = (ticker?.priceChangePercent || 0) >= 0;
              return (
                <div
                  key={item._id}
                  className="terminal-panel rounded-2xl p-5 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                        {item.exchange || 'BINANCE'}
                      </span>
                      <h4 className="text-lg font-bold text-white mt-1">
                        {item.symbol.replace('USDT', ' / USDT')}
                      </h4>
                    </div>
                    <button
                      onClick={() => handleRemove(item._id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                      title="Remove from watchlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="my-4 flex items-baseline justify-between">
                    <div>
                      <p className="text-2xl font-mono font-black text-white">
                        ${ticker?.lastPrice ? Number(ticker.lastPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '---'}
                      </p>
                    </div>
                    <div
                      className={`flex items-center space-x-1 text-sm font-mono font-bold ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      <span>{isPositive ? '+' : ''}{ticker?.priceChangePercent?.toFixed(2) || '0.00'}%</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectToTrade(item.symbol)}
                    className="w-full py-2 bg-slate-800/80 hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-200 flex items-center justify-center space-x-1.5 transition-colors border border-slate-700"
                  >
                    <span>Analyze on Dashboard</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="terminal-panel rounded-2xl p-12 text-center text-slate-500 border border-slate-800">
            <Bookmark className="w-12 h-12 mx-auto mb-3 text-slate-600 opacity-50" />
            <p className="text-base font-semibold text-slate-300">Your Watchlist is empty</p>
            <p className="text-xs text-slate-500 mt-1">Use the selector above to add your favorite crypto pairs.</p>
          </div>
        )
      ) : (
        /* Preview for guests */
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>Sign in to store and sync your custom watchlist across devices. Here is a market preview:</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allTickers.slice(0, 6).map((t) => {
              const isPositive = (t.priceChangePercent || 0) >= 0;
              return (
                <div
                  key={t.symbol}
                  className="terminal-panel rounded-2xl p-5 border border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-white">{t.symbol.replace('USDT', ' / USDT')}</h4>
                    <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded">BINANCE</span>
                  </div>
                  <div className="my-3 flex items-baseline justify-between">
                    <p className="text-xl font-mono font-bold text-white">${Number(t.lastPrice).toLocaleString()}</p>
                    <span className={`text-xs font-mono font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isPositive ? '+' : ''}{t.priceChangePercent?.toFixed(2)}%
                    </span>
                  </div>
                  <button
                    onClick={() => handleSelectToTrade(t.symbol)}
                    className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium text-slate-300 flex items-center justify-center space-x-1"
                  >
                    <span>View Chart</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Watchlist;
