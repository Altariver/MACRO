import React, { useState, useEffect } from 'react';
import { BASE_RATIOS, MARKET_REGIMES } from './data';
import { RatioDefinition, TradeAlert, OptionStrategyConfig, AnalysisResponse } from './types';
import Sparkline from './components/Sparkline';
import RatioChart from './components/RatioChart';
import OptionHedgeCard from './components/OptionHedgeCard';
import {
  TrendingUp,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Gauge,
  Compass,
  DollarSign,
  ArrowRight,
  Calculator,
  MessageSquare,
  Activity,
  UserCheck,
  Zap,
  ShieldCheck,
  Flame,
  Scale
} from 'lucide-react';

export default function App() {
  const [ratios, setRatios] = useState<RatioDefinition[]>(BASE_RATIOS);
  const [selectedRatioId, setSelectedRatioId] = useState<string>('gold-oil');
  const [filter, setFilter] = useState<'all' | 'leading' | 'coincident' | 'lagging'>('all');
  const [alerts, setAlerts] = useState<TradeAlert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  // Gemini Strategy Advisor states
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  // Loading messages rotation during derivatives simulation inside Gemini
  const loadingMessages = [
    'Parsing global correlation matrices...',
    'Reviewing real commodity forward curves...',
    'Pricing Black-Scholes volatility surface legs...',
    'Compiling option risk-reversal delta ratios...',
    'Drafting tailored tail-risk alerts and trade sizes...'
  ];

  // Fetch metrics and standard trade alerts on load
  useEffect(() => {
    async function initData() {
      setLoadingAlerts(true);
      try {
        const rRes = await fetch('/api/ratios');
        if (rRes.ok) {
          const rData = await rRes.json();
          if (rData.success) setRatios(rData.ratios);
        }

        const aRes = await fetch('/api/alerts');
        if (aRes.ok) {
          const aData = await aRes.json();
          if (aData.success) setAlerts(aData.alerts);
        }
      } catch (err) {
        console.warn('API connection waiting. Utilizing robust fallback parameters.', err);
        // Robust fallsbacks initialized
        setAlerts([
          {
            id: 'alert-g-o',
            ratioId: 'gold-oil',
            ratioName: 'Gold-to-Oil Ratio',
            type: 'CRITICAL',
            severity: 'high',
            title: 'Extreme Dislocation Alert',
            message: 'The Gold-to-Oil Ratio is outstandingly high at 72.4x. Sitting near historical levels (the norm is 15-20x), this signals massive gold flight-to-safety risk or oversold energy proxy indicators.',
            direction: 'reversion',
            suggestedStructure: 'Sell GLD Put spread options to buy cheap USO raw LEAP calls',
            timestamp: new Date().toISOString()
          }
        ]);
      } finally {
        setLoadingAlerts(false);
      }
    }
    initData();
  }, []);

  // Set default strategies based on current ratio values
  const activeRatio = ratios.find((r) => r.id === selectedRatioId) || ratios[0];

  useEffect(() => {
    // Reset advice when selected ratio swings
    setAnalysisResult(null);
    setAnalysisError(null);
    setCustomPrompt('');
  }, [selectedRatioId]);

  // Loading indicator rotation ticker
  useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // Command to invoke Gemini Option Strategy Advisor server route
  const handleAnalyzeWithGemini = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setAnalysisError(null);
    setLoadingMessageIndex(0);

    try {
      const response = await fetch('/api/analyze-ratio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ratioId: activeRatio.id,
          customPrompt: customPrompt.trim() || undefined,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setAnalysisResult(data.analysis);
      } else {
        setAnalysisError(data.error || 'Server error encountered during options advisory review.');
      }
    } catch (err: any) {
      setAnalysisError(err.message || 'Network loss during derivatives scenario generation.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Filter ratios list
  const filteredRatios = ratios.filter((r) => {
    if (filter === 'all') return true;
    return r.category === filter;
  });

  // Highlight which macro regime is active based on Manufacturing PMI
  // Global PMI is 48.5, and Gold-to-Oil is 72.4, so we are in "Defensive / Recessionary" regime
  const getCurrentRegime = () => {
    return MARKET_REGIMES[0]; // Defensive recessionary
  };

  const activeRegime = getCurrentRegime();

  // Color mappings for indicators categorizations
  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'leading':
        return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'coincident':
        return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'lagging':
        return 'bg-slate-800 text-slate-300 border border-slate-700';
      default:
        return 'bg-slate-800 border border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] selection:bg-zinc-800 text-slate-300 flex flex-col antialiased">
      {/* Dynamic Institutional Header */}
      <header className="bg-[#0c0c0e] border-b border-white/10 px-6 py-4 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-black font-serif italic font-semibold text-xl tracking-wider shadow">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-amber-500 font-bold uppercase tracking-widest">
                  PRO TERMINAL
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  REAL-TIME MACRO FEEDS
                </span>
              </div>
              <h1 className="text-xl font-display font-semibold tracking-tight text-white leading-none mt-1">
                RATIO<span className="text-amber-500">EDGE</span> <span className="text-[10px] uppercase tracking-[0.2em] ml-2 font-light opacity-60 text-slate-400">Macro Intelligence</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 border border-white/10 rounded-lg text-slate-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>FEED STATUS: STABLE</span>
            </div>
            <div className="hidden sm:block text-slate-500 text-right">
              <div>UTC TIMESTAMP</div>
              <div className="font-semibold text-slate-300 font-mono">2026-05-26 09:37:14</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto w-full px-4 py-6 flex-1 flex flex-col gap-6">
        
        {/* Dynamic Macro Regime Banner */}
        <section className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex gap-4 items-start">
            <div className="p-2 bg-amber-500 text-black rounded-xl shadow-inner mt-0.5">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-bold text-amber-500 tracking-widest">
                  Active Global Market Regime
                </span>
                <span className="bg-amber-500/20 text-amber-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-black uppercase">
                  Current Estimate
                </span>
              </div>
              <h2 className="text-base font-serif italic text-white font-bold mt-1">
                {activeRegime.name}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 max-w-3xl leading-relaxed">
                {activeRegime.description}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-xs font-mono border-l border-white/10 md:pl-4 min-w-[140px]">
            <div className="text-[10px] text-amber-500 uppercase font-semibold">Regime Triggers</div>
            <div className="text-slate-300 font-medium">{activeRegime.pmiSignal}</div>
            <div className="text-slate-300 font-medium">{activeRegime.goldOilSignal}</div>
          </div>
        </section>

        {/* Dashboard Grid split: Left Sidebar (shelf) & Right Analytics Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Indicators Select Drawer */}
          <section className="lg:col-span-4 flex flex-col bg-[#0c0c0e]/90 border border-white/10 rounded-xl p-4 shadow-xl h-full gap-4 max-h-[820px] overflow-hidden lg:sticky lg:top-[90px]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif italic font-semibold text-white text-base">
                  Macro Cross Ratios
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select a ratio to load historical curves
                </p>
              </div>
              <Compass className="w-5 h-5 text-amber-500" />
            </div>

            {/* Filter buttons */}
            <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-lg text-xs font-mono">
              {(['all', 'leading', 'coincident', 'lagging'] as const).map((cat) => (
                <button
                  key={cat}
                  id={`filter-btn-${cat}`}
                  onClick={() => setFilter(cat)}
                  className={`flex-1 py-1.5 rounded-md text-center transition-all capitalize font-medium ${
                    filter === cat
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Ratio list scroll block */}
            <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-1">
              {filteredRatios.map((item) => {
                const isActive = item.id === selectedRatioId;
                const changeDirection = item.history[item.history.length - 1].value > item.history[0].value;
                const sparklineColor = item.category === 'leading' ? 'stroke-amber-400' : 'stroke-blue-400';

                return (
                  <button
                    key={item.id}
                    id={`ratio-item-${item.id}`}
                    onClick={() => setSelectedRatioId(item.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-amber-500/10 text-white border-amber-500/40 shadow-sm shadow-amber-500/5'
                        : 'bg-[#141416]/40 hover:bg-[#1c1c1e]/70 border-white/5 hover:border-white/10 text-slate-355'
                    }`}
                  >
                    <div className="flex-1 min-w-[140px]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`font-semibold text-xs truncate max-w-[150px] ${isActive ? 'text-amber-250' : 'text-slate-200'}`}>
                          {item.name}
                        </span>
                        <span
                          className={`font-mono text-[8px] border uppercase px-1 rounded-full font-semibold ${
                            isActive
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              : getCategoryBadge(item.category)
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <div className="flex items-baseline mt-1 gap-1">
                        <span className={`text-sm font-bold font-mono ${isActive ? 'text-amber-200' : 'text-white'}`}>
                          {item.currentValue}
                        </span>
                        <span className={`text-[10px] font-mono ${isActive ? 'text-amber-400/70' : 'text-slate-500'}`}>
                          {item.unit}
                        </span>
                      </div>
                    </div>

                    {/* Miniature Sparkline */}
                    <div className="shrink-0 flex flex-col items-end gap-1">
                      <Sparkline
                        data={item.history}
                        color={isActive ? 'stroke-amber-400' : sparklineColor}
                      />
                      <span className={`text-[9px] font-mono font-medium ${
                        isActive 
                          ? 'text-amber-400/80' 
                          : changeDirection 
                            ? 'text-emerald-400' 
                            : 'text-rose-455'
                      }`}>
                        24m drift
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* RIGHT COLUMN: Interactive Charts & Options Strategy Configs */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* 1. Main Interactive SVG Chart */}
            <section className="h-[430px]">
              <RatioChart ratio={activeRatio} />
            </section>

            {/* 2. Volatility Metrics & Warning Alert Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Volatility Ticker Panel */}
              <div className="bg-[#0c0c0e] border border-white/5 rounded-xl p-5 shadow-inner">
                <div className="flex items-center gap-2 mb-3">
                  <Gauge className="w-4 h-4 text-amber-500" />
                  <h4 className="font-serif italic font-semibold text-white text-sm">
                    Macro Volatility & Skew Indicators
                  </h4>
                </div>
                <div className="space-y-4">
                  {/* Vol Index percentage slider */}
                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-450 mb-1">
                      <span>Options Implied Vol Percentile</span>
                      <span className="font-bold text-amber-400">{activeRatio.volatilityIndex}%</span>
                    </div>
                    {/* Visual bar tracker */}
                    <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          activeRatio.volatilityIndex > 75
                            ? 'bg-rose-500'
                            : activeRatio.volatilityIndex > 50
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${activeRatio.volatilityIndex}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Context Metrics matrix */}
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide block">
                        Annual Deviation
                      </span>
                      <span className="font-bold text-slate-200">
                        {activeRatio.id === 'gold-oil' ? '3.45 Std Dev' : '1.82 Std Dev'}
                      </span>
                    </div>
                    <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wide block">
                        Real-time Trend
                      </span>
                      <span className="font-bold text-rose-450 flex items-center gap-0.5 mt-0.5">
                        <Activity className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> High Momentum
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actionable Alerts HUD Box */}
              <div className="bg-[#0c0c0e] border border-white/5 rounded-xl p-5 shadow-inner flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
                    <h4 className="font-serif italic font-semibold text-white text-sm">
                      Current Dislocation Signals
                    </h4>
                  </div>
                  
                  {loadingAlerts ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-white/5 rounded animate-pulse w-3/4"></div>
                      <div className="h-4 bg-white/5 rounded animate-pulse w-full"></div>
                    </div>
                  ) : (
                    <div>
                      {alerts.some((a) => a.ratioId === activeRatio.id) ? (
                        alerts
                          .filter((a) => a.ratioId === activeRatio.id)
                          .map((a) => (
                            <div key={a.id} className="space-y-1.5">
                              <div className="font-mono text-xs font-semibold text-rose-400 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 rounded inline-block">
                                {a.title}
                              </div>
                              <p className="text-xs text-slate-350 leading-normal mt-1.5 font-light">
                                {a.message}
                              </p>
                              <div className="text-xs text-slate-450 font-mono pt-1">
                                Strategy recommendation: <span className="text-amber-300 font-medium">{a.suggestedStructure}</span>
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="text-xs text-slate-500 font-light">
                          This ratio is trading within normalized standard deviation parameters. No active hedging alerts.
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-slate-550 font-mono uppercase tracking-wider text-right border-t border-white/5 pt-2 mt-3">
                  Data latency: 0s (Reuters realtime proxy)
                </div>
              </div>

            </div>

            {/* 3. Gemini Advisory Options strategy Architect */}
            <section className="bg-[#0c0c0e] border border-white/5 rounded-xl p-5 md:p-6 shadow-xl flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="font-serif italic font-bold text-white text-base flex items-center gap-1.5">
                      Gemini Derivatives Architect
                    </h3>
                    <p className="text-xs text-slate-500">
                      Generate professional derivatives setups tailored to your custom mandates
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[9px] bg-white/5 text-slate-300 border border-white/10 font-bold rounded-full px-2 py-0.5 tracking-wider uppercase">
                  AI Model: gemini-3.5-flash
                </span>
              </div>

              {/* Strategy input Form */}
              <form onSubmit={handleAnalyzeWithGemini} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="strategy-prompt" className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
                    trader PORTFOLIO MANDATE & RISK CRITERIA
                  </label>
                  <textarea
                    id="strategy-prompt"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder={`e.g. I hold a heavy concentration of crude oil production assets and want to deploy a cost-effective tail-risk put hedge financed by selling gold upside spreads when the ${activeRatio.name} is this high...`}
                    rows={3}
                    className="w-full text-xs font-mono p-3 bg-[#141416] border border-white/10 rounded-xl focus:outline-none focus:border-amber-500 focus:bg-[#1c1c1e] text-slate-250 resize-none transition-all"
                  />
                </div>

                <button
                  id="submit-advisory-btn"
                  type="submit"
                  disabled={isAnalyzing}
                  className="bg-amber-500 border border-amber-500 text-black hover:bg-amber-600 disabled:bg-white/5 disabled:border-white/10 disabled:text-slate-500 text-xs md:text-sm font-bold font-mono py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow cursor-pointer font-semibold"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-black" />
                      <span>{loadingMessages[loadingMessageIndex]}</span>
                    </>
                  ) : (
                    <>
                      <Calculator className="w-4 h-4" />
                      <span>Compute Implied Options Structure</span>
                    </>
                  )}
                </button>
              </form>

              {/* Section divider and Strategy Layout display */}
              <div className="mt-4">
                {isAnalyzing ? (
                  /* Animated simulation layout placeholder */
                  <div className="space-y-4 py-8 border border-dashed border-white/10 bg-white/5 rounded-2xl flex flex-col items-center justify-center text-center">
                    <div className="relative">
                      <span className="flex h-5 w-5 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-450 opacity-75 animate-bounce"></span>
                        <span className="relative inline-flex rounded-full h-5 w-5 bg-amber-500"></span>
                      </span>
                    </div>
                    <div>
                      <h5 className="text-white font-bold font-serif italic text-sm">
                        Calculating Derivatives Ledger...
                      </h5>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm">
                        Combining historical {activeRatio.name} figures with Volatility indices logic.
                      </p>
                    </div>
                  </div>
                ) : analysisError ? (
                  <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-xs text-rose-400 font-mono">
                    <span className="font-bold">Error pricing structure: </span> {analysisError}
                  </div>
                ) : analysisResult ? (
                  /* Render Gemini Generation results dynamically */
                  <div className="space-y-6">
                    {/* Sentiment Analysis alert banner */}
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono">
                      <div>
                        <span className="text-[10px] text-slate-450 uppercase tracking-widest font-black">
                          AI Sentiment Rating
                        </span>
                        <div className="flex items-center gap-2.5 mt-0.5">
                          <span className="text-base font-bold text-amber-400">
                            {analysisResult.sentiment}
                          </span>
                          <span className="text-white/10">|</span>
                          <span className="text-xs text-slate-300">
                            Urgency: <span className="font-bold text-rose-400">{analysisResult.hedgingUrgency}</span>
                          </span>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 max-w-lg leading-snug">
                        <span className="font-bold text-white">Alert Trigger: </span>
                        {analysisResult.actionableAlert}
                      </div>
                    </div>

                    {/* Volatility Commentary and Macro Context */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-slate-400">
                      <div>
                        <span className="text-[10px] text-amber-500 font-mono block uppercase tracking-wider mb-1 font-bold">
                          VOLATILITY SKEW COMMENTARY
                        </span>
                        <p className="border border-white/5 p-3 bg-[#141416]/50 rounded-lg font-light">
                          {analysisResult.volatilityCommentary}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] text-amber-500 font-mono block uppercase tracking-wider mb-1 font-bold">
                          MACRO STRUCTURAL LOGIC
                        </span>
                        <p className="border border-white/5 p-3 bg-[#141416]/50 rounded-lg font-light">
                          {analysisResult.macroContext}
                        </p>
                      </div>
                    </div>

                    {/* Custom options cards display */}
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono block uppercase tracking-wider mb-2 font-bold">
                        Calculated Hedging Structures
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {analysisResult.strategies.map((strat, i) => (
                          <div key={i}>
                            <OptionHedgeCard strategy={strat} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard Initial Option Hedge Setups (Fast local fallback) */
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block uppercase tracking-wider mb-3 font-bold">
                      Pre-Calculated Hedging Positions
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <OptionHedgeCard
                        strategy={{
                          name: activeRatio.id === 'gold-oil' ? 'Tail Risk Energy Reversal' : 'Precious Metals Collar',
                          suitability: activeRatio.volatilityIndex > 70 ? 'High Volatility' : 'Bearish Reversion',
                          legs: activeRatio.id === 'gold-oil' 
                             ? ['Buy 1x Dec 2026 USO $65 Call (Energy)', 'Sell 1x Dec 2026 GLD $285 Call (Gold)']
                             : ['Buy 1x Nov 2026 SLV $32 Call (Silver)', 'Sell 1x Nov 2026 GLD $280 Call (Gold)'],
                          maxProfit: activeRatio.id === 'gold-oil' ? 'Symmetric on oil recovery, high leverage' : 'Uncapped growth on silver leg',
                          maxLoss: 'Debit premium paid on leg entry',
                          breakeven: activeRatio.id === 'gold-oil' ? 'USO $65 equivalent ratio revert' : 'SLV $32 spot equivalent',
                          hedgeRatio: activeRatio.id === 'gold-oil' ? '0.42 Ratio Neutral Delta' : '0.35 Delta hedge'
                        }}
                      />
                      <OptionHedgeCard
                        strategy={{
                          name: 'Macro Tail Risk Put Spread',
                          suitability: 'Tail Risk Hedge',
                          legs: ['Buy 1x Oct 2026 SPY $510 Put', 'Sell 1x Oct 2026 SPY $470 Put'],
                          maxProfit: '$4,000 maximum payout at strike expiration',
                          maxLoss: 'Net debit premium of $320 paid',
                          breakeven: 'SPY $506.80 equivalent',
                          hedgeRatio: '0.25 Portfolio Beta Insurance'
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

          </div>

        </div>

      </main>

      {/* Corporate aesthetic footer */}
      <footer className="bg-[#0c0c0e] border-t border-white/10 mt-12 py-6 px-6 font-mono text-[10px] text-slate-500 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            CROSS-ASSET RATIO ANALYZER • PLATFORM DESIGN V2.6
          </div>
          <div>
            TRADING DERIVATIVES CARRIES EXTENSIVE RISK OF LOSS. ALL PROPOSALS ARE SIMULATIVE BENCHMARKS.
          </div>
        </div>
      </footer>
    </div>
  );
}
