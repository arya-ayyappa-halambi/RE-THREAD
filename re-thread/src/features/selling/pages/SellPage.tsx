import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { ROUTES } from '@/config/routes';
import { Sparkles, ArrowRight, ShieldCheck, Truck, Camera, Tag, PackageCheck } from 'lucide-react';

export const SellPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div data-testid="sell-landing-page" className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Hero */}
      <div className="bg-ink text-paper p-8 sm:p-14 text-center max-w-4xl mx-auto space-y-4">
        <span className="text-[11px] font-mono uppercase tracking-widest text-paper/60">
          Sell or Rent Your Wardrobe
        </span>
        <h1 className="text-3xl sm:text-5xl font-light uppercase tracking-wide">
          Give Pre-Loved Fashion a Second Life
        </h1>
        <p className="text-sm sm:text-base text-paper/70 max-w-xl mx-auto leading-relaxed">
          List your designer and high-street clothing in Bengaluru. Enjoy AI-assisted quality verification, doorstep courier pickup, and fast payouts.
        </p>
        <div className="pt-4">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate(ROUTES.SELL_NEW)}
            data-testid="start-selling-hero-btn"
          >
            <span>Start Selling Now</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="border border-line bg-paper p-6 space-y-2">
          <div className="w-9 h-9 bg-mist border border-line flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-ink" />
          </div>
          <h3 className="text-sm font-medium uppercase tracking-wider text-ink pt-2">
            AI Photo & Quality Audit
          </h3>
          <p className="text-xs text-muted leading-relaxed">
            Instant automated inspection ensures your listing photos meet high-resolution, unblurred marketplace standards.
          </p>
        </div>

        <div className="border border-line bg-paper p-6 space-y-2">
          <div className="w-9 h-9 bg-mist border border-line flex items-center justify-center">
            <Truck className="w-5 h-5 text-ink" />
          </div>
          <h3 className="text-sm font-medium uppercase tracking-wider text-ink pt-2">
            Hyperlocal Delivery or Meetup
          </h3>
          <p className="text-xs text-muted leading-relaxed">
            Choose flat ₹70 courier pickup or schedule direct in-person handovers at metro stations across Bengaluru.
          </p>
        </div>

        <div className="border border-line bg-paper p-6 space-y-2">
          <div className="w-9 h-9 bg-mist border border-line flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-ink" />
          </div>
          <h3 className="text-sm font-medium uppercase tracking-wider text-ink pt-2">
            Transparent Low Fees
          </h3>
          <p className="text-xs text-muted leading-relaxed">
            Get rewarded with discounted platform rates (8%) when you accept size and fit returns for buyers.
          </p>
        </div>
      </div>

      {/* Fee Table (Spec Requirement) */}
      <div className="border border-line bg-paper p-6 sm:p-8 space-y-4">
        <div className="pb-3 border-b border-line">
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Transparent Pricing</span>
          <h2 className="text-xl font-light uppercase tracking-wide text-ink mt-0.5">
            Seller Platform Fee Structure
          </h2>
          <p className="text-xs text-muted mt-1">
            We charge lower platform commissions to encourage buyer trust and return-friendly sellers.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse" data-testid="seller-fee-table">
            <thead>
              <tr className="border-b border-line text-muted uppercase tracking-wider">
                <th className="py-3 pr-4">Listing Mode</th>
                <th className="py-3 px-4">Returns Policy</th>
                <th className="py-3 px-4">Platform Fee</th>
                <th className="py-3 pl-4">Seller Take-Home</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              <tr className="bg-mist/30">
                <td className="py-3 pr-4 font-medium text-ink">Sale Listing (Returns Enabled)</td>
                <td className="py-3 px-4 text-ok font-medium">3–7 Days Buyer Returns</td>
                <td className="py-3 px-4 font-mono font-medium text-ink">8% (Discounted)</td>
                <td className="py-3 pl-4 font-mono text-ok font-medium">92% of selling price</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-ink">Standard Sale (Final Sale)</td>
                <td className="py-3 px-4 text-muted">No Returns Accepted</td>
                <td className="py-3 px-4 font-mono text-ink">12%</td>
                <td className="py-3 pl-4 font-mono text-ink">88% of selling price</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-ink">Rental Listing</td>
                <td className="py-3 px-4 text-muted">Mandatory Clean & Ironed</td>
                <td className="py-3 px-4 font-mono text-ink">15%</td>
                <td className="py-3 pl-4 font-mono text-ink">85% of rent + 100% deposit</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3-Step How It Works */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-widest text-muted">Simple Process</span>
          <h2 className="text-2xl font-light uppercase tracking-wide text-ink">How Selling Works in 3 Steps</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-line bg-paper p-6 space-y-3">
            <div className="w-8 h-8 rounded-full bg-ink text-paper flex items-center justify-center font-mono text-xs">
              1
            </div>
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-ink" />
              <h3 className="text-xs uppercase tracking-wider font-medium text-ink">Snap & AI Verify</h3>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Upload at least 3 photos of your garment. Our AI check instantly verifies blur, lighting, and authenticity.
            </p>
          </div>

          <div className="border border-line bg-paper p-6 space-y-3">
            <div className="w-8 h-8 rounded-full bg-ink text-paper flex items-center justify-center font-mono text-xs">
              2
            </div>
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-ink" />
              <h3 className="text-xs uppercase tracking-wider font-medium text-ink">Set Price & Returns</h3>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Set your price or rental duration tiers. Toggle returns on to qualify for the 8% discounted platform commission.
            </p>
          </div>

          <div className="border border-line bg-paper p-6 space-y-3">
            <div className="w-8 h-8 rounded-full bg-ink text-paper flex items-center justify-center font-mono text-xs">
              3
            </div>
            <div className="flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-ink" />
              <h3 className="text-xs uppercase tracking-wider font-medium text-ink">Pack & Ship</h3>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Once purchased or rented, pack the garment. Our courier collects it from your door or coordinate a meetup.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center pt-4">
        <Button
          variant="primary"
          size="lg"
          onClick={() => navigate(ROUTES.SELL_NEW)}
          data-testid="start-selling-bottom-btn"
        >
          <span>Create Your First Listing</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};

export default SellPage;
