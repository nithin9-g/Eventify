import React, { useState } from 'react';
import { Sparkles, Loader2, DollarSign, CheckCircle, PieChart, Lightbulb, ArrowRight } from 'lucide-react';
import { useVendor } from '../../context/VendorContext';
import { AIVendorMatchResult } from '../../types/vendorTypes';
import { useNavigate } from 'react-router-dom';

interface AIVendorMatcherProps {
  onSelectVendor?: (vendorId: string) => void;
}

export default function AIVendorMatcher({ onSelectVendor }: AIVendorMatcherProps) {
  const { matchVendorsWithAI, vendors } = useVendor();
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState('I have a birthday party for 100 people with a ₹50,000 budget in Mumbai');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIVendorMatchResult | null>(null);

  const presetPrompts = [
    'I have a birthday party for 100 people with a ₹50,000 budget in Mumbai',
    'Wedding reception for 300 guests with a ₹2,50,000 budget',
    'Intimate anniversary dinner for 30 people with ₹25,000 budget',
    'Corporate cocktail meet for 80 guests with a ₹1,20,000 budget'
  ];

  const handleMatch = async (textToUse?: string) => {
    const query = textToUse || prompt;
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await matchVendorsWithAI(query);
      setResult(res);
    } catch (err) {
      console.error('AI Matching error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden border border-indigo-700/50">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-6 w-6 text-white animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-white via-indigo-100 to-blue-200 bg-clip-text text-transparent">
              AI Vendor Matching Assistant
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/90 font-medium">
              Describe your event requirements in plain English & let AI match perfect vendors within your budget
            </p>
          </div>
        </div>

        {/* Input Box */}
        <div className="mt-5 space-y-3">
          <div className="relative flex items-center">
            <input
              type="text"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g. I have a birthday party for 100 people with a ₹50,000 budget..."
              onKeyDown={e => e.key === 'Enter' && handleMatch()}
              className="w-full pl-4 pr-36 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-indigo-200/60 text-sm sm:text-base font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white/15 transition-all shadow-inner"
            />
            <button
              onClick={() => handleMatch()}
              disabled={loading}
              className="absolute right-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Matching...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Match AI
                </>
              )}
            </button>
          </div>

          {/* Quick preset chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-indigo-300 font-semibold flex items-center gap-1">
              Try asking:
            </span>
            {presetPrompts.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setPrompt(preset);
                  handleMatch(preset);
                }}
                className="text-xs bg-white/10 hover:bg-white/20 border border-white/15 text-indigo-100 px-3 py-1.5 rounded-full transition-all text-left font-medium"
              >
                "{preset}"
              </button>
            ))}
          </div>
        </div>

        {/* Results Display */}
        {result && (
          <div className="mt-8 pt-6 border-t border-white/15 animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
            {/* Header summary */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-2 text-indigo-200">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  <span className="font-bold text-sm text-white">AI Analysis & Allocation</span>
                </div>
                <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold">
                  <div className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">
                    Target: ₹{result.totalBudget.toLocaleString()}
                  </div>
                  <div className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">
                    Allocated: ₹{result.allocatedBudget.toLocaleString()}
                  </div>
                </div>
              </div>
              <p className="text-sm text-indigo-100 leading-relaxed">{result.summary}</p>
            </div>

            {/* Budget Breakdown percentage grid */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-3 flex items-center gap-2">
                <PieChart className="h-4 w-4 text-indigo-400" />
                Recommended Budget Distribution
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {result.budgetBreakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white/5 border border-white/10 rounded-xl p-3 text-center space-y-1 hover:bg-white/10 transition-colors"
                  >
                    <div className="text-xs text-indigo-200 font-medium">{item.category}</div>
                    <div className="text-lg font-black text-white">₹{item.amount.toLocaleString()}</div>
                    <div className="text-[11px] text-emerald-400 font-semibold">{item.percentage}% of total</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Matched Vendors Cards */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-400" />
                Top Matched Vendor Recommendations
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.matchedVendors.map((mv, idx) => {
                  const fullVendor = vendors.find(v => v.id === mv.vendorId);
                  return (
                    <div
                      key={idx}
                      className="bg-white text-gray-900 rounded-2xl p-4 shadow-xl border border-white/20 flex flex-col justify-between hover:shadow-2xl transition-all"
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                              {mv.category}
                            </span>
                            <h4 className="text-base font-bold text-gray-900 mt-1">{mv.vendorName}</h4>
                          </div>
                          <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-xl">
                            ₹{mv.estimatedCost.toLocaleString()} ({mv.packageTier})
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed font-medium">{mv.reason}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <button
                          onClick={() => {
                            if (onSelectVendor) onSelectVendor(mv.vendorId);
                            else navigate(`/vendors/${mv.vendorId}`);
                          }}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                        >
                          View Vendor Profile
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        {fullVendor && (
                          <span className="text-[11px] text-gray-500 font-medium">
                            Rating: ⭐ {fullVendor.rating} ({fullVendor.reviewCount})
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Savings tips */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-amber-200 text-xs space-y-2">
              <div className="font-bold flex items-center gap-2 text-amber-300 text-sm">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                AI Smart Savings Tips
              </div>
              <ul className="list-disc list-inside space-y-1 text-amber-100/90 font-medium">
                {result.savingsTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
