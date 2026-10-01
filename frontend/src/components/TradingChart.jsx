import React, { useEffect, useRef, useState } from 'react';
import { createChart, CrosshairMode } from 'lightweight-charts';
import { useMarket } from '../context/MarketContext';
import { RefreshCw } from 'lucide-react';

const TradingChart = () => {
  const containerRef = useRef(null);
  const chartRef     = useRef(null);
  const candleRef    = useRef(null);
  const volumeRef    = useRef(null);
  const ma20Ref      = useRef(null);
  const ma50Ref      = useRef(null);

  const { candles, indicators, isLoading, selectedSymbol, selectedInterval } = useMarket();

  const [overlays, setOverlays] = useState({ ma20: true, ma50: true, vol: true });
  const [ohlc, setOhlc] = useState(null);
  const [chartReady, setChartReady] = useState(false);

  /* ─── Build chart once on mount ─── */
  useEffect(() => {
    if (!containerRef.current) return;

    const getPalette = () => document.documentElement.dataset.theme === 'light'
      ? {
          background: '#ffffff', text: '#64748b', grid: '#e7edf4', border: '#dbe3ed', crosshair: '#94a3b8', label: '#1769e0', up: '#14805f', down: '#d14343', ma20: '#1769e0', ma50: '#8b6b00', volumeUp: 'rgba(20,128,95,0.28)', volumeDown: 'rgba(209,67,67,0.28)',
        }
      : {
          background: '#1c1d1f', text: '#a1a5ad', grid: '#303235', border: '#303235', crosshair: '#737983', label: '#1b2a42', up: '#31d07b', down: '#ff6b67', ma20: '#75aaff', ma50: '#f5b942', volumeUp: 'rgba(49,208,123,0.3)', volumeDown: 'rgba(255,107,103,0.3)',
        };

    const palette = getPalette();

    const chart = createChart(containerRef.current, {
      width:  containerRef.current.clientWidth,
      height: Math.max(containerRef.current.clientHeight, window.innerWidth < 640 ? 260 : 360),
      layout: {
        background:  { color: palette.background },
        textColor:   palette.text,
        fontSize:    11,
        fontFamily:  "'Inter', sans-serif",
      },
      grid: {
        vertLines: { color: palette.grid },
        horzLines: { color: palette.grid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: palette.crosshair, labelBackgroundColor: palette.label },
        horzLine: { color: palette.crosshair, labelBackgroundColor: palette.label },
      },
      timeScale: {
        borderColor: palette.border,
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 5,
      },
      rightPriceScale: {
        borderColor: palette.border,
        autoScale: true,
      },
    });

    chartRef.current = chart;

    /* ── Volume histogram on its OWN separate named scale ──
       Key fix: 'vol_scale' keeps volume completely independent
       from the candlestick right price scale.                  */
    const vol = chart.addHistogramSeries({
      priceFormat:  { type: 'volume' },
      priceScaleId: 'vol_scale',   // Named separate scale → never conflicts with candle prices
    });
    // Hide the volume axis label; position it at the bottom 20%
    chart.priceScale('vol_scale').applyOptions({
      scaleMargins: { top: 0.82, bottom: 0 },
      visible: false,
    });
    volumeRef.current = vol;

    /* ── Candlestick series on default 'right' scale ── */
    const candle = chart.addCandlestickSeries({
      upColor:       palette.up,
      downColor:     palette.down,
      borderVisible: false,
      wickUpColor:   palette.up,
      wickDownColor: palette.down,
    });
    candleRef.current = candle;

    /* ── MA20 line on same 'right' scale ── */
    const ma20 = chart.addLineSeries({
      color:            palette.ma20,
      lineWidth:        2,
      priceLineVisible: false,
      lastValueVisible: true,
      title:            'MA20',
    });
    ma20Ref.current = ma20;

    /* ── MA50 line on same 'right' scale ── */
    const ma50 = chart.addLineSeries({
      color:            palette.ma50,
      lineWidth:        2,
      priceLineVisible: false,
      lastValueVisible: true,
      title:            'MA50',
    });
    ma50Ref.current = ma50;

    /* Crosshair OHLC */
    chart.subscribeCrosshairMove(param => {
      if (!param?.time) { setOhlc(null); return; }
      const p = param.seriesPrices?.get(candle);
      if (p) setOhlc(p);
    });

    /* Responsive resize */
    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
          height: Math.max(containerRef.current.clientHeight, window.innerWidth < 640 ? 260 : 360),
        });
      }
    });
    ro.observe(containerRef.current);

    const themeObserver = new MutationObserver(() => {
      const next = getPalette();
      chart.applyOptions({
        layout: { background: { color: next.background }, textColor: next.text },
        grid: { vertLines: { color: next.grid }, horzLines: { color: next.grid } },
        crosshair: { vertLine: { color: next.crosshair, labelBackgroundColor: next.label }, horzLine: { color: next.crosshair, labelBackgroundColor: next.label } },
        timeScale: { borderColor: next.border },
        rightPriceScale: { borderColor: next.border },
      });
      candle.applyOptions({ upColor: next.up, downColor: next.down, wickUpColor: next.up, wickDownColor: next.down });
      ma20.applyOptions({ color: next.ma20 });
      ma50.applyOptions({ color: next.ma50 });
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    setChartReady(true);

    return () => {
      setChartReady(false);
      ro.disconnect();
      themeObserver.disconnect();
      chart.remove();
      chartRef.current  = null;
      candleRef.current = null;
      volumeRef.current = null;
      ma20Ref.current   = null;
      ma50Ref.current   = null;
    };
  }, []); // Run once

  const dpFor = (sym) => ['DOGEUSDT', 'XRPUSDT', 'ADAUSDT'].includes(sym) ? 4 : 2;
  const dp = dpFor(selectedSymbol);
  const fmt = (v) => Number(v).toFixed(dp);

  /* ─── Clear all series and update precision when symbol or interval changes ─── */
  useEffect(() => {
    if (!chartReady) return;
    try {
      candleRef.current?.setData([]);
      volumeRef.current?.setData([]);
      ma20Ref.current?.setData([]);
      ma50Ref.current?.setData([]);
      setOhlc(null);

      // Adjust price format decimals for the new asset
      candleRef.current?.applyOptions({
        priceFormat: {
          type: 'price',
          precision: dp,
          minMove: 1 / Math.pow(10, dp),
        },
      });
    } catch (e) {
      console.warn('[TradingChart] reset error:', e.message);
    }
  }, [selectedSymbol, selectedInterval, chartReady, dp]);

  /* ─── Feed data whenever candles/indicators change ─── */
  useEffect(() => {
    if (!chartReady) return;
    if (!candleRef.current) return;

    if (!candles || candles.length === 0) {
      candleRef.current.setData([]);
      volumeRef.current?.setData([]);
      ma20Ref.current?.setData([]);
      ma50Ref.current?.setData([]);
      return;
    }

    /* Sort ascending and ensure all values are numbers */
    const sorted = [...candles]
      .sort((a, b) => a.time - b.time)
      .map(c => ({
        time:   Number(c.time),
        open:   Number(c.open),
        high:   Number(c.high),
        low:    Number(c.low),
        close:  Number(c.close),
        volume: Number(c.volume || 0),
      }));

    /* Guard: skip if any required field is NaN */
    const valid = sorted.filter(c => c.time && !isNaN(c.open) && !isNaN(c.close) && c.high >= c.low);
    if (!valid.length) return;

    try {
      /* Candlesticks */
      candleRef.current.setData(valid.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));

      /* Volume */
      if (volumeRef.current) {
        volumeRef.current.setData(valid.map(c => ({
          time:  c.time,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(16,185,129,0.40)' : 'rgba(244,63,94,0.40)',
        })));
      }

      /* MA20 */
      if (ma20Ref.current) {
        if (indicators?.ma?.ma20Series?.length) {
          const ma20data = valid
            .map((c, i) => {
              const v = indicators.ma.ma20Series[i];
              return v != null && !isNaN(v) ? { time: c.time, value: Number(v) } : null;
            })
            .filter(Boolean);
          ma20Ref.current.setData(ma20data);
        } else {
          ma20Ref.current.setData([]);
        }
      }

      /* MA50 */
      if (ma50Ref.current) {
        if (indicators?.ma?.ma50Series?.length) {
          const ma50data = valid
            .map((c, i) => {
              const v = indicators.ma.ma50Series[i];
              return v != null && !isNaN(v) ? { time: c.time, value: Number(v) } : null;
            })
            .filter(Boolean);
          ma50Ref.current.setData(ma50data);
        } else {
          ma50Ref.current.setData([]);
        }
      }

      /* Reset autoscale and fit all data into view */
      chartRef.current?.priceScale('right').applyOptions({ autoScale: true });
      chartRef.current?.timeScale().fitContent();

    } catch (err) {
      console.warn('[TradingChart] setData error:', err.message);
    }
  }, [candles, indicators, chartReady]);

  /* ─── Overlay toggles ─── */
  useEffect(() => { ma20Ref.current?.applyOptions({ visible: overlays.ma20 }); }, [overlays.ma20, chartReady]);
  useEffect(() => { ma50Ref.current?.applyOptions({ visible: overlays.ma50 }); }, [overlays.ma50, chartReady]);
  useEffect(() => { volumeRef.current?.applyOptions({ visible: overlays.vol  }); }, [overlays.vol, chartReady]);

  const toggle = key => setOverlays(p => ({ ...p, [key]: !p[key] }));

  const last    = candles?.length ? candles[candles.length - 1] : null;
  const display = ohlc || (last ? { open: last.open, high: last.high, low: last.low, close: last.close } : null);

  return (
    <div className="watt-surface flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b watt-grid-line bg-[var(--surface-raised)]">
        {/* OHLC readout */}
        <div className="flex items-center gap-4 text-xs font-mono min-h-[20px]">
          {display ? (
            <>
              <span className="text-slate-500">O <span className="text-slate-200">{fmt(display.open)}</span></span>
              <span className="text-slate-500">H <span className="text-emerald-400">{fmt(display.high)}</span></span>
              <span className="text-slate-500">L <span className="text-rose-400">{fmt(display.low)}</span></span>
              <span className="text-slate-500">C <span className={Number(display.close) >= Number(display.open) ? 'text-emerald-400' : 'text-rose-400'}>{fmt(display.close)}</span></span>
            </>
          ) : (
            <span className="text-slate-600 text-[11px]">Hover chart to see OHLC</span>
          )}
        </div>

        {/* Overlay toggles */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <button onClick={() => toggle('ma20')} className={`px-2.5 py-1 rounded-lg border transition-all ${overlays.ma20 ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' : 'bg-slate-900 text-slate-600 border-slate-800'}`}>MA20</button>
          <button onClick={() => toggle('ma50')} className={`px-2.5 py-1 rounded-lg border transition-all ${overlays.ma50 ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' : 'bg-slate-900 text-slate-600 border-slate-800'}`}>MA50</button>
          <button onClick={() => toggle('vol')}  className={`px-2.5 py-1 rounded-lg border transition-all ${overlays.vol  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-900 text-slate-600 border-slate-800'}`}>Vol</button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative min-h-0 flex-1 w-full" style={{ minHeight: 'clamp(260px, 30vw, 360px)' }}>
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--surface)]/85 backdrop-blur-sm">
            <div className="flex items-center space-x-2.5 text-sm watt-muted">
              <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
              <span>Loading {selectedSymbol.replace('USDT', '/USDT')} candles…</span>
            </div>
          </div>
        )}
        <div ref={containerRef} className="h-full w-full" />
      </div>

      {/* Footer legend */}
      <div className="flex flex-wrap items-center gap-5 px-4 py-3 border-t watt-grid-line bg-[var(--surface-raised)] text-[11px] watt-muted font-mono">
        <span><span className="inline-block w-2 h-2 rounded-full bg-cyan-400 mr-1.5 align-middle" />MA20: {indicators?.ma?.ma20 ? `$${Number(indicators.ma.ma20).toFixed(dp)}` : '—'}</span>
        <span><span className="inline-block w-2 h-2 rounded-full bg-amber-400 mr-1.5 align-middle" />MA50: {indicators?.ma?.ma50 ? `$${Number(indicators.ma.ma50).toFixed(dp)}` : '—'}</span>
        <span className="ml-auto">Binance · TradingView Lightweight Charts</span>
      </div>
    </div>
  );
};

export default TradingChart;
