import React from 'react';
import { Scale, RefreshCw, AlertCircle, CheckCircle, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';

export const TermsOfServicePage: React.FC = () => {
  return (
    <div id="terms" className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-10 text-left scroll-mt-28">
      <div className="space-y-3 border-b border-line pb-6">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
        </Link>
        <span className="text-[11px] font-mono uppercase tracking-widest text-muted flex items-center gap-1.5">
          <Scale className="w-3.5 h-3.5 text-ink" /> Platform Agreement
        </span>
        <h1 className="text-3xl sm:text-4xl font-light uppercase tracking-wide text-ink">
          Terms of Service
        </h1>
        <p className="text-xs text-muted font-mono">
          Effective Date: November 2026 · Bengaluru Jurisdiction
        </p>
      </div>

      <div className="prose prose-sm max-w-none text-xs text-muted leading-relaxed space-y-8 font-sans">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-ok" /> 1. Platform Purpose & Acceptance
          </h2>
          <p>
            By accessing or transacting on RE-Thread, you agree to these Terms of Service. RE-Thread provides a circular marketplace facilitating the sale, purchase, and short-term rental of verified pre-loved designer, ethnic, and contemporary garments.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-ok" /> 2. Seller Obligations & Authenticity Guarantee
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-ink">Truthful Disclosures:</strong> Sellers must disclose all known alterations, stains, seam pulls, or fabric wear. Our AI visual inspection engine assists in pre-checking photos, but sellers hold legal responsibility for condition accuracy.
            </li>
            <li>
              <strong className="text-ink">Counterfeit Prohibition:</strong> Listing counterfeit or replica garments is strictly prohibited and results in immediate forfeiture of pending payouts and permanent account banning.
            </li>
            <li>
              <strong className="text-ink">Hygienic Cleanliness:</strong> All garments—especially rentals—must be professionally dry cleaned or steam-sanitized prior to handover or courier dispatch.
            </li>
          </ul>
        </section>

        <section id="return-policy" className="space-y-3 scroll-mt-28">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-ink" /> 3. Buyer 3-Day Return & Fit Guarantee
          </h2>
          <p>
            For listings marked <span className="font-mono text-ok font-semibold">RETURNABLE</span>, buyers have a <strong>3-day inspection window</strong> from the verified delivery timestamp. Returns are accepted if:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>The garment sizing significantly deviates from the measurements disclosed by the seller.</li>
            <li>Undisclosed localized stains, tears, or color fading exist that were not displayed in the seller photos.</li>
            <li>The security tag remains attached and the item is unworn.</li>
          </ul>
        </section>

        <section id="rental-terms" className="space-y-3 scroll-mt-28">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-ink" /> 4. Rental Bookings & Security Deposits
          </h2>
          <p>
            Rentals are offered in 3-day, 5-day, or 7-day windows. A refundable security deposit is held in escrow during the booking period. Deposits are automatically released back to the renter within 24 hours of successful return inspection, provided no severe tears, burns, or permanent chemical stains occurred.
          </p>
        </section>

        <section id="fee-structure" className="space-y-3 scroll-mt-28">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">5. Marketplace Fee Structure</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 border border-line bg-paper">
              <span className="font-mono font-medium text-xs text-ink block">8% Platform Fee (Discounted)</span>
              <p className="text-[11px] text-muted mt-1">
                Applies to sellers who opt into our 3-Day Return & Fit Guarantee, rewarding circular trust.
              </p>
            </div>
            <div className="p-3 border border-line bg-paper">
              <span className="font-mono font-medium text-xs text-ink block">12% Standard Seller Fee</span>
              <p className="text-[11px] text-muted mt-1">
                Standard platform fee covering payment processing, AI verification computing, and courier coordination.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3 pt-4 border-t border-line">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink">6. Dispute Arbitration & Jurisdiction</h2>
          <p>
            Any disputes arising between buyers and sellers shall be adjudicated in accordance with the laws of India, subject to the exclusive jurisdiction of the civil courts of Bengaluru, Karnataka.
          </p>
        </section>
      </div>
    </div>
  );
};
