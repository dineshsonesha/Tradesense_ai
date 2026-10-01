import React from 'react';
import { useMarket } from '../context/MarketContext';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const COIN_META = {
  BTCUSDT:  { icon: '₿', name: 'Bitcoin',  color: 'text-amber-400',  bg: 'bg-amber-500/15' },
  ETHUSDT:  { icon: 'Ξ', name: 'Ethereum', color: 'text-blue-400',   bg: 'bg-blue-500/15' },
  SOLUSDT:  { icon: '◎', name: 'Solana',   color: 'text-purple-400', bg: 'bg-purple-500/15' },
  BNBUSDT:  { icon: 'B', name: 'BNB',      color: 'text-yellow-400', bg: 'bg-yellow-500/15' },
  XRPUSDT:  { icon: 'X', name: 'XRP',      color: 'text-slate-300',  bg: 'bg-slate-500/15' },
  ADAUSDT:  { icon: '₳', name: 'Cardano',  color: 'text-cyan-400',   bg: 'bg-cyan-500/15' },
  DOGEUSDT: { icon: 'Ð', name: 'Dogecoin', color: 'text-amber-300',  bg: 'bg-amber-600/15' },
};

const PriceCard = () => {
  const { ticker, signal, selectedSymbol, selectedInterval } = useMarket();

  if (!ticker) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 animate-pulse">
        {[1,2,3,4].map(i => (
          <div key={i} className="h-28 watt-surface rounded-xl" />
        ))}
      </div>
    );
  }

  const coin = COIN_META[selectedSymbol] || { icon: '?', name: selectedSymbol, color: 'text-white', bg: 'bg-slate-800' };
  const isUp = (ticker.priceChangePercent || 0) >= 0;
  const isBuy = signal?.signal === 'BUY';
  const isSell = signal?.signal === 'SELL';

  const fmt = (v, dp = 2) =>
    v == null ? '—' : Number(v).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: v < 1 ? 5 : dp });

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {/* Asset */}
      <div className="watt-surface rounded-xl px-4 py-4 flex items-center space-x-3">
        <div className={`w-10 h-10 rounded-xl ${coin.bg} flex items-center justify-center font-bold text-lg ${coin.color} flex-shrink-0`}>
          {coin.icon}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Asset</p>
          <p className="text-sm font-extrabold text-white leading-tight truncate">{coin.name}</p>
          <p className="text-[10px] text-slate-500 font-mono">{selectedSymbol.replace('USDT','/USDT')} · {selectedInterval}</p>
        </div>
      </div>

      {/* Price */}
      <div className="watt-surface rounded-xl px-4 py-4">
        <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Price</p>
        <p className="text-2xl font-black font-mono text-white tracking-tight">${fmt(ticker.lastPrice)}</p>
        <div className="flex items-center space-x-3 mt-0.5 text-[11px] text-slate-500 font-mono">
          <span>H: ${fmt(ticker.highPrice)}</span>
          <span>L: ${fmt(ticker.lowPrice)}</span>
        </div>
      </div>

      {/* 24h Change */}
      <div className="watt-surface rounded-xl px-4 py-4">
        <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-1">24h Change</p>
        <div className={`flex items-center space-x-1 text-xl font-black font-mono ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isUp ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
          <span>{isUp ? '+' : ''}{ticker.priceChangePercent?.toFixed(2)}%</span>
        </div>
        <p className={`text-[11px] font-mono mt-0.5 ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
          {isUp ? '+' : ''}${fmt(ticker.priceChange)}
        </p>
      </div>

      {/* Signal */}
      <div className="watt-surface rounded-xl px-4 py-4">
        <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Signal</p>
        <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl border font-black text-base tracking-wide ${
          isBuy  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' :
          isSell ? 'bg-rose-500/15 border-rose-500/40 text-rose-400' :
                   'bg-amber-500/15 border-amber-500/40 text-amber-400'
        }`}>
          <span>{signal?.signal ?? '...'}</span>
          <span>{isBuy ? '↑' : isSell ? '↓' : '—'}</span>
        </div>
        <p className="text-[11px] text-slate-500 font-mono mt-1">Score: {signal?.score ?? '—'}/5</p>
      </div>
    </div>
  );
};

export default PriceCard;
