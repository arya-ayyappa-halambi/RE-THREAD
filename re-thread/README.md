# RE-Thread — Curated Circular Fashion Marketplace

> **The Next-Generation AI-Verified Pre-Loved & Rental Collective for Bengaluru**  
> *Engineered for Sustainable Wardrobe Sharing, Hyperlocal Delivery, and Transparent Trust.*

[![Live Production](https://img.shields.io/badge/Live%20Demo-re--thread--189b2.web.app-black?style=for-the-badge&logo=google-cloud&logoColor=white)](https://re-thread-189b2.web.app)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-v11_Firestore_%26_Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Tests Passing](https://img.shields.io/badge/Tests-80%2F80%20Passing-brightgreen?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

---

## 📌 Table of Contents
1. [Executive Summary & Quick Links](#-executive-summary--quick-links)
2. [Presentation Slide Deck (PPT Ready-to-Use)](#-presentation-slide-deck-ppt-ready-to-use)
   - [Slide 1: Title & Vision](#slide-1-title--vision)
   - [Slide 2: Problem Statement](#slide-2-the-problem-statement)
   - [Slide 3: The Solution](#slide-3-the-re-thread-solution)
   - [Slide 4: Target Audience & Market Size](#slide-4-target-market--opportunity)
   - [Slide 5: AI Multi-Angle Verification](#slide-5-ai-multi-angle-verification--appraisal)
   - [Slide 6: Dual Commercial Engine (Buy vs. Rent)](#slide-6-dual-commercial-engine-buy-vs-rent)
   - [Slide 7: Hyperlocal Geolocation & Logistics](#slide-7-hyperlocal-gps-discovery--same-day-logistics)
   - [Slide 8: Trust, Security & Authentication](#slide-8-trust-security--authentication-architecture)
   - [Slide 9: Resolution Center & Grievances](#slide-9-resolution-center-customer-protection--evidence-gallery)
   - [Slide 10: Technical Architecture & Clean Code](#slide-10-technical-system-architecture)
   - [Slide 11: Interactive Demo Personas](#slide-11-demo-personas--live-scenarios)
   - [Slide 12: Business Model & Unit Economics](#slide-12-business-model--unit-economics)
   - [Slide 13: Project Roadmap & Future Scope](#slide-13-project-roadmap--scalability)
   - [Slide 14: Conclusion & Live Demonstration](#slide-14-conclusion--qa)
3. [System Architecture Diagram](#-system-architecture-diagram)
4. [Core Functional Modules](#-core-functional-modules)
5. [Local Development Setup](#-local-development-setup)
6. [Verification & Test Results](#-verification--test-results)

---

## 🌐 Executive Summary & Quick Links

- **Live Production URL**: [https://re-thread-189b2.web.app](https://re-thread-189b2.web.app)
- **Primary Market**: Bengaluru, Karnataka, India (Currency: INR ₹)
- **Core Concept**: Circular wardrobe lifecycle platform where users can **Buy**, **Rent**, and **Sell** verified pre-owned luxury, designer, ethnic, and streetwear garments.
- **Key Innovations**:
  - **AI Multi-Angle Garment Appraisal**: 5-point photo inspection and automatic flaw detection.
  - **Dual Commercial Engine**: Dynamic pricing matrix for outright sale vs. multi-day rentals with automated late fees.
  - **Hyperlocal Bengaluru GPS**: Live coordinates reverse-geocoded to local hubs (Indiranagar, Koramangala, Jayanagar, etc.) for same-day dispatch.
  - **Zero-Trust Security**: Google OAuth with email/password fallback, TOTP Two-Factor Authentication, and password-authenticated security controls.
  - **Evidence-Backed Dispute Center**: Resolution Center allowing buyers to upload real evidence photos and sellers to inspect them directly.

---

## 📽️ Presentation Slide Deck (PPT Ready-to-Use)

> **How to use this section**: Copy and paste the content of each slide directly into **PowerPoint**, **Google Slides**, **Keynote**, or tools like **Marp** / **Slidev**. Each slide includes **Slide Title**, **Visual Recommendations**, **Bullet Points**, and **Presenter Script / Talking Points**.

```
================================================================================
SLIDE DECK OVERVIEW: 14 SLIDES FOR PROJECT DEFENSE / PRODUCT PITCH / HACKATHON
================================================================================
```

### Slide 1: Title & Vision
- **Header**: **RE-Thread — Circular Fashion Marketplace**
- **Subheader**: Curated Pre-Loved & Rental Collective for Bengaluru
- **Presenter**: *Developer / Engineering Team*
- **Visuals**:
  - RE-Thread minimalist logo with modern editorial typography (`#121212` ink on `#FBFBF9` warm paper).
  - Screenshots of the homepage, hero search bar, and live mobile view.
  - Badges: *React 18 • TypeScript • Firebase • AI Appraisal Engine*.
- **Key Bullets**:
  - Circular economy platform addressing the ₹15,000+ Cr unorganized secondhand and occasion-wear fashion market in India.
  - Unified solution enabling users to **Buy**, **Rent**, and **Sell** authenticated garments with complete confidence.
  - Live deployed web application optimized for desktop and mobile viewports.
- **🎙️ Speaker Notes**:
  > *"Good morning/afternoon everyone. Today, I am proud to present RE-Thread: an AI-verified, hyperlocal circular fashion collective engineered specifically for Bengaluru. Fast fashion and single-use wedding or festival wear create immense textile waste and financial drain. RE-Thread transforms how people consume fashion by creating a trusted, circular lifecycle where premium garments can be bought, rented, and recirculated seamlessly."*

---

### Slide 2: The Problem Statement
- **Header**: **The Challenge in Sustainable Fashion**
- **Subheader**: Why Traditional Resale and Rentals Fail
- **Visuals**: 3-column split card comparison (*Buyer Hesitation*, *Seller Friction*, *Logistical Bottlenecks*).
- **Key Bullets**:
  - **Buyer Trust Deficit**: Fear of counterfeit goods, undisclosed stains, fabric tear, or inaccurate sizing when shopping second-hand.
  - **Occasion Wear Inefficiency**: Heavy ethnic wear and luxury suits (₹5,000–₹50,000) are worn an average of 1.4 times before staying idle in wardrobes.
  - **Friction in Listing & Sizing**: Sellers struggle with pricing formulas, subjective descriptions, and tedious manual uploads.
  - **Logistics & Returns Conflict**: Pan-India shipping takes 4–7 days; returns often result in disputes over pre-existing defects vs. transit damage.
- **🎙️ Speaker Notes**:
  > *"When we look at the fashion ecosystem today, three major pain points emerge: First, buyers don't trust thrift platforms because pictures are misleading and condition ratings are subjective. Second, occasion wear like lehengas and tuxedos are bought for a single evening and left forgotten. Third, sellers face immense friction trying to determine fair pricing. RE-Thread was created to eliminate these barriers through technology, local proximity, and transparent AI-assisted grading."*

---

### Slide 3: The RE-Thread Solution
- **Header**: **The Solution: Intelligent Circular Infrastructure**
- **Subheader**: Bridging Technology, Sustainability, and Proximity
- **Visuals**: Flow diagram showing *AI Multi-Angle Verification ➔ Smart Dual Pricing ➔ Hyperlocal Dispatch ➔ Escrow Custody*.
- **Key Bullets**:
  - **Automated AI Quality Appraisal**: 5-point photo assessment detects stains, fabric thinning, and seam damage.
  - **Dual Commercial Model**: Choice between outright purchase (Buy) and flexible rental (3, 5, or 7 days) with security deposit escrow.
  - **Hyperlocal Bengaluru Proximity**: Instant GPS geocoding connects buyers to nearby sellers (3–8 km radius) for doorstep delivery within hours.
  - **Transparent Dispute Resolution**: Photo evidence upload and seller verification gallery safeguard both parties.
- **🎙️ Speaker Notes**:
  > *"RE-Thread is not just another e-commerce site; it's an end-to-end circular fashion platform. We provide an automated AI appraisal engine that inspects garments across five critical angles, a dual engine for both buying and renting, a hyperlocal discovery layer tailored to Bengaluru neighborhoods, and an escrow-backed custody protocol that protects every transaction."*

---

### Slide 4: Target Market & Opportunity
- **Header**: **Target Market & Bengaluru Ecosystem**
- **Subheader**: High Disposable Income, Dense Tech Hubs, and Cultural Occasions
- **Visuals**: Map of Bengaluru highlighting key clusters (*Koramangala, Indiranagar, Jayanagar, HSR, Whitefield*).
- **Key Bullets**:
  - **Primary Demographics**: Gen-Z students, tech professionals, and conscious fashion enthusiasts aged 18–38.
  - **High-Velocity Segments**:
    - *Festive & Wedding Ethnic Wear*: Kurta sets, silk sarees, designer lehengas.
    - *Western Party & Outerwear*: High-street blazers, trench coats, luxury evening dresses.
    - *Designer Streetwear*: Curated jackets, limited sneakers, oversized tees.
  - **Environmental Imperative**: Diverting wearable garments from landfills, saving up to 80% water and CO₂ per garment reuse.
- **🎙️ Speaker Notes**:
  > *"Bengaluru is the ideal launchpad for RE-Thread. It combines high tech adoption, disposable income, continuous corporate and festive events, and a strong culture of sustainability. By focusing hyper-locally on neighborhood clusters, we cut down delivery emissions and build vibrant local circular fashion communities."*

---

### Slide 5: AI Multi-Angle Verification & Appraisal
- **Header**: **Core Innovation 1: AI Computer Vision Appraisal**
- **Subheader**: Objective Condition Scoring & Environmental Impact
- **Visuals**: Interactive 5-angle upload interface (*Front, Back, Brand Tag, Fabric Weave, Defect Close-up*) and AI appraisal scorecard.
- **Key Bullets**:
  - **5-Angle Structural Inspection**:
    1. *Front & Back View*: Silhouette and structural drape.
    2. *Brand & Care Label*: Authenticity and material composition.
    3. *Fabric Macro*: Weave integrity and surface pilling.
    4. *Defect Close-up*: Pinhole flaws, discoloration, and seam stress.
  - **Condition Tiers**: Classifies into *Like New* (90–100%), *Gently Used* (75–89%), and *Vintage Character* (60–74%).
  - **Eco-Impact Matrix**: Live calculation of CO₂ kg avoided, water liters conserved, and waste diverted per garment listed.
- **🎙️ Speaker Notes**:
  > *"Our flagship technical differentiator is the AI appraisal engine. When a seller lists a garment, our multi-angle framework prompts them to upload specific views. The model checks fabric texture, detects tears or discoloration, classifies the condition tier, and immediately calculates the exact environmental savings—creating full transparency for the buyer before they spend a single rupee."*

---

### Slide 6: Dual Commercial Engine (Buy vs. Rent)
- **Header**: **Core Innovation 2: Dual Commercial Marketplace**
- **Subheader**: Monetizing Wardrobe Utility Through Flexible Options
- **Visuals**: Product page screenshot showing the interactive toggle between **BUY (₹1,499)** and **RENT (₹450 / 3 days)**.
- **Key Bullets**:
  - **Purchase Engine**:
    - Outright ownership with escrow protection.
    - Flexible seller fee model: **8% platform fee** (with 3-day fit return window) vs. **12% standard fee** (final sale, no returns).
  - **Rental Engine**:
    - Configurable durations: **3 Days**, **5 Days**, or **7 Days**.
    - Refundable security deposit collected and held in escrow.
    - Automated dynamic late-fee calculator (`lateFees.ts`) calculating per-day charges if returns are delayed.
- **🎙️ Speaker Notes**:
  > *"We give buyers the choice that fits their needs. If you need a lehenga for a weekend wedding in Palace Grounds, renting for 3 days at a fraction of the cost makes complete sense. If you love a vintage leather jacket, you can buy it outright. For sellers, our dual pricing algorithm automatically recommends the sweet spot for both sale price and rental rate based on MRP and condition."*

---

### Slide 7: Hyperlocal GPS Discovery & Same-Day Logistics
- **Header**: **Core Innovation 3: Hyperlocal Discovery Layer**
- **Subheader**: Real-Time GPS Geolocation & Bengaluru Neighborhood Clusters
- **Visuals**: Search bar with live location pill, neighborhood dropdown (*Basavanagudi, Indiranagar, Koramangala*), and distance badges (*Within 3.2 km*).
- **Key Bullets**:
  - **Live Browser Geolocation**: Queries `navigator.geolocation` with zero-friction reverse geocoding to local Bengaluru localities.
  - **Curated "Near You" Feed**: Ranks listings located within a 3–8 km radius to minimize carbon footprint and courier transit times.
  - **Neighborhood Pinning**: Direct filtering by popular postal hubs without entering tedious pin codes.
  - **Doorstep Courier Protocol**: Integration-ready dispatch coordinates for rapid hyperlocal delivery.
- **🎙️ Speaker Notes**:
  > *"Unlike traditional e-commerce platforms where your parcel travels across state lines for a week, RE-Thread prioritizes hyperlocal listings. If a seller in Koramangala has the jacket you want and you are in Indiranagar, you can have it delivered the same afternoon. This drastically reduces transit emissions, shipping costs, and packaging waste."*

---

### Slide 8: Trust, Security & Authentication Architecture
- **Header**: **Core Innovation 4: Zero-Trust Security Architecture**
- **Subheader**: Two-Factor Authentication, OAuth Fallbacks, and Password Verification
- **Visuals**: Security settings screenshot: TOTP QR code modal, Set Password Banner, and Password verification challenge on 2FA toggle.
- **Key Bullets**:
  - **Seamless Google OAuth + Password Fallback**:
    - 1-click Google Sign-In with full Firebase Auth sync.
    - Graceful fallback: If OAuth is blocked or fails, users can set/use email & password immediately.
  - **Global Set Password Prompt Banner**: Automatically reminds OAuth-only users to establish a master password for emergency account recovery.
  - **TOTP Two-Factor Authentication (2FA)**:
    - Compatible with Google Authenticator, Authy, and Apple Passwords.
    - 8 one-time backup recovery codes generated for account safety.
  - **Password-Gated Security Actions**:
    - Enabling 2FA requires verifying current account password.
    - Disabling 2FA demands re-authenticating with the account password to prevent unauthorized account hijacking.
  - **OAuth 2FA Exemption**: Google OAuth logins bypass secondary TOTP (delegated to Google's built-in MFA), while credential logins enforce TOTP when enabled.
- **🎙️ Speaker Notes**:
  > *"Security is non-negotiable in financial and peer-to-peer marketplaces. We implemented a complete zero-trust authentication layer. If a user signs in via Google, they are prompted to set an account password for backup. Enabling or disabling 2FA requires explicit password confirmation. Furthermore, password logins enforce 6-digit TOTP challenges while Google OAuth handles its own MFA."*

---

### Slide 9: Resolution Center, Customer Protection & Evidence Gallery
- **Header**: **Core Innovation 5: Resolution Center & Dispute Arbitration**
- **Subheader**: Real Photo Evidence Upload and Seller Verification Queue
- **Visuals**: Grievance submission form with real uploaded photo preview and Seller Hub Returns inspection gallery.
- **Key Bullets**:
  - **Customer Protection (3-Day Window)**: Eligible items backed by return guarantee for size/fit or condition discrepancies.
  - **Real Evidence Upload**: Buyers upload real photos (PNG/JPG/WEBP converted to Base64/cloud storage) of defects or fit tags.
  - **Item & Order Transparency**: Dropdowns and summaries display both Order ID and specific Garment Listing Title (e.g. `RT-10003 — Fabindia Chanderi Silk Kurta`).
  - **Seller Inspection & Rectification**: Sellers review the buyer's evidence gallery directly in their Seller Hub to accept returns, issue partial refunds, or escalate to Admin.
- **🎙️ Speaker Notes**:
  > *"When returns happen, traditional platforms rely on automated bots that frustrate users. In RE-Thread, buyers can upload clear photographic evidence of any defect or sizing issue. Both the Order ID and product title are clearly tied to the ticket. The seller can inspect the uploaded evidence photos in their dashboard and rectify the issue fairly."*

---

### Slide 10: Technical System Architecture
- **Header**: **Technical Architecture & Clean Code Design**
- **Subheader**: High Modularity, Strict Typing, and Clean Architecture
- **Visuals**: Layered architecture diagram (*UI ➔ Zustand Stores ➔ Service Contracts ➔ Firebase/Mock Engines*).
- **Key Bullets**:
  - **Component Layer**: React 18, Vite, Tailwind CSS, Lucide icons, responsive drawer modals.
  - **State Management**: Lightweight Zustand stores with persistent localStorage caching (`rt:auth`, `rt:cart`, `rt:wishlist`).
  - **Service Contract Abstraction**: Decoupled TypeScript interfaces (`AuthContract`, `CatalogContract`, `SellerContract`, `SupportContract`).
  - **Dual Persistence Backends**: Seamless runtime toggle between Cloud Firestore (online production) and in-memory mock fixtures (offline/test mode).
  - **Strict Standards**: Maximum 200 lines per file convention, zero `any` types, 0 `@ts-ignore` escapes.
- **🎙️ Speaker Notes**:
  > *"On the engineering side, RE-Thread adheres to strict clean architecture principles. Our frontend components communicate only with Zustand stores and service contracts. Whether running against live Cloud Firestore or our offline mock engine, the UI code remains completely agnostic. We maintain zero TypeScript errors and strict boundary isolation across all modules."*

---

### Slide 11: Demo Personas & Live Scenarios
- **Header**: **Interactive Demo System & Role Walkthrough**
- **Subheader**: Instant 1-Click Role Switching for Comprehensive Evaluation
- **Visuals**: Floating Persona Switcher widget with 5 distinct user cards.
- **Key Bullets**:
  - **Guest / Visitor**: Unauthenticated browsing, view limits, live geolocation trigger, auth modal prompts.
  - **Buyer (Aarav Patel)**: Based in Basavanagudi; active rentals, past return requests, wishlist, and personalized feed.
  - **Verified Seller (Kavya Sharma)**: Curated seller with active listings, dispatched orders, and ₹24,500+ settled payout analytics.
  - **Offline Boutique (Thread & Co.)**: Registered boutique in Indiranagar with trade licenses and high-volume rental inventory.
  - **Platform Governor (Admin)**: Full back-office dashboard for verification queues, seller KYC reviews, and dispute arbitrations.
- **🎙️ Speaker Notes**:
  > *"To enable friction-free evaluation, we built an interactive persona switcher directly into the app. With one click, evaluators can jump between Buyer Aarav, Verified Seller Kavya, Boutique Thread & Co., or Platform Admin, instantly testing all user journeys without manual signup loops."*

---

### Slide 12: Business Model & Unit Economics
- **Header**: **Business Model & Monetization Strategy**
- **Subheader**: Diversified Revenue Streams with Sustainable Unit Economics
- **Visuals**: Revenue breakdown (*Sales Commission, Rental Take-Rate, Verification Fees, Boutique Subscriptions*).
- **Key Bullets**:
  - **Commission on Outright Sales**:
    - **8% Take-Rate** on listings with return protection.
    - **12% Take-Rate** on final-sale listings (zero returns).
  - **Rental Service Fee**: **15% Take-Rate** on all completed rental bookings + security deposit interest float.
  - **Value-Added Seller Services**:
    - Premium AI garment inspection certificate (₹199 / garment).
    - Localized courier pickup and eco-friendly packaging kits.
  - **Boutique Pro SaaS**: Monthly subscription (₹1,499/mo) for offline retail boutiques to sync storefront inventory.
- **🎙️ Speaker Notes**:
  > *"RE-Thread boasts strong unit economics. By taking an 8% to 12% commission on sales and 15% on rentals, we capture healthy margins on high-value garments. Additional revenue streams include our boutique SaaS subscriptions and premium verification certificates, resulting in a sustainable and capital-efficient business model."*

---

### Slide 13: Project Roadmap & Scalability
- **Header**: **Roadmap & Future Technical Horizon**
- **Subheader**: From Bengaluru Pilot to Pan-India Circular Fashion Network
- **Visuals**: 3-Phase Roadmap timeline (*Phase 1: Bengaluru Launch ➔ Phase 2: Native App & Edge AI ➔ Phase 3: Pan-India Expansion*).
- **Key Bullets**:
  - **Phase 1 (Current - Completed)**:
    - Web application deployed to Firebase Hosting.
    - Full Buy/Rent/Sell engines, GPS geocoding, 2FA security, and Resolution Center.
  - **Phase 2 (Q1-Q2 2027)**:
    - On-device edge computer vision model (TensorFlow.js / CoreML) for real-time camera defect detection.
    - Native mobile application using React Native.
    - Automated courier API integration with Dunzo/Porter for 2-hour doorstep pickup.
  - **Phase 3 (Q3-Q4 2027)**:
    - Expansion to Mumbai, Delhi NCR, and Hyderabad.
    - RFID / NFC circular wardrobe tracking tags for luxury authenticity passports.
- **🎙️ Speaker Notes**:
  > *"Looking ahead, our roadmap focuses on deepening our technology moat. In Phase 2, we will bring real-time edge AI directly into the camera viewfinder so sellers can detect fabric defects live as they hold their phone over a garment. In Phase 3, we expand from Bengaluru to other high-density Indian metros like Mumbai and Delhi."*

---

### Slide 14: Conclusion & Live Demonstration
- **Header**: **Conclusion & Live Demonstration**
- **Subheader**: Redefining Fashion Consumption for a Sustainable Tomorrow
- **Visuals**: Link to live production site ([https://re-thread-189b2.web.app](https://re-thread-189b2.web.app)) and GitHub repository.
- **Key Bullets**:
  - **Fully Functional & Deployed**: Live, reactive web app with 80/80 automated test coverage.
  - **True Circular Impact**: Eliminates fast fashion waste, increases garment utilization by 5x, and delivers significant savings to buyers.
  - **Engineered with Excellence**: Production-grade React 18, TypeScript, Firebase Firestore, and Zero-Trust Auth.
  - **Open for Questions**: Ready for interactive live demo across all personas.
- **🎙️ Speaker Notes**:
  > *"In summary, RE-Thread proves that sustainable circular fashion can be convenient, profitable, and technologically superior. We invite you to explore the live application at re-thread-189b2.web.app, and experience the future of wardrobe sharing. Thank you, and I look forward to your questions!"*

```
================================================================================
END OF SLIDE DECK
================================================================================
```

---

## 🏛️ System Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Presentation Layer (React 18 + Vite)"]
        A[Public Layout / Announcement Bar]
        B[Catalog & Live GPS Search]
        C[Product Inspection & AI Badge]
        D[Dual Checkout: Buy vs. Rent]
        E[Seller Hub & Analytics]
        F[Resolution Center & Grievances]
        G[Admin Operations Portal]
    end

    subgraph StateLayer ["Reactive State & Security Layer (Zustand)"]
        S1[AuthStore: User Session, 2FA, Password State]
        S2[CartStore: Dual Item Pricing & Escrow]
        S3[WishlistStore: Saved Looks]
        S4[UIStore: Modals, Toasts, Responsive Drawer]
    end

    subgraph ServiceContracts ["Service Contract Interface Abstraction"]
        C1[AuthContract]
        C2[CatalogContract]
        C3[SellerContract]
        C4[RentalsContract]
        C5[SupportContract]
        C6[AdminContract]
    end

    subgraph StorageEngine ["Dual Backend Engines"]
        subgraph CloudProd ["Production Cloud"]
            FB1[(Cloud Firestore: users, listings, orders, tickets)]
            FB2[Firebase Auth: Google OAuth + Email]
            FB3[Firebase Hosting CDN]
        end
        subgraph MockLocal ["Offline & Test Fixtures"]
            M1[(LocalStorage DB + Seed Fixtures)]
            M2[Vitest Unit Test Suites]
        end
    end

    ClientLayer --> StateLayer
    StateLayer --> ServiceContracts
    ServiceContracts --> CloudProd
    ServiceContracts --> MockLocal
```

---

## ⚙️ Core Functional Modules

### 1. AI Appraisal & Multi-Angle Verification
- **5 Camera Perspectives**: Front view, back view, brand/care tag macro, fabric texture, and defect close-up.
- **Condition Grading**: Automatic categorization into *Like New*, *Gently Used*, or *Vintage Character*.
- **Eco Metrics**: Generates real-time CO₂ savings, water conservation figures, and landfill diversion impact per listing.

### 2. Dual Commercial Engine (Buy vs. Rent)
- **Flexible Purchasing**: Standard outright buy with buyer fit guarantee.
- **Rental Scheduler**: 3, 5, or 7-day bookings with date pickers, security deposit calculations, and late-fee accrual estimators.
- **Seller Pricing Matrix**: Algorithmically suggests optimal sale price and rental rates based on original MRP and verified condition.

### 3. Hyperlocal Discovery & GPS
- **Live Device Geolocation**: Connects to `navigator.geolocation` and reverse geocodes user coordinates to Bengaluru neighborhood clusters.
- **Neighborhood Proximity**: Instant filtering across *Indiranagar, Koramangala, Jayanagar, Basavanagudi, HSR Layout, JP Nagar, Whitefield, etc.*
- **Carbon-Conscious Routing**: Prioritizes local items within 3–8 km for rapid doorstep dispatch.

### 4. Zero-Trust Security & 2FA Architecture
- **Google OAuth + Email Fallback**: Graceful handling of OAuth cancellations or blocks with email/password alternatives.
- **Global Set Password Prompt**: Universal top banner and modal reminding users to secure accounts with passwords.
- **TOTP Two-Factor Authentication**: Setup via QR code for Google Authenticator/Authy, plus 8 one-time backup codes.
- **Password-Gated Security**: Password verification required before enabling or disabling 2FA.

### 5. Resolution Center & Evidence Gallery
- **Customer Protection**: 3-day dispute window for size/fit or condition discrepancies.
- **Real Evidence Upload**: Real file reader uploads (PNG/JPG/WEBP) previewed and stored for dispute transparency.
- **Seller Verification Gallery**: Sellers inspect customer-submitted photos alongside Order ID and Product Name to resolve issues or issue refunds.

---

## 🛠️ Local Development Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 1. Clone & Install
```bash
git clone https://github.com/arya-ayyappa-halambi/RE-THREAD.git
cd RE-THREAD/re-thread
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

To expose the server across your local WiFi network (e.g. to test on an iPhone or Android device):
```bash
npm run dev -- --host
```

### 3. Environment Variables (`.env.local`)
```env
# Firebase Cloud Configuration
VITE_USE_FIREBASE=true
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=re-thread-189b2.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=re-thread-189b2
VITE_FIREBASE_STORAGE_BUCKET=re-thread-189b2.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## 🧪 Verification & Test Results

The project undergoes strict automated verification across unit, integration, and type safety suites:

```bash
# 1. TypeScript Strict Typecheck (0 errors)
npm run typecheck

# 2. Complete Vitest Suite (80/80 passing tests across 13 test files)
npm test

# 3. Production Build Validation
npm run build
```

### Test Suite Summary:
```
✓ src/shared/lib/__tests__/totp.test.ts (9 tests)
✓ src/shared/lib/__tests__/fees.test.ts (4 tests)
✓ src/shared/lib/__tests__/lateFees.test.ts (4 tests)
✓ src/shared/lib/__tests__/catalog.test.ts (12 tests)
✓ src/shared/lib/__tests__/garmentVision.test.ts (1 test)
✓ src/shared/lib/__tests__/pricing.test.ts (4 tests)
✓ src/shared/lib/__tests__/selling.test.ts (15 tests)
✓ src/shared/lib/__tests__/support.test.ts (7 tests)
✓ src/shared/lib/__tests__/admin.test.ts (4 tests)
✓ src/shared/lib/__tests__/rentals.test.ts (5 tests)
✓ src/shared/lib/__tests__/orders.test.ts (6 tests)
✓ src/shared/lib/__tests__/stories.test.ts (4 tests)
✓ src/shared/lib/__tests__/auth_password_2fa.test.ts (5 tests)

Test Files:  13 passed (13)
Tests:       80 passed (80)
Typecheck:   Clean (0 errors)
Build:       Success (Vite production bundle built in ~2.3s)
```

---

## 📄 License & Attribution

This project is open-source under the [MIT License](LICENSE).  
Designed and engineered for Bengaluru's circular fashion future.
