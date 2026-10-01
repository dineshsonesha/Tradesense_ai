import React, { useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useMarket } from '../context/MarketContext';

const suggestions = ['AAPL', 'TSLA', 'NVDA', 'BTCUSDT', 'ETHUSDT'];

const MarketSearch = ({ compact = false }) => {
  const { selectedSymbol, changeSymbol } = useMarket();
  const [query, setQuery] = useState(selectedSymbol.replace('USDT', ''));

  const submit = (event) => {
    event.preventDefault();
    const normalized = query.trim().toUpperCase().replace(/\s/g, '');
    if (normalized) changeSymbol(normalized.endsWith('USDT') ? normalized : `${normalized}USDT`);
  };

  return (
    <div className={compact ? '' : 'w-full'}>
      <form onSubmit={submit} className="flex items-center gap-2 rounded-xl watt-raised px-3 py-2">
        <Search className="h-4 w-4 shrink-0 text-blue-600" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search stocks or crypto..."
          aria-label="Search stocks or crypto"
          className="min-w-0 flex-1 border-0 bg-transparent text-sm font-semibold outline-none"
        />
        <button type="submit" aria-label="Search" className="rounded-lg bg-blue-600 p-2 text-white transition hover:bg-blue-500">
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
      {!compact && (
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions.map((symbol) => (
            <button key={symbol} onClick={() => { setQuery(symbol.replace('USDT', '')); changeSymbol(symbol.endsWith('USDT') ? symbol : `${symbol}USDT`); }} className="rounded-full border watt-grid-line px-2.5 py-1 text-[10px] font-bold watt-muted transition hover:border-blue-500 hover:text-blue-600">
              {symbol.replace('USDT', '')}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketSearch;
