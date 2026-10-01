import React from 'react';
import { useMarket } from '../context/MarketContext';

const badge = (status) => {
  const up   = ['BULLISH', 'INCREASING'].includes(status);
  const down = ['BEARISH', 'DECREASING'].includes(status);
  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${up ? 'bg-emerald-500/15 text-emerald-400' : down ? 'bg-rose-500/15 text-rose-400' : 'bg-amber-500/15 text-amber-400'}`}>
      {status}
    </span>
  );
};

const IndicatorCard = () => {
  const { indicators } = useMarket();

  if (!indicators) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 animate-pulse">
        {[1,2,3,4].map(i => <div key={i} className="h-32 watt-surface rounded-xl" />)}
      </div>
    );
  }

  const { ma, rsi, macd, volume } = indicators;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {/* Moving Average */}
      <div className="watt-surface rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">MA (50)</span>
          {badge(ma.status)}
        </div>
        <div className="space-y-1.5 text-xs font-mono">
          <div className="flex justify-between text-slate-400">
            <span>MA 20</span>
            <span className="text-slate-200">${ma.ma20 ? Number(ma.ma20).toLocaleString(undefined, {maximumFractionDigits:2}) : '—'}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>MA 50</span>
            <span className="text-slate-200">${ma.ma50 ? Number(ma.ma50).toLocaleString(undefined, {maximumFractionDigits:2}) : '—'}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>vs MA50</span>
            <span className={ma.priceVsMA50 >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {ma.priceVsMA50 >= 0 ? '+' : ''}{ma.priceVsMA50}%
            </span>
          </div>
        </div>
      </div>

      {/* RSI */}
      <div className="watt-surface rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">RSI (14)</span>
          {badge(rsi.status)}
        </div>
        <p className="text-2xl font-black font-mono text-white mb-2">{rsi.value.toFixed(1)}</p>
        {/* RSI Bar */}
        <div className="w-full bg-slate-800 rounded-full h-1.5 relative">
          <div
            className={`h-full rounded-full transition-all duration-700 ${rsi.value >= 70 ? 'bg-rose-500' : rsi.value <= 30 ? 'bg-emerald-500' : 'bg-cyan-400'}`}
            style={{ width: `${Math.min(100, rsi.value)}%` }}
          />
          {/* Overbought/Oversold markers */}
          <div className="absolute left-[30%] top-0 w-px h-full bg-slate-600/80" />
          <div className="absolute left-[70%] top-0 w-px h-full bg-slate-600/80" />
        </div>
        <div className="flex justify-between mt-1 text-[10px] text-slate-600 font-mono">
          <span>30</span><span>50</span><span>70</span>
        </div>
      </div>

      {/* MACD */}
      <div className="watt-surface rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">MACD</span>
          {badge(macd.trend)}
        </div>
        <div className="space-y-1.5 text-xs font-mono">
          <div className="flex justify-between text-slate-400">
            <span>MACD</span>
            <span className={macd.macdLine >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{macd.macdLine?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Signal</span>
            <span className="text-slate-200">{macd.signalLine?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Histogram</span>
            <span className={macd.histogram >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {macd.histogram >= 0 ? '+' : ''}{macd.histogram?.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Volume */}
      <div className="watt-surface rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Volume</span>
          {badge(volume.status)}
        </div>
        <p className="text-base font-bold text-white font-mono mb-1">
          {volume.ratio != null ? `${(volume.ratio * 100).toFixed(0)}%` : '—'} <span className="text-slate-500 text-xs font-normal">of avg</span>
        </p>
        {/* Volume bar */}
        <div className="w-full bg-slate-800 rounded-full h-1.5">
          <div
            className={`h-full rounded-full transition-all duration-700 ${volume.ratio >= 1.25 ? 'bg-emerald-500' : volume.ratio <= 0.75 ? 'bg-rose-500' : 'bg-amber-400'}`}
            style={{ width: `${Math.min(100, (volume.ratio || 1) * 50)}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-slate-600 font-mono">
          <span>Low</span><span>Normal</span><span>High</span>
        </div>
      </div>
    </div>
  );
};

export default IndicatorCard;
