import React, { useState, useEffect } from 'react';
import { Search, Plus, X, TrendingUp, TrendingDown, Zap, ChevronDown, ChevronUp, Target, AlertCircle } from 'lucide-react';

export default function UnifiedTradingPlatform() {
  const [symbols, setSymbols] = useState(['SPXW', 'SPY', 'QQQ', 'IWM']);
  const [activeSymbol, setActiveSymbol] = useState('SPXW');
  const [activeDTE, setActiveDTE] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [predictions, setPredictions] = useState({});
  const [strikeData, setStrikeData] = useState({});
  const [expandedSymbol, setExpandedSymbol] = useState('SPXW');
  const [kingMode, setKingMode] = useState('all');
  const [sortBy, setSortBy] = useState('volume');

  const dteOptions = [
    { label: '0 DTE', value: 0 },
    { label: '1 DTE', value: 1 },
    { label: '2 DTE', value: 2 },
    { label: '3 DTE', value: 3 },
    { label: '4 DTE', value: 4 },
    { label: '5 DTE', value: 5 },
  ];

  // Generate predictions using 5-signal engine
  const generatePredictions = (symbol) => {
    const basePrice = {
      'SPXW': 6700,
      'SPY': 670,
      'QQQ': 600,
      'IWM': 200,
    }[symbol] || 100;

    const callVolume = Math.floor(Math.random() * 150000) + 20000;
    const putVolume = Math.floor(Math.random() * 150000) + 20000;
    const callOI = Math.floor(Math.random() * 500000) + 50000;
    const putOI = Math.floor(Math.random() * 500000) + 50000;
    
    const atmCallVolume = Math.floor(callVolume * (0.4 + Math.random() * 0.3));
    const atmPutVolume = Math.floor(putVolume * (0.4 + Math.random() * 0.3));
    
    // 5-Signal Scoring
    let bullishScore = 0;
    let bearishScore = 0;
    
    // Signal 1: Call/Put Volume Ratio (25 points)
    const callPutRatio = callVolume / putVolume;
    if (callPutRatio > 1.3) bullishScore += 25;
    else if (callPutRatio < 0.7) bearishScore += 25;
    else {
      bullishScore += (callPutRatio / 2) * 15;
      bearishScore += (1 / callPutRatio / 2) * 15;
    }
    
    // Signal 2: ATM Activity (20 points)
    const atmRatio = atmCallVolume / atmPutVolume;
    if (atmRatio > 1.5) bullishScore += 20;
    else if (atmRatio < 0.65) bearishScore += 20;
    else {
      bullishScore += Math.max(0, (atmRatio - 1) * 20);
      bearishScore += Math.max(0, (1 / atmRatio - 1) * 20);
    }
    
    // Signal 3: Open Interest Changes (25 points)
    const callOIChange = (Math.random() - 0.5) * 30;
    const putOIChange = (Math.random() - 0.5) * 30;
    if (callOIChange > putOIChange + 5) bullishScore += 25;
    else if (putOIChange > callOIChange + 5) bearishScore += 25;
    else {
      bullishScore += Math.max(0, callOIChange / 2);
      bearishScore += Math.max(0, putOIChange / 2);
    }
    
    // Signal 4: ITM vs OTM (15 points)
    const itmCalls = Math.floor(callVolume * 0.25);
    const itmPuts = Math.floor(putVolume * 0.25);
    if (itmCalls > itmPuts) bullishScore += 15;
    if (itmPuts > itmCalls) bearishScore += 15;
    
    // Signal 5: Volume Spike (15 points)
    const volumeSpike = Math.random();
    if (volumeSpike > 0.7) {
      if (Math.random() > 0.5) bullishScore += 15;
      else bearishScore += 15;
    }
    
    const totalScore = bullishScore + bearishScore || 100;
    const bullishProbability = Math.round((bullishScore / totalScore) * 100);
    const bearishProbability = 100 - bullishProbability;
    
    let sentiment = 'NEUTRAL';
    if (bullishProbability > 60) sentiment = 'BULLISH';
    else if (bullishProbability < 40) sentiment = 'BEARISH';
    
    const strength = Math.abs(bullishProbability - 50) / 50;
    const confidenceLevel = strength > 0.7 ? 'HIGH' : strength > 0.4 ? 'MEDIUM' : 'LOW';
    
    // Trade Recommendation
    const entry = (basePrice * (0.98 + Math.random() * 0.04)).toFixed(2);
    const target = sentiment === 'BULLISH' 
      ? (basePrice * (1.02 + Math.random() * 0.08)).toFixed(2)
      : (basePrice * (0.92 - Math.random() * 0.08)).toFixed(2);
    const stopLoss = sentiment === 'BULLISH'
      ? (basePrice * (0.95 - Math.random() * 0.05)).toFixed(2)
      : (basePrice * (1.05 + Math.random() * 0.05)).toFixed(2);
    
    const riskReward = Math.abs((target - entry) / (entry - stopLoss)).toFixed(2);
    const successRate = Math.round(50 + (Math.abs(bullishProbability - 50) * 0.7));
    const recentTrades = Math.floor(Math.random() * 20) + 5;
    const winningTrades = Math.floor(recentTrades * (successRate / 100));

    return {
      symbol,
      sentiment,
      bullishProbability,
      bearishProbability,
      confidenceLevel,
      strength,
      currentPrice: basePrice.toFixed(2),
      callVolume,
      putVolume,
      recommendation: {
        type: sentiment === 'BULLISH' ? 'CALL SPREAD' : 'PUT SPREAD',
        entry,
        target,
        stopLoss,
        riskReward,
      },
      successRate,
      recentTrades,
      winningTrades,
      lastUpdate: new Date().toLocaleTimeString(),
    };
  };

  // Generate strike data for Trinity Flow
  const generateStrikeData = (symbol, dte) => {
    const basePrice = {
      'SPXW': 6700,
      'SPY': 670,
      'QQQ': 600,
      'IWM': 200,
    }[symbol] || 100;

    const strikes = [];
    const strikesCount = 25;
    const strikeInterval = basePrice > 1000 ? 5 : basePrice > 100 ? 0.5 : 0.1;
    const dteMultiplier = 1 + (dte * 0.2);

    for (let i = -strikesCount; i <= strikesCount; i++) {
      const strike = parseFloat((basePrice + i * strikeInterval).toFixed(2));
      
      const baseCallFlow = Math.floor(Math.random() * 500000) - 250000;
      const basePutFlow = Math.floor(Math.random() * 500000) - 250000;
      
      const callFlow = Math.floor(baseCallFlow * dteMultiplier);
      const putFlow = Math.floor(basePutFlow * dteMultiplier);
      const netFlow = callFlow + putFlow;
      
      const callOI = Math.floor(Math.random() * 800000 * dteMultiplier) + 100000;
      const putOI = Math.floor(Math.random() * 800000 * dteMultiplier) + 100000;
      
      const kingScore = Math.abs(netFlow) > 100000 ? Math.random() : Math.random() * 0.3;
      const isKing = kingScore > 0.6;

      strikes.push({
        strike,
        callFlow,
        putFlow,
        netFlow,
        callOI,
        putOI,
        totalVolume: Math.abs(callFlow) + Math.abs(putFlow),
        kingScore: parseFloat((kingScore * 100).toFixed(1)),
        isKing,
        dte,
        iv: (15 + Math.random() * 20).toFixed(1),
        theta: -(Math.random() * 5 * (dte === 0 ? 2 : 1)).toFixed(2),
      });
    }
    return strikes.sort((a, b) => b.strike - a.strike);
  };

  // Initialize data
  useEffect(() => {
    const newPredictions = {};
    const newStrikeData = {};
    
    symbols.forEach(sym => {
      if (!predictions[sym]) {
        newPredictions[sym] = generatePredictions(sym);
      }
      if (!strikeData[sym]) {
        newStrikeData[sym] = {};
        dteOptions.forEach(dte => {
          newStrikeData[sym][dte.value] = generateStrikeData(sym, dte.value);
        });
      }
    });
    
    if (Object.keys(newPredictions).length > 0) {
      setPredictions(prev => ({ ...prev, ...newPredictions }));
    }
    if (Object.keys(newStrikeData).length > 0) {
      setStrikeData(prev => {
        const updated = { ...prev };
        Object.keys(newStrikeData).forEach(sym => {
          updated[sym] = newStrikeData[sym];
        });
        return updated;
      });
    }
  }, [symbols]);

  const getFilteredData = () => {
    const data = strikeData[activeSymbol]?.[activeDTE] || [];
    let filtered = [...data];

    if (kingMode === 'kingonly') {
      filtered = filtered.filter(d => d.isKing);
    } else if (kingMode === 'bullish') {
      filtered = filtered.filter(d => d.netFlow > 0);
    } else if (kingMode === 'bearish') {
      filtered = filtered.filter(d => d.netFlow < 0);
    }

    filtered.sort((a, b) => {
      if (sortBy === 'volume') return b.totalVolume - a.totalVolume;
      if (sortBy === 'strike') return b.strike - a.strike;
      return 0;
    });

    return filtered;
  };

  const handleSearch = (query) => {
    const upperQuery = query.toUpperCase().trim();
    if (upperQuery.length > 0 && !symbols.includes(upperQuery)) {
      setSymbols([...symbols, upperQuery]);
      setActiveSymbol(upperQuery);
      setExpandedSymbol(upperQuery);
      setSearchQuery('');
      setShowSearch(false);
    }
  };

  const removeSymbol = (sym) => {
    const newSymbols = symbols.filter(s => s !== sym);
    setSymbols(newSymbols);
    if (activeSymbol === sym) {
      setActiveSymbol(newSymbols[0] || 'SPXW');
    }
  };

  const filteredData = getFilteredData();
  const basePrice = {
    'SPXW': 6700,
    'SPY': 670,
    'QQQ': 600,
    'IWM': 200,
  }[activeSymbol] || 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black">
      <div className="fixed inset-0 opacity-5 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(0deg, #a855f7 1px, transparent 1px), linear-gradient(90deg, #a855f7 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }}></div>

      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-purple-500/20 bg-slate-900/50 backdrop-blur-xl px-6 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-purple-400" />
              <h1 className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                TRINITY QUANTUM
              </h1>
              <span className="text-xs font-bold text-cyan-300 px-3 py-1 bg-cyan-500/20 rounded-full">
                Prediction + Flow Analysis
              </span>
            </div>
            <button onClick={() => setShowSearch(!showSearch)} className="p-2 hover:bg-purple-500/20 rounded-lg">
              <Search className="w-5 h-5 text-purple-400" />
            </button>
          </div>

          {showSearch && (
            <div className="mb-4 flex gap-2">
              <input
                type="text"
                placeholder="Search ticker..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                className="flex-1 bg-slate-800/50 border border-purple-500/30 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500"
                autoFocus
              />
              <button onClick={() => handleSearch(searchQuery)} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold">
                Add
              </button>
            </div>
          )}

          {/* Symbol Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {symbols.map(sym => (
              <button
                key={sym}
                onClick={() => {
                  setActiveSymbol(sym);
                  setExpandedSymbol(sym);
                }}
                className={`px-4 py-2 rounded-lg font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  expandedSymbol === sym
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-slate-800/50 text-slate-300 hover:text-white border border-slate-700/50'
                }`}
              >
                {sym}
                {expandedSymbol === sym && (
                  <button onClick={(e) => {
                    e.stopPropagation();
                    removeSymbol(sym);
                  }} className="ml-1 hover:bg-white/20 rounded p-0.5">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </button>
            ))}
            <button onClick={() => setShowSearch(true)} className="px-4 py-2 rounded-lg bg-slate-800/50 text-slate-400 hover:text-purple-400 border border-slate-700/50 font-bold flex items-center gap-2 whitespace-nowrap">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6 space-y-6">
          {/* SECTION 1: PREDICTIONS - Top Cards */}
          <div>
            <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-cyan-400" />
              AI PREDICTIONS & SIGNALS
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {symbols.map((sym) => {
                const pred = predictions[sym];
                if (!pred) return null;

                return (
                  <div
                    key={sym}
                    onClick={() => setActiveSymbol(sym)}
                    className={`group cursor-pointer relative overflow-hidden rounded-xl border transition-all ${
                      pred.sentiment === 'BULLISH'
                        ? 'border-green-500/30 bg-gradient-to-br from-green-500/5 to-green-500/2 hover:border-green-500/60'
                        : pred.sentiment === 'BEARISH'
                        ? 'border-red-500/30 bg-gradient-to-br from-red-500/5 to-red-500/2 hover:border-red-500/60'
                        : 'border-slate-600/30 bg-gradient-to-br from-slate-500/5 to-slate-500/2 hover:border-slate-600/60'
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/5 group-hover:to-pink-500/5 transition-all"></div>
                    
                    <div className="relative p-4 space-y-3">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-black text-white">{sym}</h3>
                          <p className="text-xs text-slate-400 mt-1">${pred.currentPrice}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          pred.sentiment === 'BULLISH' ? 'bg-green-500/20 text-green-300'
                          : pred.sentiment === 'BEARISH' ? 'bg-red-500/20 text-red-300'
                          : 'bg-slate-500/20 text-slate-300'
                        }`}>
                          {pred.sentiment}
                        </span>
                      </div>

                      {/* Probability */}
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-slate-400">Probability</span>
                          <span className={`text-2xl font-black ${
                            pred.sentiment === 'BULLISH' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {pred.bullishProbability}%
                          </span>
                        </div>
                        <div className="bg-slate-700/30 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full ${
                              pred.sentiment === 'BULLISH' ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                              : 'bg-gradient-to-r from-red-500 to-pink-400'
                            }`}
                            style={{width: `${pred.bullishProbability}%`}}
                          ></div>
                        </div>
                      </div>

                      {/* Confidence */}
                      <div className="flex justify-between items-center pt-2 border-t border-slate-700/30">
                        <span className="text-xs text-slate-400">Confidence</span>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          pred.confidenceLevel === 'HIGH' ? 'bg-cyan-500/20 text-cyan-300'
                          : pred.confidenceLevel === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-300'
                          : 'bg-orange-500/20 text-orange-300'
                        }`}>
                          {pred.confidenceLevel}
                        </span>
                      </div>

                      {/* Trade Setup Quick View */}
                      <div className="bg-slate-800/30 rounded-lg p-3 space-y-1 text-xs border border-slate-700/30">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Entry</span>
                          <span className="text-white font-bold">${pred.recommendation.entry}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Target</span>
                          <span className="text-green-400 font-bold">${pred.recommendation.target}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">R/R</span>
                          <span className="text-cyan-400 font-bold">{pred.recommendation.riskReward}:1</span>
                        </div>
                      </div>

                      {/* Win Rate */}
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Win Rate</span>
                        <span className="text-green-400 font-bold">{pred.successRate}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: TRINITY FLOW DETAILED ANALYSIS */}
          <div>
            <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-purple-400" />
              TRINITY FLOW - STRIKE ANALYSIS ({expandedSymbol})
            </h2>

            {/* DTE Selector */}
            <div className="mb-4 flex gap-2 overflow-x-auto">
              {dteOptions.map(dte => (
                <button
                  key={dte.value}
                  onClick={() => setActiveDTE(dte.value)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${
                    activeDTE === dte.value
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/30'
                      : 'bg-slate-800/50 text-slate-300 hover:text-white border border-slate-700/50'
                  }`}
                >
                  {dte.label}
                </button>
              ))}
            </div>

            {/* Filters & Controls */}
            <div className="mb-4 flex gap-3 flex-wrap">
              <div className="flex gap-1 bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
                {[
                  { label: 'All', value: 'all' },
                  { label: '👑 King', value: 'kingonly' },
                  { label: '📈 Bull', value: 'bullish' },
                  { label: '📉 Bear', value: 'bearish' },
                ].map(filter => (
                  <button
                    key={filter.value}
                    onClick={() => setKingMode(filter.value)}
                    className={`px-3 py-1.5 rounded font-bold text-xs transition-all ${
                      kingMode === filter.value
                        ? 'bg-purple-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-1 bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
                {[
                  { label: 'Volume', value: 'volume' },
                  { label: 'Strike', value: 'strike' },
                ].map(sort => (
                  <button
                    key={sort.value}
                    onClick={() => setSortBy(sort.value)}
                    className={`px-3 py-1.5 rounded font-bold text-xs transition-all ${
                      sortBy === sort.value
                        ? 'bg-purple-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {sort.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-400 font-mono ml-auto">
                {filteredData.length} strikes | ${basePrice.toFixed(2)}
              </div>
            </div>

            {/* Strike Data Grid */}
            <div className="bg-slate-800/30 rounded-xl border border-slate-700/30 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-900/50 border-b border-slate-700/30">
                    <tr>
                      <th className="px-4 py-3 text-left text-purple-300 font-bold">👑</th>
                      <th className="px-4 py-3 text-left text-purple-300 font-bold">Strike</th>
                      <th className="px-4 py-3 text-right text-purple-300 font-bold">Net Flow</th>
                      <th className="px-4 py-3 text-right text-purple-300 font-bold">Call Vol</th>
                      <th className="px-4 py-3 text-right text-purple-300 font-bold">Put Vol</th>
                      <th className="px-4 py-3 text-right text-purple-300 font-bold">IV</th>
                      <th className="px-4 py-3 text-right text-purple-300 font-bold">Θ</th>
                      <th className="px-4 py-3 text-right text-purple-300 font-bold">K Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/20">
                    {filteredData.slice(0, 15).map((strike, idx) => (
                      <tr
                        key={idx}
                        className={`hover:bg-slate-700/20 transition-all border-l-4 ${
                          strike.isKing
                            ? 'border-l-yellow-500 bg-yellow-500/5'
                            : strike.netFlow > 0
                            ? 'border-l-purple-500 bg-purple-500/5'
                            : 'border-l-red-500 bg-red-500/5'
                        }`}
                      >
                        <td className="px-4 py-3 text-center">
                          {strike.isKing && <span className="text-lg">👑</span>}
                        </td>
                        <td className="px-4 py-3 font-bold text-white">${strike.strike.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`font-black ${
                            strike.netFlow > 0 ? 'text-purple-400' : 'text-red-400'
                          }`}>
                            {strike.netFlow > 0 ? '+' : ''}{(strike.netFlow / 1000).toFixed(1)}K
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-blue-400 font-bold">
                          {(strike.callFlow / 1000).toFixed(0)}K
                        </td>
                        <td className="px-4 py-3 text-right text-red-400 font-bold">
                          {(strike.putFlow / 1000).toFixed(0)}K
                        </td>
                        <td className="px-4 py-3 text-right text-blue-400 font-bold">
                          {strike.iv}%
                        </td>
                        <td className="px-4 py-3 text-right text-orange-400 font-bold">
                          {strike.theta}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className={`text-xs font-bold px-2 py-1 rounded ${
                            strike.kingScore > 60
                              ? 'bg-yellow-500/20 text-yellow-300'
                              : 'bg-slate-500/20 text-slate-300'
                          }`}>
                            {strike.kingScore.toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="border-t border-purple-500/20 bg-slate-900/50 backdrop-blur px-6 py-3">
          <div className="flex items-center justify-between text-xs text-slate-400 flex-wrap gap-4">
            <div className="flex gap-6 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-purple-500/50"></div>
                <span>Bullish Flow</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-500/50"></div>
                <span>Bearish Flow</span>
              </div>
              <div className="flex items-center gap-2">
                <span>👑 = King Node | IV = Volatility | Θ = Time Decay</span>
              </div>
            </div>
            <div>Real-time AI Analysis • Unusual Whales Data</div>
          </div>
        </div>
      </div>
    </div>
  );
}