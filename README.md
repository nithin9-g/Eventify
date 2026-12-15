# Eventify — AI-Powered Event Planning, Invitations & Vendor Marketplace

Eventify is an all-in-one web application built with **React, TypeScript, Tailwind CSS, Supabase, and AWS Amplify Gen 3** that helps event organizers plan memorable occasions, convert AI-generated plans into events in one click, send digital invitations, track RSVPs in real time, and discover and book event vendors from a single workspace.

- **Live Production URL:** https://eventify.amplify.app

---

## 💡 The Main Idea

Planning an event—whether a wedding, birthday party, or corporate gathering—usually forces hosts to juggle disconnected tools: spreadsheets for guest lists, separate apps for invitations and WhatsApp/email reminders, guesswork for vendor budgeting, and manual checklists for day-of logistics.

**Eventify brings the entire event lifecycle into one place:**
1. **1-Click AI Event Blueprint:** Generate custom themes, itemized budget tables, and hour-by-hour timelines using Google Gemini (`gemini-2.5-flash`), then click **"Create Event with This Plan"** to pre-fill a new event immediately—or use the AI Vendor Concierge to assemble a vendor package within your target budget.
2. **Invite & Track in Real Time:** Create events in a guided multi-step flow, send invitations via EmailJS, Gmail/Outlook/Yahoo web compose, or WhatsApp, and track guest RSVP confirmations live across devices via Supabase Realtime.
3. **Coordinate Vendors & Logistics:** Browse, filter, shortlist, and compare up to 4 vendors side by side, book packages, chat with vendors, check 16-day date-aware weather forecasts with rain/wind contingency alerts, export `.ics` / Google / Outlook calendar events, and generate event QR codes.

---

## ✨ Key Features

### Event & Guest Management
- **Multi-Step Event Builder** (`src/pages/CreateEventPage.tsx`): Guided creation for Weddings, Birthdays, Corporate events, and Casual Parties, with pre-fill support directly from the AI Assistant.
- **Real-Time RSVP Tracking** (`src/pages/RSVPPage.tsx`, `src/context/EventContext.tsx`): Dedicated shareable `/rsvp/:eventId/:guestId` links backed by Supabase Postgres and realtime `postgres_changes` subscriptions so host dashboards update immediately when guests respond.
- **Multi-Channel Invitations** (`src/lib/emailService.ts`, `src/components/ShareModal.tsx`): Direct email delivery via EmailJS with automatic browser fallbacks for Gmail, Outlook, Yahoo Mail, `mailto:`, and WhatsApp sharing.
- **Calendar & QR Utilities** (`src/lib/calendar.ts`, `src/components/QRCodeDisplay.tsx`): One-click Google Calendar, Outlook Calendar, `.ics` file download, and event QR code display.
- **Date-Aware Weather Forecast & Host Alerts** (`src/components/WeatherDisplay.tsx`): Geocoding and 16-day Open-Meteo daily forecasts matched to the event date, flagging rain or high-wind risks with a host contingency alert.

### AI Assistant & Vendor Concierge
- **AI Event Planner** (`src/pages/AIAssistantPage.tsx`, `src/lib/gemini.ts`): Powered by Google Gemini (`gemini-2.5-flash`) with Themes & Decor Ideas, Venue & Budget tables, and Pre-Event Checklists & Day-Of Timelines, plus one-click **"Create Event with This Plan"**.
- **AI Vendor Matcher** (`src/components/vendors/AIVendorMatcher.tsx`): Parses natural-language prompts (including target budgets) to propose an optimal mix of vendors and packages, with a built-in rule-based fallback.

### Vendor Marketplace, Security & Reliability
- **Browse, Shortlist & Compare** (`src/pages/VendorsPage.tsx`, `src/pages/VendorComparePage.tsx`): Filter vendors by category, city, budget, and rating, and compare up to 4 shortlisted vendors side by side.
- **Supabase Auth & Password Hygiene** (`src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`): Email/password auth with confirmation resend, password reset modal, real-time strength meter, and HaveIBeenPwned protection (see [`SECURITY_AUDIT_REPORT.md`](SECURITY_AUDIT_REPORT.md)).
- **Role / Env-Configured Admin Access** (`src/pages/AdminPage.tsx`): Supports Supabase `app_metadata.role === 'admin'` or optional environment-configured admin credentials without hardcoded passwords in UI code.
- **Global Error Boundary** (`src/components/ErrorBoundary.tsx`): Graceful recovery UI on unexpected runtime errors.

---

## 🏗️ Architecture & Tech Stack

