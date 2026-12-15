# Eventify — AI-Powered Event Planning, Invitations & Vendor Marketplace

Eventify is an all-in-one web application that helps event organizers plan memorable occasions, send digital invitations, track guest RSVPs in real time, get AI-powered planning and budget advice, and discover and book event vendors from a single workspace.

---

## 💡 The Main Idea

Planning an event—whether a wedding, birthday party, or corporate gathering—usually forces hosts to juggle disconnected tools: spreadsheets for guest lists, separate apps for invitations and WhatsApp/email reminders, guesswork for vendor budgeting, and manual checklists for day-of logistics.

**Eventify brings the entire event lifecycle into one place:**
1. **Plan Smarter with AI:** Generate custom themes, itemized budget breakdowns, and hour-by-hour timelines using Gemini AI, or let the AI Vendor Concierge recommend a vendor bundle that fits a target budget.
2. **Invite & Track in Real Time:** Create events in a guided multi-step flow, send invitations via EmailJS, Gmail/Outlook/Yahoo web compose, or WhatsApp, and track guest RSVP confirmations live across devices.
3. **Coordinate Vendors & Logistics:** Browse, filter, shortlist, and compare up to 4 vendors side by side, book packages, chat with vendors, check live destination weather forecasts, export `.ics` / Google / Outlook calendar events, and generate event QR codes.

---

## ✨ Key Features

### Event & Guest Management
- **Multi-Step Event Builder** (`src/pages/CreateEventPage.tsx`): Guided creation for Weddings, Birthdays, Corporate events, and Casual Parties.
- **Real-Time RSVP Tracking** (`src/pages/RSVPPage.tsx`, `src/context/EventContext.tsx`): Dedicated shareable `/rsvp/:eventId/:guestId` links backed by Supabase Postgres and realtime `postgres_changes` subscriptions so host dashboards update immediately when guests respond.
- **Multi-Channel Invitations** (`src/lib/emailService.ts`, `src/components/ShareModal.tsx`): Direct email delivery via EmailJS with automatic browser fallbacks for Gmail, Outlook, Yahoo Mail, `mailto:`, and WhatsApp sharing.
- **Calendar & QR Utilities** (`src/lib/calendar.ts`, `src/components/QRCodeDisplay.tsx`): One-click Google Calendar, Outlook Calendar, `.ics` file download, and event QR code display.
- **Live Weather Context** (`src/components/WeatherDisplay.tsx`): Geocoding and live weather conditions powered by the Open-Meteo API with graceful fallback handling.

### AI Assistant & Vendor Concierge
- **AI Event Planner** (`src/pages/AIAssistantPage.tsx`, `src/lib/gemini.ts`): Powered by Google Gemini (`gemini-2.5-flash`) with three specialized modes:
  - **Themes & Decor Ideas** tailored to event type, guest count, and vibe
  - **Venue & Budget Breakdown** rendered in structured tables with cost-saving tips
  - **Pre-Event Checklists & Day-Of Timelines**
- **AI Vendor Matcher** (`src/components/vendors/AIVendorMatcher.tsx`): Parses natural-language prompts (including target budgets) to propose an optimal mix of vendors and packages, with a built-in rule-based fallback if the AI request fails.

### Vendor Marketplace & Admin Control
- **Browse, Shortlist & Compare** (`src/pages/VendorsPage.tsx`, `src/pages/VendorComparePage.tsx`): Filter vendors by category, city, budget, and rating, and compare up to 4 shortlisted vendors side by side.
- **Bookings & Chat** (`src/pages/VendorBookingsPage.tsx`, `src/components/vendors/VendorChatModal.tsx`): Book vendor packages, track booking status, and message vendors.
- **Admin Dashboard** (`src/pages/AdminPage.tsx`): Manage vendor verification status, inspect bookings, and track platform commission metrics.

