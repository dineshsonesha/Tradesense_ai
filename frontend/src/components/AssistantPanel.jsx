import React, { useState } from 'react';
import { Bot, Send, Sparkles, UserRound } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useMarket } from '../context/MarketContext';
import { chatWithAiApi } from '../services/api';

const AssistantPanel = ({ compact = false }) => {
  const { selectedSymbol, ticker, indicators, signal } = useMarket();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const symbol = selectedSymbol.replace('USDT', '');

  const submit = async (event) => {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || loading) return;
    setQuestion('');
    setLoading(true);
    const context = {
      symbol: selectedSymbol,
      price: ticker?.lastPrice,
      change24h: ticker?.priceChangePercent,
      indicators: {
        rsi: indicators?.rsi?.value,
        macd: indicators?.macd?.trend,
        ma: indicators?.ma?.status,
        volume: indicators?.volume?.status,
        trend: indicators?.trend,
      },
      signal: signal?.signal,
      score: signal?.score,
      maxScore: signal?.maxScore,
    };
    try {
      const response = await chatWithAiApi(prompt, context);
      setMessages((items) => [...items, { role: 'user', text: prompt }, { role: 'assistant', text: response.data.answer }]);
    } catch (error) {
      setMessages((items) => [...items, { role: 'user', text: prompt }, { role: 'assistant', text: error.response?.data?.message || 'The AI assistant is temporarily unavailable. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="watt-surface flex min-h-[360px] max-h-[calc(100vh-7rem)] min-w-0 flex-col overflow-hidden rounded-xl p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600"><Bot className="h-5 w-5" /></div>
        <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">MarketSense AI</p><h2 className="text-lg font-extrabold watt-title">Ask your market assistant</h2><p className="mt-1 text-xs watt-muted">Explanations use current indicators and market context.</p></div>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 && <div className="rounded-xl bg-blue-500/5 p-4 text-xs leading-relaxed watt-muted"><Sparkles className="mb-2 h-4 w-4 text-blue-600" />Try: “Why is {symbol} moving today?” or “What does RSI mean?”</div>}
        {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : ''}`}><div className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed ${message.role === 'user' ? 'bg-blue-600 text-white' : 'watt-raised watt-title'}`}>{message.role === 'assistant' && <Bot className="mb-1 h-3.5 w-3.5 text-blue-600" />}{message.role === 'user' && <UserRound className="mb-1 ml-auto h-3.5 w-3.5 text-blue-100" />}{message.role === 'assistant' ? <ReactMarkdown components={{ p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>, ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4">{children}</ul>, ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4">{children}</ol>, strong: ({ children }) => <strong className="font-bold">{children}</strong>, h3: ({ children }) => <h3 className="mb-1 font-bold">{children}</h3>, code: ({ children }) => <code className="rounded bg-blue-500/10 px-1 py-0.5 font-mono text-[11px]">{children}</code> }}>{message.text}</ReactMarkdown> : message.text}</div></div>)}
        {loading && <div className="w-fit rounded-xl watt-raised px-3 py-2 text-xs watt-muted">TradeSense AI is thinking...</div>}
      </div>
      <form onSubmit={submit} className="mt-4 flex items-center gap-2 rounded-xl border watt-grid-line px-3 py-2"><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={`Ask about ${symbol}...`} aria-label="Ask TradeSense AI" className="min-w-0 flex-1 border-0 bg-transparent text-xs outline-none" /><button type="submit" disabled={loading} aria-label="Send question" className="rounded-lg bg-blue-600 p-2 text-white disabled:cursor-wait disabled:opacity-50"><Send className="h-3.5 w-3.5" /></button></form>
    </section>
  );
};

export default AssistantPanel;