```mermaid
flowchart LR
    U["Host / Guest Browser (React + Vite + Tailwind)"] --> AMP["AWS Amplify Gen 3 Hosting (amplify.jsonc + SPA Fallback)"]
    U --> SB["Supabase (Auth, Postgres, RLS, Realtime RSVPs)"]
    U --> GM["Google Gemini API (AI Planner & Vendor Matcher)"]
    U --> EJ["EmailJS / Web Compose (Invitations)"]
    U --> OM["Open-Meteo API (Geocoding & 16-Day Weather)"]
    U --> QR["QRServer API (Event QR Codes)"]
    U --> LS["Browser localStorage (Vendor Marketplace & Bookings State)"]
```

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS 3 |
| **Hosting & Delivery** | AWS Amplify Gen 3 (`amplify.jsonc`, managed HTTPS, WAF, SPA fallback) |
| **Database & Auth** | Supabase (`@supabase/supabase-js`) with Row-Level Security (RLS) & Realtime |
| **AI Integration** | Google Gemini API (`gemini-2.5-flash`) with local rule-engine fallback |
| **Routing & UI** | `react-router-dom` v6, `lucide-react`, `react-hot-toast` |
| **Email & Weather** | `@emailjs/browser`, Open-Meteo Geocoding & Forecast APIs |

---

## 📁 Project Structure

```text
Eventify/
├── amplify.jsonc               # AWS Amplify Gen 3 build & SPA fallback configuration
├── public/                     # Static assets (logo.png)
├── supabase/
│   └── migrations/             # SQL schemas & RLS policies for events and guests
├── src/
│   ├── components/
│   │   ├── vendors/            # AIVendorMatcher, VendorCard, Booking & Chat modals
│   │   ├── ErrorBoundary.tsx   # Global React error recovery UI
│   │   ├── GuestsList.tsx      # Guest management & status controls
│   │   ├── PaymentModal.tsx    # Ticket & gift contribution checkout UI
│   │   ├── QRCodeDisplay.tsx   # Event QR code generator
│   │   ├── SendEmailModal.tsx  # Invitation email composer
│   │   ├── ShareModal.tsx      # Link & social sharing modal
│   │   └── WeatherDisplay.tsx  # Date-aware Open-Meteo forecast & alerts
│   ├── context/
│   │   ├── EventContext.tsx    # Supabase event/guest state & realtime listener
│   │   └── VendorContext.tsx   # Vendor marketplace, shortlist, bookings & chat state
│   ├── data/
│   │   └── mockVendors.ts      # Seed vendor catalog and categories
│   ├── lib/
│   │   ├── calendar.ts         # Google, Outlook, and .ics calendar helpers
│   │   ├── emailService.ts     # EmailJS + webmail fallback senders
│   │   ├── gemini.ts           # Gemini API helpers & AI vendor matcher
│   │   └── supabase.ts         # Supabase client initialization
│   ├── pages/                  # Route pages (Home, Events, RSVP, AI, Vendors, Admin, Auth)
│   ├── types/                  # TypeScript interfaces for events and vendors
│   ├── App.tsx                 # Route configuration, ErrorBoundary & providers
│   └── main.tsx                # Application entry point
├── SECURITY_AUDIT_REPORT.md    # Password security & HaveIBeenPwned audit notes
├── package.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 24+ (or 18+ for local Vite dev) and **npm**
- A **Supabase** project (URL + Anon Key)
- A **Google Gemini API key** (for AI Assistant & AI Vendor Matcher)
- *(Optional)* An **EmailJS** account (Service ID, Template ID, Public Key)
- *(Optional, for deploying)* **AWS CLI v2** (`aws amplifygen3`) signed in via `aws login`

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/nithin9-g/Eventify.git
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

# Optional: enables demo/local admin login
VITE_ADMIN_EMAIL=your_admin_email
VITE_ADMIN_PASSWORD=your_admin_password
```

### 3. Set Up the Supabase Database
Apply the SQL migration files in `supabase/migrations/` to your Supabase project (via the Supabase CLI or SQL Editor) to create the `events` and `guests` tables and RLS policies, and ensure **Realtime** is enabled on the `guests` table.

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173`.

### 5. Build Locally
```bash
npm run build
npm run preview
```

### 6. Deploy with AWS Amplify Gen 3 CLI
```bash
aws login
aws amplifygen3 create --name eventify
# Upload environment variables to preview / production with:
# aws amplifygen3 var upload .env -e preview
aws amplifygen3 deploy
aws amplifygen3 deploy -e production
```

---

## 📌 Notes & Current Limitations

- **Vendor & Booking Persistence:** Vendor catalog data, shortlists, bookings, and vendor chat messages are seeded from `src/data/mockVendors.ts` and persisted in browser `localStorage` via `VendorContext`.
- **Payments UI:** `PaymentModal.tsx` demonstrates ticket/gift checkout flows using a simulated transaction confirmation (`EVT-TX-*`) rather than a live payment gateway.
- **Pre-existing Lint Warnings:** `npx eslint --quiet .` passes with 0 errors; running `npm run lint` (`--max-warnings 0`) reports pre-existing unused-import warnings in unmodified legacy vendor/admin UI files.