### Authentication & Password Security
- **Supabase Authentication** (`src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`): Email/password authentication with email confirmation resend, password reset modal, real-time password strength indicator, and HaveIBeenPwned leaked-password protection (see [`SECURITY_AUDIT_REPORT.md`](SECURITY_AUDIT_REPORT.md)).

---

## 🏗️ Architecture & Tech Stack

```mermaid
flowchart LR
    U["Host / Guest Browser (React + Vite + Tailwind)"] --> SB["Supabase (Auth, Postgres, RLS, Realtime)"]
    U --> GM["Google Gemini API (AI Planner & Vendor Matcher)"]
    U --> EJ["EmailJS / Web Compose (Invitations)"]
    U --> OM["Open-Meteo API (Geocoding & Weather)"]
    U --> QR["QRServer API (Event QR Codes)"]
    U --> LS["Browser localStorage (Vendor Marketplace & Bookings State)"]
```

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS 3 |
| **Routing & UI** | `react-router-dom` v6, `lucide-react`, `react-hot-toast` |
| **Database & Auth** | Supabase (`@supabase/supabase-js`) with Row-Level Security (RLS) & Realtime |
| **AI Integration** | Google Gemini API (`gemini-2.5-flash`) |
| **Email & Weather** | `@emailjs/browser`, Open-Meteo Geocoding & Forecast APIs |

---

## 📁 Project Structure

```text
Eventify/
├── public/                     # Static assets (logo.png)
├── supabase/
│   └── migrations/             # SQL schemas & RLS policies for events and guests
├── src/
│   ├── components/
│   │   ├── vendors/            # AIVendorMatcher, VendorCard, Booking & Chat modals
│   │   ├── GuestsList.tsx      # Guest management & status controls
│   │   ├── PaymentModal.tsx    # Ticket & gift contribution checkout UI
│   │   ├── QRCodeDisplay.tsx   # Event QR code generator
│   │   ├── SendEmailModal.tsx  # Invitation email composer
│   │   ├── ShareModal.tsx      # Link & social sharing modal
│   │   └── WeatherDisplay.tsx  # Live Open-Meteo weather card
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
│   ├── App.tsx                 # Route configuration & context providers
│   └── main.tsx                # Application entry point
├── SECURITY_AUDIT_REPORT.md    # Password security & HaveIBeenPwned audit notes
├── package.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**
- A **Supabase** project (URL + Anon Key)
- A **Google Gemini API key** (for AI Assistant & AI Vendor Matcher)
- *(Optional)* An **EmailJS** account (Service ID, Template ID, Public Key) — without it, invitations fall back to opening Gmail web compose.

### 1. Clone & Install Dependencies
```bash
git clone <your-repository-url>
cd Eventify
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root with the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_google_gemini_api_key

# Optional: enables direct in-app EmailJS delivery
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

### 3. Set Up the Supabase Database
Apply the SQL migration files in `supabase/migrations/` to your Supabase project (via the Supabase CLI or by running them in the Supabase SQL Editor) to create the `events` and `guests` tables and Row-Level Security (RLS) policies, and ensure **Realtime** is enabled on the `guests` table.

### 4. Run Locally
```bash
npm run dev
```
The app will start on the Vite development server (typically `http://localhost:5173`).

### 5. Build for Production
```bash
npm run build
npm run preview
```

---

## 📌 Notes & Current Limitations

- **Vendor & Booking Persistence:** Vendor catalog data, shortlists, bookings, and vendor chat messages are currently seeded from `src/data/mockVendors.ts` and persisted in browser `localStorage` via `VendorContext`.
- **Payments UI:** `PaymentModal.tsx` demonstrates ticket/gift checkout flows using a simulated transaction confirmation (`EVT-TX-*`) rather than a live payment gateway.
- **Lint Script:** `package.json` uses ESLint v9 flat config (`eslint.config.js`), while the `lint` script still includes legacy `--ext` flags—run `npx eslint .` if needed.
