import React from 'react';
import AssetSelector from '../components/AssetSelector';
import TimeframeSelector from '../components/TimeframeSelector';
import PriceCard from '../components/PriceCard';
import TradingChart from '../components/TradingChart';
import IndicatorCard from '../components/IndicatorCard';
import SignalCard from '../components/SignalCard';
import MarketSearch from '../components/MarketSearch';
import { useMarket } from '../context/MarketContext';
import { Radio, RefreshCw, Download, CalendarDays } from 'lucide-react';

const Dashboard = () => {
  const { refresh, isLoading, error } = useMarket();

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Market monitoring</p>
          <h1 className="text-3xl font-black tracking-tight watt-title sm:text-4xl">System Overview</h1>
          <p className="mt-1 text-sm watt-muted">Real-time intelligence from your market grid.</p>
          <div className="mt-4 w-full max-w-xl"><MarketSearch compact /></div>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-lg watt-raised px-3 py-2.5 text-xs font-semibold watt-muted">
            <CalendarDays className="h-4 w-4 text-blue-600" /> Last 24 Hours
          </button>
          <button className="flex items-center gap-2 rounded-lg watt-button px-3 py-2.5 text-xs font-bold">
            <Download className="h-4 w-4" /> Export Data
          </button>
        </div>
      </div>

      {/* Controls Bar: Asset + Timeframe + Live Badge + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 watt-surface rounded-xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <AssetSelector />
          <TimeframeSelector />
        </div>
        <div className="flex items-center space-x-3">
          <div className={`flex items-center space-x-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${error ? 'border-amber-500/20 bg-amber-500/10 text-amber-600' : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'}`}>
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">{error ? 'Demo data' : 'Binance Live'}</span>
            <span className="sm:hidden">Live</span>
          </div>
          <button
            onClick={refresh}
            disabled={isLoading}
            className="rounded-lg watt-raised p-2 text-blue-600 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Price Stats Row */}
      <PriceCard />

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12 xl:auto-rows-[520px]">
        <div className="flex min-h-0 xl:col-span-8">
          <TradingChart />
        </div>
        <div className="flex min-h-0 xl:col-span-4">
          <SignalCard />
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold watt-title">Operational Indicators</h2>
            <p className="text-xs watt-muted">Technical health across the selected asset.</p>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-500">Live feed</span>
        </div>
        <IndicatorCard />
      </div>

    </div>
  );
};

export default Dashboard;
