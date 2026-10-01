import React from 'react';
import { useMarket } from '../context/MarketContext';

const ASSETS = [
  { symbol: 'BTCUSDT',  label: '₿  BTC / USDT' },
  { symbol: 'ETHUSDT',  label: 'Ξ  ETH / USDT' },
  { symbol: 'BNBUSDT',  label: 'B  BNB / USDT' },
  { symbol: 'SOLUSDT',  label: '◎  SOL / USDT' },
  { symbol: 'XRPUSDT',  label: '✕  XRP / USDT' },
  { symbol: 'ADAUSDT',  label: '₳  ADA / USDT' },
  { symbol: 'DOGEUSDT', label: 'Ð  DOGE / USDT' },
];

const AssetSelector = () => {
  const { selectedSymbol, changeSymbol } = useMarket();
  const active = ASSETS.find(a => a.symbol === selectedSymbol) || ASSETS[0];

  return (
    <div className="relative">
      <select
        value={selectedSymbol}
        onChange={e => changeSymbol(e.target.value)}
        className="appearance-none bg-slate-900 border border-slate-700 text-white font-bold text-sm rounded-xl pl-4 pr-9 py-2 focus:outline-none focus:border-blue-500 cursor-pointer transition-colors hover:bg-slate-800"
        style={{ minWidth: 160 }}
      >
        {ASSETS.map(a => (
          <option key={a.symbol} value={a.symbol} className="bg-slate-900">
            {a.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">▼</span>
    </div>
  );
};

export default AssetSelector;
