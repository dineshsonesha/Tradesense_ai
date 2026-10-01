import React, { useState, useEffect } from 'react';
import { fetchSignalHistory } from '../services/api';
import { History as HistoryIcon, Filter, RefreshCw, CheckCircle2 } from 'lucide-react';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSymbol, setSelectedSymbol] = useState('ALL');

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await fetchSignalHistory(selectedSymbol);
      setHistory(res.data || []);
    } catch (err) {
      console.error('Error fetching signal history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [selectedSymbol]);

  return (
    <div className="space-y-6">
      {/* Title & Filter Bar */}
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center space-x-2">
            <HistoryIcon className="w-5 h-5 text-emerald-400" />
            <span>Signal Generation History</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Historical log of technical scoring engine verdicts and indicators snapshots stored in MongoDB.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Crypto Pairs</option>
              <option value="BTCUSDT">BTC/USDT</option>
              <option value="ETHUSDT">ETH/USDT</option>
              <option value="SOLUSDT">SOL/USDT</option>
              <option value="BNBUSDT">BNB/USDT</option>
              <option value="XRPUSDT">XRP/USDT</option>
            </select>
          </div>

          <button
            onClick={loadHistory}
            disabled={loading}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors border border-slate-700"
            title="Refresh History"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-slate-400">Loading historical signals...</p>
          </div>
        ) : history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="pb-3">Timestamp</th>
                  <th className="pb-3">Asset</th>
                  <th className="pb-3">Timeframe</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Signal</th>
                  <th className="pb-3">Score</th>
                  <th className="pb-3">Indicators Snapshot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {history.map((item) => {
                  const isBuy = item.signal === 'BUY';
                  const isSell = item.signal === 'SELL';
                  return (
                    <tr key={item._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 text-slate-400 font-mono text-[11px]">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 font-bold text-white">
                        {item.symbol.replace('USDT', ' / USDT')}
                      </td>
                      <td className="py-3.5 font-mono text-slate-400">
                        {item.timeframe}
                      </td>
                      <td className="py-3.5 font-mono font-bold text-slate-200">
                        ${Number(item.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-black tracking-wide inline-flex items-center space-x-1 ${
                            isBuy
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : isSell
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          <span>{item.signal}</span>
                          <span>{isBuy ? '↑' : isSell ? '↓' : '⟳'}</span>
                        </span>
                      </td>
                      <td className="py-3.5 font-mono font-bold text-slate-300">
                        {item.score} / 5
                      </td>
                      <td className="py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            MA: {item.indicators?.ma || 'N/A'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            RSI: {item.indicators?.rsi ? Number(item.indicators.rsi).toFixed(1) : 'N/A'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            MACD: {item.indicators?.macd || 'N/A'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            Vol: {item.indicators?.volume || 'N/A'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500">
            <HistoryIcon className="w-12 h-12 mx-auto mb-2 text-slate-600 opacity-50" />
            <p className="text-sm font-semibold text-slate-300">No signal history recorded yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Click "Save Signal Snapshot" on the Dashboard to record signals to MongoDB!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
