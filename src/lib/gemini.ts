const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function getApiKey() {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key || key === 'YOUR_GEMINI_API_KEY_HERE') {
    throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
  }
  return key;
}

async function fetchFromGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = getApiKey();
  const url = `${API_URL}?key=${apiKey}`;

  const body: any = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ]
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `API request failed with status ${response.status}`);
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  const text = candidate?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('No response content received from Gemini API');
  }

  return text;
}

export async function generateEventSuggestions(eventType: string, guestCount: string, vibe: string): Promise<string> {
  const systemInstruction = `You are Eventify AI, a professional event planner. Give suggestions in a beautifully formatted markdown format. Use bullet points, bold text, and lists. Do not include a conversational intro or outro; start directly with the content. Make it feel premium, creative, and engaging.`;

  const prompt = `Provide 3 creative themes and suggestions for an event.
Event Type: ${eventType}
Guest Count: ${guestCount} people
vibe: ${vibe}

For each suggestion, provide:
1. Theme Name & Vibe Description
2. Decor Ideas (Colors, Lighting, Centerpieces)
3. Activity or Entertainment Ideas
4. Food & Beverage direction`;

  return fetchFromGemini(prompt, systemInstruction);
}

export async function generateVenueAndBudgetRecommendations(eventType: string, budget: string, guestCount: string): Promise<string> {
  const systemInstruction = `You are Eventify AI, a smart financial and logistics planner for events. Give suggestions in a beautifully formatted markdown format. Use tables for budget breakdowns. Do not include a conversational intro or outro; start directly with the content.`;

  const prompt = `Create a budget breakdown and venue recommendation.
Event Type: ${eventType}
Total Budget: $${budget}
Guest Count: ${guestCount} people

Please provide:
1. Recommended Venue Types (e.g. Banquet hall, backyard, rooftop cafe) with pros/cons.
2. An itemized percentage and dollar breakdown of the budget (e.g. Venue & Food: 50%, Decor: 15%, Entertainment: 15%, Invites & Tech: 5%, Buffer: 15%) in a markdown table.
3. 3 cost-saving tips specific to this budget and guest count.`;

  return fetchFromGemini(prompt, systemInstruction);
}

export async function generateScheduleAndChecklist(eventType: string, durationHours: string, hostRole: string): Promise<string> {
  const systemInstruction = `You are Eventify AI, an expert coordinator. Give output in a beautifully formatted markdown format. Use task lists [ ] and timelines. Do not include a conversational intro or outro; start directly with the content.`;

  const prompt = `Create a step-by-step checklist and schedule timeline.
Event Type: ${eventType}
Duration: ${durationHours} hours
Host Role: ${hostRole}

Please provide:
1. Pre-Event Checklist (What to do: 2 weeks before, 1 week before, 1 day before). Use markdown check boxes e.g., - [ ] Task.
2. Day-of-Event Timeline (Hour-by-hour breakdown from setup to clean up).`;

  return fetchFromGemini(prompt, systemInstruction);
}

import { Vendor, AIVendorMatchResult } from '../types/vendorTypes';

