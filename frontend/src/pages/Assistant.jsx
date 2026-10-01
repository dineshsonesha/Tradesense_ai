import React from 'react';
import MarketSearch from '../components/MarketSearch';
import AssistantPanel from '../components/AssistantPanel';

const Assistant = () => <div className="space-y-7"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Research companion</p><h1 className="text-3xl font-black tracking-tight watt-title sm:text-4xl">MarketSense AI</h1><p className="mt-1 text-sm watt-muted">Ask clear questions about prices, indicators, and market news.</p></div><MarketSearch /><div className="max-w-3xl"><AssistantPanel /></div></div>;

export default Assistant;
