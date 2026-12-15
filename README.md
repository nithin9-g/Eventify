# Eventify — AI-Powered Event Planning, Invitations & Vendor Marketplace

Eventify is a full-stack event planning web application built with **React, TypeScript, Tailwind CSS, AWS Amplify Gen 2, and Supabase** that helps event hosts plan occasions, generate AI event blueprints, send multi-channel invitations, track RSVPs in real time, and book vendors from one unified workspace.

---

## 💡 The Main Idea

Planning an event—whether a wedding, birthday party, or corporate gathering—usually forces hosts to juggle disconnected tools: spreadsheets for guest lists, separate apps for invitations and WhatsApp/email reminders, guesswork for vendor budgeting, and manual checklists for day-of logistics.

**Eventify brings the entire event lifecycle into one place:**
1. **1-Click AI Event Blueprint (`AWS Lambda` + `Amazon Bedrock` / `Gemini`):** Generate custom themes, itemized budget tables, and hour-by-hour timelines via a secure server-side Amplify Lambda resolver, then convert any AI plan directly into a pre-filled event with one click.
2. **Invite & Track in Real Time:** Create events in a guided multi-step flow, send invitations via EmailJS, Gmail/Outlook/Yahoo web compose, or WhatsApp, and track guest RSVP confirmations live across devices.
3. **Cloud-Synced Vendor Marketplace (`AWS AppSync` + `Amazon DynamoDB`):** Browse, filter, shortlist, and compare up to 4 vendors side by side, create bookings, chat with vendors with real-time DynamoDB persistence, check 16-day date-aware weather forecasts with rain/wind contingency alerts, export `.ics` / Google / Outlook calendar events, and generate event QR codes.

---

## ✨ Key Features

### AWS Amplify Gen 2 Cloud Backend
- **Serverless AI Orchestrator (`amplify/functions/ai-planner/`):** An AWS Lambda function wired to an AppSync custom query (`generateEventPlan`) that invokes **Amazon Bedrock** (`ConverseCommand`) or server-side Gemini (keeping API keys off the client), with a built-in deterministic fallback.
- **Persistent Vendor Bookings & Chat (`amplify/data/resource.ts`):** `VendorBooking` and `VendorChatMessage` DynamoDB tables exposed through AWS AppSync with real-time `observeQuery` subscriptions in `VendorContext.tsx` (with automatic `localStorage` fallback when running offline without `amplify_outputs.json`).
- **Amplify Hosting CI/CD (`amplify.yml`):** Automated two-phase backend (`ampx pipeline-deploy`) and frontend (`vite build`) deployment.

### Event & Guest Management
- **Multi-Step Event Builder** (`src/pages/CreateEventPage.tsx`): Guided creation for Weddings, Birthdays, Corporate events, and Casual Parties, with pre-fill support directly from the AI Assistant.
- **Real-Time RSVP Tracking** (`src/pages/RSVPPage.tsx`, `src/context/EventContext.tsx`): Dedicated shareable `/rsvp/:eventId/:guestId` links backed by Supabase Postgres and realtime `postgres_changes` subscriptions so host dashboards update immediately when guests respond.
- **Multi-Channel Invitations** (`src/lib/emailService.ts`, `src/components/ShareModal.tsx`): Direct email delivery via EmailJS with automatic browser fallbacks for Gmail, Outlook, Yahoo Mail, `mailto:`, and WhatsApp sharing.
- **Calendar & QR Utilities** (`src/lib/calendar.ts`, `src/components/QRCodeDisplay.tsx`): One-click Google Calendar, Outlook Calendar, `.ics` file download, and event QR code display.
- **Date-Aware Weather Forecast & Host Alerts** (`src/components/WeatherDisplay.tsx`): Geocoding and 16-day Open-Meteo daily forecasts matched to the event date, highlighting rain or high-wind risks with contingency alerts.

### AI Assistant & Vendor Concierge
- **AI Event Planner** (`src/pages/AIAssistantPage.tsx`, `src/lib/gemini.ts`): Generates Themes & Decor Ideas, Venue & Budget tables, and Pre-Event Checklists & Day-Of Timelines, with a **"Create Event with This Plan"** button to launch directly into event creation.
- **AI Vendor Matcher** (`src/components/vendors/AIVendorMatcher.tsx`): Parses natural-language prompts (including target budgets) to propose an optimal mix of vendors and packages.

### Authentication, Security & Reliability
- **Supabase Authentication** (`src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`): Email/password authentication, email confirmation resend, password reset modal, real-time password strength indicator, and HaveIBeenPwned leaked-password protection (see [`SECURITY_AUDIT_REPORT.md`](SECURITY_AUDIT_REPORT.md)).
- **Role-Based / Env-Configured Admin Access** (`src/pages/AdminPage.tsx`): No hardcoded credentials in client UI; supports Supabase `app_metadata.role === 'admin'` or optional environment-configured admin credentials.
- **Global Error Boundary** (`src/components/ErrorBoundary.tsx`): Graceful recovery UI on unexpected runtime errors.

---

## 🏗️ Architecture & Tech Stack

