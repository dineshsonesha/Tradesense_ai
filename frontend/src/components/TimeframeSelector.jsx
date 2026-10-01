import React from 'react';
import { useMarket } from '../context/MarketContext';

const TIMEFRAMES = [
  { id: '1m',  label: '1m' },
  { id: '5m',  label: '5m' },
  { id: '15m', label: '15m' },
  { id: '30m', label: '30m' },
  { id: '1h',  label: '1h' },
  { id: '4h',  label: '4h' },
  { id: '1d',  label: '1D' },
];

const TimeframeSelector = () => {
  const { selectedInterval, changeInterval } = useMarket();

  return (
    <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
      {TIMEFRAMES.map((tf) => (
        <button
          key={tf.id}
          onClick={() => changeInterval(tf.id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            selectedInterval === tf.id
              ? 'bg-blue-600 text-white shadow shadow-blue-700/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          {tf.label}
        </button>
      ))}
    </div>
  );
};

export default TimeframeSelector;
