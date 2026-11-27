# RE-Thread (Re-thread Fashion Collective)

> **Curated Circular Fashion Marketplace for Bengaluru (Buy, Rent & Sell)**  
> Powered by AI Computer Vision Appraisal, Live GPS Geolocation, and Cloud Firebase.

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-v11-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vitest](https://img.shields.io/badge/Vitest-2.1-729B1B?logo=vitest&logoColor=white)](https://vitest.dev/)

---

## 🌟 Overview

**RE-Thread** is a high-craft circular fashion platform built specifically for the Bengaluru ecosystem (INR currency). It enables fashion enthusiasts, curated vintage sellers, and boutique owners to **buy**, **rent**, and **sell** authenticated pre-loved luxury and everyday garments.

Built around a minimal luxury editorial aesthetic (inspired by warm paper tones, deep ink typography, and subtle architectural lines), RE-Thread pairs an AI-powered clothing condition verification engine with hyper-local geolocation discovery.

---

## ✨ Key Features

### 1. 🤖 AI Multi-Angle Clothing Verification & Appraisal
- **Computer Vision Analysis**: Evaluates garment uploads across 5 critical dimensions: Front view, Back view, Brand/Care label, Fabric weave macro, and Defect close-ups.
- **Automated Flaw Detection & Grading**: Quantifies fabric wear, color fading, seam integrity, and stains, classifying items into tiers (*Like New*, *Gently Used*, *Vintage Character*).
- **Intelligent Pricing Matrix**: Recommends optimal resale prices and daily rental rates based on original MRP, brand prestige tier, and verified condition.
- **Eco-Impact Scorecard**: Automatically computes environmental metrics per item (CO₂ kg avoided, water liters saved, garments diverted from landfills).

### 2. 📍 Live Device GPS & Smart Address Autocomplete
- **Live Location Calibrated Feed**: Detects real-time device coordinates via `navigator.geolocation` with Google Maps Platform and OpenStreetMap reverse-geocoding.
- **Neighborhood Lock**: Automatically pinpoints neighborhood clusters (*Basavanagudi, Jayanagar, Indiranagar, Koramangala, HSR Layout, JP Nagar, Whitefield, etc.*) without manual dropdown friction.
- **Hyper-Local Discovery**: Powers a dynamic "Near You" catalog section featuring pieces within a 3–8 km radius for rapid same-day Bengaluru dispatch.

### 3. 🔐 Firebase & Cloud Ecosystem
- **Google OAuth Sign-In**: Streamlined account creation with active Google Account selector.
- **Two-Factor Authentication (2FA)**: Time-based one-time passwords (TOTP) and backup recovery codes.
- **Cloud Firestore Persistence**: Real-time cloud sync for user profiles (`users/{uid}`), active listings (`listings/{id}`), rental contracts, and transactions.
- **Resilient Fallback Layer**: Typed service contracts (`AuthContract`, `CatalogContract`, `SellingContract`) allow seamless offline execution and automated test isolation.

### 4. 👗 Complete Circular Fashion Lifecycle
- **Buy**: Full e-commerce cart, checkout, order tracking, and escrow purchase security.
- **Rent**: Multi-day rental picker, security deposit calculations, digital agreements, return timelines, and automated late-fee estimators.
- **Sell**: 5-step seller onboarding wizard, dynamic price calculators, listing status toggle (*live*, *paused*, *sold*), and multi-item bundle creator.
- **Admin & Safety Operations**: Dedicated back-office dashboard for verification approvals, seller KYC reviews, user privilege administration, and dispute resolution.

---

## 🏗 System Architecture

The application is engineered strictly following clean architectural boundaries:

```
re-thread/
├── src/
│   ├── app/                      # Application shell, router, providers, and layout frames
│   ├── config/                   # Global constants, routes, design tokens, and pricing tiers
│   ├── demo/                     # 1-click persona switcher (Guest, Buyer, Seller, Admin)
│   ├── features/                 # Modular domain slices:
│   │   ├── admin/                # Verification queue, user manager, complaint disputes
│   │   ├── auth/                 # Google OAuth, credentials, OTP, 2FA, and personalized onboarding
│   │   ├── catalog/              # Personalized "For You", "Near You" live feeds, category filters
│   │   ├── checkout/             # Payment summary, Bengaluru address selection, delivery dates
│   │   ├── orders/               # Order lifecycle, delivery status, dispute handling
│   │   ├── product/              # Garment inspection gallery, AI verification badge, condition report
│   │   ├── rentals/              # Rental calendars, deposit escrow, return tracker
│   │   ├── seller/               # Store dashboard, earnings analytics, inventory management
│   │   └── selling/              # AI appraisal wizard, multi-photo verification, pricing suggestions
│   ├── services/                 # Layered contract-driven service architecture:
│   │   ├── ai/                   # VLM appraisal engine & defect analysis simulators
│   │   ├── contracts/            # TypeScript interfaces for swappable data services
│   │   ├── firebase/             # Google Firebase SDK initialization (Auth, Firestore, Storage)
│   │   └── mock/                 # In-memory LocalStorage mock providers for dev & offline modes
│   ├── shared/                   # Atomic UI components, formatters, icons, and geolocation helpers
│   └── stores/                   # Lightweight reactive Zustand stores (Auth, Activity, UI, etc.)
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 1. Clone the Repository
```bash
git clone https://github.com/arya-ayyappa-halambi/RE-THREAD.git
cd RE-THREAD/re-thread
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file inside the `re-thread/` directory:

```env
# Enable Firebase Integration
VITE_USE_FIREBASE=true
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=re-thread-189b2.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=re-thread-189b2
VITE_FIREBASE_STORAGE_BUCKET=re-thread-189b2.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Google Maps Platform (Live Location & Autocomplete)
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### 4. Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🧪 Testing & Code Quality

The codebase enforces strict TypeScript type checking and comprehensive Vitest unit tests:

```bash
# Run TypeScript typecheck across all modules
npm run typecheck

# Execute Vitest unit & integration test suite
npm run test

# Run ESLint validation
npm run lint

# Production build bundle check
npm run build
```

---

## 📱 Interactive Demo Personas

A built-in demo control drawer (`?demo=1` or clicking the lower-left persona badge) allows instant testing across 4 roles:
- **Guest / Browser**: Explores open marketplace, live location detection, and AI inspection samples.
- **Buyer (Aarav Patel)**: Seeded in Basavanagudi with active rentals, wishlist, and personalized Men's festive feed.
- **Curated Seller (Kavya Sharma)**: Active boutique owner with pending orders, revenue metrics, and inventory controls.
- **Platform Admin**: Accesses `/admin` to approve or reject pending AI verification listings and resolve claims.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