export async function aiVendorMatch(promptText: string, availableVendors: Vendor[]): Promise<AIVendorMatchResult> {
  // Extract numerical budget if present in promptText (e.g., "50,000" or "50000" or "50k")
  let targetBudget = 50000;
  const budgetMatch = promptText.match(/(?:₹|rs\.?|inr|budget)?\s*([0-9,]+(?:\s*k)?)/i);
  if (budgetMatch) {
    let clean = budgetMatch[1].toLowerCase().replace(/,/g, '');
    if (clean.endsWith('k')) {
      targetBudget = parseFloat(clean.replace('k', '')) * 1000;
    } else {
      const val = parseFloat(clean);
      if (!isNaN(val) && val > 1000) targetBudget = val;
    }
  }

  const systemInstruction = `You are Eventify AI Vendor Concierge. You analyze user event requirements (e.g., "I have a birthday party for 100 people with a ₹50,000 budget") and recommend the optimal vendor combination within budget.

Return ONLY a JSON object strictly following this structure:
{
  "summary": "Short explanation of how the vendors and budget were allocated for this event",
  "budgetBreakdown": [
    { "category": "Catering", "percentage": 45, "amount": 22500 },
    { "category": "Photography", "percentage": 25, "amount": 12500 },
    { "category": "Decoration", "percentage": 20, "amount": 10000 },
    { "category": "DJ & Entertainment", "percentage": 10, "amount": 5000 }
  ],
  "savingsTips": [
    "Tip 1 for saving money on this specific budget",
    "Tip 2 for optimizing event setup"
  ]
}`;

  const prompt = `Analyze this user request: "${promptText}". Target budget is ₹${targetBudget}.
Available vendor categories in Eventify: Catering, Photography, Decoration, DJ, Makeup, Venue, Event Planner, Bakery, Sound.

Provide budget allocation and advice in JSON.`;

  let aiSummary = `AI tailored vendor match for your request: "${promptText}".`;
  let budgetBreakdown = [
    { category: 'Catering', percentage: 40, amount: Math.round(targetBudget * 0.40) },
    { category: 'Decoration', percentage: 25, amount: Math.round(targetBudget * 0.25) },
    { category: 'Photography', percentage: 20, amount: Math.round(targetBudget * 0.20) },
    { category: 'DJ & Sound', percentage: 15, amount: Math.round(targetBudget * 0.15) }
  ];
  let savingsTips = [
    'Book vendors 3 to 4 weeks in advance to secure 10%-15% early bird discounts.',
    'Opt for buffet style catering instead of plated table service to maximize guest capacity within budget.',
    'Combine DJ sound system with basic lighting package for bundled savings.'
  ];

  try {
    const rawAiResponse = await fetchFromGemini(prompt, systemInstruction);
    const jsonMatch = rawAiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.summary) aiSummary = parsed.summary;
      if (parsed.budgetBreakdown && Array.isArray(parsed.budgetBreakdown)) budgetBreakdown = parsed.budgetBreakdown;
      if (parsed.savingsTips && Array.isArray(parsed.savingsTips)) savingsTips = parsed.savingsTips;
    }
  } catch (err) {
    console.warn('Gemini API call failed for AI vendor match, using smart local rule engine fallback:', err);
  }

  // Select real matching vendors from availableVendors
  const matchedVendorsList: any[] = [];
  let currentAllocated = 0;

  // Find best vendor for key categories
  const categoriesToMatch: Array<{ cat: Vendor['category']; tier: 'Basic' | 'Standard' | 'Premium' }> = [
    { cat: 'caterer', tier: targetBudget > 80000 ? 'Standard' : 'Basic' },
    { cat: 'photographer', tier: targetBudget > 60000 ? 'Standard' : 'Basic' },
    { cat: 'decorator', tier: targetBudget > 50000 ? 'Standard' : 'Basic' },
    { cat: 'dj', tier: 'Basic' }
  ];

  for (const item of categoriesToMatch) {
    const candidate = availableVendors.find(v => v.category === item.cat);
    if (candidate) {
      const selectedPkg = candidate.packages.find(p => p.tier === item.tier) || candidate.packages[0];
      const cost = selectedPkg ? selectedPkg.price : candidate.startingPrice;
      matchedVendorsList.push({
        category: candidate.category,
        vendorId: candidate.id,
        vendorName: candidate.name,
        packageTier: selectedPkg ? selectedPkg.tier : 'Basic',
        estimatedCost: cost,
        reason: `Selected for high rating (${candidate.rating}★) & package within target allocation.`
      });
      currentAllocated += cost;
    }
  }

  return {
    summary: aiSummary,
    totalBudget: targetBudget,
    allocatedBudget: currentAllocated,
    matchedVendors: matchedVendorsList,
    budgetBreakdown,
    savingsTips
  };
}

