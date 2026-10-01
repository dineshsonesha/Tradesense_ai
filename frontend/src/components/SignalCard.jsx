import React, { useState } from 'react';
import { useMarket } from '../context/MarketContext';
import { CheckCircle2, XCircle, BookmarkCheck, ArrowDownRight, ArrowUpRight } from 'lucide-react';

const SignalCard = () => {
  const { signal, saveCurrentSignalToDb } = useMarket();
  const [status, setStatus] = useState(null); // null | 'saving' | 'saved' | 'error'

  if (!signal) {
    return (
      <div className="watt-surface rounded-xl p-6 animate-pulse h-48" />
    );
  }

  const { signal: sig, score, maxScore, conditions } = signal;
  const isBuy  = sig === 'BUY';
  const isSell = sig === 'SELL';

  const ringStyle  = isBuy
    ? 'bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 border-emerald-500/40 text-emerald-500 shadow-[0_12px_28px_rgba(16,185,129,0.12)]'
    : isSell
    ? 'bg-gradient-to-br from-rose-500/15 to-rose-500/5 border-rose-500/40 text-rose-500 shadow-[0_12px_28px_rgba(244,63,94,0.12)]'
    : 'bg-gradient-to-br from-amber-500/15 to-amber-500/5 border-amber-500/40 text-amber-500 shadow-[0_12px_28px_rgba(245,158,11,0.12)]';

  const handleSave = async () => {
    if (status === 'saving') return;
    setStatus('saving');
    try {
      await saveCurrentSignalToDb();
      setStatus('saved');
    } catch {
      setStatus('error');
    }
    setTimeout(() => setStatus(null), 3000);
  };

  const confidence = Math.round((score / maxScore) * 100);
  const tone = isBuy ? 'emerald' : isSell ? 'rose' : 'amber';

  return (
    <div className="watt-surface relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl">
      <div className={`h-1.5 w-full ${isBuy ? 'bg-emerald-500' : isSell ? 'bg-rose-500' : 'bg-amber-500'}`} />
      <header className="flex items-center justify-between border-b watt-grid-line px-4 py-3">
        <div><p className="text-[9px] font-black uppercase tracking-[0.18em] text-blue-600">AI decision panel</p><h2 className="mt-0.5 text-base font-black watt-title">Technical outlook</h2><p className="mt-0.5 text-[11px] watt-muted">Five signals combined into one readable view</p></div>
        <button onClick={handleSave} aria-label="Save signal" className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${status === 'saved' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600' : status === 'error' ? 'border-rose-500/30 bg-rose-500/10 text-rose-600' : 'watt-raised watt-muted hover:border-blue-300 hover:text-blue-600'}`}><BookmarkCheck className="h-3 w-3" />{status === 'saving' ? 'Saving' : status === 'saved' ? 'Saved' : status === 'error' ? 'Failed' : 'Save'}</button>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-5">
        <section className="flex flex-col items-center justify-start border-b watt-grid-line p-4 pt-7 text-center lg:col-span-2 lg:border-b-0 lg:border-r">
          <div className={`relative flex h-28 w-28 items-center justify-center rounded-full bg-[conic-gradient(var(--tw-gradient-stops))] ${tone === 'emerald' ? 'from-emerald-500 via-emerald-500 to-emerald-100' : tone === 'rose' ? 'from-rose-500 via-rose-500 to-rose-100' : 'from-amber-500 via-amber-500 to-amber-100'}`} style={{ background: `conic-gradient(${isBuy ? '#10b981' : isSell ? '#f43f5e' : '#f59e0b'} ${confidence * 3.6}deg, #e8edf3 ${confidence * 3.6}deg)` }}>
            <div className="flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full bg-[var(--surface)]"><span className={`text-2xl font-black ${isBuy ? 'text-emerald-600' : isSell ? 'text-rose-600' : 'text-amber-600'}`}>{confidence}%</span><span className="text-[9px] font-bold uppercase tracking-wider watt-muted">confidence</span></div>
          </div>
          <div className={`mt-3 flex items-center gap-1.5 text-xl font-black ${isBuy ? 'text-emerald-600' : isSell ? 'text-rose-600' : 'text-amber-600'}`}>{isBuy ? <ArrowUpRight className="h-5 w-5" /> : isSell ? <ArrowDownRight className="h-5 w-5" /> : null}{sig}</div>
          <p className="mt-1 text-xs font-semibold watt-title">{isBuy ? 'Bullish momentum' : isSell ? 'Bearish pressure' : 'Market sideways'}</p>
          <div className="mt-5 w-full max-w-[170px] rounded-xl bg-[var(--surface-raised)] p-3 text-left">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider watt-muted"><span>Signal score</span><span className="font-mono text-sm watt-title">{score}/{maxScore}</span></div>
            <div className="mt-2 grid grid-cols-5 gap-1">{Array.from({ length: maxScore }, (_, index) => <span key={index} className={`h-1.5 rounded-full ${index < score ? (isBuy ? 'bg-emerald-500' : isSell ? 'bg-rose-500' : 'bg-amber-500') : 'bg-slate-200'}`} />)}</div>
          </div>
        </section>
        <section className="min-h-0 overflow-hidden p-4 lg:col-span-3">
          <div className="grid min-w-0 grid-cols-1 gap-2">{conditions?.map((item, index) => <article key={index} className={`group min-w-0 rounded-xl border p-2.5 transition hover:border-blue-300 hover:shadow-sm ${item.met ? 'border-emerald-500/20 bg-emerald-500/5' : 'watt-raised'}`}><div className="flex min-w-0 items-start gap-2.5"><div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${item.met ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>{item.met ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="min-w-0 break-words text-[11px] font-bold leading-tight watt-title">{item.name}</h3></div><p className="mt-1 break-words text-[10px] leading-tight watt-muted">{item.description}</p></div></div></article>)}</div>
        </section>
      </div>
    </div>
  );
};

export default SignalCard;
