import {
  BedrockRuntimeClient,
  ConverseCommand,
} from '@aws-sdk/client-bedrock-runtime';

interface AIPlannerArgs {
  mode: string;
  eventType?: string | null;
  guestCount?: string | null;
  vibe?: string | null;
  budget?: string | null;
  durationHours?: string | null;
  hostRole?: string | null;
  promptText?: string | null;
}

interface AppSyncEvent {
  arguments: AIPlannerArgs;
}

const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
});

function buildPrompts(args: AIPlannerArgs): {
  systemInstruction: string;
  userPrompt: string;
} {
  const eventType = args.eventType || 'Celebration';
  const guestCount = args.guestCount || '50';
  const vibe = args.vibe || 'Modern and Welcoming';
  const budget = args.budget || '5000';
  const durationHours = args.durationHours || '4';
  const hostRole = args.hostRole || 'Host';

  switch (args.mode) {
    case 'suggestions':
      return {
        systemInstruction:
          'You are Eventify AI, a professional event planner. Give suggestions in beautifully formatted markdown with bullet points, bold text, and lists. Start directly with the content.',
        userPrompt: `Provide 3 creative themes and suggestions for an event.
Event Type: ${eventType}
Guest Count: ${guestCount} people
Vibe: ${vibe}

For each suggestion, provide:
1. Theme Name & Vibe Description
2. Decor Ideas (Colors, Lighting, Centerpieces)
3. Activity or Entertainment Ideas
4. Food & Beverage direction`,
      };

    case 'budget':
      return {
        systemInstruction:
          'You are Eventify AI, a smart financial and logistics planner for events. Use markdown tables for budget breakdowns. Start directly with the content.',
        userPrompt: `Create a budget breakdown and venue recommendation.
Event Type: ${eventType}
Total Budget: $${budget}
Guest Count: ${guestCount} people

Provide:
1. Recommended Venue Types with pros/cons.
2. An itemized percentage and dollar breakdown in a markdown table.
3. 3 cost-saving tips specific to this budget and guest count.`,
      };

    case 'schedule':
      return {
        systemInstruction:
          'You are Eventify AI, an expert event coordinator. Format output in markdown using task lists (- [ ]) and timelines. Start directly with the content.',
        userPrompt: `Create a step-by-step checklist and schedule timeline.
Event Type: ${eventType}
Duration: ${durationHours} hours
Host Role: ${hostRole}

Provide:
1. Pre-Event Checklist (2 weeks before, 1 week before, 1 day before) using - [ ] Task checkboxes.
2. Day-of-Event Timeline (hour-by-hour from setup to cleanup).`,
      };

    case 'vendorMatch':
      return {
        systemInstruction: `You are Eventify AI Vendor Concierge. Return ONLY a JSON object strictly matching:
{
  "summary": "Short explanation of how vendors and budget were allocated",
  "budgetBreakdown": [
    { "category": "Catering", "percentage": 45, "amount": 22500 }
  ],
  "savingsTips": ["Tip 1", "Tip 2"]
}`,
        userPrompt: `Analyze this request: "${args.promptText || ''}". Target budget is ₹${budget}.
Available vendor categories: Catering, Photography, Decoration, DJ, Makeup, Venue, Event Planner, Bakery, Sound.
Provide budget allocation and advice in valid JSON only.`,
      };

    default:
      throw new Error(`Unsupported AI planner mode: ${args.mode}`);
  }
}

async function callBedrock(
  systemInstruction: string,
  userPrompt: string
): Promise<string | null> {
  const modelId = process.env.BEDROCK_MODEL_ID || 'amazon.nova-lite-v1:0';
  try {
    const command = new ConverseCommand({
      modelId,
      system: [{ text: systemInstruction }],
      messages: [
        {
          role: 'user',
          content: [{ text: userPrompt }],
        },
      ],
      inferenceConfig: {
        maxTokens: 1400,
        temperature: 0.7,
      },
    });
    const response = await bedrockClient.send(command);
    const text = response.output?.message?.content?.[0]?.text;
    return text || null;
  } catch (err) {
    console.warn('Bedrock invocation unavailable, checking fallback:', err);
    return null;
  }
}

async function callGeminiServerSide(
  systemInstruction: string,
  userPrompt: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    return null;
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: userPrompt }] }],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    console.warn('Server-side Gemini call failed:', err);
    return null;
  }
}

