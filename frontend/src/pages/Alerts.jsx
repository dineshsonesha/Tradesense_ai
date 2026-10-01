import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarket } from '../context/MarketContext';
import { fetchAlerts, createAlertApi, updateAlertApi, deleteAlertApi } from '../services/api';
import { Bell, Plus, Trash2, CheckCircle2, AlertCircle, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';

const CONDITIONS = [
  { id: 'PRICE_ABOVE', label: 'Price Rises Above ($)' },
  { id: 'PRICE_BELOW', label: 'Price Drops Below ($)' },
  { id: 'RSI_OVERBOUGHT', label: 'RSI Enters Overbought (>= 70)' },
  { id: 'RSI_OVERSOLD', label: 'RSI Enters Oversold (<= 30)' },
  { id: 'MACD_CROSSOVER', label: 'MACD Bullish Crossover' },
];

const Alerts = () => {
  const { user, openAuthModal } = useAuth();
  const { ticker, selectedSymbol } = useMarket();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [symbol, setSymbol] = useState(selectedSymbol || 'BTCUSDT');
  const [condition, setCondition] = useState('PRICE_ABOVE');
  const [targetPrice, setTargetPrice] = useState(ticker ? (ticker.lastPrice * 1.03).toFixed(2) : '90000');
  const [timeframe, setTimeframe] = useState('15m');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const loadAlerts = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await fetchAlerts();
      setAlerts(res.data || []);
    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }

    try {
      setSubmitting(true);
      setMsg('');
      await createAlertApi({
        symbol,
        condition,
        targetPrice: parseFloat(targetPrice),
        timeframe,
      });
      await loadAlerts();
      setMsg('Alert successfully set!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.response?.status === 401 || err.response?.status === 403
        ? 'Your account is signed in, but alert sync is unavailable until the backend authorization is configured.'
        : 'Failed to create alert. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (alert) => {
    try {
      const res = await updateAlertApi(alert._id, { enabled: !alert.enabled });
      setAlerts((prev) =>
        prev.map((a) => (a._id === alert._id ? { ...a, enabled: res.data.enabled } : a))
      );
    } catch (err) {
      console.error('Error toggling alert:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAlertApi(id);
      setAlerts((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error('Error deleting alert:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800">
        <h2 className="text-xl font-black text-white flex items-center space-x-2">
          <Bell className="w-5 h-5 text-blue-600" />
          <span>Real-Time Alert Management</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Get notified when prices hit target levels or indicators switch momentum.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-700 font-medium">
          {msg}
        </div>
      )}

      {/* Create Alert Box */}
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800 shadow-xl">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center space-x-2">
          <Plus className="w-4 h-4 text-blue-600" />
          <span>Set New Market Alert</span>
        </h3>

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Symbol */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Trading Asset
            </label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-blue-500"
            >
              <option value="BTCUSDT">BTC/USDT</option>
              <option value="ETHUSDT">ETH/USDT</option>
              <option value="BNBUSDT">BNB/USDT</option>
              <option value="SOLUSDT">SOL/USDT</option>
              <option value="XRPUSDT">XRP/USDT</option>
              <option value="ADAUSDT">ADA/USDT</option>
              <option value="DOGEUSDT">DOGE/USDT</option>
            </select>
          </div>

          {/* Condition */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Condition
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-blue-500"
            >
              {CONDITIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Target Price */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Target Price ($)
            </label>
            <input
              type="number"
              step="any"
              required
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="e.g. 70000"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
            >
              {submitting ? 'Setting Alert...' : 'Create Alert'}
            </button>
          </div>
        </form>
      </div>

      {/* Active Alerts List */}
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
          Configured Alerts ({alerts.length})
        </h3>

        {user ? (
          alerts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                    <th className="pb-3">Asset</th>
                    <th className="pb-3">Condition</th>
                    <th className="pb-3">Target Price</th>
                    <th className="pb-3">Current Price</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {alerts.map((alert) => (
                    <tr key={alert._id} className="hover:bg-slate-800/30">
                      <td className="py-3.5 font-bold text-white">
                        {alert.symbol.replace('USDT', ' / USDT')}
                      </td>
                      <td className="py-3.5 text-slate-300 font-mono">
                        {alert.condition.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3.5 font-mono text-emerald-400 font-bold">
                        ${alert.targetPrice?.toLocaleString()}
                      </td>
                      <td className="py-3.5 font-mono text-slate-300">
                        ${alert.currentPrice ? Number(alert.currentPrice).toLocaleString() : '---'}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            alert.triggered
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : alert.enabled
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {alert.triggered ? 'Triggered' : alert.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right space-x-2">
                        <button
                          onClick={() => handleToggle(alert)}
                          className="p-1 text-slate-400 hover:text-white"
                          title={alert.enabled ? 'Disable' : 'Enable'}
                        >
                          {alert.enabled ? (
                            <ToggleRight className="w-5 h-5 text-blue-600 inline" />
                          ) : (
                            <ToggleLeft className="w-5 h-5 text-slate-600 inline" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(alert._id)}
                          className="p-1 text-slate-400 hover:text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500">
              <Bell className="w-12 h-12 mx-auto mb-2 text-slate-600 opacity-50" />
              <p className="text-sm font-semibold text-slate-300">No alerts created</p>
              <p className="text-xs text-slate-500 mt-1">Configure an alert above to get notified of price milestones.</p>
            </div>
          )
        ) : (
          <div className="py-10 text-center">
            <p className="text-xs text-slate-400 mb-3">Sign in to create, persist, and manage custom price alerts.</p>
            <button
              onClick={() => openAuthModal('login')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
            >
              Sign In to Activate Alerts
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;
