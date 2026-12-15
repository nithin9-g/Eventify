import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, DollarSign, Clock, HelpCircle, Loader2, ArrowRight, PlusCircle } from 'lucide-react';
import { generateEventSuggestions, generateVenueAndBudgetRecommendations, generateScheduleAndChecklist } from '../lib/gemini';
import { isAmplifyConfigured } from '../lib/amplifyClient';

type TabType = 'suggestions' | 'budget' | 'schedule';

export default function AIAssistantPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('suggestions');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Form states
  const [eventType, setEventType] = useState('Birthday Party');
  const [guestCount, setGuestCount] = useState('50');
  const [vibe, setVibe] = useState('Cozy and Modern');
  const [budget, setBudget] = useState('5000');
  const [duration, setDuration] = useState('4');
  const [role, setRole] = useState('Host');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult('');

    try {
      let aiResponse = '';
      if (activeTab === 'suggestions') {
        aiResponse = await generateEventSuggestions(eventType, guestCount, vibe);
      } else if (activeTab === 'budget') {
        aiResponse = await generateVenueAndBudgetRecommendations(eventType, budget, guestCount);
      } else if (activeTab === 'schedule') {
        aiResponse = await generateScheduleAndChecklist(eventType, duration, role);
      }
      setResult(aiResponse);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while generating suggestions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse markdown into neat Tailwind elements
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');
    let insideTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];

    const elements: React.ReactNode[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Table parsing
      if (line.startsWith('|')) {
        if (!insideTable) {
          insideTable = true;
          tableHeaders = line
            .split('|')
            .map((s) => s.trim())
            .filter((s) => s);
          continue;
        } else if (line.includes('---')) {
          // Separator line, ignore
          continue;
        } else {
          const cells = line
            .split('|')
            .map((s) => s.trim())
            .filter((s) => s !== undefined); // Keep empty cells but ignore edge splits
          // Handle trailing/leading split issues
          if (line.endsWith('|')) cells.pop();
          if (line.startsWith('|')) cells.shift();
          
          tableRows.push(cells);
          continue;
        }
      } else if (insideTable) {
        // Table ended
        insideTable = false;
        elements.push(
          <div key={`table-${i}`} className="overflow-x-auto my-6 shadow-sm border border-gray-100 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
              <thead className="bg-gray-50">
                <tr>
                  {tableHeaders.map((h, idx) => (
                    <th key={idx} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-6 py-4 text-sm text-gray-700 font-medium whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableHeaders = [];
        tableRows = [];
      }

      // Headers
      if (line.startsWith('###')) {
        elements.push(
          <h3 key={i} className="text-lg font-bold text-gray-800 mt-6 mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
            {line.replace('###', '').trim()}
          </h3>
        );
      } else if (line.startsWith('##')) {
        elements.push(
          <h2 key={i} className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-purple-800 bg-clip-text text-transparent mt-8 mb-4 border-b border-gray-100 pb-2">
            {line.replace('##', '').trim()}
          </h2>
        );
      } else if (line.startsWith('#')) {
        elements.push(
          <h1 key={i} className="text-2xl font-extrabold text-indigo-950 mt-10 mb-4">
            {line.replace('#', '').trim()}
          </h1>
        );
      } 
      // Checkboxes (- [ ] or - [x])
      else if (line.startsWith('- [ ]') || line.startsWith('- [x]')) {
        const isChecked = line.startsWith('- [x]');
        const text = line.substring(5).trim();
        elements.push(
          <div key={i} className="flex items-start gap-3 my-2 pl-2">
            <input
              type="checkbox"
              checked={isChecked}
              readOnly
              className="mt-1 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-default"
            />
            <span className={`text-sm text-gray-700 ${isChecked ? 'line-through text-gray-400' : ''}`}>
              {text}
            </span>
          </div>
        );
      }
      // Lists
      else if (line.startsWith('-') || line.startsWith('*')) {
        elements.push(
          <li key={i} className="text-sm text-gray-700 ml-6 my-1.5 list-disc list-outside">
            {line.substring(1).trim()}
          </li>
        );
      } else if (/^\d+\./.test(line)) {
        elements.push(
          <div key={i} className="text-sm text-gray-700 ml-4 my-2 flex gap-2">
            <span className="font-semibold text-indigo-600">{line.match(/^\d+\./)?.[0]}</span>
            <span>{line.replace(/^\d+\./, '').trim()}</span>
          </div>
        );
      }
      // Plain paragraphs
      else if (line) {
        // Simple bold processing **text** -> <strong>text</strong>
        const parts = line.split('**');
        const renderedLine = parts.map((part, index) => {
          if (index % 2 === 1) {
            return <strong key={index} className="font-semibold text-gray-900">{part}</strong>;
          }
          return part;
        });

        elements.push(
          <p key={i} className="text-sm text-gray-600 leading-relaxed my-3">
            {renderedLine}
          </p>
        );
      }
    }

    // Handle table if it was at the very end
    if (insideTable) {
      elements.push(
        <div key="table-end" className="overflow-x-auto my-6 shadow-sm border border-gray-100 rounded-lg">
          <table className="min-w-full divide-y divide-gray-200 bg-white">
            <thead className="bg-gray-50">
              <tr>
                {tableHeaders.map((h, idx) => (
                  <th key={idx} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {tableRows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-6 py-4 text-sm text-gray-700 font-medium whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return <div className="space-y-1">{elements}</div>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-10 text-center md:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-sm font-semibold mb-4 shadow-sm">
          <Sparkles className="h-4 w-4" />
          AI Event Assistant
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-900 via-purple-950 to-pink-900 bg-clip-text text-transparent">
          Plan Smart. Experience Seamless.
        </h1>
        <p className="mt-3 text-lg text-gray-600 max-w-2xl">
          Eventify AI helps you design creative themes, estimate itemized budgets, and layout schedules in seconds.
        </p>
      </div>

      {/* Tabs / Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-2 shadow-sm flex flex-col gap-1">
            <button
              onClick={() => { setActiveTab('suggestions'); setResult(''); setError(''); }}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-left text-sm font-medium transition-all duration-200 ${
                activeTab === 'suggestions'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-100'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Sparkles className="h-5 w-5" />
              <div>
                <p className="font-semibold">Event Suggestions</p>
                <p className="text-xs opacity-80 mt-0.5">Themes, decors & concepts</p>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab('budget'); setResult(''); setError(''); }}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-left text-sm font-medium transition-all duration-200 ${
                activeTab === 'budget'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-100'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <DollarSign className="h-5 w-5" />
              <div>
                <p className="font-semibold">Venue & Budget</p>
                <p className="text-xs opacity-80 mt-0.5">Cost breakdown & venue types</p>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab('schedule'); setResult(''); setError(''); }}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-left text-sm font-medium transition-all duration-200 ${
                activeTab === 'schedule'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-100'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Clock className="h-5 w-5" />
              <div>
                <p className="font-semibold">Schedule & Checklist</p>
                <p className="text-xs opacity-80 mt-0.5">Timeline & planning tasks</p>
              </div>
            </button>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-md font-bold text-gray-900 mb-4 flex items-center gap-2">
              Configuration
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="Birthday Party">Birthday Party</option>
                  <option value="Wedding Reception">Wedding Reception</option>
                  <option value="Corporate Seminar">Corporate Seminar</option>
                  <option value="Networking Mixer">Networking Mixer</option>
                  <option value="Family Reunion">Family Reunion</option>
                  <option value="Charity Gala">Charity Gala</option>
                  <option value="Dinner Party">Dinner Party</option>
                </select>
              </div>

              {activeTab === 'suggestions' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Guest Count
                    </label>
                    <input
                      type="number"
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="e.g. 50"
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Desired Vibe
                    </label>
                    <input
                      type="text"
                      value={vibe}
                      onChange={(e) => setVibe(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="e.g. Energetic & Neon, Cozy & Rustic"
                    />
                  </div>
                </>
              )}

              {activeTab === 'budget' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Budget ($ USD)
                    </label>
                    <input
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="e.g. 5000"
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Guest Count
                    </label>
                    <input
                      type="number"
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="e.g. 50"
                      min="1"
                    />
                  </div>
                </>
              )}

              {activeTab === 'schedule' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Duration (Hours)
                    </label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      placeholder="e.g. 4"
                      min="1"
                      max="24"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Your Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="Host">Host</option>
                      <option value="Event Coordinator">Event Coordinator</option>
                      <option value="Lead Decorator">Lead Decorator</option>
                    </select>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Suggestions
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm min-h-[460px] flex flex-col">
            {loading ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-8">
                <Loader2 className="h-10 w-10 text-indigo-500 animate-spin mb-4" />
                <h4 className="font-bold text-gray-900 text-lg">AI Assistant is thinking...</h4>
                <p className="text-sm text-gray-500 mt-1 max-w-sm">
                  We are organizing layout structures, budgeting estimates, and curated options tailored just for you.
                </p>
              </div>
            ) : error ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-red-100 rounded-2xl bg-red-50/20">
                <div className="h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-500 mb-4">
                  <HelpCircle className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-red-950 text-md">Configuration Required</h4>
                <p className="text-sm text-red-700/80 mt-2 max-w-md">
                  {error}
                </p>
                <div className="mt-4 px-4 py-2 bg-white rounded-lg border border-red-100 shadow-sm text-xs font-mono text-gray-500">
                  Add VITE_GEMINI_API_KEY=your_key to .env
                </div>
              </div>
            ) : result ? (
              <div className="flex-grow">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4 mb-6">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    AI Recommendation
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      <Sparkles className="h-3 w-3" />
                      {isAmplifyConfigured() ? 'AWS Lambda / Bedrock' : 'Gemini 2.5 Flash'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const normalizedType =
                          eventType.toLowerCase().includes('wedding')
                            ? 'Wedding'
                            : eventType.toLowerCase().includes('birthday')
                              ? 'Birthday'
                              : eventType.toLowerCase().includes('corporate')
                                ? 'Corporate'
                                : eventType.toLowerCase().includes('party')
                                  ? 'Casual Party'
                                  : 'Other';
                        navigate('/create-event', {
                          state: {
                            eventType: normalizedType,
                            prefillTitle: `${vibe ? vibe + ' ' : ''}${eventType}`,
                            prefillDescription: result.slice(0, 1200),
                          },
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Create Event with This Plan
                    </button>
                  </div>
                </div>
                <div className="prose max-w-none text-gray-700">
                  {renderMarkdown(result)}
                </div>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-8">
                <div className="h-14 w-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-5 shadow-inner">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h4 className="font-bold text-gray-900 text-lg">Your AI Creative Partner</h4>
                <p className="text-sm text-gray-500 mt-2 max-w-md">
                  Select a category on the left, customize your parameters, and press generate. Eventify will automatically lay out the framework for you!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