function buildDeterministicFallback(args: AIPlannerArgs): string {
  const eventType = args.eventType || 'Event';
  const guests = args.guestCount || '50';
  const vibe = args.vibe || 'Modern';
  const budgetNum = Number(args.budget) || 5000;

  if (args.mode === 'vendorMatch') {
    return JSON.stringify({
      summary: `Balanced vendor allocation for "${args.promptText || eventType}" within ₹${budgetNum.toLocaleString()}.`,
      budgetBreakdown: [
        { category: 'Catering', percentage: 40, amount: Math.round(budgetNum * 0.4) },
        { category: 'Decoration', percentage: 25, amount: Math.round(budgetNum * 0.25) },
        { category: 'Photography', percentage: 20, amount: Math.round(budgetNum * 0.2) },
        { category: 'DJ & Sound', percentage: 15, amount: Math.round(budgetNum * 0.15) },
      ],
      savingsTips: [
        'Book bundled decor + lighting packages 3-4 weeks ahead for early-bird rates.',
        'Choose buffet dining over plated courses to maximize guest capacity on budget.',
      ],
    });
  }

  if (args.mode === 'budget') {
    return `### Venue & Budget Plan for ${eventType} (${guests} Guests)

**Recommended Venue Types:**
- **Boutique Banquet / Community Hall:** Best all-weather protection and built-in seating.
- **Rooftop Lounge / Garden Courtyard:** Ideal atmosphere; keep a tent backup for rain.

| Category | Allocation | Estimated Amount |
| :--- | :--- | :--- |
| Venue & Catering | 50% | $${Math.round(budgetNum * 0.5).toLocaleString()} |
| Decor & Lighting | 15% | $${Math.round(budgetNum * 0.15).toLocaleString()} |
| Entertainment & AV | 15% | $${Math.round(budgetNum * 0.15).toLocaleString()} |
| Photography & Invites | 10% | $${Math.round(budgetNum * 0.1).toLocaleString()} |
| Contingency Buffer | 10% | $${Math.round(budgetNum * 0.1).toLocaleString()} |

**Cost-Saving Tips:**
- Schedule on a Friday evening or Sunday afternoon for lower venue minimums.
- Use digital Eventify RSVPs and QR check-in to eliminate printed stationery costs.
- Keep a 10% contingency reserve for last-minute vendor add-ons.`;
  }

  if (args.mode === 'schedule') {
    return `### Pre-Event Checklist (${eventType})
- [ ] **2 Weeks Before:** Finalize guest list and send Eventify digital RSVP invitations.
- [ ] **1 Week Before:** Confirm headcount, menu, and load-in times with all booked vendors.
- [ ] **1 Day Before:** Check Eventify weather forecast, prepare backup tent/indoor plan if needed, and test QR check-in links.

### Day-of Timeline (${args.durationHours || '4'} Hours)
- **T-2:00:** Vendor arrival, stage/decor setup, and sound check.
- **T-0:30:** Host walkthrough and digital QR check-in station ready.
- **T+0:00:** Guest welcome & refreshments.
- **T+1:00:** Main program / dining service.
- **T+3:00:** Entertainment, photos, and closing remarks.
- **T+4:00:** Guest farewell and vendor teardown.`;
  }

  return `### 1. ${vibe} Signature ${eventType}
- **Vibe:** Warm, curated experience tailored for ${guests} guests.
- **Decor:** Layered ambient string lights, cohesive two-tone table runners, and minimal floral centerpieces.
- **Activities:** Interactive welcome photo wall with instant QR event gallery sharing.
- **Food & Drink:** Seasonal grazing station paired with two signature mocktails/cocktails.

### 2. Twilight Lounge Experience
- **Vibe:** Relaxed cocktail-style social layout encouraging mingling.
- **Decor:** Soft uplighting, acoustic corner backdrop, and personalized digital welcome signage.
- **Activities:** Curated playlist transitions and quick host toast spotlight.
- **Food & Drink:** Live interactive food counter with bite-sized appetizers.

### 3. Classic Celebration Showcase
- **Vibe:** Structured, high-energy gathering with clear milestone moments.
- **Decor:** Statement entrance arch, crisp table cards, and warm candlelight accents.
- **Activities:** Guided icebreaker or trivia round plus dedicated portrait hour.
- **Food & Drink:** Buffet dinner service with a centerpiece dessert bar.`;
}

export const handler = async (event: AppSyncEvent): Promise<string> => {
  const args = event.arguments;
  const { systemInstruction, userPrompt } = buildPrompts(args);

  const bedrockResult = await callBedrock(systemInstruction, userPrompt);
  if (bedrockResult) return bedrockResult;

  const geminiResult = await callGeminiServerSide(systemInstruction, userPrompt);
  if (geminiResult) return geminiResult;

  return buildDeterministicFallback(args);
};
