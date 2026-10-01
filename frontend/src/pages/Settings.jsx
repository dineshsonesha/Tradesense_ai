import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchSettings, updateSettingsApi } from '../services/api';
import { Settings as SettingsIcon, Bell, Send, Mail, Shield, Check, Save } from 'lucide-react';

const Settings = () => {
  const { user, openAuthModal } = useAuth();

  const [defaultSymbol, setDefaultSymbol] = useState('BTCUSDT');
  const [defaultTimeframe, setDefaultTimeframe] = useState('15m');
  const [riskTolerance, setRiskTolerance] = useState('MEDIUM');
  const [inApp, setInApp] = useState(true);
  const [telegram, setTelegram] = useState(false);
  const [telegramChatId, setTelegramChatId] = useState('');
  const [email, setEmail] = useState(false);
  const [emailAddress, setEmailAddress] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSettings()
        .then((res) => {
          if (res.data) {
            setDefaultSymbol(res.data.defaultSymbol || 'BTCUSDT');
            setDefaultTimeframe(res.data.defaultTimeframe || '15m');
            setRiskTolerance(res.data.riskTolerance || 'MEDIUM');
            if (res.data.notifications) {
              setInApp(res.data.notifications.inApp ?? true);
              setTelegram(res.data.notifications.telegram ?? false);
              setTelegramChatId(res.data.notifications.telegramChatId || '');
              setEmail(res.data.notifications.email ?? false);
              setEmailAddress(res.data.notifications.emailAddress || user.email);
            }
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('login');
      return;
    }

    try {
      setSaving(true);
      await updateSettingsApi({
        defaultSymbol,
        defaultTimeframe,
        riskTolerance,
        notifications: {
          inApp,
          telegram,
          telegramChatId,
          email,
          emailAddress,
        },
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="terminal-panel rounded-2xl p-6 border border-slate-800">
        <h2 className="text-xl font-black text-white flex items-center space-x-2">
          <SettingsIcon className="w-5 h-5 text-emerald-400" />
          <span>User Preferences & Notification Settings</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Customize terminal defaults, signal thresholds, and alert distribution channels.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-bold flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Settings successfully saved and synced to database!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Terminal Defaults */}
        <div className="terminal-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Shield className="w-4 h-4 text-blue-400" />
            <span>Terminal Defaults</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Default Trading Asset
              </label>
              <select
                value={defaultSymbol}
                onChange={(e) => setDefaultSymbol(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="BTCUSDT">BTC/USDT</option>
                <option value="ETHUSDT">ETH/USDT</option>
                <option value="SOLUSDT">SOL/USDT</option>
                <option value="BNBUSDT">BNB/USDT</option>
                <option value="XRPUSDT">XRP/USDT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Default Timeframe
              </label>
              <select
                value={defaultTimeframe}
                onChange={(e) => setDefaultTimeframe(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="1m">1 Minute</option>
                <option value="5m">5 Minutes</option>
                <option value="15m">15 Minutes</option>
                <option value="1h">1 Hour</option>
                <option value="4h">4 Hours</option>
                <option value="1d">1 Day</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Risk Tolerance
              </label>
              <select
                value={riskTolerance}
                onChange={(e) => setRiskTolerance(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="LOW">Conservative (Score &gt;= 4.5)</option>
                <option value="MEDIUM">Standard (Score &gt;= 4.0)</option>
                <option value="HIGH">Aggressive (Score &gt;= 3.5)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Multi-Channel Notification Distribution */}
        <div className="terminal-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-5">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
              <Bell className="w-4 h-4 text-emerald-400" />
              <span>Multi-Channel Notification System</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Select channels to receive signal execution and price alert events.
            </p>
          </div>

          <div className="space-y-4">
            {/* In-app */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-xs font-bold text-white">In-App Live Alerts</p>
                  <p className="text-[11px] text-slate-400">Receive instant push bell alerts in the web terminal.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={inApp}
                onChange={(e) => setInApp(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Telegram */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Send className="w-5 h-5 text-sky-400" />
                  <div>
                    <p className="text-xs font-bold text-white">Telegram Bot Alerts (Phase 2)</p>
                    <p className="text-[11px] text-slate-400">Forward high-priority BUY/SELL triggers directly to Telegram.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={telegram}
                  onChange={(e) => setTelegram(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              {telegram && (
                <div className="pt-2">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Telegram Chat ID / Channel ID
                  </label>
                  <input
                    type="text"
                    value={telegramChatId}
                    onChange={(e) => setTelegramChatId(e.target.value)}
                    placeholder="e.g. @tradesense_alerts or 123456789"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
            </div>

            {/* Email */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-amber-400" />
                  <div>
                    <p className="text-xs font-bold text-white">Email Digest & Alerts (Phase 3)</p>
                    <p className="text-[11px] text-slate-400">Receive periodic market summaries and breakout notifications.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={email}
                  onChange={(e) => setEmail(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              {email && (
                <div className="pt-2">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Notification Email Address
                  </label>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center space-x-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-emerald-500/25"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