```mermaid
flowchart LR
    U["Host / Guest Browser (React + Vite + Tailwind)"] --> AMP["AWS Amplify Hosting (Public URL & SPA Routing)"]
    U --> AS["AWS AppSync GraphQL (Amplify Data)"]
    AS --> DDB["Amazon DynamoDB (VendorBooking & VendorChatMessage)"]
    AS --> LMB["AWS Lambda (ai-planner)"]
    LMB --> BR["Amazon Bedrock / Server-Side Gemini"]
    U --> SB["Supabase (Auth, Postgres Events/Guests, RLS, Realtime)"]
    U --> EJ["EmailJS / Web Compose (Invitations)"]
    U --> OM["Open-Meteo API (Geocoding & 16-Day Weather)"]
```

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS 3 |
| **Cloud Hosting & Backend** | AWS Amplify Gen 2, AWS AppSync, Amazon DynamoDB, AWS Lambda, Amazon Bedrock |
| **Events, Auth & RSVPs** | Supabase (`@supabase/supabase-js`) with Row-Level Security (RLS) & Realtime |
| **Routing & UI** | `react-router-dom` v6, `lucide-react`, `react-hot-toast` |
| **Email & Weather** | `@emailjs/browser`, Open-Meteo Geocoding & Forecast APIs |

---

## 📁 Project Structure

```text
Eventify/
├── amplify/
│   ├── backend.ts                      # Defines Amplify backend & Bedrock IAM policy
│   ├── tsconfig.json                   # TypeScript config for Amplify backend
│   ├── data/
│   │   └── resource.ts                 # AppSync/DynamoDB schema & AI query resolver
│   └── functions/
│       └── ai-planner/                 # AWS Lambda AI planner (Bedrock -> Gemini -> Fallback)
├── amplify.yml                         # Amplify Gen 2 backend + frontend CI/CD buildspec
├── public/                             # Static assets (logo.png)
├── supabase/
│   └── migrations/                     # SQL schemas & RLS policies for events and guests
├── src/
│   ├── components/
│   │   ├── vendors/                    # AIVendorMatcher, VendorCard, Booking & Chat modals
│   │   ├── ErrorBoundary.tsx           # Global React error recovery UI
│   │   ├── GuestsList.tsx              # Guest management & status controls
│   │   ├── PaymentModal.tsx            # Ticket & gift contribution checkout UI
│   │   ├── QRCodeDisplay.tsx           # Event QR code generator
│   │   ├── SendEmailModal.tsx          # Invitation email composer
│   │   ├── ShareModal.tsx              # Link & social sharing modal
│   │   └── WeatherDisplay.tsx          # Date-aware Open-Meteo forecast & alerts
│   ├── context/
│   │   ├── EventContext.tsx            # Supabase event/guest state & realtime listener
│   │   └── VendorContext.tsx           # Amplify DynamoDB + localStorage vendor state
│   ├── data/
│   │   └── mockVendors.ts              # Seed vendor catalog and categories
│   ├── lib/
│   │   ├── amplifyClient.ts            # Dynamic Amplify outputs loader & Data client
│   │   ├── calendar.ts                 # Google, Outlook, and .ics calendar helpers
│   │   ├── emailService.ts             # EmailJS + webmail fallback senders
│   │   ├── gemini.ts                   # Amplify Lambda AI client + browser fallback
│   │   └── supabase.ts                 # Supabase client initialization
│   ├── pages/                          # Route pages (Home, Events, RSVP, AI, Vendors, Admin, Auth)
│   └── types/                          # TypeScript interfaces for events and vendors
├── SECURITY_AUDIT_REPORT.md            # Password security & HaveIBeenPwned audit notes
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**
- A **Supabase** project (URL + Anon Key)
- An **AWS account** (for deploying Amplify Gen 2 + Hosting)
- *(Optional)* A **Google Gemini API key** and/or **Amazon Bedrock** model access (`amazon.nova-lite-v1:0`)
- *(Optional)* An **EmailJS** account (Service ID, Template ID, Public Key)

### 1. Clone & Install Dependencies
```bash
git clone <your-repository-url>
cd Eventify
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_google_gemini_api_key

# Optional: enables direct in-app EmailJS delivery
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key

# Optional: enables local/demo admin login
VITE_ADMIN_EMAIL=your_admin_email
VITE_ADMIN_PASSWORD=your_admin_password
```

### 3. Set Up the Supabase Database
Apply the SQL migration files in `supabase/migrations/` to your Supabase project (via the Supabase CLI or SQL Editor) to create the `events` and `guests` tables and RLS policies, and ensure **Realtime** is enabled on the `guests` table.

### 4. Run Locally
```bash
npm run dev
```
The frontend runs on `http://localhost:5173`. If `amplify_outputs.json` is not present locally, Eventify automatically falls back to `localStorage` for vendor bookings/chat and client-side Gemini (or the deterministic planner). To run with a live personal AWS cloud sandbox:
```bash
npx ampx sandbox
```

### 5. Deploy to AWS Amplify Hosting
1. Connect this GitHub repository in the **AWS Amplify Console** (`amplify.yml` is pre-configured to run `npx ampx pipeline-deploy` followed by `npm run build`).
2. Add the `VITE_*` environment variables (and optionally `GEMINI_API_KEY` / `BEDROCK_MODEL_ID`) in **Amplify → App settings → Environment variables**.
3. Ensure an SPA rewrite rule is configured in **Hosting → Rewrites and redirects**:
   - Source: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|ttf|map|json)$)([^.]+$)/>`
   - Target: `/index.html` (`200 Rewrite`)

### 6. Build Locally
```bash
npm run build
npm run preview
```

---

## 📌 Notes & Current Limitations

- **Payments UI:** `PaymentModal.tsx` demonstrates ticket/gift checkout flows using a simulated transaction confirmation (`EVT-TX-*`) rather than a live payment gateway.
- **Pre-existing Lint Warnings:** `npm run lint` (`eslint . --max-warnings 0`) may report unused import warnings in unmodified legacy vendor/admin UI files; `tsc` and `vite build` complete cleanly.
