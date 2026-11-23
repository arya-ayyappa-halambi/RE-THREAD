# RE-thread — Circular Fashion Marketplace

A high-craft circular fashion marketplace engineered for Bengaluru, India. Enables individuals, verified curators, and offline boutiques to **buy**, **rent**, and **sell** pre-loved designer, ethnic, and occasion wear with transparent pricing in INR (₹).

---

## 🌟 Key Features

- **Buy & Sell Pre-Loved**: 5-step garment listing wizard with automated AI photo quality checks, dual pricing calculators, and flexible return policies (8% fee with returns vs. 12% standard).
- **Occasion Rentals**: Tiered rental durations (3, 5, 7 days), real-time booking availability calendar, refundable security deposits, and dynamic late fees accrued via `getNow()`.
- **4-Stage Quality Check (QC)**: Structured custody handover inspections (`pre-delivery`, `post-delivery`, `pre-pickup`, `post-pickup`) with photo audits and condition checklists.
- **Seller Hub**: Comprehensive seller management featuring a locked preview state for first-time sellers, order fulfillment (pack, ship, deliver), rental calendar, return request queues, financial payouts, and storefront customization.
- **Resolution Center & Grievances**: Ticket management with seller return policy enforcement for size/fit disputes and one-click administrative arbitration escalation.
- **Admin Lite Operations**: Platform governance dashboard with seller verification dossier reviews (GSTIN & Trade Licence), AI-flagged listing moderation, and complaint dispute resolution.
- **The Circular Edit (Stories)**: Sustainable styling essays, community thrift guides, garment care instructions, and localized environmental impact metrics.
- **Interactive Demo Panel**: Fast persona switching (Aarav, Meera, Kavya, Thread & Co., Admin), time-travel clock fast-forwarding, forced error triggers, and mobile phone frame preview mode.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18, TypeScript (Strict Mode), Vite, Tailwind CSS, Lucide React icons.
- **State Management**: Zustand with persistent storage.
- **Service Layer**: Fully typed mock contracts (`src/services/contracts/`) backed by localStorage and deterministic seed data fixtures.
- **Quality Standards**: Strict $\le 200$ line count per file, zero `any`, zero `@ts-ignore`, ESLint boundary enforcement.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
```bash
git clone <repo-url>
cd re-thread
npm install
```

### Development Server
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser.

To expose the dev server to your local network (e.g., test on mobile phone):
```bash
npm run dev -- --host
```

---

## 🧪 Verification & Testing

Run all quality checks:

```bash
# 1. Typecheck (0 errors)
npm run typecheck

# 2. Linting (0 errors, 0 warnings)
npm run lint

# 3. Vitest Test Suite (45+ tests across 10 suites)
npm run test

# 4. Production Build
npm run build
```

---

## 🎭 Demo Personas (`src/demo/personas.ts`)

Access the floating Demo Panel on the screen (`Ctrl + Shift + D` or `?demo=1`) to switch personas:

| Persona | Role | Scenario |
|---|---|---|
| **Guest** | Visitor | Gated product views (max 3), prompts auth modal |
| **Aarav Patel** | Active Buyer | Has 2 past returns and 1 overdue rental with accruing late fees |
| **Meera Rao** | New User | Zero sales history; sees locked dashboard state at `/seller` |
| **Kavya Sharma** | Auto-Verified Seller | 14 sales, 4.9★ rating; auto-verified badge with 1.3x search boost |
| **Thread & Co.** | Offline Boutique | Registered store in Indiranagar with GSTIN & Trade Licence |
| **Admin** | Platform Governor | Full access to `/admin` verification, listings, and complaints queues |

---

## 📦 Deployment Configuration

RE-thread is fully pre-configured for single-page application (SPA) routing on static hosts:

- **Netlify**: `public/_redirects` ensures deep links redirect to `/index.html`:
  ```
  /*    /index.html   200
  ```
- **Vercel**: Deploy with `npm run build` and output directory `dist`.
